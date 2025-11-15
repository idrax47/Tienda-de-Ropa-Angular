import { Injectable, computed, effect, signal } from '@angular/core';
import type { Product } from '../data/products';

export interface CartItem {
  product: Product;
  quantity: number;
}

const STORAGE_KEY = 'clothes-store/cart';

function loadInitialCart(): CartItem[] {
  if (typeof localStorage === 'undefined') {
    return [];
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      quantity: item.quantity ?? 1
    }));
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly _items = signal<CartItem[]>(loadInitialCart());
  private readonly _lastAdded = signal<Product | null>(null);

  readonly items = this._items.asReadonly();
  readonly totalQuantity = computed(() =>
    this._items().reduce((sum, item) => sum + item.quantity, 0)
  );
  readonly totalPrice = computed(() =>
    this._items().reduce((sum, item) => sum + item.product.price * item.quantity, 0)
  );
  readonly lastAdded = this._lastAdded.asReadonly();

  constructor() {
    effect(() => {
      const value = this._items();
      if (typeof localStorage === 'undefined') return;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
      } catch {
        // ignore storage errors
      }
    });
  }

  add(product: Product, quantity = 1): void {
    if (quantity <= 0) return;
    const items = this._items();
    const index = items.findIndex((i) => i.product.id === product.id);

    if (index === -1) {
      this._items.set([...items, { product, quantity }]);
    } else {
      const updated = [...items];
      updated[index] = {
        ...updated[index],
        quantity: updated[index].quantity + quantity
      };
      this._items.set(updated);
    }

    this._lastAdded.set(product);
  }

  setQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.remove(productId);
      return;
    }
    this._items.update((items) =>
      items.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  }

  remove(productId: number): void {
    this._items.update((items) =>
      items.filter((item) => item.product.id !== productId)
    );
  }

  clear(): void {
    this._items.set([]);
  }
}
