import { Component, signal } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HeaderComponent, FooterComponent, CartDrawerComponent } from './shared';
import { CartService } from './services';

@Component({
  selector: 'app-root', standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, CartDrawerComponent],
  styles: [`
    .splash{pointer-events:none;position:fixed;inset:0;z-index:999;overflow:hidden;background:linear-gradient(165deg,#f6c3d0 0%,#f8dccf 48%,#f8f1dc 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;animation:splashOut .7s cubic-bezier(.22,.8,.24,1) 1.85s forwards}
    .splash::before,.splash::after{content:"";position:absolute;border-radius:50%;filter:blur(46px);opacity:.75}
    .splash::before{width:56vmin;height:56vmin;left:-14vmin;top:-16vmin;background:radial-gradient(circle,#f2b8c6,transparent 68%);animation:aurora 3.2s ease-in-out infinite alternate}
    .splash::after{width:62vmin;height:62vmin;right:-18vmin;bottom:-20vmin;background:radial-gradient(circle,#efe0bd,transparent 68%);animation:aurora 3.8s ease-in-out infinite alternate-reverse}
    .splash-logo{position:relative;z-index:1;padding:26px 34px;border-radius:999px;background:rgba(255,253,246,.34);border:1px solid rgba(255,255,255,.65);box-shadow:0 30px 70px rgba(183,110,121,.22),inset 0 1px 0 rgba(255,255,255,.8);backdrop-filter:blur(14px);overflow:hidden;animation:haloIn 1.25s cubic-bezier(.22,.8,.24,1) both}
    .splash-logo::after{content:"";position:absolute;inset:-40% auto -40% -30%;width:42%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);transform:skewX(-18deg);animation:shine 1.5s .45s cubic-bezier(.22,.8,.24,1) both}
    .splash img{width:min(330px,72vw);display:block;animation:logoIn 1.35s cubic-bezier(.22,.8,.24,1) both;filter:drop-shadow(0 12px 24px rgba(75,56,15,.16))}
    .splash-line{position:relative;z-index:1;width:0;height:1px;background:linear-gradient(90deg,transparent,var(--rose),transparent);animation:lineGrow 1s .55s cubic-bezier(.22,.8,.24,1) forwards}
    .splash p{position:relative;z-index:1;letter-spacing:.42em;text-indent:.42em;text-transform:uppercase;font-size:11px;color:var(--brown);margin:0;animation:tagIn 1.15s .35s cubic-bezier(.22,.8,.24,1) both}
    @keyframes aurora{from{transform:translate3d(0,0,0) scale(1)}to{transform:translate3d(7vmin,5vmin,0) scale(1.14)}}
    @keyframes haloIn{from{opacity:0;transform:translateY(16px) scale(.94)}to{opacity:1;transform:none}}
    @keyframes logoIn{from{opacity:0;transform:scale(.9) translateY(10px);filter:blur(10px) drop-shadow(0 12px 24px rgba(75,56,15,.16))}to{opacity:1;transform:none;filter:blur(0) drop-shadow(0 12px 24px rgba(75,56,15,.16))}}
    @keyframes shine{from{left:-45%}to{left:125%}}
    @keyframes lineGrow{to{width:min(220px,52vw)}}
    @keyframes tagIn{from{opacity:0;transform:translateY(8px);letter-spacing:.2em}to{opacity:1;transform:none;letter-spacing:.42em}}
    @keyframes splashOut{to{opacity:0;visibility:hidden;transform:scale(1.025);filter:blur(4px)}}
    @media(prefers-reduced-motion:reduce){.splash{display:none}}
  `],
  template: `
    @if (splash()) { <div class="splash" aria-hidden="true"><div class="splash-logo"><img src="assets/logo.svg" alt=""></div><div class="splash-line"></div><p>Soft beauty, made to bloom</p></div> }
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
  ngOnInit(){ setTimeout(()=>this.splash.set(false),2600); }
  isAdmin() { return this.router.url.startsWith('/admin'); }
}
