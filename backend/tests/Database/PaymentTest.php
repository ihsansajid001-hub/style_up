<?php
class PaymentTest extends DatabaseTestCase {
    private $product;
    
    private function unpaidOrder() {
        $this->product = $this->product($this->supplier()['supplier_id'], 100, 5);
        $order = OrderService::place(self::$db, null, [
            'payment_method' => 'STRIPE',
            'items' => [['product_id' => $this->product, 'quantity' => 2]],
            'guest' => ['name' => 'Guest', 'email' => bin2hex(random_bytes(6)) . '@Test.test'],
            'address' => ['address_line' => 'Street 1', 'city' => 'Ghent', 'postal_code' => '9000', 'country' => 'Belgium']
        ]);
        return $order + ['session' => 'cs_test_' . $order['order_number']];
    }
    
    private function stripeSays($order, $changes = []) {
        Payments::apply(self::$db, $changes + [
            'id' => $order['session'], 'client_reference_id' => $order['order_number'], 'status' => 'complete', 'payment_status' => 'paid',
            'amount_total' => 21600, 'currency' => 'eur', 'payment_intent' => 'pi_' . $order['order_number']
        ]);
    }
    
    private function stock() {
        return (int)$this->value('SELECT stock_quantity FROM products WHERE product_id = ?', [$this->product]);
    }
    
    private function status($order) {
        return $this->value('SELECT o.status || \' \' || p.payment_status FROM orders o INNER JOIN payment p ON p.order_id = o.order_id WHERE o.order_id = ?', [$order['order_id']]);
    }
    
    public function testOrderIsPaidOnceWhenStripeSaysSo() {
        $order = $this->unpaidOrder();
        $this->assertSame('UNPAID PENDING', $this->status($order));
        $this->assertEquals(0, $this->value('SELECT COUNT(*) FROM notifications WHERE order_id = ?', [$order['order_id']]));
        
        $this->stripeSays($order);
        $this->stripeSays($order);
        
        $this->assertSame('PENDING COMPLETED', $this->status($order));
        $this->assertSame(3, $this->stock());
        // The supplier hears about it once, a guest has no account
        $this->assertEquals(1, $this->value('SELECT COUNT(*) FROM notifications WHERE order_id = ?', [$order['order_id']]));
    }
    
    public function testExpiredPaymentPageFreesTheProducts() {
        $order = $this->unpaidOrder();
        $this->assertSame(3, $this->stock());
        
        $this->stripeSays($order, ['status' => 'expired', 'payment_status' => 'unpaid']);
        $this->stripeSays($order, ['status' => 'expired', 'payment_status' => 'unpaid']);
        
        $this->assertSame('CANCELLED FAILED', $this->status($order));
        $this->assertSame(5, $this->stock());
    }
    
    public function testWrongAmountIsNotAccepted() {
        $order = $this->unpaidOrder();
        $this->stripeSays($order, ['amount_total' => 1]);
        $this->assertSame('UNPAID PENDING', $this->status($order));
    }
    
    public function testUnpaidOrderCannotBeShipped() {
        $order = $this->unpaidOrder();
        $this->expectException(InvalidArgumentException::class);
        OrderStatus::change(self::$db, $order['order_id'], 'SHIPPED');
    }
    
    public function testRefundInStripePutsUnsentProductsBack() {
        $order = $this->unpaidOrder();
        $this->stripeSays($order);
        Payments::refundedAtStripe(self::$db, ['payment_intent' => 'pi_' . $order['order_number'], 'refunded' => true]);
        
        $this->assertSame('REFUNDED REFUNDED', $this->status($order));
        $this->assertSame(5, $this->stock());
        $this->expectException(InvalidArgumentException::class);
        OrderStatus::change(self::$db, $order['order_id'], 'PENDING');
    }
}
