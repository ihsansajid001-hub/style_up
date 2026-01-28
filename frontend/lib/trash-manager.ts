// Centralized Trash Management System
import { restoreUser, restoreProduct, restoreSupplier, restoreOrder } from './data-store';

export type TrashItemType = 'user' | 'product' | 'supplier' | 'order';

export interface TrashItem {
  id: string;
  type: TrashItemType;
  name: string;
  email?: string;
  category?: string;
  deletedAt: string;
  deletedBy: string;
  originalData: any;
}

const TRASH_KEY = 'styleup_trash';

// Get all items in trash
export function getTrashItems(): TrashItem[] {
  try {
    const trash = localStorage.getItem(TRASH_KEY);
    return trash ? JSON.parse(trash) : [];
  } catch (error) {
    console.error('Error reading trash:', error);
    return [];
  }
}

// Add item to trash
export function addToTrash(item: Omit<TrashItem, 'deletedAt' | 'deletedBy'>): void {
  try {
    const trash = getTrashItems();
    const newItem: TrashItem = {
      ...item,
      deletedAt: new Date().toISOString(),
      deletedBy: 'Admin', // You can pass the actual admin name/id
    };
    trash.unshift(newItem);
    localStorage.setItem(TRASH_KEY, JSON.stringify(trash));
  } catch (error) {
    console.error('Error adding to trash:', error);
  }
}

// Remove item from trash (permanent delete)
export function removeFromTrash(itemId: string): void {
  try {
    const trash = getTrashItems();
    const filtered = trash.filter(item => item.id !== itemId);
    localStorage.setItem(TRASH_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing from trash:', error);
  }
}

// Restore item from trash
export function restoreFromTrash(itemId: string): TrashItem | null {
  try {
    const trash = getTrashItems();
    const item = trash.find(i => i.id === itemId);
    if (item) {
      removeFromTrash(itemId);
      switch (item.type) {
        case 'user':
          restoreUser(item.originalData);
          break;
        case 'product':
          restoreProduct(item.originalData);
          break;
        case 'supplier':
          restoreSupplier(item.originalData);
          break;
        case 'order':
          restoreOrder(item.originalData);
          break;
        default:
          console.error('Unknown type to restore:', item.type);
      }
      return item;
    }
    return null;
  } catch (error) {
    console.error('Error restoring from trash:', error);
    return null;
  }
}

// Empty all trash
export function emptyTrash(): void {
  try {
    localStorage.removeItem(TRASH_KEY);
  } catch (error) {
    console.error('Error emptying trash:', error);
  }
}

// Get trash items by type
export function getTrashItemsByType(type: TrashItemType): TrashItem[] {
  return getTrashItems().filter(item => item.type === type);
}

// Bulk delete from trash
export function bulkDeleteFromTrash(itemIds: string[]): void {
  try {
    const trash = getTrashItems();
    const filtered = trash.filter(item => !itemIds.includes(item.id));
    localStorage.setItem(TRASH_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error bulk deleting from trash:', error);
  }
}

// Bulk restore from trash
export function bulkRestoreFromTrash(itemIds: string[]): TrashItem[] {
  try {
    const trash = getTrashItems();
    const itemsToRestore = trash.filter(item => itemIds.includes(item.id));
    const remaining = trash.filter(item => !itemIds.includes(item.id));
    localStorage.setItem(TRASH_KEY, JSON.stringify(remaining));
    itemsToRestore.forEach(item => {
      switch (item.type) {
        case 'user':
          restoreUser(item.originalData);
          break;
        case 'product':
          restoreProduct(item.originalData);
          break;
        case 'supplier':
          restoreSupplier(item.originalData);
          break;
        case 'order':
          restoreOrder(item.originalData);
          break;
        default:
          console.error('Unknown type to restore:', item.type);
      }
    });
    return itemsToRestore;
  } catch (error) {
    console.error('Error bulk restoring from trash:', error);
    return [];
  }
}