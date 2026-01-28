<?php
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../config/constants.php';

class Auth {
    private $db;
    
    public function __construct() {
        $database = new Database();
        $this->db = $database->getConnection();
    }
    
    public function register($data) {
        try {
            // Check if email already exists
            $checkSql = "SELECT id FROM users WHERE email = :email";
            $checkStmt = $this->db->prepare($checkSql);
            $checkStmt->bindParam(':email', $data['email']);
            $checkStmt->execute();
            
            if ($checkStmt->rowCount() > 0) {
                return ['success' => false, 'message' => 'Email already registered'];
            }
            
            $sql = "INSERT INTO users (email, password, first_name, last_name, role, status) 
                    VALUES (:email, :password, :first_name, :last_name, :role, 'ACTIVE')";
            
            $stmt = $this->db->prepare($sql);
            $hashedPassword = password_hash($data['password'], PASSWORD_DEFAULT);
            $role = isset($data['role']) ? $data['role'] : 'USER';
            
            $stmt->bindParam(':email', $data['email']);
            $stmt->bindParam(':password', $hashedPassword);
            $stmt->bindParam(':first_name', $data['first_name']);
            $stmt->bindParam(':last_name', $data['last_name']);
            $stmt->bindParam(':role', $role);
            
            if ($stmt->execute()) {
                $userId = $this->db->lastInsertId();
                return [
                    'success' => true,
                    'message' => 'Registration successful',
                    'user_id' => $userId
                ];
            }
            
            return ['success' => false, 'message' => 'Registration failed'];
        } catch (Exception $e) {
            error_log("Registration error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Registration failed'];
        }
    }
    
    public function login($email, $password) {
        try {
            $sql = "SELECT * FROM users WHERE email = :email AND status = 'ACTIVE'";
            $stmt = $this->db->prepare($sql);
            $stmt->bindParam(':email', $email);
            $stmt->execute();
            
            $user = $stmt->fetch();
            
            if ($user && password_verify($password, $user['password'])) {
                // Update last login
                $updateSql = "UPDATE users SET last_login = NOW() WHERE id = :id";
                $updateStmt = $this->db->prepare($updateSql);
                $updateStmt->bindParam(':id', $user['id']);
                $updateStmt->execute();
                
                unset($user['password']);
                return [
                    'success' => true,
                    'user' => $user,
                    'token' => $this->generateToken($user['id'])
                ];
            }
            
            return ['success' => false, 'message' => 'Invalid credentials'];
        } catch (Exception $e) {
            error_log("Login error: " . $e->getMessage());
            return ['success' => false, 'message' => 'Login failed'];
        }
    }
    
    public function generateToken($userId) {
        $payload = [
            'user_id' => $userId,
            'issued_at' => time(),
            'expires_at' => time() + JWT_EXPIRY
        ];
        
        $header = base64_encode(json_encode(['typ' => 'JWT', 'alg' => 'HS256']));
        $payload = base64_encode(json_encode($payload));
        $signature = hash_hmac('sha256', "$header.$payload", JWT_SECRET_KEY, true);
        $signature = base64_encode($signature);
        
        return "$header.$payload.$signature";
    }
    
    public function verifyToken($token) {
        try {
            $parts = explode('.', $token);
            if (count($parts) !== 3) {
                return false;
            }
            
            list($header, $payload, $signature) = $parts;
            
            $validSignature = base64_encode(
                hash_hmac('sha256', "$header.$payload", JWT_SECRET_KEY, true)
            );
            
            if ($signature !== $validSignature) {
                return false;
            }
            
            $payloadData = json_decode(base64_decode($payload), true);
            
            if ($payloadData['expires_at'] < time()) {
                return false;
            }
            
            return $payloadData['user_id'];
        } catch (Exception $e) {
            error_log("Token verification error: " . $e->getMessage());
            return false;
        }
    }
    
    public function getUserById($userId) {
        try {
            $sql = "SELECT id, email, first_name, last_name, role, status, avatar, 
                    phone, address, city, state, zip_code, country, created_at 
                    FROM users WHERE id = :id";
            $stmt = $this->db->prepare($sql);
            $stmt->bindParam(':id', $userId);
            $stmt->execute();
            
            return $stmt->fetch();
        } catch (Exception $e) {
            error_log("Get user error: " . $e->getMessage());
            return false;
        }
    }
}
?>
