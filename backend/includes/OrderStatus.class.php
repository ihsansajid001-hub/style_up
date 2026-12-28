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
        
        $stmt = $db->prepare("SELECT status FROM orders WHERE order_id = :order_id FOR UPDATE");
        $stmt->execute(['order_id' => $orderId]);
        if ($stmt->fetchColumn() === false) {
            throw new InvalidArgumentException('Order not found');
        }
        $stmt->closeCursor();
        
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
        
        return $orderStatus;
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
