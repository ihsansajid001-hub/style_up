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
     * $userId is null for a guest, who fills in a name, email and address instead.
     */
    public static function place($db, $userId, $input) {
        $quantities = self::quantities($input['items'] ?? null);
        
        $method = $input['payment_method'] ?? null;
        if (!in_array($method, ['STRIPE', 'CASH_ON_DELIVERY'], true)) {
            throw new InvalidArgumentException('Please choose how you want to pay');
        }
        $contact = $userId ? self::customer($db, $userId) : self::guest($db, $input);
        
        $db->beginTransaction();
        
        try {
            $addressId = $userId ? self::address($db, $userId, $input) : null;
            $address = $userId ? self::savedAddress($db, $addressId) : self::newAddress($input['address'] ?? null);
            $products = self::reserveStock($db, $quantities);
            $amounts = OrderPricing::calculate($products);
            $orderNumber = 'ORD-' . date('Y') . '-' . strtoupper(bin2hex(random_bytes(4)));
            
            // The shop has one shipping method until delivery zones are added
            $stmt = $db->prepare("
                INSERT INTO orders (order_number, customer_id, contact_name, contact_email, contact_phone,
                                    address_id, address_line, city, state, postal_code, country, status, subtotal, discount_amount,
                                    shipping_amount, tax_amount, total_amount, currency, shipping_method, order_date, created_at)
                VALUES (:order_number, :customer_id, :name, :email, :phone,
                        :address_id, :address_line, :city, :state, :postal_code, :country, :status, :subtotal, :discount,
                        :shipping, :tax, :total, :currency, 'Standard Shipping', NOW(), NOW())
            ");
            $status = $method === 'STRIPE' ? 'UNPAID' : 'PENDING';
            $stmt->execute($amounts + $contact + $address + [
                'order_number' => $orderNumber,
                'status' => $status,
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
            
            // The payment is not opened at Stripe yet, but its products are already kept aside for this long
            $db->prepare("INSERT INTO payment (order_id, method, subtotal, payment_status, expires_at)
                          VALUES (:order_id, :method, :total, 'PENDING', " . ($method === 'STRIPE' ? "NOW() + INTERVAL '35 minutes'" : 'NULL') . ")")
               ->execute(['order_id' => $orderId, 'method' => $method, 'total' => $amounts['total']]);
            
            // Suppliers hear about it once it is paid
            if ($method !== 'STRIPE') {
                self::notifyPlaced($db, $orderId);
            }
            $db->commit();
        } catch (Throwable $e) {
            $db->rollBack();
            throw $e;
        }
        
        return ['order_id' => $orderId, 'order_number' => $orderNumber, 'status' => $status, 'email' => $contact['email']] + $amounts;
    }
    
    private static function customer($db, $userId) {
        $stmt = $db->prepare("SELECT customer_id, full_name as name, email, phone FROM customer WHERE user_id = :user_id");
        $stmt->execute(['user_id' => $userId]);
        $customer = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$customer) {
            throw new InvalidArgumentException('Customer profile not found');
        }
        return $customer;
    }
    
    private static function guest($db, $input) {
        $text = function ($field, $max) use ($input) {
            $value = $input['guest'][$field] ?? '';
            $value = is_string($value) ? trim($value) : '';
            return strlen($value) > $max ? '' : $value;
        };
        $email = strtolower($text('email', 254));
        
        if ($text('name', 100) === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException('Your name and a valid email address are required');
        }
        
        // Nobody can keep products aside with one address again and again
        $stmt = $db->prepare("SELECT COUNT(*) FROM orders WHERE contact_email = :email AND customer_id IS NULL AND status IN ('UNPAID', 'PENDING')");
        $stmt->execute(['email' => $email]);
        if ($stmt->fetchColumn() >= 5) {
            throw new InvalidArgumentException('There are already several open orders for this email address');
        }
        
        return ['customer_id' => null, 'name' => $text('name', 100), 'email' => $email, 'phone' => $text('phone', 20) ?: null];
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
            $address = self::newAddress($input['address']);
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
    
    private static function newAddress($input) {
        $address = [];
        foreach (['address_line' => 255, 'city' => 100, 'state' => 100, 'postal_code' => 20, 'country' => 100] as $field => $max) {
            $value = is_array($input) ? ($input[$field] ?? '') : '';
            $address[$field] = is_string($value) ? trim($value) : '';
            if (strlen($address[$field]) > $max) {
                throw new InvalidArgumentException('Part of the address is too long');
            }
        }
        if ($address['address_line'] === '' || $address['city'] === '' || $address['postal_code'] === '' || $address['country'] === '') {
            throw new InvalidArgumentException('Street, city, postal code and country are required');
        }
        return $address;
    }
    
    private static function savedAddress($db, $addressId) {
        $stmt = $db->prepare("SELECT address_line, city, state, postal_code, country FROM address WHERE address_id = :address_id");
        $stmt->execute(['address_id' => $addressId]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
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
    
    /**
     * Tells the suppliers and the customer about a new order. Guests have no account to notify.
     */
    public static function notifyPlaced($db, $orderId) {
        $db->prepare("INSERT INTO notifications (user_id, notification_type, title, message, order_id, is_read, created_at)
                      SELECT DISTINCT s.user_id, 'ORDER_PLACED', 'New Order Received',
                             'New order #' || o.order_number || ' has been placed with your products!', o.order_id, 0, NOW()::timestamp(0)
                      FROM orders o
                      INNER JOIN order_item oi ON oi.order_id = o.order_id
                      INNER JOIN products p ON p.product_id = oi.product_id
                      INNER JOIN supplier s ON s.supplier_id = p.supplier_id
                      WHERE o.order_id = :order_id")->execute(['order_id' => $orderId]);
        
        $db->prepare("INSERT INTO notifications (user_id, notification_type, title, message, order_id, is_read, created_at)
                      SELECT c.user_id, 'ORDER_PLACED', 'Order Placed Successfully',
                             'Your order #' || o.order_number || ' has been placed successfully!', o.order_id, 0, NOW()
                      FROM orders o INNER JOIN customer c ON c.customer_id = o.customer_id
                      WHERE o.order_id = :order_id")->execute(['order_id' => $orderId]);
    }
}
