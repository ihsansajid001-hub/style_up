<?php
require_once __DIR__ . '/OrderPricing.class.php';

/**
 * Places orders. The browser only says which products, how many and which address:
 * names, prices, shipping, tax and totals all come from the server.
 */
class OrderService {
    /**
     * Returns the saved order. Throws InvalidArgumentException with a message for the
     * customer when the order is not possible; nothing is saved in that case.
     */
    public static function place($db, $userId, $input) {
        $quantities = self::quantities($input['items'] ?? null);
        
        $stmt = $db->prepare("SELECT customer_id FROM customer WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $userId]);
        $customerId = $stmt->fetchColumn();
        
        if (!$customerId) {
            throw new InvalidArgumentException('Customer profile not found');
        }
        
        $db->beginTransaction();
        
        try {
            $addressId = self::address($db, $userId, $input);
            $products = self::reserveStock($db, $quantities);
            $amounts = OrderPricing::calculate($products);
            $orderNumber = 'ORD-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(4)));
            
            // The shop has one shipping method until delivery zones are added
            $stmt = $db->prepare("
                INSERT INTO orders (order_number, customer_id, address_id, status, subtotal, discount_amount,
                                    shipping_amount, tax_amount, total_amount, currency, shipping_method, order_date, created_at)
                VALUES (:order_number, :customer_id, :address_id, 'PENDING', :subtotal, :discount,
                        :shipping, :tax, :total, :currency, 'Standard Shipping', NOW(), NOW())
            ");
            $stmt->execute($amounts + [
                'order_number' => $orderNumber,
                'customer_id' => $customerId,
                'address_id' => $addressId
            ]);
            $orderId = $db->lastInsertId();
            
            $stmt = $db->prepare("INSERT INTO order_item (order_id, product_id, product_name, quantity, price, status)
                                  VALUES (:order_id, :product_id, :product_name, :quantity, :price, 'PENDING')");
            foreach ($products as $product) {
                $stmt->execute([
                    'order_id' => $orderId,
                    'product_id' => $product['product_id'],
                    'product_name' => $product['product_name'],
                    'quantity' => $product['quantity'],
                    'price' => $product['price']
                ]);
            }
            
            self::notify($db, $orderId, $orderNumber, $userId, array_unique(array_column($products, 'supplier_id')));
            $db->commit();
        } catch (Throwable $e) {
            $db->rollBack();
            throw $e;
        }
        
        return ['order_id' => $orderId, 'order_number' => $orderNumber, 'status' => 'PENDING'] + $amounts;
    }
    
    /**
     * Checks the submitted items and adds up lines for the same product: [product_id => quantity]
     */
    private static function quantities($items) {
        if (empty($items) || !is_array($items)) {
            throw new InvalidArgumentException('Order items are required');
        }
        
        $quantities = [];
        foreach ($items as $item) {
            $productId = filter_var($item['product_id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
            $quantity = filter_var($item['quantity'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 1000]]);
            
            if (!$productId || !$quantity) {
                throw new InvalidArgumentException('Each item needs a valid product and quantity');
            }
            $quantities[$productId] = ($quantities[$productId] ?? 0) + $quantity;
        }
        
        ksort($quantities); // Same locking order for every request, avoids deadlocks
        return $quantities;
    }
    
    /**
     * A saved address of this customer, a new one, or their default. Never a made-up one.
     */
    private static function address($db, $userId, $input) {
        if (!empty($input['address_id'])) {
            $stmt = $db->prepare("SELECT address_id FROM address WHERE address_id = :address_id AND user_id = :user_id");
            $stmt->execute(['address_id' => $input['address_id'], 'user_id' => $userId]);
            $addressId = $stmt->fetchColumn();
            
            if (!$addressId) {
                throw new InvalidArgumentException('Invalid address ID');
            }
            return $addressId;
        }
        
        if (!empty($input['address'])) {
            $address = [];
            foreach (['address_line', 'city', 'state', 'postal_code', 'country'] as $field) {
                $value = $input['address'][$field] ?? '';
                $address[$field] = is_string($value) ? trim($value) : '';
            }
            if ($address['address_line'] === '' || $address['city'] === '' || $address['postal_code'] === '' || $address['country'] === '') {
                throw new InvalidArgumentException('Street, city, postal code and country are required');
            }
            
            $stmt = $db->prepare("INSERT INTO address (user_id, address_line, city, state, postal_code, country, is_default)
                                  VALUES (:user_id, :address_line, :city, :state, :postal_code, :country, 0)");
            $stmt->execute($address + ['user_id' => $userId]);
            return $db->lastInsertId();
        }
        
        $stmt = $db->prepare("SELECT address_id FROM address WHERE user_id = :user_id AND is_default = 1 LIMIT 1");
        $stmt->execute(['user_id' => $userId]);
        $addressId = $stmt->fetchColumn();
        
        if (!$addressId) {
            throw new InvalidArgumentException('Please choose a delivery address');
        }
        return $addressId;
    }
    
    /**
     * Locks the products, checks the stock and takes it out.
     */
    private static function reserveStock($db, $quantities) {
        $select = $db->prepare("SELECT product_id, product_name, price, stock_quantity, supplier_id FROM products
                                WHERE product_id = :product_id AND status = 'ACTIVE' AND approval_status = 'APPROVED'
                                FOR UPDATE");
        $update = $db->prepare("UPDATE products SET stock_quantity = stock_quantity - :quantity,
                                sales_count = sales_count + :sold WHERE product_id = :product_id");
        $products = [];
        
        foreach ($quantities as $productId => $quantity) {
            $select->execute(['product_id' => $productId]);
            $product = $select->fetch(PDO::FETCH_ASSOC);
            $select->closeCursor();
            
            if (!$product) {
                throw new InvalidArgumentException('A product in your cart is no longer available');
            }
            if ($product['stock_quantity'] < $quantity) {
                throw new InvalidArgumentException("Only {$product['stock_quantity']} of \"{$product['product_name']}\" left in stock");
            }
            
            $update->execute(['quantity' => $quantity, 'sold' => $quantity, 'product_id' => $productId]);
            $products[] = $product + ['quantity' => $quantity];
        }
        
        return $products;
    }
    
    private static function notify($db, $orderId, $orderNumber, $userId, $supplierIds) {
        $insert = $db->prepare("INSERT INTO notifications (user_id, notification_type, title, message, order_id, is_read, created_at)
                                VALUES (:user_id, 'ORDER_PLACED', :title, :message, :order_id, 0, NOW())");
        $supplier = $db->prepare("SELECT user_id FROM supplier WHERE supplier_id = :supplier_id");
        
        foreach ($supplierIds as $supplierId) {
            $supplier->execute(['supplier_id' => $supplierId]);
            $insert->execute([
                'user_id' => $supplier->fetchColumn(),
                'title' => 'New Order Received',
                'message' => "New order #$orderNumber has been placed with your products!",
                'order_id' => $orderId
            ]);
        }
        
        $insert->execute([
            'user_id' => $userId,
            'title' => 'Order Placed Successfully',
            'message' => "Your order #$orderNumber has been placed successfully!",
            'order_id' => $orderId
        ]);
    }
}
