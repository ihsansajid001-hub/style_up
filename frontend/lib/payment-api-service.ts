/**
 * Payment Method API Service
 * Handles all payment method related API calls
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup/backend/api';

/**
 * Get auth token from localStorage
 */
function getAuthToken(): string | null {
  const storedAuth = localStorage.getItem('styleup_user_auth');
  if (storedAuth) {
    try {
      const { token } = JSON.parse(storedAuth);
      return token;
    } catch (error) {
      console.error('Failed to parse auth token:', error);
      return null;
    }
  }
  return null;
}

interface PaymentMethod {
  payment_method_id: number;
  payment_type: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL' | 'CASH_ON_DELIVERY';
  card_holder_name: string;
  card_last_four?: string;
  expiry_date?: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

interface SavePaymentMethodData {
  payment_type: 'CREDIT_CARD' | 'DEBIT_CARD' | 'PAYPAL' | 'CASH_ON_DELIVERY';
  card_holder_name: string;
  card_last_four?: string;
  expiry_date?: string;
  is_default?: boolean;
}

interface CreatePaymentData {
  order_id: number;
  payment_method_id: number;
  subtotal: number;
  payment_status?: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  refund_amount?: number;
}

/**
 * Get all saved payment methods for the authenticated customer
 */
export async function getAllPaymentMethods(): Promise<PaymentMethod[]> {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/payment-method/get-all.php`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include'
    });

    // Check if response is JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const text = await response.text();
      console.error('Non-JSON response:', text.substring(0, 200));
      throw new Error('Server configuration error. Please check PHP MySQL extensions are enabled.');
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch payment methods');
    }

    return data.data || [];
  } catch (error) {
    console.error('Get payment methods error:', error);
    throw error;
  }
}

/**
 * Save a new payment method
 */
export async function savePaymentMethod(paymentData: SavePaymentMethodData): Promise<PaymentMethod> {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/payment-method/save.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
      body: JSON.stringify(paymentData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to save payment method');
    }

    return data.data;
  } catch (error) {
    console.error('Save payment method error:', error);
    throw error;
  }
}

/**
 * Delete a saved payment method
 */
export async function deletePaymentMethod(paymentMethodId: number): Promise<void> {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/payment-method/delete.php?id=${paymentMethodId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include'
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete payment method');
    }
  } catch (error) {
    console.error('Delete payment method error:', error);
    throw error;
  }
}

/**
 * Set a payment method as default
 */
export async function setDefaultPaymentMethod(paymentMethodId: number): Promise<void> {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/payment-method/set-default.php`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
      body: JSON.stringify({ payment_method_id: paymentMethodId })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to set default payment method');
    }
  } catch (error) {
    console.error('Set default payment method error:', error);
    throw error;
  }
}

/**
 * Create a payment record for an order
 */
export async function createPayment(paymentData: CreatePaymentData): Promise<any> {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/payment/create.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
      body: JSON.stringify(paymentData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to create payment record');
    }

    return data.data;
  } catch (error) {
    console.error('Create payment error:', error);
    throw error;
  }
}

/**
 * Get card brand from card number
 */
export function getCardBrand(cardNumber: string): string {
  const number = cardNumber.replace(/\s/g, '');
  
  if (/^4/.test(number)) return 'Visa';
  if (/^5[1-5]/.test(number)) return 'Mastercard';
  if (/^3[47]/.test(number)) return 'American Express';
  if (/^6(?:011|5)/.test(number)) return 'Discover';
  
  return 'Card';
}

/**
 * Format card number for display (masked)
 */
export function formatCardNumber(lastFour: string): string {
  return `•••• •••• •••• ${lastFour}`;
}

/**
 * Get payment type icon/label
 */
export function getPaymentTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    'CREDIT_CARD': 'Credit Card',
    'DEBIT_CARD': 'Debit Card',
    'PAYPAL': 'PayPal',
    'CASH_ON_DELIVERY': 'Cash on Delivery'
  };
  
  return labels[type] || type;
}
