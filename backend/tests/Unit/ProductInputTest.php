<?php
use PHPUnit\Framework\TestCase;

class ProductInputTest extends TestCase {
    public function testAcceptsAValidProduct() {
        ProductInput::check(['name' => 'Vase', 'price' => '19.99', 'quantity' => 0, 'discountPercentage' => 10, 'status' => 'out-of-stock']);
        $this->assertSame('OUT_OF_STOCK', ProductInput::status('out-of-stock'));
    }
    
    public function testRefusesWrongValues() {
        $wrong = [['name' => ' '], ['price' => 0], ['price' => -5], ['price' => 'abc'], ['quantity' => -1], ['quantity' => 1.5],
                  ['discountPercentage' => 100], ['status' => 'DELETED']];
        
        foreach ($wrong as $data) {
            try {
                ProductInput::check($data);
                $this->fail('Accepted: ' . json_encode($data));
            } catch (InvalidArgumentException $e) {
                $this->assertNotSame('', $e->getMessage());
            }
        }
    }
    
    public function testOptionsBecomeAList() {
        $this->assertSame('Red, Blue', ProductInput::options([' Red', '', 'Blue']));
        $this->assertNull(ProductInput::options([]));
    }
}
