// Colors for the order lists
import type { Order } from './data-store';

export function getStatusColor(status: Order['status']): string {
  switch (status) {
    case 'delivered':
      return 'bg-green-500/10 text-green-600 dark:text-green-400';
    case 'shipped':
      return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
    case 'processing':
      return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400';
    case 'pending':
      return 'bg-orange-500/10 text-orange-600 dark:text-orange-400';
    case 'cancelled':
      return 'bg-red-500/10 text-red-600 dark:text-red-400';
    default:
      return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
  }
}

// Helper function to get payment status badge color
export function getPaymentStatusColor(status: Order['paymentStatus']): string {
  switch (status) {
    case 'paid':
      return 'bg-green-500/10 text-green-600 dark:text-green-400';
    case 'pending':
      return 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400';
    case 'failed':
      return 'bg-red-500/10 text-red-600 dark:text-red-400';
    case 'refunded':
      return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
    default:
      return 'bg-gray-500/10 text-gray-600 dark:text-gray-400';
  }
}
