<?php
require_once __DIR__ . '/../../../config/cors.php';
require_once __DIR__ . '/../../../config/database.php';
require_once __DIR__ . '/../../../includes/Response.class.php';
require_once __DIR__ . '/../../../includes/Auth.class.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PUT') {
    Response::error('Method not allowed', 405);
}

try {
    // Verify admin token
    $headers = getallheaders();
    $token = $headers['Authorization'] ?? '';
    $token = str_replace('Bearer ', '', $token);
    
    $auth = new Auth();
    if (!$auth->verifyAdminToken($token)) {
        Response::error('Unauthorized', 401);
    }
    
    $data = json_decode(file_get_contents('php://input'), true);
    
    if (empty($data['id'])) {
        Response::error('User ID is required', 400);
    }
    
    $db = Database::getInstance()->getConnection();
    
    // Update user table
    $updateFields = [];
    $params = ['user_id' => $data['id']];
    
    if (isset($data['email'])) {
        $updateFields[] = "email = :email";
        $params['email'] = $data['email'];
    }
    
    if (isset($data['status'])) {
        $updateFields[] = "status = :status";
        $params['status'] = strtoupper($data['status']);
    }
    
    if (isset($data['profilePicture'])) {
        $updateFields[] = "profile_picture = :profile_picture";
        $params['profile_picture'] = $data['profilePicture'];
    }
    
    if (!empty($updateFields)) {
        $query = "UPDATE users SET " . implode(', ', $updateFields) . " WHERE user_id = :user_id";
        $stmt = $db->prepare($query);
        $stmt->execute($params);
    }
    
    // Update customer or supplier details
    if (isset($data['name']) || isset($data['phone'])) {
        // Check if customer
        $checkCustomer = $db->prepare("SELECT customer_id FROM customer WHERE user_id = :user_id");
        $checkCustomer->execute(['user_id' => $data['id']]);
        $customer = $checkCustomer->fetch();
        
        if ($customer) {
            $updateCustomer = [];
            $customerParams = ['customer_id' => $customer['customer_id']];
            
            if (isset($data['name'])) {
                $updateCustomer[] = "full_name = :full_name";
                $customerParams['full_name'] = $data['name'];
            }
            
            if (isset($data['phone'])) {
                $updateCustomer[] = "phone = :phone";
                $customerParams['phone'] = $data['phone'];
            }
            
            if (!empty($updateCustomer)) {
                $query = "UPDATE customer SET " . implode(', ', $updateCustomer) . " WHERE customer_id = :customer_id";
                $stmt = $db->prepare($query);
                $stmt->execute($customerParams);
            }
        }
        
        // Check if supplier
        $checkSupplier = $db->prepare("SELECT supplier_id FROM supplier WHERE user_id = :user_id");
        $checkSupplier->execute(['user_id' => $data['id']]);
        $supplier = $checkSupplier->fetch();
        
        if ($supplier) {
            $updateSupplier = [];
            $supplierParams = ['supplier_id' => $supplier['supplier_id']];
            
            if (isset($data['name'])) {
                $updateSupplier[] = "business_name = :business_name";
                $supplierParams['business_name'] = $data['name'];
            }
            
            if (isset($data['phone'])) {
                $updateSupplier[] = "contact = :contact";
                $supplierParams['contact'] = $data['phone'];
            }
            
            if (!empty($updateSupplier)) {
                $query = "UPDATE supplier SET " . implode(', ', $updateSupplier) . " WHERE supplier_id = :supplier_id";
                $stmt = $db->prepare($query);
                $stmt->execute($supplierParams);
            }
        }
    }
    
    Response::success(['id' => $data['id']], 'User updated successfully');
    
} catch (Exception $e) {
    error_log("Failed to update user: " . $e->getMessage());
    Response::serverError('Failed to update user');
}
?>
