/* ======================================================
   BILLING API — Authenticated API calls for POS system
====================================================== */

import { useBillingAuth } from '../store/billingAuthStore.jsx';

/**
 * Get authorization headers for billing API calls
 */
export function getBillingAuthHeaders() {
  // This would be called within a React component that has access to the context
  // For now, we'll return a function that can be used with the hook
  return (token) => ({
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  });
}

/**
 * Billing API utility functions
 */
export const billingApi = {
  /**
   * Create a new order
   */
  createOrder: async (orderData, token) => {
    const response = await fetch('/api/orders/', {
      method: 'POST',
      headers: getBillingAuthHeaders()(token),
      body: JSON.stringify(orderData),
    });

    if (!response.ok) {
      throw new Error(`Order creation failed: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Get orders (for reports/management)
   */
  getOrders: async (params = {}, token) => {
    const queryString = new URLSearchParams(params).toString();
    const url = `/api/orders/${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: getBillingAuthHeaders()(token),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch orders: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Get billing reports (manager/admin only)
   */
  getReports: async (dateRange, token) => {
    const response = await fetch(`/api/billing/reports/?${new URLSearchParams(dateRange)}`, {
      method: 'GET',
      headers: getBillingAuthHeaders()(token),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch reports: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Update inventory (admin only)
   */
  updateInventory: async (inventoryData, token) => {
    const response = await fetch('/api/billing/inventory/', {
      method: 'POST',
      headers: getBillingAuthHeaders()(token),
      body: JSON.stringify(inventoryData),
    });

    if (!response.ok) {
      throw new Error(`Inventory update failed: ${response.statusText}`);
    }

    return response.json();
  },
};

export default billingApi;