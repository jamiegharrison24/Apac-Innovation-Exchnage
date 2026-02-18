import { useState, useCallback } from 'react';
import type { UseModalReturn } from '@/lib/types';

/**
 * Simplified modal hook for managing modal state
 * @template T The type of item being edited (optional)
 */
export function useModal<T = unknown>(): UseModalReturn<T> {
  const [isOpen, setIsOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<T | null>(null);

  const open = useCallback((item?: T) => {
    setEditingItem(item || null);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    // Delay clearing the item to prevent UI flicker during close animation
    setTimeout(() => setEditingItem(null), 200);
  }, []);

  return {
    isOpen,
    editingItem,
    open,
    close,
  };
}
