<?php
require_once __DIR__ . '/StripeClient.class.php';
require_once __DIR__ . '/OrderStatus.class.php';
require_once __DIR__ . '/OrderService.class.php';

/**
 * Keeps orders in step with Stripe. An order is only paid when Stripe says so:
 * the browser coming back from the payment page proves nothing.
 */
class Payments {
    // Stripe closes a payment page after 30 minutes at the earliest
    const MINUTES_TO_PAY = 31;
    
    /**
     * Opens Stripe's payment page for a new UNPAID order. When that fails the order is
     * cancelled, so its products are for sale again.
     */
    public static function start($db, $order) {
        try {
            $stmt = $db->prepare("SELECT product_name, price, quantity FROM order_item WHERE order_id = :order_id ORDER BY order_item_id");
            $stmt->execute(['order_id' => $order['order_id']]);
            
            $lines = array_map(function ($item) use ($order) {
                return self::line($item['product_name'], $item['price'], $item['quantity'], $order['currency']);
            }, $stmt->fetchAll(PDO::FETCH_ASSOC));
            foreach (['Shipping' => $order['shipping'], 'Tax' => $order['tax']] as $name => $amount) {
                if ($amount > 0) {
                    $lines[] = self::line($name, $amount, 1, $order['currency']);
                }
            }
            
            $site = rtrim(Env::get('APP_URL', 'http://localhost:5173'), '/');
            // No payment_method_types: Stripe offers what is switched on in the dashboard and fits the customer
            $session = StripeClient::request('POST', 'checkout/sessions', [
                'mode' => 'payment',
                'line_items' => $lines,
                'client_reference_id' => $order['order_number'],
                'customer_email' => $order['email'],
                'expires_at' => time() + self::MINUTES_TO_PAY * 60,
                'success_url' => $site . '/order-confirmation?session_id={CHECKOUT_SESSION_ID}',
                'cancel_url' => $site . '/checkout?payment=cancelled'
            ], 'order-' . $order['order_number']);
            
            if (self::cents($order['total']) !== (int)$session['amount_total']) {
                StripeClient::request('POST', 'checkout/sessions/' . $session['id'] . '/expire');
                throw new RuntimeException("Stripe's total differs from order {$order['order_number']}");
            }
            
            $db->prepare("UPDATE payment SET stripe_session_id = :session_id WHERE order_id = :order_id AND payment_status = 'PENDING'")
               ->execute(['session_id' => $session['id'], 'order_id' => $order['order_id']]);
            return ['session_id' => $session['id'], 'checkout_url' => $session['url']];
        } catch (Throwable $e) {
            self::inTransaction($db, function () use ($db, $order) {
                self::release($db, $order['order_id']);
            });
            throw $e;
        }
    }
    
    /**
     * Brings one order up to date after the customer returns. With $cancel the payment page is closed first.
     * Returns what the customer may see, or null for an unknown session.
     */
    public static function refresh($db, $sessionId, $cancel = false) {
        $stmt = $db->prepare("SELECT payment_status FROM payment WHERE stripe_session_id = :session_id");
        $stmt->execute(['session_id' => $sessionId]);
        $status = $stmt->fetchColumn();
        
        if ($status === false) {
            return null;
        }
        if ($status === 'PENDING') {
            $session = $cancel ? self::close($sessionId) : StripeClient::request('GET', "checkout/sessions/$sessionId");
            self::inTransaction($db, function () use ($db, $session) {
                self::apply($db, $session);
            });
        }
        
        $stmt = $db->prepare("SELECT o.order_number, o.status, o.total_amount, o.currency, p.payment_status, o.customer_id IS NULL as is_guest
                              FROM payment p INNER JOIN orders o ON o.order_id = p.order_id WHERE p.stripe_session_id = :session_id");
        $stmt->execute(['session_id' => $sessionId]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
    
    /**
     * Takes over what Stripe says about a payment page. Call inside a transaction.
     * Safe to repeat: only a payment that is still open changes.
     */
    public static function apply($db, $session) {
        // The order number is the way back if we crashed before the session id was saved
        $stmt = $db->prepare("SELECT o.order_id FROM orders o INNER JOIN payment p ON p.order_id = o.order_id
                              WHERE p.stripe_session_id = :session_id
                                 OR (p.method = 'STRIPE' AND p.stripe_session_id IS NULL AND o.order_number = :order_number)");
        $stmt->execute(['session_id' => $session['id'], 'order_number' => (string)($session['client_reference_id'] ?? '')]);
        $orderId = $stmt->fetchColumn();
        if (!$orderId) {
            return;
        }
        
        $stmt = $db->prepare("SELECT order_number, status, total_amount, currency FROM orders WHERE order_id = :order_id FOR UPDATE");
        $stmt->execute(['order_id' => $orderId]);
        $order = $stmt->fetch(PDO::FETCH_ASSOC);
        $stmt = $db->prepare("SELECT payment_id, payment_status FROM payment WHERE order_id = :order_id AND method = 'STRIPE'
                              ORDER BY payment_id DESC LIMIT 1");
        $stmt->execute(['order_id' => $orderId]);
        $payment = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (($session['payment_status'] ?? '') === 'paid') {
            if (!in_array($payment['payment_status'], ['PENDING', 'FAILED'], true)) {
                return;
            }
            if ((int)$session['amount_total'] !== self::cents($order['total_amount']) || strtoupper($session['currency']) !== $order['currency']) {
                self::alert($db, $orderId, "Order #{$order['order_number']} was paid with a different amount. Check it in Stripe.");
                return;
            }
            
            $db->prepare("UPDATE payment SET payment_status = 'COMPLETED', paid_at = NOW(), stripe_session_id = :session_id,
                          stripe_payment_id = :payment_id WHERE payment_id = :id")
               ->execute(['session_id' => $session['id'], 'payment_id' => $session['payment_intent'] ?? null, 'id' => $payment['payment_id']]);
            
            if ($order['status'] === 'UNPAID') {
                $db->prepare("UPDATE orders SET status = 'PENDING' WHERE order_id = :order_id")->execute(['order_id' => $orderId]);
                OrderService::notifyPlaced($db, $orderId);
            } else {
                self::alert($db, $orderId, "Order #{$order['order_number']} was paid after it was cancelled. Refund it in the order list.");
            }
        } elseif (($session['status'] ?? '') === 'expired' && $payment['payment_status'] === 'PENDING') {
            self::release($db, $orderId);
        }
        // Anything else: still busy. Some banks need days, the products stay reserved until Stripe has an answer.
    }
    
    /**
     * A payment that failed after the customer finished the payment page. Call inside a transaction.
     */
    public static function failed($db, $session) {
        $stmt = $db->prepare("SELECT order_id FROM payment WHERE stripe_session_id = :session_id AND payment_status = 'PENDING'");
        $stmt->execute(['session_id' => $session['id']]);
        if ($orderId = $stmt->fetchColumn()) {
            self::release($db, $orderId);
        }
    }
    
    /**
     * Frees the products of orders that were not paid in time. Stripe is asked first,
     * so an order that was paid at the last moment is kept.
     */
    public static function releaseExpired($db, $limit = 5) {
        $stmt = $db->prepare("SELECT order_id, stripe_session_id FROM payment
                              WHERE method = 'STRIPE' AND payment_status = 'PENDING' AND expires_at < NOW()
                              ORDER BY expires_at LIMIT :limit");
        $stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
        $stmt->execute();
        
        foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $payment) {
            try {
                $session = $payment['stripe_session_id'] ? self::close($payment['stripe_session_id']) : null;
                self::inTransaction($db, function () use ($db, $payment, $session) {
                    // Look again later at payments a bank is still working on
                    $db->prepare("UPDATE payment SET expires_at = NOW() + INTERVAL '1 hour' WHERE order_id = :order_id AND payment_status = 'PENDING'")
                       ->execute(['order_id' => $payment['order_id']]);
                    if ($session) {
                        self::apply($db, $session);
                    } else {
                        self::release($db, $payment['order_id']);
                    }
                });
            } catch (Throwable $e) {
                error_log("Releasing order {$payment['order_id']} failed: " . $e->getMessage());
            }
        }
    }
    
    /**
     * Pays the whole order back through Stripe. Throws InvalidArgumentException when that is not possible.
     */
    public static function refund($db, $orderId, $reason) {
        self::inTransaction($db, function () use ($db, $orderId, $reason) {
            $stmt = $db->prepare("SELECT order_id FROM orders WHERE order_id = :order_id FOR UPDATE");
            $stmt->execute(['order_id' => $orderId]);
            $stmt->fetchAll();
            $stmt = $db->prepare("SELECT payment_id, stripe_payment_id FROM payment
                                  WHERE order_id = :order_id AND method = 'STRIPE' AND payment_status = 'COMPLETED'");
            $stmt->execute(['order_id' => $orderId]);
            $payment = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$payment) {
                throw new InvalidArgumentException('This order has no Stripe payment to refund');
            }
            
            try {
                $refund = StripeClient::request('POST', 'refunds', ['payment_intent' => $payment['stripe_payment_id']], 'refund-' . $payment['stripe_payment_id']);
                if (in_array($refund['status'] ?? '', ['failed', 'canceled'], true)) {
                    throw new InvalidArgumentException('Stripe could not refund this payment');
                }
            } catch (StripeException $e) {
                if ($e->stripeCode !== 'charge_already_refunded') {
                    throw $e;
                }
            }
            self::markRefunded($db, $payment['payment_id'], $orderId, $reason);
        });
    }
    
    /**
     * A refund that was made in Stripe's own dashboard. Call inside a transaction.
     */
    public static function refundedAtStripe($db, $charge) {
        $stmt = $db->prepare("SELECT payment_id, order_id FROM payment WHERE stripe_payment_id = :id AND payment_status = 'COMPLETED'");
        $stmt->execute(['id' => (string)($charge['payment_intent'] ?? '')]);
        $payment = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($payment && !empty($charge['refunded'])) {
            self::markRefunded($db, $payment['payment_id'], $payment['order_id'], 'Refunded in Stripe');
        } elseif ($payment) {
            self::alert($db, $payment['order_id'], 'Part of a payment was refunded in Stripe. The order was not changed.');
        }
    }
    
    /**
     * Some refunds fail days later, for example when the bank account was closed. Call inside a transaction.
     */
    public static function refundFailed($db, $refund) {
        $stmt = $db->prepare("SELECT o.order_id, o.order_number FROM payment p INNER JOIN orders o ON o.order_id = p.order_id WHERE p.stripe_payment_id = :id");
        $stmt->execute(['id' => (string)($refund['payment_intent'] ?? '')]);
        if ($order = $stmt->fetch(PDO::FETCH_ASSOC)) {
            self::alert($db, $order['order_id'], "The refund of order #{$order['order_number']} failed. Contact the customer and check Stripe.");
        }
    }
    
    private static function markRefunded($db, $paymentId, $orderId, $reason) {
        $db->prepare("UPDATE payment SET payment_status = 'REFUNDED', refund_amount = subtotal WHERE payment_id = :id")->execute(['id' => $paymentId]);
        $db->prepare("UPDATE orders SET refund_reason = :reason WHERE order_id = :order_id")->execute(['reason' => $reason ?: null, 'order_id' => $orderId]);
        OrderStatus::refund($db, $orderId);
        
        $db->prepare("INSERT INTO notifications (user_id, notification_type, title, message, order_id, is_read, created_at)
                      SELECT c.user_id, 'ORDER_STATUS_UPDATE', 'Order Refunded', 'Your order #' || o.order_number || ' has been refunded', o.order_id, 0, NOW()
                      FROM orders o INNER JOIN customer c ON c.customer_id = o.customer_id WHERE o.order_id = :order_id")
           ->execute(['order_id' => $orderId]);
    }
    
    /**
     * Closes the payment page so it can no longer be paid. If it was just paid, Stripe refuses and we get the paid session.
     */
    private static function close($sessionId) {
        try {
            return StripeClient::request('POST', "checkout/sessions/$sessionId/expire");
        } catch (StripeException $e) {
            return StripeClient::request('GET', "checkout/sessions/$sessionId");
        }
    }
    
    private static function release($db, $orderId) {
        $db->prepare("UPDATE payment SET payment_status = 'FAILED' WHERE order_id = :order_id AND payment_status = 'PENDING'")->execute(['order_id' => $orderId]);
        OrderStatus::cancelUnpaid($db, $orderId);
    }
    
    // Notifications without a user are for the admins
    private static function alert($db, $orderId, $message) {
        $db->prepare("INSERT INTO notifications (notification_type, title, message, order_id, is_read, created_at)
                      VALUES ('PAYMENT_PROBLEM', 'Payment Problem', :message, :order_id, 0, NOW())")
           ->execute(['message' => $message, 'order_id' => $orderId]);
    }
    
    private static function line($name, $price, $quantity, $currency) {
        return [
            'quantity' => (int)$quantity,
            'price_data' => [
                'currency' => strtolower($currency),
                'unit_amount' => self::cents($price),
                'product_data' => ['name' => preg_replace('/^(.{200}).*$/us', '$1', $name)]
            ]
        ];
    }
    
    private static function cents($amount) {
        return (int)round((float)$amount * 100);
    }
    
    private static function inTransaction($db, $work) {
        $db->beginTransaction();
        try {
            $work();
            $db->commit();
        } catch (Throwable $e) {
            $db->rollBack();
            throw $e;
        }
    }
}
