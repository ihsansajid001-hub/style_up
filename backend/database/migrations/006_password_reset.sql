-- One row per reset email. Only a hash of the secret link is stored.
CREATE TABLE IF NOT EXISTS password_reset (
    reset_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token_hash CHAR(64) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    used_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Part of every login token. Raising it logs the user out everywhere.
ALTER TABLE users ADD COLUMN token_version INT NOT NULL DEFAULT 0;
