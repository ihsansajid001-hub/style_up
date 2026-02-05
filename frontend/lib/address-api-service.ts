/**
 * Address API Service
 * Handles all address-related API calls
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup/backend/api';

export interface Address {
  address_id?: number;
  user_id?: number;
  address_line: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at?: string;
}

/**
 * Get authentication token from localStorage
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

/**
 * Get all addresses for the current user
 */
export async function getAllAddresses(): Promise<Address[]> {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/address/get-all.php`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch addresses');
    }

    return data.data || [];
  } catch (error: any) {
    console.error('Get addresses error:', error);
    throw error;
  }
}

/**
 * Create a new address
 */
export async function createAddress(addressData: Omit<Address, 'address_id' | 'user_id' | 'created_at'>): Promise<Address> {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/address/create.php`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify(addressData)
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to create address');
    }

    return data.data;
  } catch (error: any) {
    console.error('Create address error:', error);
    throw error;
  }
}

/**
 * Update an existing address
 */
export async function updateAddress(addressId: number, addressData: Partial<Address>): Promise<void> {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/address/update.php`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({
        address_id: addressId,
        ...addressData
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update address');
    }
  } catch (error: any) {
    console.error('Update address error:', error);
    throw error;
  }
}

/**
 * Delete an address
 */
export async function deleteAddress(addressId: number): Promise<void> {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/address/delete.php`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({
        address_id: addressId
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete address');
    }
  } catch (error: any) {
    console.error('Delete address error:', error);
    throw error;
  }
}

/**
 * Set an address as default
 */
export async function setDefaultAddress(addressId: number): Promise<void> {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/address/set-default.php`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify({
        address_id: addressId
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to set default address');
    }
  } catch (error: any) {
    console.error('Set default address error:', error);
    throw error;
  }
}
