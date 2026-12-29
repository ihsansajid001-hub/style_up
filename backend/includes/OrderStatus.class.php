<?php
/**
 * Changes the status of order items, keeps the order's own status in step with them,
 * and keeps product stock and sales count correct.
 */
class OrderStatus {
    const ALL = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'REFUNDED'];
    const CLOSED = ['CANCELLED', 'REFUNDED'];
    
    /**
     * Call inside a transaction. Returns the new status of the whole order.
     *
     * With a $supplierId only that supplier's items change.
     * Without one (admin) all items change, except items that were already cancelled or refunded
     * while others are still open. If everything is closed, the whole order is reopened.
     *
     * Cancelling puts the products back in stock, reopening takes them out again.
     * Throws InvalidArgumentException when the change is not possible.
     */
    public static function change($db, $orderId, $newStatus, $supplierId = null) {
        if (!in_array($newStatus, self::ALL, true)) {
            throw new InvalidArgumentException('Invalid status');
        }
        
        $current = self::lock($db, $orderId);
        if ($current === 'UNPAID') {
            throw new InvalidArgumentException('This order is still waiting for payment. Without payment it is cancelled automatically');
        }
        
        $stmt = $db->prepare("SELECT payment_status FROM payment WHERE order_id = :order_id AND method = 'STRIPE' ORDER BY payment_id DESC LIMIT 1");
        $stmt->execute(['order_id' => $orderId]);
        $stripe = $stmt->fetchColumn();
        if ($stripe === 'COMPLETED' && $newStatus === 'REFUNDED') {
            throw new InvalidArgumentException('Only an admin can refund this order, with the refund button, so the customer really gets the money back');
        }
        if ($stripe && $stripe !== 'COMPLETED' && $newStatus !== $current) {
            throw new InvalidArgumentException('The payment of this order was refunded or never made, so its status cannot change');
        }
        
        $sql = "SELECT oi.order_item_id, oi.product_id, oi.quantity, oi.status
                FROM order_item oi INNER JOIN products p ON oi.product_id = p.product_id
                WHERE oi.order_id = :order_id" . ($supplierId ? " AND p.supplier_id = :supplier_id" : "") . "
                ORDER BY oi.product_id";
        $stmt = $db->prepare($sql);
        $stmt->execute(['order_id' => $orderId] + ($supplierId ? ['supplier_id' => $supplierId] : []));
        $items = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $open = array_filter($items, function ($item) {
            return !in_array($item['status'], self::CLOSED, true);
        });
        if ($open && !in_array($newStatus, self::CLOSED, true)) {
            $items = $open;
        }
        
        $update = $db->prepare("UPDATE order_item SET status = :status WHERE order_item_id = :id");
        foreach ($items as $item) {
            if ($item['status'] === $newStatus) {
                continue;
            }
            self::moveStock($db, $item, $newStatus);
            $update->execute(['status' => $newStatus, 'id' => $item['order_item_id']]);
        }
        
        $stmt = $db->prepare("SELECT status FROM order_item WHERE order_id = :order_id");
        $stmt->execute(['order_id' => $orderId]);
        $orderStatus = self::combine($stmt->fetchAll(PDO::FETCH_COLUMN)) ?? $newStatus;
        
        $stmt = $db->prepare("UPDATE orders SET status = :status WHERE order_id = :order_id");
        $stmt->execute(['status' => $orderStatus, 'order_id' => $orderId]);
        self::followCash($db, $orderId, $orderStatus);
        
        return $orderStatus;
    }
    
    /**
     * Cancels an order that was not paid and puts its products back in stock. Only for Payments.
     */
    public static function cancelUnpaid($db, $orderId) {
        if (self::lock($db, $orderId) === 'UNPAID') {
            self::closeItems($db, $orderId, 'CANCELLED');
        }
    }
    
    /**
     * Marks an order whose money went back to the customer. Only for Payments.
     * Products that were not shipped yet go back in stock.
     */
    public static function refund($db, $orderId) {
        self::lock($db, $orderId);
        self::closeItems($db, $orderId, 'REFUNDED');
    }
    
    /**
     * True when a Stripe payment was refunded or never made. Such an order stays closed.
     */
    public static function isFinal($db, $orderId) {
        $stmt = $db->prepare("SELECT payment_status FROM payment WHERE order_id = :order_id AND method = 'STRIPE' ORDER BY payment_id DESC LIMIT 1");
        $stmt->execute(['order_id' => $orderId]);
        return in_array($stmt->fetchColumn(), ['FAILED', 'REFUNDED'], true);
    }
    
    private static function lock($db, $orderId) {
        $stmt = $db->prepare("SELECT status FROM orders WHERE order_id = :order_id FOR UPDATE");
        $stmt->execute(['order_id' => $orderId]);
        $status = $stmt->fetchColumn();
        if ($status === false) {
            throw new InvalidArgumentException('Order not found');
        }
        return $status;
    }
    
    private static function closeItems($db, $orderId, $status) {
        $stmt = $db->prepare("SELECT product_id, quantity, status FROM order_item WHERE order_id = :order_id ORDER BY product_id");
        $stmt->execute(['order_id' => $orderId]);
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $item) {
            if (in_array($item['status'], ['PENDING', 'PROCESSING'], true)) {
                self::moveStock($db, $item, 'CANCELLED');
            }
        }
        $db->prepare("UPDATE order_item SET status = :status WHERE order_id = :order_id")->execute(['status' => $status, 'order_id' => $orderId]);
        $db->prepare("UPDATE orders SET status = :status WHERE order_id = :order_id")->execute(['status' => $status, 'order_id' => $orderId]);
    }
    
    /**
     * Cash is paid when the order is delivered, and not at all when it is cancelled.
     */
    private static function followCash($db, $orderId, $orderStatus) {
        $payment = ['DELIVERED' => 'COMPLETED', 'CANCELLED' => 'FAILED', 'REFUNDED' => 'REFUNDED'][$orderStatus] ?? 'PENDING';
        $db->prepare("UPDATE payment SET payment_status = :status, paid_at = CASE WHEN :paid = 1 THEN NOW() ELSE paid_at END
                      WHERE order_id = :order_id AND method = 'CASH_ON_DELIVERY' AND payment_status <> :same")
           ->execute(['status' => $payment, 'paid' => $payment === 'COMPLETED' ? 1 : 0, 'order_id' => $orderId, 'same' => $payment]);
    }
    
    /**
     * One status for several items. Closed items only count when nothing is open any more.
     * The order is as far as its slowest item, but once work has started it is no longer PENDING.
     */
    public static function combine($statuses) {
        if (!$statuses) {
            return null;
        }
        
        $open = array_diff($statuses, self::CLOSED);
        if (!$open) {
            return in_array('REFUNDED', $statuses, true) ? 'REFUNDED' : 'CANCELLED';
        }
        
        $steps = array_map(function ($status) {
            return array_search($status, self::ALL, true);
        }, $open);
        $slowest = min($steps);
        
        return $slowest === 0 && max($steps) > 0 ? 'PROCESSING' : self::ALL[$slowest];
    }
    
    private static function moveStock($db, $item, $newStatus) {
        $cancels = $newStatus === 'CANCELLED' && !in_array($item['status'], self::CLOSED, true);
        $reopens = $item['status'] === 'CANCELLED' && !in_array($newStatus, self::CLOSED, true);
        $params = ['quantity' => $item['quantity'], 'sold' => $item['quantity'], 'product_id' => $item['product_id']];
        
        if ($cancels) {
            $db->prepare("UPDATE products SET stock_quantity = stock_quantity + :quantity,
                          sales_count = GREATEST(sales_count - :sold, 0) WHERE product_id = :product_id")->execute($params);
        } elseif ($reopens) {
            $stmt = $db->prepare("UPDATE products SET stock_quantity = stock_quantity - :quantity, sales_count = sales_count + :sold
                                  WHERE product_id = :product_id AND stock_quantity >= :needed");
            $stmt->execute($params + ['needed' => $item['quantity']]);
            
            if ($stmt->rowCount() === 0) {
                throw new InvalidArgumentException('Not enough stock to reopen this order');
            }
        }
    }
}
