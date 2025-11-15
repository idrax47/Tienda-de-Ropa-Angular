import { CommonModule } from '@angular/common';
import { Component, effect, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CartService } from './core/services/cart.service';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('Clothes Store');
  protected readonly showCartToast = signal(false);

  private toastTimeout: ReturnType<typeof setTimeout> | null = null;

  constructor(
    public readonly cart: CartService,
    public readonly auth: AuthService,
    private readonly router: Router
  ) {
    effect(() => {
      const last = this.cart.lastAdded();
      if (!last) {
        return;
      }

      this.showCartToast.set(true);

      if (this.toastTimeout) {
        clearTimeout(this.toastTimeout);
      }

      this.toastTimeout = setTimeout(() => {
        this.showCartToast.set(false);
      }, 2000);
    });
  }

  protected async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigateByUrl('/');
  }
}
