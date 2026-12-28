<?php
/**
 * Changes an order's status and keeps product stock and sales count in step with it
 */
class OrderStatus {
    /**
     * Call inside a transaction.
     * Cancelling puts the products back in stock, reopening takes them out again.
     * Throws InvalidArgumentException when the change is not possible.
     */
    public static function change($db, $orderId, $newStatus) {
        $stmt = $db->prepare("SELECT status FROM orders WHERE order_id = :order_id FOR UPDATE");
        $stmt->execute(['order_id' => $orderId]);
        $oldStatus = $stmt->fetchColumn();
        
        if ($oldStatus === false) {
            throw new InvalidArgumentException('Order not found');
        }
        
        $closed = ['CANCELLED', 'REFUNDED'];
        $cancels = $newStatus === 'CANCELLED' && !in_array($oldStatus, $closed, true);
        $reopens = $oldStatus === 'CANCELLED' && !in_array($newStatus, $closed, true);
        
        if ($cancels || $reopens) {
            $items = $db->prepare("SELECT product_id, quantity FROM order_item WHERE order_id = :order_id ORDER BY product_id");
            $items->execute(['order_id' => $orderId]);
            
            $update = $db->prepare($cancels
                ? "UPDATE products SET stock_quantity = stock_quantity + :quantity, sales_count = GREATEST(sales_count - :sold, 0) WHERE product_id = :product_id"
                : "UPDATE products SET stock_quantity = stock_quantity - :quantity, sales_count = sales_count + :sold WHERE product_id = :product_id AND stock_quantity >= :needed");
            
            foreach ($items->fetchAll(PDO::FETCH_ASSOC) as $item) {
                $params = ['quantity' => $item['quantity'], 'sold' => $item['quantity'], 'product_id' => $item['product_id']];
                if ($reopens) {
                    $params['needed'] = $item['quantity'];
                }
                $update->execute($params);
                
                if ($reopens && $update->rowCount() === 0) {
                    throw new InvalidArgumentException('Not enough stock to reopen this order');
                }
            }
        }
        
        $stmt = $db->prepare("UPDATE orders SET status = :status WHERE order_id = :order_id");
        $stmt->execute(['status' => $newStatus, 'order_id' => $orderId]);
    }
}
