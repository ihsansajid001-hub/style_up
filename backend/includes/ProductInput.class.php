<?php
/**
 * Checks product fields sent by admins and suppliers. Only fields that are present are checked.
 */
class ProductInput {
    const STATUSES = ['ACTIVE', 'INACTIVE', 'OUT_OF_STOCK'];
    
    public static function check($data) {
        if (isset($data['name']) && (!is_string($data['name']) || trim($data['name']) === '' || strlen($data['name']) > 255)) {
            throw new InvalidArgumentException('Please enter a product name');
        }
        if (isset($data['price']) && (!is_numeric($data['price']) || $data['price'] <= 0 || $data['price'] > 99999999)) {
            throw new InvalidArgumentException('Price must be more than 0');
        }
        
        $stock = $data['quantity'] ?? $data['stock'] ?? null;
        if ($stock !== null && filter_var($stock, FILTER_VALIDATE_INT, ['options' => ['min_range' => 0]]) === false) {
            throw new InvalidArgumentException('Stock must be a whole number, 0 or more');
        }
        
        $discount = $data['discountPercentage'] ?? null;
        if ($discount !== null && $discount !== '' && (!is_numeric($discount) || $discount < 0 || $discount >= 100)) {
            throw new InvalidArgumentException('Discount must be between 0 and 99');
        }
        
        // The admin and supplier screens write out-of-stock
        if (isset($data['status']) && !in_array(self::status($data['status']), self::STATUSES, true)) {
            throw new InvalidArgumentException('Invalid product status');
        }
    }
    
    public static function status($status) {
        return str_replace('-', '_', strtoupper((string)$status));
    }
    
    /**
     * Colours and sizes are stored as a comma separated list
     */
    public static function options($values) {
        if (!is_array($values)) {
            return null;
        }
        $list = implode(', ', array_filter(array_map('trim', array_filter($values, 'is_string'))));
        if (strlen($list) > 255) {
            throw new InvalidArgumentException('Too many colours or sizes');
        }
        return $list === '' ? null : $list;
    }
}
