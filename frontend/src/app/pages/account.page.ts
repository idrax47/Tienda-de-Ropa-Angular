import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../core/services/auth.service';
import { CartService } from '../core/services/cart.service';
import { OrdersService, type Order, type ShippingStatus } from '../core/services/orders.service';

@Component({
  selector: 'app-account-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './account.page.html',
  styleUrl: './account.page.scss'
})
export class AccountPage implements OnInit, OnDestroy {
  protected readonly user = computed(() => this.auth.user());
  protected readonly orders = signal<Order[] | null>(null);
  protected readonly loading = signal(false);
  protected readonly hasOrders = computed(() => !!this.orders() && this.orders()!.some((o) => o.status === 'paid'));
  protected readonly sortedOrders = computed(() => {
    const list = this.orders();
    if (!list) return [];
    return [...list]
      .filter((o) => o.status === 'paid')
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  });
  protected readonly info = signal<string | null>(null);

  private sub?: Subscription;

  constructor(
    private readonly auth: AuthService,
    private readonly ordersService: OrdersService,
    private readonly cart: CartService,
    private readonly route: ActivatedRoute
  ) {}

  protected shippingStatusLabel(status: ShippingStatus | undefined): string {
    switch (status) {
      case 'shipped':
        return 'En camino';
      case 'delivered':
        return 'Entregado';
      case 'processing':
      default:
        return 'Preparando envío';
    }
  }

  async ngOnInit(): Promise<void> {
    const checkoutStatus = this.route.snapshot.queryParamMap.get('checkout');
    if (checkoutStatus === 'success') {
      this.info.set('Tu pago se ha completado correctamente. En unos minutos verás tu pedido en la lista.');
      // Limpiar carrito en el cliente tras un pago correcto
      this.cart.clear();
    }

    try {
      const u = await this.auth.requireUser();
      this.loading.set(true);
      this.sub = this.ordersService
        .getOrdersForUser(u.uid)
        .subscribe((orders) => {
          console.log('Pedidos cargados para usuario', u.uid, orders);
          this.orders.set(orders);
          this.loading.set(false);
        });
    } catch (e) {
      // Si no hay usuario autenticado, dejamos que la plantilla muestre el estado "No has iniciado sesión"
      console.warn('No se pudieron cargar pedidos porque no hay usuario autenticado', e);
    }
  }
  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }
}
