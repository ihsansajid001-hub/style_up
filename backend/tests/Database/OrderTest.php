<?php
class OrderTest extends DatabaseTestCase {
    private function order($customer, $items, $extra = []) {
        return OrderService::place(self::$db, $customer['user_id'], ['items' => $items, 'address_id' => $customer['address_id'], 'payment_method' => 'CASH_ON_DELIVERY'] + $extra);
    }
    
    private function stock($productId) {
        return (int)$this->value('SELECT stock_quantity FROM products WHERE product_id = ?', [$productId]);
    }
    
    private function itemStatus($orderId, $productId) {
        return $this->value('SELECT status FROM order_item WHERE order_id = ? AND product_id = ?', [$orderId, $productId]);
    }
    
    public function testChangedPriceIsIgnored() {
        $customer = $this->customer();
        $product = $this->product($this->supplier()['supplier_id'], 100, 5);
        
        $order = $this->order($customer, [['product_id' => $product, 'quantity' => 1, 'price' => 0.01]], ['total' => 0.01, 'shipping' => 0, 'discount' => 99]);
        
        $this->assertEquals(123, $order['total']);
        $stmt = self::$db->prepare('SELECT subtotal, shipping_amount, tax_amount, total_amount, currency FROM orders WHERE order_id = ?');
        $stmt->execute([$order['order_id']]);
        $this->assertEquals(['subtotal' => 100, 'shipping_amount' => 15, 'tax_amount' => 8, 'total_amount' => 123, 'currency' => 'EUR'], $stmt->fetch(PDO::FETCH_ASSOC));
        $this->assertEquals(100, $this->value('SELECT price FROM order_item WHERE order_id = ?', [$order['order_id']]));
        $this->assertSame(4, $this->stock($product));
    }
    
    public function testOversellingIsBlockedAndNothingIsSaved() {
        $customer = $this->customer();
        $supplier = $this->supplier()['supplier_id'];
        $enough = $this->product($supplier, 10, 5);
        $tooFew = $this->product($supplier, 10, 1);
        $orders = $this->value('SELECT COUNT(*) FROM orders');
        
        try {
            // Two lines for one product count together
            $this->order($customer, [['product_id' => $enough, 'quantity' => 1], ['product_id' => $tooFew, 'quantity' => 1], ['product_id' => $tooFew, 'quantity' => 1]]);
            $this->fail('The order was accepted');
        } catch (InvalidArgumentException $e) {
            $this->assertSame(5, $this->stock($enough));
            $this->assertSame(1, $this->stock($tooFew));
            $this->assertEquals($orders, $this->value('SELECT COUNT(*) FROM orders'));
        }
    }
    
    public function testHiddenProductCannotBeOrdered() {
        $product = $this->product($this->supplier()['supplier_id'], 10, 5, 'INACTIVE');
        
        $this->expectException(InvalidArgumentException::class);
        $this->order($this->customer(), [['product_id' => $product, 'quantity' => 1]]);
    }
    
    public function testAddressOfSomeoneElseIsRefused() {
        $product = $this->product($this->supplier()['supplier_id'], 10, 5);
        $customer = $this->customer();
        $customer['address_id'] = $this->customer()['address_id'];
        
        $this->expectException(InvalidArgumentException::class);
        $this->order($customer, [['product_id' => $product, 'quantity' => 1]]);
    }
    
    public function testSupplierOnlyChangesOwnItems() {
        $first = $this->supplier()['supplier_id'];
        $second = $this->supplier()['supplier_id'];
        $a = $this->product($first, 10, 5);
        $b = $this->product($second, 10, 5);
        $orderId = $this->order($this->customer(), [['product_id' => $a, 'quantity' => 1], ['product_id' => $b, 'quantity' => 2]])['order_id'];
        
        $this->assertSame('PROCESSING', OrderStatus::change(self::$db, $orderId, 'SHIPPED', $first));
        $this->assertSame('SHIPPED', $this->itemStatus($orderId, $a));
        $this->assertSame('PENDING', $this->itemStatus($orderId, $b));
        
        $this->assertSame('SHIPPED', OrderStatus::change(self::$db, $orderId, 'CANCELLED', $second));
        $this->assertSame(5, $this->stock($b));
        $this->assertSame(4, $this->stock($a));
    }
    
    public function testCancelAndReopenKeepsTheStockCorrect() {
        $product = $this->product($this->supplier()['supplier_id'], 10, 5);
        $orderId = $this->order($this->customer(), [['product_id' => $product, 'quantity' => 2]])['order_id'];
        
        OrderStatus::change(self::$db, $orderId, 'CANCELLED');
        OrderStatus::change(self::$db, $orderId, 'CANCELLED');
        $this->assertSame(5, $this->stock($product));
        
        OrderStatus::change(self::$db, $orderId, 'PENDING');
        $this->assertSame(3, $this->stock($product));
    }
}
