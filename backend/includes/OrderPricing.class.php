<?php
/**
 * The only place where order amounts are calculated.
 * frontend/lib/pricing.ts shows the same figures before the order is placed.
 */
class OrderPricing {
    const CURRENCY = 'EUR';
    const FREE_SHIPPING_ABOVE = 100;
    const SHIPPING = 15;
    const TAX_RATE = 0.08;
    
    /**
     * $lines: [['price' => 10.00, 'quantity' => 2], ...] with prices from the database
     */
    public static function calculate($lines) {
        $subtotal = 0;
        foreach ($lines as $line) {
            $subtotal += round($line['price'] * $line['quantity'], 2);
        }
        
        $subtotal = round($subtotal, 2);
        $shipping = $subtotal > self::FREE_SHIPPING_ABOVE ? 0 : self::SHIPPING;
        $tax = round($subtotal * self::TAX_RATE, 2);
        
        return [
            'subtotal' => $subtotal,
            'discount' => 0,
            'shipping' => $shipping,
            'tax' => $tax,
            'total' => round($subtotal + $shipping + $tax, 2),
            'currency' => self::CURRENCY
        ];
    }
}
