<?php
require_once __DIR__ . '/../../config/cors.php';
require_once __DIR__ . '/../../config/database.php';
require_once __DIR__ . '/../../includes/Response.class.php';
require_once __DIR__ . '/../../includes/Payments.class.php';

/**
 * Stripe reports payments here, also when the customer never comes back to the shop.
 * Any answer other than 200 makes Stripe try again later.
 */
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', 405);
}

$event = StripeClient::readWebhook(file_get_contents('php://input'), $_SERVER['HTTP_STRIPE_SIGNATURE'] ?? '', Env::get('STRIPE_WEBHOOK_SECRET', ''));
if (!$event) {
    Response::error('Invalid signature', 400);
}
if (!empty($event['livemode'])) {
    Response::success([], 'Ignored: this shop only handles test payments');
}

$db = Database::getInstance()->getConnection();
try {
    $db->beginTransaction();
    
    $stmt = $db->prepare("INSERT INTO stripe_event (event_id, event_type) VALUES (:id, :type) ON CONFLICT DO NOTHING");
    $stmt->execute(['id' => $event['id'], 'type' => $event['type']]);
    
    if ($stmt->rowCount() > 0) {
        $object = $event['data']['object'];
        switch ($event['type']) {
            case 'checkout.session.completed':
            case 'checkout.session.async_payment_succeeded':
            case 'checkout.session.expired':
                Payments::apply($db, $object);
                break;
            case 'checkout.session.async_payment_failed':
                Payments::failed($db, $object);
                break;
            case 'charge.refunded':
                Payments::refundedAtStripe($db, $object);
                break;
            case 'refund.failed':
                Payments::refundFailed($db, $object);
                break;
        }
    }
    
    $db->commit();
    Response::success([], 'Received');
    
} catch (Exception $e) {
    if ($db->inTransaction()) {
        $db->rollBack();
    }
    error_log("Stripe webhook error: " . $e->getMessage());
    Response::serverError('Not processed');
}
