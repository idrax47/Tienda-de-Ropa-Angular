import { Injectable } from '@angular/core';
import { Firestore, addDoc, collection, collectionData, query, where } from '@angular/fire/firestore';
import { User } from '@angular/fire/auth';
import { CartItem } from './cart.service';
import { Observable } from 'rxjs';

export type ShippingStatus = 'processing' | 'shipped' | 'delivered';

export interface Order {
  id?: string;
  userId: string;
  amount: number;
  createdAt: string;
  status: 'pending' | 'paid' | 'cancelled';
  shippingStatus?: ShippingStatus;
  stripeSessionId?: string;
  items: Array<{
    productId: number;
    name: string;
    price: number;
    quantity: number;
  }>;
}

@Injectable({ providedIn: 'root' })
export class OrdersService {
  constructor(private readonly db: Firestore) {}

  createPendingOrder(user: User, items: CartItem[], amount: number, stripeSessionId: string): Promise<string> {
    const ref = collection(this.db, 'orders');
    const order: Order = {
      userId: user.uid,
      amount,
      createdAt: new Date().toISOString(),
      status: 'pending',
      items: items.map((i) => ({
        productId: i.product.id,
        name: i.product.name,
        price: i.product.price,
        quantity: i.quantity
      }))
    };

    return addDoc(ref, { ...order, stripeSessionId }).then((doc) => doc.id);
  }

  getOrdersForUser(userId: string): Observable<Order[]> {
    const ref = collection(this.db, 'orders');
    const q = query(ref, where('userId', '==', userId));
    return collectionData(q, { idField: 'id' }) as Observable<Order[]>;
  }
}
