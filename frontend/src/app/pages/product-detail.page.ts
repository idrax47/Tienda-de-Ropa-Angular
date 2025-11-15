import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { getProductById, type Product } from '../core/data/products';
import { CartService } from '../core/services/cart.service';

@Component({
  selector: 'app-product-detail-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-detail.page.html',
  styleUrl: './product-detail.page.scss'
})
export class ProductDetailPage {
  protected product?: Product;

  constructor(
    private readonly route: ActivatedRoute,
    private readonly cart: CartService
  ) {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.product = getProductById(id);
  }

  protected addToCart(product: Product): void {
    this.cart.add(product, 1);
  }
}
