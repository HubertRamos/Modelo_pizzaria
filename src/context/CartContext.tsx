import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { COMBO_ITEM_MAP, MENU_ITEM_MAP } from '../data/catalog';
import { ORDER_CONFIG } from '../config/business';
import type {
  CartEntry,
  CartSummary,
  CategoryId,
  ComboOffer,
  MenuItem,
  SelectedOption,
} from '../types/menu';
import {
  buildLineKey,
  computeCartSummary,
  loadStoredCart,
  persistCart,
} from '../utils/cart';

interface CartContextValue {
  summary: CartSummary;
  isDrawerOpen: boolean;
  activeProduct: MenuItem | null;
  activeCombo: (ComboOffer & { image: string }) | null;
  activeCategory: CategoryId;
  toastMessage: string | null;
  setActiveCategory: (category: CategoryId) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  openProductModal: (item: MenuItem) => void;
  closeProductModal: () => void;
  openComboModal: (combo: ComboOffer & { image: string }) => void;
  closeComboModal: () => void;
  addItem: (params: {
    itemId: string;
    nameOverride?: string;
    unitPriceOverride?: number;
    quantity?: number;
    selectedOptions?: SelectedOption[];
    itemNotes?: string;
  }) => void;
  updateLineQuantity: (lineKey: string, quantity: number) => void;
  removeLine: (lineKey: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [entries, setEntries] = useState<CartEntry[]>(() => loadStoredCart(MENU_ITEM_MAP));
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<MenuItem | null>(null);
  const [activeCombo, setActiveCombo] = useState<(ComboOffer & { image: string }) | null>(null);
  const [activeCategory, setActiveCategory] = useState<CategoryId>('todos');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    persistCart(entries);
  }, [entries]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    const locked = isDrawerOpen || Boolean(activeProduct) || Boolean(activeCombo);
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isDrawerOpen, activeProduct, activeCombo]);

  const summary = useMemo(
    () => computeCartSummary(entries, MENU_ITEM_MAP),
    [entries]
  );

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);
  const openProductModal = useCallback((item: MenuItem) => {
    setActiveCombo(null);
    setActiveProduct(item);
  }, []);
  const closeProductModal = useCallback(() => setActiveProduct(null), []);
  const openComboModal = useCallback((combo: ComboOffer & { image: string }) => {
    setActiveProduct(null);
    setActiveCombo(combo);
  }, []);
  const closeComboModal = useCallback(() => setActiveCombo(null), []);

  const addItem = useCallback(
    ({
      itemId,
      nameOverride,
      unitPriceOverride,
      quantity = 1,
      selectedOptions = [],
      itemNotes = '',
    }: {
      itemId: string;
      nameOverride?: string;
      unitPriceOverride?: number;
      quantity?: number;
      selectedOptions?: SelectedOption[];
      itemNotes?: string;
    }) => {
      const product = MENU_ITEM_MAP.get(itemId);
      const combo = COMBO_ITEM_MAP.get(itemId);
      if (!product && !combo) return;

      const cleanQty = Math.min(
        ORDER_CONFIG.maxQuantityPerItem,
        Math.max(1, Math.floor(quantity))
      );
      const cleanNotes = itemNotes.trim();
      const displayName = nameOverride || product?.name || combo?.name || 'Item';
      const lineKey = buildLineKey(itemId, selectedOptions, cleanNotes, nameOverride);

      setEntries((prev) => {
        const existing = prev.find((e) => e.lineKey === lineKey);
        if (existing) {
          return prev.map((e) =>
            e.lineKey === lineKey
              ? {
                  ...e,
                  quantity: Math.min(
                    ORDER_CONFIG.maxQuantityPerItem,
                    e.quantity + cleanQty
                  ),
                }
              : e
          );
        }
        return [
          ...prev,
          {
            lineKey,
            itemId,
            nameOverride,
            unitPriceOverride,
            quantity: cleanQty,
            selectedOptions,
            itemNotes: cleanNotes,
          },
        ];
      });

      setToastMessage(`${cleanQty}x ${displayName} adicionado ao pedido`);
    },
    []
  );

  const updateLineQuantity = useCallback((lineKey: string, nextQty: number) => {
    const normalized = Math.floor(nextQty);
    if (!Number.isFinite(normalized) || normalized <= 0) {
      setEntries((prev) => prev.filter((e) => e.lineKey !== lineKey));
      return;
    }
    setEntries((prev) =>
      prev.map((e) =>
        e.lineKey === lineKey
          ? { ...e, quantity: Math.min(ORDER_CONFIG.maxQuantityPerItem, normalized) }
          : e
      )
    );
  }, []);

  const removeLine = useCallback((lineKey: string) => {
    setEntries((prev) => prev.filter((e) => e.lineKey !== lineKey));
  }, []);

  const clearCart = useCallback(() => {
    setEntries([]);
  }, []);

  const value = useMemo(
    () => ({
      summary,
      isDrawerOpen,
      activeProduct,
      activeCombo,
      activeCategory,
      toastMessage,
      setActiveCategory,
      openDrawer,
      closeDrawer,
      openProductModal,
      closeProductModal,
      openComboModal,
      closeComboModal,
      addItem,
      updateLineQuantity,
      removeLine,
      clearCart,
    }),
    [
      summary,
      isDrawerOpen,
      activeProduct,
      activeCombo,
      activeCategory,
      toastMessage,
      openDrawer,
      closeDrawer,
      openProductModal,
      closeProductModal,
      openComboModal,
      closeComboModal,
      addItem,
      updateLineQuantity,
      removeLine,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
