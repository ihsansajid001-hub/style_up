<?php
/**
 * "Forgot password?" for customers and suppliers.
 * Admins get a new password with database/create-admin.php.
 */
class PasswordReset {
    const VALID_MINUTES = 30;
    const EMAILS_PER_HOUR = 3;
    const MIN_LENGTH = 8;
    
    /**
     * Returns the secret for the link, or null when no email should be sent:
     * unknown or blocked account, or too many requests.
     */
    public static function request($db, $email) {
        $stmt = $db->prepare("SELECT user_id FROM users WHERE email = :email AND status = 'ACTIVE'");
        $stmt->execute(['email' => $email]);
        $userId = $stmt->fetchColumn();
        
        if (!$userId) {
            return null;
        }
        
        $db->exec("DELETE FROM password_reset WHERE created_at < DATE_SUB(NOW(), INTERVAL 1 DAY)");
        
        $stmt = $db->prepare("SELECT COUNT(*) FROM password_reset WHERE user_id = :user_id AND created_at > DATE_SUB(NOW(), INTERVAL 1 HOUR)");
        $stmt->execute(['user_id' => $userId]);
        if ($stmt->fetchColumn() >= self::EMAILS_PER_HOUR) {
            return null;
        }
        
        $token = bin2hex(random_bytes(32));
        $db->prepare("INSERT INTO password_reset (user_id, token_hash, created_at) VALUES (:user_id, :token_hash, NOW())")
            ->execute(['user_id' => $userId, 'token_hash' => hash('sha256', $token)]);
        
        return $token;
    }
    
    /**
     * Sets the new password, ends all logins and all open links of this user.
     * Returns the user id. Throws InvalidArgumentException with a message for the user.
     */
    public static function finish($db, $token, $password) {
        if (strlen($password) < self::MIN_LENGTH) {
            throw new InvalidArgumentException('Password must be at least ' . self::MIN_LENGTH . ' characters');
        }
        
        $db->beginTransaction();
        
        try {
            $stmt = $db->prepare("SELECT r.user_id FROM password_reset r INNER JOIN users u ON r.user_id = u.user_id
                                  WHERE r.token_hash = :token_hash AND r.used_at IS NULL AND u.status = 'ACTIVE'
                                  AND r.created_at > DATE_SUB(NOW(), INTERVAL " . self::VALID_MINUTES . " MINUTE) FOR UPDATE");
            $stmt->execute(['token_hash' => hash('sha256', $token)]);
            $userId = $stmt->fetchColumn();
            $stmt->closeCursor();
            
            if (!$userId) {
                throw new InvalidArgumentException('This link is no longer valid, please request a new one');
            }
            
            $db->prepare("UPDATE users SET password = :password, token_version = token_version + 1 WHERE user_id = :user_id")
                ->execute(['password' => password_hash($password, PASSWORD_DEFAULT), 'user_id' => $userId]);
            $db->prepare("UPDATE password_reset SET used_at = NOW() WHERE user_id = :user_id AND used_at IS NULL")
                ->execute(['user_id' => $userId]);
            $db->commit();
        } catch (Throwable $e) {
            $db->rollBack();
            throw $e;
        }
        
        return $userId;
    }
}
