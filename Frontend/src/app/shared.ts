import { Component, HostListener, Input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product, egp, MAKEUP_SUBS, PERFUME_SUBS, SKINCARE_SUBS } from './models';
import { ApiService, CartService, imgUrl } from './services';

export const FLOWER = `<svg class="flower" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1.8 2.2 1.8 5 0 7-1.8-2-1.8-4.8 0-7Zm7.8 4.2c-.4 2.9-2.2 4.9-4.9 5.4.3-2.8 2-4.9 4.9-5.4ZM20 15c-2.4 1.6-5.2 1.5-7.2-.2 2.2-1.7 4.9-1.7 7.2.2Zm-8 7c-1.8-2.2-1.8-5 0-7 1.8 2 1.8 4.8 0 7Zm-8-7c2.3-1.9 5-1.9 7.2-.2-2 1.7-4.8 1.8-7.2.2Zm.2-8.8c2.9.5 4.6 2.6 4.9 5.4-2.7-.5-4.5-2.5-4.9-5.4Z"/><circle cx="12" cy="12" r="2.1" fill="#f6f4e9"/></svg>`;

@Component({ selector: 'app-flower', standalone: true, template: FLOWER })
export class FlowerComponent {}

@Component({
  selector: 'app-product-card', standalone: true, imports: [CommonModule, RouterLink],
  template: `
  <article class="card product-card">
    <a class="ph" [routerLink]="['/product', p._id]">
      @if (discount()) { <span class="badge discount">−{{discount()}}%</span> }
      @if (p.isOffer && p.inStock && !discount()) { <span class="badge">Offer</span> }
      @if (p.isFeatured && !p.isOffer && p.inStock) { <span class="badge new">New</span> }
      @if (!p.inStock || p.stock<=0) { <span class="badge out">Out of stock</span> }
      <img [src]="img(p.images[0])" [alt]="p.name" loading="lazy" (error)="onErr($event)">
      @if (p.images[1]) { <img class="alt" [src]="img(p.images[1])" [alt]="p.name" loading="lazy" (error)="onErr($event)"> }
    </a>
    <button class="wish" [class.on]="wished()" (click)="toggleWish()" [attr.aria-label]="wished() ? 'Remove from wishlist' : 'Add to wishlist'" [attr.aria-pressed]="wished()">
      <svg viewBox="0 0 24 24" [attr.fill]="wished() ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="1.8"><path d="M12 20.5C7 16.5 3.5 13.3 3.5 9.6 3.5 6.9 5.6 5 8 5c1.7 0 3.2.9 4 2.2C12.8 5.9 14.3 5 16 5c2.4 0 4.5 1.9 4.5 4.6 0 3.7-3.5 6.9-8.5 10.9Z"/></svg>
    </button>
    <div class="body">
      <span class="brand">{{p.brand}} · {{p.subcategory}}</span>
      <a class="name" [routerLink]="['/product', p._id]">{{p.name}}</a>
      <span class="size-line">@if (p.sizeMl) {{{p.sizeType==='mini'?'Mini':'Full size'}} · {{p.sizeMl}} ml}</span>
      @if (p.shades.length) { <span class="shade-dots" aria-label="Available shades">@for (sh of p.shades.slice(0,5); track sh.name) { <i [style.background]="sh.colorHex || '#e8b4bc'" [title]="sh.name"></i> }@if (p.shades.length>5) { <em>+{{p.shades.length-5}}</em> }</span> }
      @if (p.inStock && p.stock>0 && p.stock<=3) { <span class="low-stock">Only {{p.stock}} left</span> }
      <div class="price-row"><span class="price">{{egp(p.price)}}</span>@if(p.oldPrice){<span class="old">{{egp(p.oldPrice)}}</span>}</div>
      <div class="quick">
        <button class="btn small block add-cart" [disabled]="!p.inStock || p.stock<=0" (click)="quickAdd($event)" style="display:flex;align-items:center;justify-content:center;gap:8px">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/></svg>
          {{(!p.inStock || p.stock<=0) ? 'Out of stock' : (p.shades.length ? 'Choose shade' : 'Add to cart')}}
        </button>
      </div>
    </div>
  </article>`,
})
export class ProductCardComponent implements OnInit {
  @Input({ required: true }) p!: Product;
  egp = egp; img = imgUrl;
  wished = signal(false);
  ngOnInit() { try { this.wished.set((JSON.parse(localStorage.getItem('elare-wishlist') || '[]') as string[]).includes(this.p._id)); } catch {} }
  toggleWish() {
    let list: string[] = [];
    try { list = JSON.parse(localStorage.getItem('elare-wishlist') || '[]'); } catch {}
    list = list.includes(this.p._id) ? list.filter(id => id !== this.p._id) : [...list, this.p._id];
    try { localStorage.setItem('elare-wishlist', JSON.stringify(list)); } catch {}
    this.wished.set(list.includes(this.p._id));
  }
  constructor(private cart: CartService, private router: Router) {}
  onErr(e: Event) { (e.target as HTMLImageElement).src = 'assets/logo.svg'; }
  discount() { return this.p.oldPrice && this.p.oldPrice>this.p.price ? Math.round((1-this.p.price/this.p.oldPrice)*100) : 0; }
  quickAdd(e?: Event) { if (this.p.shades.length) this.router.navigate(['/product', this.p._id]); else this.cart.add(this.p, 1, undefined, true, e); }
}


@Component({
  selector: 'app-product-skeleton', standalone: true, imports: [CommonModule],
  template: `
  <div class="grid" aria-hidden="true">
    @for (i of items(); track i) {
      <div class="skeleton-card">
        <div class="sk-ph"></div>
        <div class="sk-body">
          <div class="sk-line short"></div>
          <div class="sk-line title"></div>
          <div class="sk-line"></div>
          <div class="sk-line price"></div>
          <div class="sk-btn"></div>
        </div>
      </div>
    }
  </div>`,
})
export class ProductSkeletonComponent {
  @Input() count = 6;
  items() { return Array.from({ length: Math.max(1, this.count) }, (_, i) => i); }
}

@Component({
  selector: 'app-free-bar', standalone: true, imports: [CommonModule],
  template: `
  <div style="background:var(--cream2);border-radius:12px;padding:14px 16px">
    @if (remaining() > 0) { <div><strong>{{egp(remaining())}}</strong> more for free delivery 🌸</div> }
    @else { <div><strong>You unlocked free delivery!</strong> 🌸</div> }
    <div class="progress"><i [style.width.%]="pct()"></i></div>
    <div style="display:flex;justify-content:space-between;font-size:13px;color:var(--muted)">
      <span>EGP 0</span><span>Free delivery · {{egp(threshold())}}</span></div>
  </div>`,
})
export class FreeBarComponent {
  egp = egp;
  constructor(public cart: CartService, private api: ApiService) {}
  threshold() { return this.api.settings().freeDeliveryThreshold || 3000; }
  remaining() { return Math.max(0, this.threshold() - this.cart.subtotal()); }
  pct() { return Math.min(100, this.cart.subtotal() / this.threshold() * 100); }
}

@Component({
  selector: 'app-addons', standalone: true, imports: [CommonModule, RouterLink],
  template: `
  @if (addons().length) {
    <h3 style="font-size:24px;margin:26px 0 14px">Complete your routine</h3>
    <div style="display:flex;gap:14px;overflow-x:auto;padding-bottom:8px">
      @for (p of addons(); track p._id) {
        <div style="min-width:158px;max-width:158px;background:var(--white);border:1px solid #eee5cf;border-radius:14px;overflow:hidden">
          <a [routerLink]="['/product',p._id]"><img [src]="img(p.images[0])" [alt]="p.name" style="width:100%;height:130px;object-fit:cover" (error)="onErr($event)"></a>
          <div style="padding:10px 12px">
            <div class="brand">{{p.brand}}</div>
            <div class="serif" style="font-size:15px">{{p.name}}</div>
            <div class="price" style="font-size:14px">{{egp(p.price)}}@if(p.oldPrice){<span class="old">{{egp(p.oldPrice)}}</span>}</div>
            <button class="btn small block add-cart" style="margin-top:8px" [disabled]="!p.inStock||p.stock<=0" (click)="add(p,$event)">Add +</button>
          </div>
        </div>
      }
    </div>
  }`,
})
export class AddonsComponent implements OnInit {
  addons = signal<Product[]>([]); egp = egp; img = imgUrl;
  constructor(private api: ApiService, private cart: CartService) {}
  ngOnInit() { this.api.getProducts({ addon: true }).subscribe(list => {
    const inCart = new Set(this.cart.items().map(i => i.productId));
    this.addons.set(list.filter(p => !inCart.has(p._id)).sort((a, b) => a.price - b.price).slice(0, 6));
  }); }
  add(p: Product, e?: Event) { this.cart.add(p, 1, p.shades[0]?.name, false, e); }
  onErr(e: Event) { (e.target as HTMLImageElement).src = 'assets/logo.svg'; }
}

@Component({
  selector: 'app-cart-drawer', standalone: true, imports: [CommonModule, RouterLink, FreeBarComponent, AddonsComponent],
  template: `
  @if (cart.drawerOpen()) {
  <div class="drawer-wrap">
    <div class="scrim" (click)="close()"></div>
    <aside class="drawer" aria-label="Shopping bag">
      <div class="drawer-head"><h3 style="font-size:26px">Your bag ({{cart.count()}})</h3>
        <button class="icon-btn" (click)="close()" aria-label="Close">✕</button></div>
      <div style="flex:1;overflow-y:auto;padding:18px 22px">
        @if (!cart.items().length) {
          <div class="empty"><h3>Your bag is empty</h3><p>Add something pretty 🌸</p>
          <a class="btn" routerLink="/shop/makeup" (click)="close()">Start shopping</a></div>
        } @else {
          <app-free-bar></app-free-bar>
          @for (i of cart.items(); track i.productId + (i.shadeName||'')) {
            <div class="cart-row">
              <img [src]="img(i.image)" [alt]="i.name" (error)="onErr($event)">
              <div style="flex:1">
                <div class="brand">{{i.brand}}</div>
                <div class="serif" style="font-size:17px">{{i.name}}</div>
                @if (i.shadeName) { <div style="color:var(--muted);font-size:13px">Shade: {{i.shadeName}}</div> }
                <div class="price">{{egp(i.price)}}@if(i.oldPrice){<span class="old">{{egp(i.oldPrice)}}</span>}</div>
                <div style="display:flex;align-items:center;gap:14px;margin-top:8px">
                  <span class="qty"><button (click)="cart.setQty(i,i.qty-1)">−</button><span>{{i.qty}}</span><button (click)="cart.setQty(i,i.qty+1)">+</button></span>
                  <button class="link-u" (click)="cart.remove(i)">Remove</button>
                </div>
              </div>
              <strong>{{egp(i.price*i.qty)}}</strong>
            </div>
          }
          <app-addons></app-addons>
        }
      </div>
      @if (cart.items().length) {
        <div style="padding:18px 22px;border-top:1px solid var(--line);background:var(--cream)">
          <div style="display:flex;justify-content:space-between;font-size:18px;margin-bottom:4px"><span>Subtotal</span><strong>{{egp(cart.subtotal())}}</strong></div>
          <p style="color:var(--muted);font-size:13px;margin:0 0 14px">Shipping calculated at checkout · InstaPay / Vodafone Cash</p>
          <a class="btn block" routerLink="/checkout" (click)="close()">Checkout · {{egp(cart.subtotal())}}</a>
          <div style="text-align:center;font-size:12px;color:var(--muted);margin-top:12px">Authentic &nbsp;·&nbsp; Secure checkout</div>
        </div>
      }
    </aside>
  </div> }`,
})
export class CartDrawerComponent {
  egp = egp; img = imgUrl;
  constructor(public cart: CartService) {}
  close() { this.cart.drawerOpen.set(false); }
  onErr(e: Event) { (e.target as HTMLImageElement).src = 'assets/logo.svg'; }
}

@Component({
  selector: 'app-header', standalone: true, imports: [CommonModule, RouterLink, RouterLinkActive, FormsModule, FlowerComponent],
  styles: [`
    header{position:sticky;top:0;z-index:100;background:rgba(248,241,220,.88);backdrop-filter:blur(14px) saturate(1.08);-webkit-backdrop-filter:blur(14px) saturate(1.08);border-bottom:1px solid rgba(217,198,156,.55);transition:border-color .45s ease}
    header::before{content:"";position:absolute;inset:0;background:radial-gradient(620px 220px at 50% -60%,rgba(237,169,187,.9),transparent 65%),linear-gradient(180deg,#f4bfcf 0%,#f7ccd6 72%,#f7ccd6 100%);opacity:0;transition:opacity .45s ease;pointer-events:none}
    header.over-hero{border-bottom-color:transparent}
    header.over-hero::before{opacity:1}
    header .wrap{position:relative;z-index:1}
    .bar{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;padding:6px 0;gap:8px}.logo{justify-self:center;display:flex;justify-content:center}
    .logo img{height:48px;width:auto;display:block}
    nav.main{display:flex;justify-content:center;gap:44px;border-top:1px solid #e9e1ca;padding:9px 0}
    .nav-item{position:relative;padding-bottom:6px;margin-bottom:-6px}
    .dropdown{position:absolute;top:100%;left:50%;transform:translate(-50%,8px);min-width:230px;background:var(--cream);border:1px solid var(--line);border-radius:14px;box-shadow:0 22px 44px rgba(75,56,15,.16);padding:14px 18px;opacity:0;visibility:hidden;transition:.22s;z-index:120;text-align:left}
    .nav-item:hover .dropdown,.nav-item:focus-within .dropdown{opacity:1;visibility:visible;transform:translate(-50%,0)}
    .dropdown h5{margin:4px 0 8px;font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:var(--muted);font-weight:500}
    .dropdown a{display:block;padding:6px 0;font-size:14px;letter-spacing:.06em;text-transform:none;border:0;color:var(--brown)}
    .dropdown a:hover{color:var(--rose)}
    .acc{border-bottom:1px solid #eee5cf}.acc-head{display:flex;align-items:center;justify-content:space-between;gap:10px}.acc-head>a{flex:1;border-bottom:0!important}.acc-arrow{width:38px;height:38px;flex:none;border:0;background:transparent;color:var(--brown);display:grid;place-items:center;padding:0;cursor:pointer}.acc-arrow svg{width:20px;height:20px;display:block;transition:transform .45s var(--ease)}.acc-arrow:hover,.acc-arrow:focus-visible{color:var(--rose);outline:none}.acc.open .acc-arrow svg{transform:rotate(180deg)}.acc-body{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .42s var(--ease),opacity .32s var(--ease)}.acc.open .acc-body{grid-template-rows:1fr;opacity:1}.acc-inner{overflow:hidden;min-height:0}.mobile-sub{padding:2px 0 14px 14px;font-family:'Jost',system-ui,sans-serif}.mobile-sub h6{margin:12px 0 3px;font-family:inherit;font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:var(--rose);font-weight:600}.mobile-sub a{font-family:inherit;font-size:13px;font-weight:500;letter-spacing:.12em;padding:8px 0;border:0;color:#6b5a38}
    nav.main a{letter-spacing:.3em;text-transform:uppercase;font-size:13px;font-weight:500;color:var(--brown);padding-bottom:4px;border-bottom:2px solid transparent;transition:.2s}
    nav.main a:hover{color:var(--rose)} nav.main a.active{border-color:var(--brown)}
    .icons{display:flex;justify-content:flex-end;gap:7px;align-items:center}header .icon-btn{width:36px;height:36px;border-radius:50%;padding:0}header .icon-btn svg{width:16px;height:16px}header .count-dot{top:-5px;right:-5px;min-width:17px;height:17px;font-size:10px}
    .bag-btn{width:40px!important;height:40px!important;border:1px solid rgba(75,56,15,.38)!important;background:#f3e9dc!important;color:var(--brown)!important;box-shadow:0 4px 12px rgba(75,56,15,.10)}.bag-btn svg{width:20px!important;height:20px!important}.bag-btn:hover{transform:translateY(-1px)}.bag-btn .count-dot{background:var(--brown);color:var(--cream);border:2px solid var(--cream);top:-6px;right:-6px}.bag-btn.bag-pop{animation:bagPop .55s var(--ease)}@keyframes bagPop{0%{transform:scale(1)}35%{transform:scale(1.22) rotate(-4deg)}65%{transform:scale(.94)}100%{transform:scale(1)}}
    .drawer-tools{margin-top:18px;padding-top:6px}.drawer-tools h5{margin:14px 0 8px;font-size:10px;letter-spacing:.28em;text-transform:uppercase;color:var(--rose);font-weight:600}.drawer-search{display:flex;gap:8px}.drawer-search input{flex:1;min-width:0}.drawer-search button{flex:none}.drawer-login{display:flex!important;align-items:center;gap:10px}.drawer-login svg{width:18px;height:18px;flex:none}.drawer-account-row{display:flex;align-items:stretch;gap:18px}.drawer-account-row>a{flex:1}.drawer-bag{display:flex!important;align-items:center;gap:10px}.drawer-bag svg{width:18px;height:18px;flex:none}
    .login-btn{display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;flex:none;border:1px solid var(--brown);border-radius:99px;color:var(--brown);font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;background:transparent}
    .login-btn:hover{background:var(--brown);color:var(--cream)}
    .login-btn span{display:none}.login-btn svg{width:16px;height:16px}@media(max-width:560px){.icons{gap:6px}}
    .burger{display:flex;align-items:center;justify-content:center;width:36px;height:36px;background:transparent;border:1px solid var(--brown);border-radius:50%;font-size:19px;line-height:1;color:var(--brown);justify-self:start;padding:6px;position:relative;z-index:210;touch-action:manipulation}
    .searchbar{border-top:1px solid #e9e1ca;padding:14px 0}
    .scrim-menu{position:fixed;inset:0;background:rgba(75,56,15,.42);z-index:290}.mobile-menu{position:fixed;top:0;left:0;bottom:0;height:100dvh;width:min(340px,86vw);background:var(--cream);z-index:300;padding:22px 24px 30px;overflow-y:auto;transform:translateX(-105%);visibility:hidden;pointer-events:none;transition:transform .35s cubic-bezier(.2,.8,.25,1),visibility 0s .35s;box-shadow:24px 0 50px rgba(75,56,15,.22)}.mobile-menu.open{transform:none;visibility:visible;pointer-events:auto;transition:transform .35s cubic-bezier(.2,.8,.25,1)}.mobile-menu h4{font-family:'Playfair Display',serif;font-size:26px;margin:4px 0 14px}
    .mobile-menu{font-family:'Jost',system-ui,sans-serif}.mobile-menu .icon-btn{width:36px;height:36px;border-radius:50%;padding:0}.mobile-menu a{display:block;padding:14px 4px;font-family:'Jost',system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;font-size:13px;font-weight:500;line-height:1.35;color:var(--brown);border-bottom:1px solid #eee5cf}.preorder-link{background:linear-gradient(120deg,var(--pink),#fff7f8);border:1px solid #efcdd3!important;border-radius:16px;padding:16px!important;margin:10px 0}.preorder-link small{display:block;font-family:inherit;letter-spacing:.18em;font-size:10px;font-weight:600;color:var(--rose);margin-top:5px;text-transform:uppercase}.preorder-foot small{display:block;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--pink2);margin-top:2px}
    @media(max-width:760px){.logo img{height:42px}.bar{padding:5px 0}}
  `],
  template: `
  <header [class.over-hero]="overHero()">
    <div class="wrap">
      <div class="bar">
        <div><button type="button" class="burger" (click)="toggleMenu()" [attr.aria-expanded]="menuOpen()" aria-controls="category-menu" aria-label="Open categories menu">☰</button></div>
        <a class="logo" routerLink="/" aria-label="Elaré home"><img src="assets/logo.svg" alt="Elaré"></a>
        <div class="icons">
          <button type="button" class="icon-btn bag-btn" data-cart-btn (click)="cart.drawerOpen.set(true)" aria-label="Your bag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5.2 8.2h13.6l-1.1 10.1a2 2 0 0 1-2 1.8H8.3a2 2 0 0 1-2-1.8L5.2 8.2Z" fill="rgba(246,244,233,.65)"/><path d="M8.7 10.5V6.8a3.3 3.3 0 0 1 6.6 0v3.7"/><circle cx="8.7" cy="10.5" r=".6" fill="currentColor" stroke="none"/><circle cx="15.3" cy="10.5" r=".6" fill="currentColor" stroke="none"/></svg>
            @if (cart.count()) { <span class="count-dot">{{cart.count()}}</span> }</button>
        </div>
      </div>
    </div>
  </header>
      @if (menuOpen()) { <div class="scrim-menu" (click)="closeMenu()"></div> }
      <nav id="category-menu" class="mobile-menu" [class.open]="menuOpen()" [attr.aria-hidden]="!menuOpen()" aria-label="Categories">
        <div style="display:flex;justify-content:space-between;align-items:center"><img src="assets/logo.svg" alt="Elaré" style="height:52px"><button class="icon-btn" (click)="closeMenu()" aria-label="Close menu">✕</button></div>
        <h4>Shop by category</h4>
        <a routerLink="/shop/all" (click)="closeMenu()">Shop All</a>
        <div class="acc" [class.open]="expanded()==='makeup'">
          <div class="acc-head"><a routerLink="/shop/makeup" (click)="closeMenu()">Makeup</a>
          <button type="button" class="acc-arrow" (click)="toggleAcc('makeup')" [attr.aria-expanded]="expanded()==='makeup'" aria-label="Expand Makeup"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg></button></div>
          <div class="acc-body"><div class="acc-inner"><div class="mobile-sub">
            <h6>Shop by use</h6>
            @for (s of makeupSubs; track s) { <a routerLink="/shop/makeup" [queryParams]="{sub:s}" (click)="closeMenu()">{{s}}</a> }
            @if (makeupBrands().length) { <h6>Brands</h6>@for (b of makeupBrands(); track b) { <a routerLink="/shop/makeup" [queryParams]="{brand:b}" (click)="closeMenu()">{{b}}</a> } }
          </div></div></div>
        </div>
        <div class="acc" [class.open]="expanded()==='perfumes'">
          <div class="acc-head"><a routerLink="/shop/perfumes" (click)="closeMenu()">Perfumes</a>
          <button type="button" class="acc-arrow" (click)="toggleAcc('perfumes')" [attr.aria-expanded]="expanded()==='perfumes'" aria-label="Expand Perfumes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg></button></div>
          <div class="acc-body"><div class="acc-inner"><div class="mobile-sub">
            @if (perfumeBrands().length) { <h6>Brands</h6>@for (b of perfumeBrands(); track b) { <a routerLink="/shop/perfumes" [queryParams]="{brand:b}" (click)="closeMenu()">{{b}}</a> } }
            <h6>Fragrance</h6>
            @for (s of perfumeSubs; track s) { <a routerLink="/shop/perfumes" [queryParams]="{sub:s}" (click)="closeMenu()">{{s}}</a> }
          </div></div></div>
        </div>
        <div class="acc" [class.open]="expanded()==='skincare'">
          <div class="acc-head"><a routerLink="/shop/skincare" (click)="closeMenu()">Skincare</a>
          <button type="button" class="acc-arrow" (click)="toggleAcc('skincare')" [attr.aria-expanded]="expanded()==='skincare'" aria-label="Expand Skincare"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg></button></div>
          <div class="acc-body"><div class="acc-inner"><div class="mobile-sub">
            <h6>Shop by use</h6>
            @for (s of skincareSubs; track s) { <a routerLink="/shop/skincare" [queryParams]="{sub:s}" (click)="closeMenu()">{{s}}</a> }
            @if (skincareBrands().length) { <h6>Brands</h6>@for (b of skincareBrands(); track b) { <a routerLink="/shop/skincare" [queryParams]="{brand:b}" (click)="closeMenu()">{{b}}</a> } }
          </div></div></div>
        </div>
        <a routerLink="/shop/offers" (click)="closeMenu()">Offers</a>
        <a class="preorder-link" routerLink="/pre-order" (click)="closeMenu()">Pre-Order<small>Request Order</small></a>
        <div class="drawer-tools">
          <h5>Search</h5>
          <form class="drawer-search" (ngSubmit)="doSearch()">
            <input class="input" name="q" [(ngModel)]="q" placeholder="Search blush, lipstick…" aria-label="Search products">
            <button class="btn small" type="submit" aria-label="Search"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg></button>
          </form>
          <h5>Account</h5>
          <div class="drawer-account-row">
            <a class="drawer-login" routerLink="/admin/login" (click)="closeMenu()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.4-3.6 4.1-5.4 7.5-5.4s6.1 1.8 7.5 5.4"/></svg>Login</a>
            <a class="drawer-bag" routerLink="/cart" (click)="closeMenu()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5.2 8.2h13.6l-1.1 10.1a2 2 0 0 1-2 1.8H8.3a2 2 0 0 1-2-1.8L5.2 8.2Z"/><path d="M8.7 10.5V6.8a3.3 3.3 0 0 1 6.6 0v3.7"/></svg>Bag ({{cart.count()}})</a>
          </div>
        </div>
      </nav>
`,
})
export class HeaderComponent implements OnInit {
  menuOpen = signal(false); expanded = signal<string|null>(null); q = ''; overHero = signal(false);
  makeupSubs = MAKEUP_SUBS; perfumeSubs = PERFUME_SUBS; skincareSubs = SKINCARE_SUBS;
  makeupBrands = signal<string[]>([]); perfumeBrands = signal<string[]>([]); skincareBrands = signal<string[]>([]);
  constructor(public cart: CartService, private router: Router, private api: ApiService) {}
  @HostListener('window:scroll') @HostListener('window:resize') onScroll() { this.checkHero(); }
  checkHero() {
    const hero = document.querySelector('.hero');
    if (!hero) { this.overHero.set(false); return; }
    const r = hero.getBoundingClientRect();
    this.overHero.set(r.bottom > 72 && r.top < window.innerHeight);
  }
  ngOnInit() {
    this.router.events.subscribe(e => { if (e instanceof NavigationEnd) setTimeout(() => this.checkHero(), 60); });
    setTimeout(() => this.checkHero(), 60);
    this.api.getProducts({}).subscribe(list => {
      const brands = (cat: string) => [...new Set(list.filter(p => p.category === cat).map(p => p.brand))].sort();
      this.makeupBrands.set(brands('makeup')); this.perfumeBrands.set(brands('perfumes')); this.skincareBrands.set(brands('skincare'));
    });
  }
  toggleMenu(){ this.menuOpen.update(v=>!v); if(!this.menuOpen()) this.expanded.set(null); }
  toggleAcc(k:string){ this.expanded.update(v=>v===k?null:k); }
  closeMenu(){ this.menuOpen.set(false); this.expanded.set(null); }
  doSearch() { this.closeMenu(); this.router.navigate(['/shop/all'], { queryParams: { search: this.q } }); }
}

@Component({
  selector: 'app-footer', standalone: true, imports: [CommonModule, RouterLink, FormsModule, FlowerComponent],
  styles: [`
    footer{background:var(--brown);color:#efe6cf;margin-top:0}
    .cols{display:grid;grid-template-columns:minmax(0,1fr);gap:36px;padding-top:58px;padding-bottom:40px}
    @media(min-width:860px){.cols{grid-template-columns:1.4fr 1fr 1fr 1.4fr}}
    h4{letter-spacing:.3em;text-transform:uppercase;font-size:12px;color:var(--pink2);margin:0 0 18px;font-weight:500}
    a.fl{display:block;padding:6px 0;color:#efe6cf;opacity:.9} a.fl:hover{opacity:1;color:var(--pink)}
    .logo-badge{display:inline-block;background:transparent}
    .logo-badge img{height:78px;display:block}
    .join{display:flex}.join input{flex:1;padding:13px 15px;border:1px solid #7a6435;background:transparent;color:var(--cream);font-family:inherit;outline:none;border-radius:10px 0 0 10px;min-width:0}
    .join input::placeholder{color:#c9b98d}.join button{border-radius:0 10px 10px 0}
  `],
  template: `
  <footer>
    <div class="wrap cols">
      <div>
        <span class="logo-badge"><img src="assets/logo-light.svg" alt="Elaré"></span>
        <p style="opacity:.85;max-width:320px">Beauty, chosen with care — makeup, perfumes & skincare, delivered across Egypt. <app-flower></app-flower></p>
        @if (api.settings().whatsapp) { <a class="fl" [href]="waLink()" target="_blank" rel="noopener">WhatsApp {{api.settings().whatsapp}}</a> }
        <a class="fl" href="https://www.instagram.com/elare.eg" target="_blank" rel="noopener">Instagram &#64;elare.eg</a>
        <a class="fl" href="https://www.tiktok.com/@elare.eg" target="_blank" rel="noopener">TikTok &#64;elare.eg</a>
        <p style="opacity:.75;font-size:14px">Join the community 🌸<br>Pay with InstaPay or Vodafone Cash</p>
      </div>
      <div><h4>Shop</h4>
        <a class="fl" routerLink="/shop/makeup">Makeup</a>
        <a class="fl" routerLink="/shop/perfumes">Perfumes</a>
        <a class="fl" routerLink="/shop/skincare">Skincare</a>
        <a class="fl" routerLink="/shop/offers">Offers</a>
        <a class="fl" routerLink="/shop/all">Shop all</a>
        <a class="fl" routerLink="/cart">Your bag</a>
        <a class="fl preorder-foot" routerLink="/pre-order">Pre-Order<small>Request Order</small></a>
      </div>
      <div><h4>Help</h4>
        <a class="fl" routerLink="/help/contact">Contact</a>
        <a class="fl" routerLink="/help/shipping">Shipping</a>
        <a class="fl" routerLink="/help/privacy-policy">Privacy Policy</a>
        <a class="fl" routerLink="/admin/login">Admin</a>
      </div>
      <div><h4>New arrivals and offers, first.</h4>
        @if (joined()) { <p>Welcome to the Elaré community 🌸</p> }
        @else { <form class="join" (ngSubmit)="join()">
          <input type="email" name="email" [(ngModel)]="email" placeholder="Email address" required>
          <button class="btn pink" type="submit">Join</button></form> }
        <p style="opacity:.7;font-size:13px">One pretty email now and then. No spam, ever.</p>
      </div>
    </div>
    <div style="border-top:1px solid #5d4a22;padding:18px 0;text-align:center;font-size:13px;opacity:.8">
      © {{year}} Elaré 🌸 · Authentic · Secure checkout</div>
  </footer>`,
})
export class FooterComponent {
  email = ''; joined = signal(false); year = new Date().getFullYear();
  constructor(public api: ApiService) {}
  join() { if (this.email.includes('@')) this.joined.set(true); }
  waLink() { return 'https://wa.me/' + (this.api.settings().whatsapp || '').replace(/[^0-9]/g, ''); }
}
