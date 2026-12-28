import { Routes } from '@angular/router';
import { HomeComponent, ShopComponent, ProductComponent, CartPageComponent, CheckoutComponent, InfoComponent, PreOrderComponent } from './pages';
import { AdminComponent, AdminLoginComponent, adminGuard } from './admin';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Elaré — Makeup & Perfumes' },
  { path: 'shop/:category', component: ShopComponent, title: 'Shop — Elaré' },
  { path: 'product/:id', component: ProductComponent, title: 'Product — Elaré' },
  { path: 'cart', component: CartPageComponent, title: 'Your bag — Elaré' },
  { path: 'checkout', component: CheckoutComponent, title: 'Checkout — Elaré' },
  { path: 'pre-order', component: PreOrderComponent, title: 'Pre-Order — Elaré' },
  { path: 'help/:page', component: InfoComponent, title: 'Help — Elaré' },
  { path: 'admin/login', component: AdminLoginComponent, title: 'Admin login — Elaré' },
  { path: 'admin', component: AdminComponent, canActivate: [adminGuard], title: 'Admin — Elaré' },
  { path: '**', redirectTo: '' },
];
