<?php
require_once __DIR__ . '/Env.class.php';

/**
 * Sends plain text emails through the SMTP server from the MAIL_ settings in .env.
 */
class Mailer {
    const TIMEOUT = 10;
    
    private $socket;
    
    public static function isConfigured() {
        return Env::get('MAIL_HOST', '') !== '' && Env::get('MAIL_FROM', '') !== '';
    }
    
    /**
     * Throws RuntimeException when the server does not accept the email.
     */
    public static function send($to, $subject, $text) {
        (new self())->deliver($to, self::message($to, $subject, $text));
    }
    
    public static function message($to, $subject, $text) {
        foreach ([$to, Env::get('MAIL_FROM', '')] as $address) {
            if (!filter_var($address, FILTER_VALIDATE_EMAIL)) {
                throw new RuntimeException('Invalid email address');
            }
        }
        
        return implode("\r\n", [
            'Date: ' . date('r'),
            'From: Style Up <' . Env::get('MAIL_FROM') . '>',
            "To: <$to>",
            'Subject: =?UTF-8?B?' . base64_encode($subject) . '?=',
            'Message-ID: <' . bin2hex(random_bytes(16)) . '@' . substr(strrchr(Env::get('MAIL_FROM'), '@'), 1) . '>',
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: base64',
            '',
            rtrim(chunk_split(base64_encode($text)))
        ]);
    }
    
    private function deliver($to, $message) {
        $host = Env::get('MAIL_HOST');
        $security = Env::get('MAIL_SECURITY', 'starttls');
        $address = ($security === 'tls' ? 'tls://' : 'tcp://') . $host . ':' . Env::get('MAIL_PORT', '587');
        
        $this->socket = @stream_socket_client($address, $errno, $error, self::TIMEOUT);
        if (!$this->socket) {
            throw new RuntimeException("Cannot reach the mail server: $error");
        }
        stream_set_timeout($this->socket, self::TIMEOUT);
        
        try {
            $this->expect(220);
            $this->command('EHLO styleup', 250);
            
            if ($security === 'starttls') {
                $this->command('STARTTLS', 220);
                // Also checks the certificate. Never goes on without encryption.
                stream_context_set_option($this->socket, 'ssl', 'peer_name', $host);
                if (!@stream_socket_enable_crypto($this->socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                    throw new RuntimeException('The mail server has no valid certificate');
                }
                $this->command('EHLO styleup', 250);
            }
            
            if (Env::get('MAIL_USER', '') !== '') {
                $this->command('AUTH LOGIN', 334);
                $this->command(base64_encode(Env::get('MAIL_USER')), 334);
                $this->command(base64_encode(Env::get('MAIL_PASS', '')), 235);
            }
            
            $this->command('MAIL FROM:<' . Env::get('MAIL_FROM') . '>', 250);
            $this->command("RCPT TO:<$to>", 250);
            $this->command('DATA', 354);
            $this->command("$message\r\n.", 250);
            fwrite($this->socket, "QUIT\r\n");
        } finally {
            fclose($this->socket);
        }
    }
    
    private function command($line, $code) {
        fwrite($this->socket, "$line\r\n");
        $this->expect($code);
    }
    
    private function expect($code) {
        do {
            $line = fgets($this->socket, 1024);
        } while ($line !== false && substr($line, 3, 1) === '-'); // "250-" means more lines follow
        
        if ((int)$line !== $code) {
            throw new RuntimeException('The mail server answered: ' . trim((string)$line));
        }
    }
}
