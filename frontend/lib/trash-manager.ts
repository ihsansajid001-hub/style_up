// Centralized Trash Management System - Connected to Backend API
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost/styleup/backend/api';

export type TrashItemType = 'user' | 'product' | 'supplier' | 'order';

export interface TrashItem {
  id: number;
  itemId: number;
  type: TrashItemType;
  name: string;
  email?: string;
  category?: string;
  deletedAt: string;
  deletedBy: string;
}

function getAdminToken(): string | null {
  const adminAuth = localStorage.getItem('styleup_admin_auth');
  console.log('🔍 Checking admin auth:', adminAuth ? 'Found' : 'Not found');
  if (adminAuth) {
    try {
      const parsed = JSON.parse(adminAuth);
      console.log('🔍 Parsed admin auth:', { hasToken: !!parsed.token, hasAdmin: !!parsed.admin });
      return parsed.token || null;
    } catch (e) {
      console.error('❌ Failed to parse admin auth:', e);
      return null;
    }
  }
  return null;
}

// Get all items in trash
export async function getTrashItems(): Promise<TrashItem[]> {
  try {
    const token = getAdminToken();
    console.log('🗑️ Getting trash items, token:', token ? 'Present' : 'Missing');
    
    if (!token) {
      console.error('❌ No admin token found');
      return [];
    }
    
    const url = `${API_BASE_URL}/admin/trash/get-all.php`;
    console.log('🗑️ Fetching from:', url);
    
    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    console.log('🗑️ Response status:', response.status, response.statusText);
    
    if (!response.ok) {
      const text = await response.text();
      console.error('❌ Trash API error:', response.status, text);
      return [];
    }
    
    const data = await response.json();
    console.log('✅ Trash data received:', data);
    return data.success ? data.data : [];
  } catch (error) {
    console.error('❌ Error reading trash:', error);
    return [];
  }
}

// Add item to trash (soft delete)
export async function addToTrash(itemType: string, itemId: number): Promise<boolean> {
  try {
    const token = getAdminToken();
    const response = await fetch(`${API_BASE_URL}/admin/trash/move-to-trash.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        item_type: itemType,
        item_id: itemId
      })
    });
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error('Error adding to trash:', error);
    return false;
  }
}

// Remove item from trash (permanent delete)
export async function removeFromTrash(trashId: number): Promise<boolean> {
  try {
    const token = getAdminToken();
    const response = await fetch(`${API_BASE_URL}/admin/trash/delete-permanent.php?trash_id=${trashId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error('Error removing from trash:', error);
    return false;
  }
}

// Restore item from trash
export async function restoreFromTrash(trashId: number): Promise<boolean> {
  try {
    const token = getAdminToken();
    const response = await fetch(`${API_BASE_URL}/admin/trash/restore.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        trash_id: trashId
      })
    });
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error('Error restoring from trash:', error);
    return false;
  }
}

// Empty all trash
export async function emptyTrash(): Promise<boolean> {
  try {
    const items = await getTrashItems();
    const promises = items.map(item => removeFromTrash(item.id));
    await Promise.all(promises);
    return true;
  } catch (error) {
    console.error('Error emptying trash:', error);
    return false;
  }
}

// Get trash items by type
export async function getTrashItemsByType(type: TrashItemType): Promise<TrashItem[]> {
  const items = await getTrashItems();
  return items.filter(item => item.type === type);
}

// Bulk delete from trash
export async function bulkDeleteFromTrash(trashIds: number[]): Promise<boolean> {
  try {
    const promises = trashIds.map(id => removeFromTrash(id));
    await Promise.all(promises);
    return true;
  } catch (error) {
    console.error('Error bulk deleting from trash:', error);
    return false;
  }
}

// Bulk restore from trash
export async function bulkRestoreFromTrash(trashIds: number[]): Promise<boolean> {
  try {
    const promises = trashIds.map(id => restoreFromTrash(id));
    await Promise.all(promises);
    return true;
  } catch (error) {
    console.error('Error bulk restoring from trash:', error);
    return false;
  }
}