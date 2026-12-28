<?php
use PHPUnit\Framework\TestCase;

class OrderPricingTest extends TestCase {
    public function testShippingIsAddedUpToOneHundred() {
        $amounts = OrderPricing::calculate([['price' => 50, 'quantity' => 2]]);
        
        $this->assertEquals(['subtotal' => 100, 'discount' => 0, 'shipping' => 15, 'tax' => 8, 'total' => 123, 'currency' => 'USD'], $amounts);
    }
    
    public function testShippingIsFreeAboveOneHundred() {
        $amounts = OrderPricing::calculate([['price' => '100.01', 'quantity' => 1]]);
        
        $this->assertEquals(0, $amounts['shipping']);
        $this->assertEquals(108.01, $amounts['total']);
    }
    
    public function testAmountsAreRoundedToCents() {
        $amounts = OrderPricing::calculate([['price' => 0.1, 'quantity' => 3], ['price' => 19.99, 'quantity' => 3]]);
        
        $this->assertEquals(60.27, $amounts['subtotal']);
        $this->assertEquals(4.82, $amounts['tax']);
        $this->assertEquals(80.09, $amounts['total']);
    }
}
