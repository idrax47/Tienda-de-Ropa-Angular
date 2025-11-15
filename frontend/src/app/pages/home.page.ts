import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRODUCTS, type Product } from '../core/data/products';
import { CartService } from '../core/services/cart.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss'
})
export class HomePage {
  protected readonly featuredProducts = PRODUCTS.filter((p: Product) => p.featured);

  constructor(private readonly cart: CartService) {}

  protected addToCart(product: Product): void {
    this.cart.add(product, 1);
  }
}
