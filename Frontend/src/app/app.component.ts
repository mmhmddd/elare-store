import { Component, signal } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HeaderComponent, FooterComponent, CartDrawerComponent } from './shared';
import { CartService } from './services';

@Component({
  selector: 'app-root', standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, CartDrawerComponent],
  styles: [`
    .splash{pointer-events:none;position:fixed;inset:0;z-index:999;background:linear-gradient(160deg,#f7c8d3,#f3d9dc 55%,#f6f4e9);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;animation:splashOut .55s ease 1.75s forwards}
    .splash img{width:min(340px,76vw);animation:logoIn 1.5s cubic-bezier(.2,.8,.25,1) both}
    .splash p{letter-spacing:.42em;text-transform:uppercase;font-size:11px;color:var(--brown);margin:0;animation:logoIn 1.5s .25s cubic-bezier(.2,.8,.25,1) both}
    @keyframes logoIn{from{opacity:0;transform:scale(.82) translateY(18px);filter:blur(6px)}to{opacity:1;transform:none;filter:none}}
    @keyframes splashOut{to{opacity:0;visibility:hidden;transform:scale(1.04)}}
    @media(prefers-reduced-motion:reduce){.splash{display:none}}
  `],
  template: `
    @if (splash()) { <div class="splash" aria-hidden="true"><img src="assets/logo.svg" alt=""><p>Soft beauty, made to bloom</p></div> }
    @if (!isAdmin()) { <app-header></app-header> }
    <main><router-outlet></router-outlet></main>
    @if (!isAdmin()) { <app-footer></app-footer> }
    <app-cart-drawer></app-cart-drawer>
    @if (cart.toast()) { <div class="toast">{{cart.toast()}}</div> }
  `,
})
export class AppComponent {
  splash = signal(true);
  constructor(public cart: CartService, private router: Router) {}
  ngOnInit(){ setTimeout(()=>this.splash.set(false),2350); }
  isAdmin() { return this.router.url.startsWith('/admin'); }
}
