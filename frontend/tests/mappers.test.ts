import { describe, expect, it } from 'vitest';
import { toActivityLog, formatAction } from '../lib/activity-logger';
import { toCsv } from '../lib/csv';
import { serverDate } from '../lib/dates';
import { toNotification } from '../lib/notification-service';
import { toOrder } from '../lib/order-mapper';

const row = {
  order_id: 7, order_number: 'ORD-1', created_at: '2026-12-28 20:04:11', status: 'PENDING',
  items: [{ product_id: 1, product_name: 'Dress', quantity: 2, price: '50.00' }],
};

describe('toOrder', () => {
  it('uses the stored amounts', () => {
    const order = toOrder({ ...row, subtotal: '100.00', shipping_amount: '5.00', tax_amount: '8.00', total_amount: '113.00' });
    expect(order).toMatchObject({ subtotal: 100, shipping: 5, tax: 8, total: 113, status: 'pending', date: '2026-12-28T20:04:11Z' });
  });

  it('shows a supplier only their own part', () => {
    expect(toOrder({ ...row, supplier_total: 100 })).toMatchObject({ subtotal: 100, shipping: 0, tax: 0, total: 100 });
  });
});

describe('serverDate', () => {
  it('reads server times as UTC', () => {
    expect(serverDate('2026-12-28 20:04:11')).toBe('2026-12-28T20:04:11Z');
    expect(serverDate('2026-12-28')).toBe('2026-12-28');
  });
});

describe('toActivityLog', () => {
  it('recognises who did what', () => {
    const log = { log_id: 1, timestamp: '2026-12-28 20:04:11', description: '' };
    expect(toActivityLog({ ...log, admin_id: 1, admin_name: 'A', action_type: 'ADMIN_LOGIN' })).toMatchObject({ accountType: 'admin', action: 'login' });
    expect(toActivityLog({ ...log, user_id: 2, supplier_name: 'S', action_type: 'PRODUCT_CREATED' })).toMatchObject({ accountType: 'supplier', userName: 'S' });
    expect(formatAction('product_created')).toBe('Product Created');
  });
});

describe('toNotification', () => {
  it('makes a title when there is none', () => {
    const notification = toNotification({ notification_id: 3, notification_type: 'NEW_USER_REGISTRATION', message: 'm', created_at: '2026-12-28 20:04:11', is_read: '0' });
    expect(notification).toMatchObject({ id: '3', type: 'user', title: 'New user registration', read: false });
  });
});

describe('toCsv', () => {
  it('escapes quotes and formulas', () => {
    expect(toCsv([['a"b', '=1+1', -5]])).toBe('"a""b","\'=1+1","-5"');
  });
});
