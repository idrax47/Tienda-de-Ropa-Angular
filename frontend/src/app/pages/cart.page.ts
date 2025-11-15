import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { CartService, type CartItem } from '../core/services/cart.service';
import { OrdersService } from '../core/services/orders.service';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.page.html',
  styleUrl: './cart.page.scss'
})
export class CartPage {
  protected readonly items;
  protected readonly totalPrice;
  protected message: string | null = null;

  constructor(
    private readonly cart: CartService,
    private readonly auth: AuthService,
    private readonly orders: OrdersService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {
    this.items = this.cart.items;
    this.totalPrice = this.cart.totalPrice;

    const checkoutStatus = this.route.snapshot.queryParamMap.get('checkout');
    if (checkoutStatus === 'cancelled') {
      this.message = 'Has cancelado el pago. Puedes revisar el carrito y volver a intentarlo cuando quieras.';
    }
  }

  protected increase(item: CartItem): void {
    this.cart.setQuantity(item.product.id, item.quantity + 1);
  }

  protected decrease(item: CartItem): void {
    this.cart.setQuantity(item.product.id, item.quantity - 1);
  }

  protected remove(item: CartItem): void {
    this.cart.remove(item.product.id);
  }

  protected clear(): void {
    this.cart.clear();
  }

  protected async checkout(): Promise<void> {
    const items = this.cart.items();
    if (!items.length) return;

    try {
      const user = await this.auth.requireUser();
      // Opcional: aquí podrías crear un pedido "pending" en Firestore
      // await this.orders.createOrder(user, items, this.totalPrice());

      const body = {
        items: items.map((i) => ({
          name: i.product.name,
          price: i.product.price,
          quantity: i.quantity
        })),
        userId: user.uid
      };

      const res = await fetch('http://localhost:4242/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      });

      if (!res.ok) {
        console.error('Error al crear sesión de pago', await res.text());
        return;
      }

      const data = await res.json();

      // Nota: la creación del pedido pendiente desde el cliente está desactivada
      // porque las reglas de Firestore actuales no permiten escribir en 'orders'.
      // Más adelante se puede mover la creación de pedidos al backend (webhook).

      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (e: any) {
      if (e?.message === 'NOT_AUTHENTICATED') {
        await this.router.navigateByUrl('/login');
        return;
      }
      console.error('Error al iniciar pago', e);
    }
  }
}
