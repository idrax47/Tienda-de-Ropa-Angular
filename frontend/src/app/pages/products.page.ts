import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRODUCTS, type Product } from '../core/data/products';
import { CartService } from '../core/services/cart.service';

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './products.page.html',
  styleUrl: './products.page.scss'
})
export class ProductsPage {
  private readonly allProducts = PRODUCTS;

  protected readonly categories = [
    'Todo',
    ...Array.from(new Set(this.allProducts.map((p: Product) => p.category)))
  ];

  protected readonly selectedCategory = signal<string>('Todo');

  protected readonly products = computed(() => {
    const category = this.selectedCategory();
    if (category === 'Todo') return this.allProducts;
    return this.allProducts.filter((p: Product) => p.category === category);
  });

  constructor(private readonly cart: CartService) {}

  protected selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  protected addToCart(product: Product): void {
    this.cart.add(product, 1);
  }
}
