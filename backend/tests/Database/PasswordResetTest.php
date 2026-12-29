<?php
class PasswordResetTest extends DatabaseTestCase {
    private function email($userId) {
        return $this->value('SELECT email FROM users WHERE user_id = ?', [$userId]);
    }
    
    private function assertRefused($token, $password = 'new-password') {
        try {
            PasswordReset::finish(self::$db, $token, $password);
        } catch (InvalidArgumentException $e) {
            $this->assertNotSame('', $e->getMessage());
            return;
        }
        $this->fail('The link was accepted');
    }
    
    public function testNewPasswordWorksAndOldLoginsStop() {
        $auth = new Auth();
        $userId = $this->customer()['user_id'];
        $login = $auth->generateToken($userId);
        $first = PasswordReset::request(self::$db, $this->email($userId));
        $second = PasswordReset::request(self::$db, $this->email($userId));
        
        $this->assertEquals($userId, PasswordReset::finish(self::$db, $second, 'new-password'));
        
        $this->assertSame(true, password_verify('new-password', $this->value('SELECT password FROM users WHERE user_id = ?', [$userId])));
        $this->assertFalse($auth->verifyToken($login));
        $this->assertNotSame(false, $auth->verifyToken($auth->generateToken($userId)));
        $this->assertRefused($second);
        $this->assertRefused($first);
    }
    
    public function testSecretIsNotStored() {
        $token = PasswordReset::request(self::$db, $this->email($this->customer()['user_id']));
        
        $this->assertEquals(0, $this->value('SELECT COUNT(*) FROM password_reset WHERE token_hash = ?', [$token]));
        $this->assertEquals(1, $this->value('SELECT COUNT(*) FROM password_reset WHERE token_hash = ?', [hash('sha256', $token)]));
    }
    
    public function testOldWrongAndShortAreRefused() {
        $token = PasswordReset::request(self::$db, $this->email($this->customer()['user_id']));
        
        $this->assertRefused('');
        $this->assertRefused(str_repeat('a', 64));
        $this->assertRefused($token, 'short');
        self::$db->prepare('UPDATE password_reset SET created_at = DATE_SUB(NOW(), INTERVAL 31 MINUTE) WHERE token_hash = ?')->execute([hash('sha256', $token)]);
        $this->assertRefused($token);
    }
    
    public function testNoEmailForUnknownOrBlockedAccountsOrTooManyRequests() {
        $this->assertNull(PasswordReset::request(self::$db, 'nobody@test.test'));
        
        $email = $this->email($this->customer()['user_id']);
        for ($i = 0; $i < PasswordReset::EMAILS_PER_HOUR; $i++) {
            $this->assertNotSame(null, PasswordReset::request(self::$db, $email));
        }
        $this->assertNull(PasswordReset::request(self::$db, $email));
        
        $userId = $this->customer()['user_id'];
        self::$db->prepare("UPDATE users SET status = 'INACTIVE' WHERE user_id = ?")->execute([$userId]);
        $this->assertNull(PasswordReset::request(self::$db, $this->email($userId)));
    }
}
