import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, Clock, XCircle } from 'lucide-react';
import { useCart } from '../lib/cart-context';
import { confirmPayment, OPEN_PAYMENT, type PaymentResult } from '../lib/order-api-service';

// Where Stripe sends the customer back to. Coming back proves nothing, so the server asks Stripe.
export function OrderConfirmationPage({ onNavigate }: { onNavigate: (page: string) => void }) {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id') || '';
  const { clearCart } = useCart();
  const [result, setResult] = useState<PaymentResult | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let timer: number | undefined;
    let stopped = false;

    const check = async (triesLeft: number) => {
      try {
        const payment = await confirmPayment(sessionId);
        if (stopped) return;
        setResult(payment);
        setError('');
        if (payment.payment_status === 'COMPLETED') {
          // Only once: opening this page again later must not empty a new cart
          if (sessionStorage.getItem(OPEN_PAYMENT) === sessionId) clearCart();
          sessionStorage.removeItem('styleup_guest_form');
        }
        if (payment.payment_status !== 'PENDING') {
          sessionStorage.removeItem(OPEN_PAYMENT);
          return;
        }
      } catch (error: any) {
        if (stopped) return;
        setError(error.message || 'The payment could not be checked');
      }
      if (triesLeft > 0) timer = window.setTimeout(() => check(triesLeft - 1), 3000);
    };

    check(5);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [sessionId]);

  const paid = result?.payment_status === 'COMPLETED';
  const failed = result?.payment_status === 'FAILED';
  const [Icon, color, title, text] =
    paid && result.status === 'CANCELLED'
      ? [Clock, 'text-orange-600', 'We received your payment', `Order ${result.order_number} was already cancelled when the payment came in. We will contact you about it.`] as const
      : paid
      ? [Check, 'text-green-600', 'Thank you, your order is paid', `We received €${Number(result.total_amount).toFixed(2)} for order ${result.order_number}.`] as const
      : failed
      ? [XCircle, 'text-red-600', 'The payment did not go through', 'Nothing was ordered. Your cart is still here, so you can try again.'] as const
      : result?.payment_status === 'REFUNDED'
      ? [Check, 'text-muted-foreground', 'This order was refunded', `The money of order ${result.order_number} goes back to you.`] as const
      : result
      ? [Clock, 'text-orange-600', 'Your payment is being processed', `Some banks need a little longer. Order ${result.order_number} is kept for you until we hear from your bank.`] as const
      : error
      ? [XCircle, 'text-red-600', 'We could not check your payment', `${error}. If you paid, your order is safe.`] as const
      : [Clock, 'text-muted-foreground', 'Checking your payment...', 'This takes a moment.'] as const;

  const button = 'px-8 py-3 rounded-lg transition-colors';
  return (
    <div className="min-h-screen bg-secondary/20 py-12 px-4">
      <div className="max-w-2xl mx-auto bg-card rounded-xl p-8 md:p-12 border border-border text-center" role="status">
        <Icon className={`w-16 h-16 mx-auto mb-6 ${color}`} />
        <h1 className="text-3xl md:text-4xl text-foreground mb-4" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
          {title}
        </h1>
        <p className="text-muted-foreground mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>{text}</p>
        {result?.is_guest && !failed && (
          <p className="text-muted-foreground" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Write down the order number: with it and your email address you can follow your order.
          </p>
        )}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
          {failed ? (
            <button onClick={() => onNavigate('cart')} className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}>
              Back to Cart
            </button>
          ) : result && (
            <button
              onClick={() => onNavigate(result.is_guest ? `order-tracking/${result.order_number}` : 'order-history')}
              className={`${button} bg-primary text-primary-foreground hover:bg-primary/90`}
            >
              {result.is_guest ? 'Follow Order' : 'View Orders'}
            </button>
          )}
          <button onClick={() => onNavigate('home')} className={`${button} border-2 border-primary text-primary hover:bg-primary/10`}>
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
