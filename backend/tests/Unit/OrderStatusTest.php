<?php
use PHPUnit\Framework\TestCase;

class OrderStatusTest extends TestCase {
    public function testOneOrderStatusForSeveralItems() {
        $this->assertSame('PENDING', OrderStatus::combine(['PENDING', 'PENDING']));
        $this->assertSame('PROCESSING', OrderStatus::combine(['PENDING', 'SHIPPED']));
        $this->assertSame('SHIPPED', OrderStatus::combine(['SHIPPED', 'DELIVERED']));
        $this->assertSame('DELIVERED', OrderStatus::combine(['CANCELLED', 'DELIVERED']));
        $this->assertSame('CANCELLED', OrderStatus::combine(['CANCELLED', 'CANCELLED']));
        $this->assertSame('REFUNDED', OrderStatus::combine(['CANCELLED', 'REFUNDED']));
        $this->assertNull(OrderStatus::combine([]));
    }
}
