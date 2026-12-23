"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { PRODUCT_BY_ID, SHIPPING_FLAT_NGN } from "@/lib/store-catalog";

export interface CartItem {
  productId: string;
  size: string | null;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotalNgn: number;
  shippingNgn: number;
  totalNgn: number;
  addItem: (productId: string, quantity: number, size?: string | null) => void;
  updateQuantity: (productId: string, size: string | null, quantity: number) => void;
  removeItem: (productId: string, size: string | null) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "berserk_cart_v2";
const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) {
          setItems(
            parsed.filter(
              (item) =>
                item &&
                typeof item.productId === "string" &&
                PRODUCT_BY_ID.has(item.productId) &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            )
          );
        }
      }
    } catch {
      // ignore invalid stored cart
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore quota errors
    }
  }, [items, hydrated]);

  const addItem = (productId: string, quantity: number, size: string | null = null) => {
    if (!PRODUCT_BY_ID.has(productId) || quantity < 1) return;
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === productId && i.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(50, next[idx].quantity + quantity) };
        return next;
      }
      return [...prev, { productId, size, quantity: Math.min(50, quantity) }];
    });
  };

  const updateQuantity = (productId: string, size: string | null, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId, size);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.size === size
          ? { ...i, quantity: Math.min(50, quantity) }
          : i
      )
    );
  };

  const removeItem = (productId: string, size: string | null) => {
    setItems((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  };

  const clearCart = () => setItems([]);

  const summary = useMemo(() => {
    let subtotalNgn = 0;
    let totalCount = 0;
    for (const item of items) {
      const product = PRODUCT_BY_ID.get(item.productId);
      if (!product) continue;
      subtotalNgn += product.priceNgn * item.quantity;
      totalCount += item.quantity;
    }
    const shippingNgn = items.length > 0 ? SHIPPING_FLAT_NGN : 0;
    return {
      totalCount,
      subtotalNgn,
      shippingNgn,
      totalNgn: subtotalNgn + shippingNgn,
    };
  }, [items]);

  const value: CartContextValue = {
    items,
    ...summary,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
