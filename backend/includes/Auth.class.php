<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/Env.class.php';

class Auth {
    private $db;
    private $secretKey;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
        $this->secretKey = self::loadSecretKey();
    }
    
    /**
     * The key that signs login tokens. Anyone who knows it can log in as any
     * user or admin, so it must never be committed.
     * Uses the JWT_SECRET environment variable if set, otherwise a random key
     * created once per installation in config/.jwt_secret (ignored by git).
     */
    private static function loadSecretKey() {
        $secret = Env::get('JWT_SECRET');
        if (is_string($secret) && strlen($secret) >= 32) {
            return $secret;
        }
        
        $file = __DIR__ . '/../config/.jwt_secret';
        
        if (!is_file($file)) {
            // Write to a temporary file first so no request reads a partial key
            $temp = $file . '.' . bin2hex(random_bytes(6));
            if (@file_put_contents($temp, bin2hex(random_bytes(32))) !== false) {
                @chmod($temp, 0600);
                if (is_file($file) || !@rename($temp, $file)) {
                    @unlink($temp);
                }
            }
            clearstatcache(true, $file);
        }
        
        $secret = is_file($file) ? trim((string)file_get_contents($file)) : '';
        
        if (strlen($secret) < 32) {
            throw new Exception('Login key missing: set JWT_SECRET or make backend/config writable');
        }
        
        return $secret;
    }
    
    /**
     * Register a new user (Customer or Supplier)
     */
    public function register($data) {
        try {
            // Check if email exists
            $stmt = $this->db->prepare("SELECT user_id FROM users WHERE LOWER(email) = LOWER(:email)");
            $stmt->bindParam(':email', $data['email']);
            $stmt->execute();
            
            if ($stmt->fetch()) {
                return ['success' => false, 'message' => 'Email already registered'];
            }
            
            // Determine role
            $role = isset($data['role']) ? strtoupper($data['role']) : 'CUSTOMER';
            if (!in_array($role, ['CUSTOMER', 'SUPPLIER'])) {
                $role = 'CUSTOMER';
            }
            
            // Start transaction
            $this->db->beginTransaction();
            
            // Insert into users table
            $sql = "INSERT INTO users (email, password, role, status, created_at) 
                    VALUES (:email, :password, :role, 'ACTIVE', NOW())";
            
            $stmt = $this->db->prepare($sql);
            $hashedPassword = password_hash($data['password'], PASSWORD_DEFAULT);
            $email = $data['email'];
            
            $stmt->bindParam(':email', $email);
            $stmt->bindParam(':password', $hashedPassword);
            $stmt->bindParam(':role', $role);
            $stmt->execute();
            
            $user_id = $this->db->lastInsertId();
            
            // Insert into customer or supplier table
            if ($role === 'CUSTOMER') {
                $first_name = trim($data['first_name'] ?? '');
                $last_name = trim($data['last_name'] ?? '');
                
                // Only add space if both names exist
                if (!empty($first_name) && !empty($last_name)) {
                    $full_name = $first_name . ' ' . $last_name;
                } else {
                    $full_name = $first_name ?: $last_name;
                }
                
                $phone = $data['phone'] ?? null;
                $sql = "INSERT INTO customer (full_name, email, phone, user_id) 
                        VALUES (:full_name, :email, :phone, :user_id)";
                
                $stmt = $this->db->prepare($sql);
                $stmt->bindParam(':full_name', $full_name);
                $stmt->bindParam(':email', $email);
                $stmt->bindParam(':phone', $phone);
                $stmt->bindParam(':user_id', $user_id);
                $stmt->execute();
                
                $customer_id = $this->db->lastInsertId();
                
                // Create cart for customer
                $stmt = $this->db->prepare("INSERT INTO cart (customer_id) VALUES (:customer_id)");
                $stmt->bindParam(':customer_id', $customer_id);
                $stmt->execute();
                
            } else if ($role === 'SUPPLIER') {
                $first_name = trim($data['first_name'] ?? '');
                $last_name = trim($data['last_name'] ?? '');
                
                // Only add space if both names exist
                if (!empty($first_name) && !empty($last_name)) {
                    $business_name = $data['business_name'] ?? ($first_name . ' ' . $last_name);
                } else {
                    $business_name = $data['business_name'] ?? ($first_name ?: $last_name);
                }
                
                $contact = $data['phone'] ?? null;
                $sql = "INSERT INTO supplier (business_name, contact, user_id, approval_status) 
                        VALUES (:business_name, :contact, :user_id, 'PENDING')";
                
                $stmt = $this->db->prepare($sql);
                $stmt->bindParam(':business_name', $business_name);
                $stmt->bindParam(':contact', $contact);
                $stmt->bindParam(':user_id', $user_id);
                $stmt->execute();
            }
            
            $this->db->commit();
            
            // Create notification for admin (non-critical, don't fail if notifications table doesn't exist)
            try {
                $notification_type = $role === 'CUSTOMER' ? 'NEW_USER_REGISTRATION' : 'NEW_SUPPLIER_SIGNUP';
                $message = $role === 'CUSTOMER' ? 
                    "New customer registered: $email" : 
                    "New supplier signup pending approval: $business_name ($email)";
                
                $notifSql = "INSERT INTO notifications (notification_type, message, is_read, created_at) 
                             VALUES (:type, :message, 0, NOW())";
                $notifStmt = $this->db->prepare($notifSql);
                $notifStmt->execute([
                    'type' => $notification_type,
                    'message' => $message
                ]);
            } catch (Exception $notifError) {
                error_log("Notification creation failed (non-critical): " . $notifError->getMessage());
            }
            
            // Log activity (non-critical, don't fail if logging fails)
            try {
                require_once __DIR__ . '/ActivityLogger.class.php';
                $logger = new ActivityLogger();
                $user_type = strtolower($role);
                $logger->logUserActivity($user_id, 'USER_REGISTRATION', "$user_type registered: $email");
            } catch (Exception $logError) {
                error_log("Activity logging failed (non-critical): " . $logError->getMessage());
            }
            
            return ['success' => true, 'user_id' => $user_id];
            
        } catch (Exception $e) {
            $this->db->rollBack();
            error_log("Registration error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Registration failed'];
        }
    }
    
    /**
     * Login user (Customer or Supplier)
     */
    public function login($email, $password) {
        try {
            // Get user from users table
            $sql = "SELECT u.*, 
                           c.customer_id, c.full_name as customer_name, c.phone,
                           s.supplier_id, s.business_name, s.approval_status, s.contact
                    FROM users u
                    LEFT JOIN customer c ON u.user_id = c.user_id
                    LEFT JOIN supplier s ON u.user_id = s.user_id
                    WHERE LOWER(u.email) = LOWER(:email) AND u.status = 'ACTIVE'";
            
            $stmt = $this->db->prepare($sql);
            $stmt->bindParam(':email', $email);
            $stmt->execute();
            
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$user || !password_verify($password, $user['password'])) {
                return ['success' => false, 'message' => 'Invalid credentials'];
            }
            
            // Note: We allow PENDING suppliers to login, they just can't add products yet
            // The frontend will show them their pending status
            
            // Update first_login if null
            if (!$user['first_login']) {
                $stmt = $this->db->prepare("UPDATE users SET first_login = NOW() WHERE user_id = :user_id");
                $stmt->bindParam(':user_id', $user['user_id']);
                $stmt->execute();
            }
            
            // Log activity (non-critical)
            try {
                require_once __DIR__ . '/ActivityLogger.class.php';
                $logger = new ActivityLogger();
                $user_type = strtolower($user['role']); // customer or supplier
                $logger->logLogin($user['user_id'], $user_type, $user['email']);
            } catch (Exception $logError) {
                error_log("Activity logging failed (non-critical): " . $logError->getMessage());
            }
            
            // Remove password from response
            unset($user['password']);
            
            // Generate token
            $token = $this->generateToken($user['user_id']);
            
            return [
                'success' => true,
                'user' => $user,
                'token' => $token
            ];
            
        } catch (Exception $e) {
            error_log("Login error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Login failed'];
        }
    }
    
    /**
     * Admin login (separate from regular users)
     */
    public function adminLogin($email, $password) {
        try {
            $sql = "SELECT * FROM admin WHERE LOWER(email) = LOWER(:email)";
            $stmt = $this->db->prepare($sql);
            $stmt->bindParam(':email', $email);
            $stmt->execute();
            
            $admin = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$admin || !password_verify($password, $admin['password'])) {
                return ['success' => false, 'message' => 'Invalid admin credentials'];
            }
            
            // Update last login
            $stmt = $this->db->prepare("UPDATE admin SET last_login = NOW() WHERE admin_id = :admin_id");
            $stmt->bindParam(':admin_id', $admin['admin_id']);
            $stmt->execute();
            
            // Log activity (non-critical)
            try {
                require_once __DIR__ . '/ActivityLogger.class.php';
                $logger = new ActivityLogger();
                $logger->logLogin($admin['admin_id'], 'admin', $admin['email']);
            } catch (Exception $logError) {
                error_log("Activity logging failed (non-critical): " . $logError->getMessage());
            }
            
            unset($admin['password']);
            
            $token = $this->generateAdminToken($admin['admin_id']);
            
            return [
                'success' => true,
                'admin' => $admin,
                'token' => $token
            ];
            
        } catch (Exception $e) {
            error_log("Admin login error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Admin login failed'];
        }
    }
    
    /**
     * Generate JWT-like token for users
     */
    public function generateToken($user_id) {
        $stmt = $this->db->prepare("SELECT token_version FROM users WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $user_id]);
        
        $payload = [
            'user_id' => $user_id,
            'type' => 'user',
            'version' => (int)$stmt->fetchColumn(),
            'issued_at' => time(),
            'expires_at' => time() + (60 * 60 * 24 * 7) // 7 days
        ];
        
        $encoded = base64_encode(json_encode($payload));
        $signature = hash_hmac('sha256', $encoded, $this->secretKey);
        
        return $encoded . '.' . $signature;
    }
    
    /**
     * Generate JWT-like token for admins
     */
    public function generateAdminToken($admin_id) {
        $payload = [
            'admin_id' => $admin_id,
            'type' => 'admin',
            'issued_at' => time(),
            'expires_at' => time() + (60 * 60 * 24) // 24 hours
        ];
        
        $encoded = base64_encode(json_encode($payload));
        $signature = hash_hmac('sha256', $encoded, $this->secretKey);
        
        return $encoded . '.' . $signature;
    }
    
    /**
     * Verify token
     */
    public function verifyToken($token) {
        try {
            // Accept both "Bearer <token>" and the bare token
            $token = trim(preg_replace('/^Bearer\s+/i', '', (string)$token));
            $parts = explode('.', $token);
            if (count($parts) !== 2) {
                return false;
            }
            
            list($encoded, $signature) = $parts;
            
            // Verify signature
            $expectedSignature = hash_hmac('sha256', $encoded, $this->secretKey);
            if (!hash_equals($expectedSignature, $signature)) {
                return false;
            }
            
            $payload = json_decode(base64_decode($encoded), true);
            
            // Check expiration
            if (!is_array($payload) || $payload['expires_at'] < time()) {
                return false;
            }
            
            return $this->withAccountDetails($payload);
            
        } catch (Exception $e) {
            return false;
        }
    }
    
    /**
     * Add the current role and profile ids to a verified token payload.
     * These come from the database, not the token, so a deactivated account
     * or a changed role takes effect immediately.
     */
    private function withAccountDetails($payload) {
        if ($payload['type'] === 'admin') {
            return $payload + [
                'role' => 'ADMIN',
                'id' => null,
                'user_id' => null,
                'customer_id' => null,
                'supplier_id' => null
            ];
        }
        
        $user = $this->getUserById($payload['user_id']);
        
        if (!$user || $user['status'] !== 'ACTIVE') {
            return false;
        }
        
        // A password reset raises the version, which ends every earlier login
        if (($payload['version'] ?? 0) !== (int)$user['token_version']) {
            return false;
        }
        
        return array_merge($payload, [
            'id' => $user['user_id'],
            'role' => $user['role'],
            'customer_id' => $user['customer_id'] ?? null,
            'supplier_id' => $user['supplier_id'] ?? null
        ]);
    }
    
    /**
     * Get the Authorization header, whichever way the server exposes it
     */
    public static function getAuthorizationHeader() {
        if (function_exists('getallheaders')) {
            foreach (getallheaders() as $name => $value) {
                if (strcasecmp($name, 'Authorization') === 0) {
                    return $value;
                }
            }
        }
        
        return $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    }
    
    /**
     * Verify the admin token sent with the current request
     */
    public function verifyAdmin() {
        return $this->verifyAdminToken(self::getAuthorizationHeader());
    }
    
    /**
     * Verify admin token
     */
    public function verifyAdminToken($token) {
        try {
            $payload = $this->verifyToken($token);
            
            if (!$payload || $payload['type'] !== 'admin') {
                return false;
            }
            
            // Return admin data with user_id for trash tracking
            return [
                'admin_id' => $payload['admin_id'],
                'user_id' => $payload['admin_id'], // Use admin_id as user_id for trash table
                'type' => 'admin'
            ];
            
        } catch (Exception $e) {
            return false;
        }
    }
    
    /**
     * Validate token and return user data
     */
    public function validateToken() {
        $authHeader = self::getAuthorizationHeader();
        
        if (empty($authHeader)) {
            return false;
        }
        
        // Extract token from "Bearer <token>"
        if (preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            $token = $matches[1];
        } else {
            return false;
        }
        
        // Verify token
        $payload = $this->verifyToken($token);
        
        if (!$payload || $payload['type'] !== 'user') {
            return false;
        }
        
        // Get full user data
        $user = $this->getUserById($payload['user_id']);
        
        if (!$user) {
            return false;
        }
        
        // Return user data with consistent structure
        return [
            'user_id' => $user['user_id'],
            'customer_id' => $user['customer_id'] ?? null,
            'supplier_id' => $user['supplier_id'] ?? null,
            'email' => $user['email'],
            'role' => $user['role']
        ];
    }
    
    /**
     * Get user by ID
     */
    public function getUserById($user_id) {
        try {
            $sql = "SELECT u.*, 
                           c.customer_id, c.full_name as customer_name, c.phone, c.dob_date,
                           s.supplier_id, s.business_name, s.approval_status, s.total_products, s.total_earnings
                    FROM users u
                    LEFT JOIN customer c ON u.user_id = c.user_id
                    LEFT JOIN supplier s ON u.user_id = s.user_id
                    WHERE u.user_id = :user_id";
            
            $stmt = $this->db->prepare($sql);
            $stmt->bindParam(':user_id', $user_id);
            $stmt->execute();
            
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($user) {
                unset($user['password']);
            }
            
            return $user;
            
        } catch (Exception $e) {
            return null;
        }
    }
}
?>
