import { describe, expect, it } from 'vitest';
import { calculatePricing } from '../lib/pricing';

// The same cases as backend/tests/Unit/OrderPricingTest.php, so both sides show one price
describe('calculatePricing', () => {
  it('adds shipping up to $100', () => {
    expect(calculatePricing(100)).toEqual({ subtotal: 100, shipping: 15, tax: 8, total: 123 });
  });

  it('ships for free above $100', () => {
    expect(calculatePricing(100.01)).toEqual({ subtotal: 100.01, shipping: 0, tax: 8, total: 108.01 });
  });

  it('rounds to cents', () => {
    expect(calculatePricing(0.1 * 3 + 19.99 * 3)).toEqual({ subtotal: 60.27, shipping: 15, tax: 4.82, total: 80.09 });
  });
});
