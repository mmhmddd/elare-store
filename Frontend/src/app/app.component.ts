import { Component } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HeaderComponent, FooterComponent, CartDrawerComponent } from './shared';
import { CartService } from './services';

@Component({
  selector: 'app-root', standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, CartDrawerComponent],
  template: `
    @if (!isAdmin()) { <app-header></app-header> }
    <main><router-outlet></router-outlet></main>
    @if (!isAdmin()) { <app-footer></app-footer> }
    <app-cart-drawer></app-cart-drawer>
    @if (cart.toast()) { <div class="toast">{{cart.toast()}}</div> }
  `,
})
export class AppComponent {
  constructor(public cart: CartService, private router: Router) {}
  isAdmin() { return this.router.url.startsWith('/admin'); }
}
