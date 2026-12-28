// Shows the amounts before an order is placed. The backend calculates them again
// in OrderPricing.class.php, and those are the amounts that count.
const FREE_SHIPPING_ABOVE = 100;
const SHIPPING = 15;
const TAX_RATE = 0.08;

const round = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;

export function calculatePricing(cartTotal: number) {
  const subtotal = round(cartTotal);
  const shipping = subtotal > FREE_SHIPPING_ABOVE ? 0 : SHIPPING;
  const tax = round(subtotal * TAX_RATE);
  return { subtotal, shipping, tax, total: round(subtotal + shipping + tax) };
}
