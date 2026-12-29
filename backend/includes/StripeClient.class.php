<?php
/**
 * Talks to Stripe. Test keys only: this shop is not ready to take real money.
 */
class StripeClient {
    const VERSION = '2026-12-16.endive';
    
    public static function isConfigured() {
        return (bool)preg_match('/^(sk|rk)_test_\w+$/', (string)Env::get('STRIPE_SECRET_KEY', ''));
    }
    
    /**
     * Returns Stripe's answer. Throws a StripeException when Stripe refuses or cannot be reached.
     * With the same $idempotencyKey Stripe does the work only once, however often we ask.
     */
    public static function request($method, $path, $params = [], $idempotencyKey = null) {
        if (!self::isConfigured()) {
            throw new StripeException('STRIPE_SECRET_KEY is missing or is not a test key');
        }
        
        $headers = [
            'Authorization: Bearer ' . Env::get('STRIPE_SECRET_KEY'),
            'Stripe-Version: ' . self::VERSION,
            'Content-Type: application/x-www-form-urlencoded'
        ];
        if ($idempotencyKey) {
            $headers[] = 'Idempotency-Key: ' . $idempotencyKey;
        }
        
        // STRIPE_API_BASE only exists for the tests
        $stream = @fopen(Env::get('STRIPE_API_BASE', 'https://api.stripe.com') . '/v1/' . $path, 'r', false, stream_context_create(['http' => [
            'method' => $method,
            'header' => $headers,
            'content' => http_build_query($params),
            'timeout' => 20,
            'ignore_errors' => true,
            'follow_location' => 0
        ]]));
        $answer = $stream ? json_decode((string)stream_get_contents($stream), true) : null;
        if ($stream) {
            fclose($stream);
        }
        
        if (!is_array($answer)) {
            throw new StripeException('Stripe could not be reached');
        }
        if (isset($answer['error'])) {
            throw new StripeException($answer['error']['message'] ?? 'Stripe refused the request', $answer['error']['code'] ?? '');
        }
        return $answer;
    }
    
    /**
     * Returns the message Stripe sent, or null when it was not signed by Stripe in the last 5 minutes.
     */
    public static function readWebhook($body, $signature, $secret, $now = null) {
        $time = null;
        $signatures = [];
        foreach (explode(',', (string)$signature) as $part) {
            [$name, $value] = array_pad(explode('=', trim($part), 2), 2, '');
            if ($name === 't') {
                $time = $value;
            } elseif ($name === 'v1') {
                $signatures[] = $value;
            }
        }
        
        if ((string)$secret === '' || !ctype_digit((string)$time) || abs(($now ?? time()) - (int)$time) > 300) {
            return null;
        }
        
        $expected = hash_hmac('sha256', "$time.$body", $secret);
        foreach ($signatures as $value) {
            if (hash_equals($expected, $value)) {
                $event = json_decode($body, true);
                return is_array($event) && isset($event['id'], $event['type'], $event['data']['object']) ? $event : null;
            }
        }
        return null;
    }
}

class StripeException extends RuntimeException {
    public $stripeCode;
    
    public function __construct($message, $stripeCode = '') {
        parent::__construct($message);
        $this->stripeCode = $stripeCode;
    }
}
