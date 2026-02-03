<?php
/**
 * Activity Logger Class
 * Centralized activity logging for all actors (Admin, Customer, Supplier)
 */

class ActivityLogger {
    private $db;
    
    public function __construct() {
        $this->db = Database::getInstance()->getConnection();
    }
    
    /**
     * Log admin activity
     */
    public function logAdminActivity($admin_id, $action_type, $description, $order_id = null) {
        try {
            $sql = "INSERT INTO activity_logs (admin_id, action_type, description, order_id, timestamp) 
                    VALUES (:admin_id, :action_type, :description, :order_id, NOW())";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                'admin_id' => $admin_id,
                'action_type' => $action_type,
                'description' => $description,
                'order_id' => $order_id
            ]);
            
            return true;
        } catch (PDOException $e) {
            error_log("Activity log error: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Log user activity (Customer/Supplier)
     */
    public function logUserActivity($user_id, $action_type, $description, $order_id = null) {
        try {
            $sql = "INSERT INTO activity_logs (user_id, action_type, description, order_id, timestamp) 
                    VALUES (:user_id, :action_type, :description, :order_id, NOW())";
            
            $stmt = $this->db->prepare($sql);
            $stmt->execute([
                'user_id' => $user_id,
                'action_type' => $action_type,
                'description' => $description,
                'order_id' => $order_id
            ]);
            
            return true;
        } catch (PDOException $e) {
            error_log("Activity log error: " . $e->getMessage());
            return false;
        }
    }
    
    /**
     * Log login activity
     */
    public function logLogin($user_id, $user_type, $email) {
        $action_type = strtoupper($user_type) . '_LOGIN';
        $description = "$user_type logged in: $email";
        
        if ($user_type === 'admin') {
            return $this->logAdminActivity($user_id, $action_type, $description);
        } else {
            return $this->logUserActivity($user_id, $action_type, $description);
        }
    }
    
    /**
     * Log logout activity
     */
    public function logLogout($user_id, $user_type, $email) {
        $action_type = strtoupper($user_type) . '_LOGOUT';
        $description = "$user_type logged out: $email";
        
        if ($user_type === 'admin') {
            return $this->logAdminActivity($user_id, $action_type, $description);
        } else {
            return $this->logUserActivity($user_id, $action_type, $description);
        }
    }
    
    /**
     * Log product action
     */
    public function logProductAction($user_id, $user_type, $action, $product_name) {
        $action_type = 'PRODUCT_' . strtoupper($action);
        $description = "$user_type $action product: $product_name";
        
        if ($user_type === 'admin') {
            return $this->logAdminActivity($user_id, $action_type, $description);
        } else {
            return $this->logUserActivity($user_id, $action_type, $description);
        }
    }
    
    /**
     * Log order action
     */
    public function logOrderAction($user_id, $user_type, $action, $order_number, $order_id = null) {
        $action_type = 'ORDER_' . strtoupper($action);
        $description = "$user_type $action order: $order_number";
        
        if ($user_type === 'admin') {
            return $this->logAdminActivity($user_id, $action_type, $description, $order_id);
        } else {
            return $this->logUserActivity($user_id, $action_type, $description, $order_id);
        }
    }
    
    /**
     * Log category action
     */
    public function logCategoryAction($admin_id, $action, $category_name) {
        $action_type = 'CATEGORY_' . strtoupper($action);
        $description = "Admin $action category: $category_name";
        
        return $this->logAdminActivity($admin_id, $action_type, $description);
    }
    
    /**
     * Log user management action
     */
    public function logUserManagement($admin_id, $action, $target_user_email) {
        $action_type = 'USER_' . strtoupper($action);
        $description = "Admin $action user: $target_user_email";
        
        return $this->logAdminActivity($admin_id, $action_type, $description);
    }
    
    /**
     * Log supplier action
     */
    public function logSupplierAction($admin_id, $action, $supplier_name) {
        $action_type = 'SUPPLIER_' . strtoupper($action);
        $description = "Admin $action supplier: $supplier_name";
        
        return $this->logAdminActivity($admin_id, $action_type, $description);
    }
    
    /**
     * Get all activity logs (for admin dashboard)
     */
    public function getAllLogs($limit = 100, $offset = 0) {
        try {
            $sql = "SELECT 
                        al.*,
                        a.name as admin_name,
                        a.email as admin_email,
                        u.email as user_email,
                        c.full_name as customer_name,
                        s.business_name as supplier_name,
                        o.order_number
                    FROM activity_logs al
                    LEFT JOIN admin a ON al.admin_id = a.admin_id
                    LEFT JOIN users u ON al.user_id = u.user_id
                    LEFT JOIN customer c ON u.user_id = c.user_id
                    LEFT JOIN supplier s ON u.user_id = s.user_id
                    LEFT JOIN orders o ON al.order_id = o.order_id
                    ORDER BY al.timestamp DESC
                    LIMIT :limit OFFSET :offset";
            
            $stmt = $this->db->prepare($sql);
            $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
            $stmt->bindValue(':offset', $offset, PDO::PARAM_INT);
            $stmt->execute();
            
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            error_log("Get activity logs error: " . $e->getMessage());
            return [];
        }
    }
    
    /**
     * Get logs by user
     */
    public function getLogsByUser($user_id, $limit = 50) {
        try {
            $sql = "SELECT * FROM activity_logs 
                    WHERE user_id = :user_id 
                    ORDER BY timestamp DESC 
                    LIMIT :limit";
            
            $stmt = $this->db->prepare($sql);
            $stmt->bindValue(':user_id', $user_id, PDO::PARAM_INT);
            $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
            $stmt->execute();
            
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            error_log("Get user logs error: " . $e->getMessage());
            return [];
        }
    }
    
    /**
     * Get logs by admin
     */
    public function getLogsByAdmin($admin_id, $limit = 50) {
        try {
            $sql = "SELECT * FROM activity_logs 
                    WHERE admin_id = :admin_id 
                    ORDER BY timestamp DESC 
                    LIMIT :limit";
            
            $stmt = $this->db->prepare($sql);
            $stmt->bindValue(':admin_id', $admin_id, PDO::PARAM_INT);
            $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
            $stmt->execute();
            
            return $stmt->fetchAll(PDO::FETCH_ASSOC);
        } catch (PDOException $e) {
            error_log("Get admin logs error: " . $e->getMessage());
            return [];
        }
    }
}
