<?php
use PHPUnit\Framework\TestCase;

class StripeWebhookTest extends TestCase {
    const BODY = '{"id":"evt_1","type":"charge.refunded","data":{"object":{"id":"ch_1"}}}';
    
    private function sign($body, $time, $secret = 'whsec_test') {
        return "t=$time,v1=" . hash_hmac('sha256', "$time.$body", $secret);
    }
    
    public function testSignedMessageIsAccepted() {
        $this->assertSame('evt_1', StripeClient::readWebhook(self::BODY, $this->sign(self::BODY, 1000), 'whsec_test', 1010)['id']);
    }
    
    public function testChangedOldOrUnsignedMessagesAreRefused() {
        $good = $this->sign(self::BODY, 1000);
        
        $this->assertNull(StripeClient::readWebhook(str_replace('ch_1', 'ch_2', self::BODY), $good, 'whsec_test', 1010));
        $this->assertNull(StripeClient::readWebhook(self::BODY, $good, 'whsec_test', 2000));
        $this->assertNull(StripeClient::readWebhook(self::BODY, $this->sign(self::BODY, 1000, 'other'), 'whsec_test', 1010));
        $this->assertNull(StripeClient::readWebhook(self::BODY, '', 'whsec_test', 1010));
        // Without a secret in .env nothing is accepted, also not a message signed with an empty secret
        $this->assertNull(StripeClient::readWebhook(self::BODY, $this->sign(self::BODY, 1000, ''), '', 1010));
    }
}
