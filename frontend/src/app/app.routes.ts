import { Routes } from '@angular/router';
import { HomePage } from './pages/home.page';
import { ProductsPage } from './pages/products.page';
import { ProductDetailPage } from './pages/product-detail.page';
import { CartPage } from './pages/cart.page';
import { LoginPage } from './pages/login.page';
import { AccountPage } from './pages/account.page';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'Inicio' },
  { path: 'products', component: ProductsPage, title: 'Productos' },
  { path: 'products/:id', component: ProductDetailPage, title: 'Detalle de producto' },
  { path: 'cart', component: CartPage, title: 'Carrito' },
  { path: 'login', component: LoginPage, title: 'Iniciar sesión' },
  { path: 'account', component: AccountPage, title: 'Mi cuenta' },
  { path: '**', redirectTo: '' }
];
