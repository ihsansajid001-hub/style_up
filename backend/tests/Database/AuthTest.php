<?php
class AuthTest extends DatabaseTestCase {
    public function testCustomerIsNotAnAdmin() {
        $auth = new Auth();
        $token = $auth->generateToken($this->customer()['user_id']);
        
        $this->assertSame('CUSTOMER', $auth->verifyToken($token)['role']);
        $this->assertFalse($auth->verifyAdminToken($token));
    }
    
    public function testChangedTokenIsRefused() {
        $auth = new Auth();
        [, $signature] = explode('.', $auth->generateToken($this->customer()['user_id']));
        $payload = base64_encode(json_encode(['type' => 'admin', 'admin_id' => 1, 'expires_at' => time() + 1000]));
        
        $this->assertFalse($auth->verifyToken("$payload.$signature"));
        $this->assertFalse($auth->verifyToken(''));
    }
    
    public function testDeactivatedAccountIsRefusedAtOnce() {
        $auth = new Auth();
        $userId = $this->customer()['user_id'];
        $token = $auth->generateToken($userId);
        self::$db->prepare("UPDATE users SET status = 'INACTIVE' WHERE user_id = ?")->execute([$userId]);
        
        $this->assertFalse($auth->verifyToken($token));
    }
}
