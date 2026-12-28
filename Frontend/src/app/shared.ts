import { Component, Input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product, egp, MAKEUP_SUBS, PERFUME_SUBS, SKINCARE_SUBS } from './models';
import { ApiService, CartService, imgUrl } from './services';

export const FLOWER = `<svg class="flower" width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2c1.8 2.2 1.8 5 0 7-1.8-2-1.8-4.8 0-7Zm7.8 4.2c-.4 2.9-2.2 4.9-4.9 5.4.3-2.8 2-4.9 4.9-5.4ZM20 15c-2.4 1.6-5.2 1.5-7.2-.2 2.2-1.7 4.9-1.7 7.2.2Zm-8 7c-1.8-2.2-1.8-5 0-7 1.8 2 1.8 4.8 0 7Zm-8-7c2.3-1.9 5-1.9 7.2-.2-2 1.7-4.8 1.8-7.2.2Zm.2-8.8c2.9.5 4.6 2.6 4.9 5.4-2.7-.5-4.5-2.5-4.9-5.4Z"/><circle cx="12" cy="12" r="2.1" fill="#f6f4e9"/></svg>`;

@Component({ selector: 'app-flower', standalone: true, template: FLOWER })
export class FlowerComponent {}

@Component({
  selector: 'app-product-card', standalone: true, imports: [CommonModule, RouterLink],
  template: `
  <article class="card" style="position:relative">
    <a class="ph" [routerLink]="['/product', p._id]">
      @if (p.isOffer && p.inStock) { <span class="badge">Offer</span> }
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
      <span class="size-line" style="color:var(--muted);font-size:13px">@if (p.sizeMl) {{{p.sizeType==='mini'?'Mini':'Full size'}} · {{p.sizeMl}} ml}</span>
      <div class="price-row"><span class="price">{{egp(p.price)}}</span>@if(p.oldPrice){<span class="old">{{egp(p.oldPrice)}}</span>}</div>
      <div class="quick">
        <button class="btn small block" [disabled]="!p.inStock || p.stock<=0" (click)="quickAdd()" style="display:flex;align-items:center;justify-content:center;gap:8px">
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
  quickAdd() { if (this.p.shades.length) this.router.navigate(['/product', this.p._id]); else this.cart.add(this.p); }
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
            <button class="btn small block" style="margin-top:8px" [disabled]="!p.inStock||p.stock<=0" (click)="add(p)">Add +</button>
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
  add(p: Product) { this.cart.add(p, 1, p.shades[0]?.name, false); }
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
          <div style="text-align:center;font-size:12px;color:var(--muted);margin-top:12px">Authentic &nbsp;·&nbsp; 7-day returns &nbsp;·&nbsp; Secure checkout</div>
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
    header{position:sticky;top:0;z-index:100;background:rgba(246,244,233,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
    .bar{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;padding:10px 0;gap:10px}
    .logo img{height:62px;width:auto;display:block}
    nav.main{display:flex;justify-content:center;gap:44px;border-top:1px solid #e9e1ca;padding:13px 0}
    .nav-item{position:relative;padding-bottom:6px;margin-bottom:-6px}
    .dropdown{position:absolute;top:100%;left:50%;transform:translate(-50%,8px);min-width:230px;background:var(--cream);border:1px solid var(--line);border-radius:14px;box-shadow:0 22px 44px rgba(75,56,15,.16);padding:14px 18px;opacity:0;visibility:hidden;transition:.22s;z-index:120;text-align:left}
    .nav-item:hover .dropdown,.nav-item:focus-within .dropdown{opacity:1;visibility:visible;transform:translate(-50%,0)}
    .dropdown h5{margin:4px 0 8px;font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:var(--muted);font-weight:500}
    .dropdown a{display:block;padding:6px 0;font-size:14px;letter-spacing:.06em;text-transform:none;border:0;color:var(--brown)}
    .dropdown a:hover{color:var(--rose)}
    .mobile-sub{padding:2px 0 10px 14px}.mobile-sub a{font-size:13px;letter-spacing:.14em;padding:8px 0;border:0;color:#6b5a38}
    nav.main a{letter-spacing:.3em;text-transform:uppercase;font-size:13px;font-weight:500;color:var(--brown);padding-bottom:4px;border-bottom:2px solid transparent;transition:.2s}
    nav.main a:hover{color:var(--rose)} nav.main a.active{border-color:var(--brown)}
    .icons{display:flex;justify-content:flex-end;gap:10px}
    .burger{display:none;background:none;border:0;font-size:24px;color:var(--brown);justify-self:start;padding:6px}
    .searchbar{border-top:1px solid #e9e1ca;padding:14px 0}
    .mobile-menu{display:none;border-top:1px solid #e9e1ca;padding:10px 0 18px}
    .mobile-menu a{display:block;padding:12px 4px;letter-spacing:.28em;text-transform:uppercase;font-size:14px;border-bottom:1px solid #eee5cf}
    @media(max-width:760px){nav.main{display:none}.burger{display:block}.logo img{height:50px}.mobile-menu.open{display:block}}
  `],
  template: `
  <header>
    <div class="wrap">
      <div class="bar">
        <div><button class="burger" (click)="menuOpen.set(!menuOpen())" aria-label="Menu">☰</button></div>
        <a class="logo" routerLink="/" aria-label="Elaré home"><img src="assets/logo.svg" alt="Elaré"></a>
        <div class="icons">
          <button class="icon-btn" (click)="searchOpen.set(!searchOpen())" aria-label="Search"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg></button>
          <button class="icon-btn" (click)="cart.drawerOpen.set(true)" aria-label="Bag"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8"/></svg>
            @if (cart.count()) { <span class="count-dot">{{cart.count()}}</span> }</button>
        </div>
      </div>
      @if (searchOpen()) {
        <div class="searchbar"><form (ngSubmit)="doSearch()" style="display:flex;gap:10px;max-width:620px;margin:0 auto">
          <input class="input" name="q" [(ngModel)]="q" placeholder="Search blush, lipstick, perfume…" autofocus>
          <button class="btn" type="submit">Search</button></form></div>
      }
      <nav class="main">
        <div class="nav-item">
          <a routerLink="/shop/makeup" routerLinkActive="active">Makeup</a>
          <div class="dropdown">
            <h5>Shop by category</h5>
            @for (s of makeupSubs; track s) { <a routerLink="/shop/makeup" [queryParams]="{sub:s}">{{s}}</a> }
            @if (makeupBrands().length) { <h5 style="margin-top:12px">Brands</h5>
              @for (b of makeupBrands(); track b) { <a routerLink="/shop/makeup" [queryParams]="{brand:b}">{{b}}</a> } }
          </div>
        </div>
        <div class="nav-item">
          <a routerLink="/shop/perfumes" routerLinkActive="active">Perfumes</a>
          <div class="dropdown">
            <h5>Perfume brands</h5>
            @for (b of perfumeBrands(); track b) { <a routerLink="/shop/perfumes" [queryParams]="{brand:b}">{{b}}</a> }
            <h5 style="margin-top:12px">Shop by family</h5>
            @for (s of perfumeSubs; track s) { <a routerLink="/shop/perfumes" [queryParams]="{sub:s}">{{s}}</a> }
          </div>
        </div>
        <div class="nav-item">
          <a routerLink="/shop/skincare" routerLinkActive="active">Skincare</a>
          <div class="dropdown">
            <h5>Shop by category</h5>
            @for (s of skincareSubs; track s) { <a routerLink="/shop/skincare" [queryParams]="{sub:s}">{{s}}</a> }
            @if (skincareBrands().length) { <h5 style="margin-top:12px">Brands</h5>
              @for (b of skincareBrands(); track b) { <a routerLink="/shop/skincare" [queryParams]="{brand:b}">{{b}}</a> } }
          </div>
        </div>
        <div class="nav-item"><a routerLink="/shop/offers" routerLinkActive="active">Offers</a></div>
        <div class="nav-item"><a routerLink="/pre-order" routerLinkActive="active">Pre-Order</a></div>
      </nav>
      <nav class="mobile-menu" [class.open]="menuOpen()">
        <a routerLink="/shop/makeup" (click)="menuOpen.set(false)">Makeup</a>
        <div class="mobile-sub">@for (s of makeupSubs; track s) { <a routerLink="/shop/makeup" [queryParams]="{sub:s}" (click)="menuOpen.set(false)">{{s}}</a> }</div>
        <a routerLink="/shop/perfumes" (click)="menuOpen.set(false)">Perfumes</a>
        <div class="mobile-sub">@for (b of perfumeBrands(); track b) { <a routerLink="/shop/perfumes" [queryParams]="{brand:b}" (click)="menuOpen.set(false)">{{b}}</a> }</div>
        <a routerLink="/shop/skincare" (click)="menuOpen.set(false)">Skincare</a>
        <div class="mobile-sub">@for (s of skincareSubs; track s) { <a routerLink="/shop/skincare" [queryParams]="{sub:s}" (click)="menuOpen.set(false)">{{s}}</a> }</div>
        <a routerLink="/shop/offers" (click)="menuOpen.set(false)">Offers</a>
        <a routerLink="/pre-order" (click)="menuOpen.set(false)">Pre-Order</a>
        <a routerLink="/cart" (click)="menuOpen.set(false)">Your bag ({{cart.count()}})</a>
      </nav>
    </div>
  </header>`,
})
export class HeaderComponent implements OnInit {
  menuOpen = signal(false); searchOpen = signal(false); q = '';
  makeupSubs = MAKEUP_SUBS; perfumeSubs = PERFUME_SUBS; skincareSubs = SKINCARE_SUBS;
  makeupBrands = signal<string[]>([]); perfumeBrands = signal<string[]>([]); skincareBrands = signal<string[]>([]);
  constructor(public cart: CartService, private router: Router, private api: ApiService) {}
  ngOnInit() {
    this.api.getProducts({}).subscribe(list => {
      const brands = (cat: string) => [...new Set(list.filter(p => p.category === cat).map(p => p.brand))].sort();
      this.makeupBrands.set(brands('makeup')); this.perfumeBrands.set(brands('perfumes')); this.skincareBrands.set(brands('skincare'));
    });
  }
  doSearch() { this.searchOpen.set(false); this.router.navigate(['/shop/all'], { queryParams: { search: this.q } }); }
}

@Component({
  selector: 'app-footer', standalone: true, imports: [CommonModule, RouterLink, FormsModule, FlowerComponent],
  styles: [`
    footer{background:var(--brown);color:#efe6cf;margin-top:0}
    .cols{display:grid;grid-template-columns:minmax(0,1fr);gap:36px;padding-top:58px;padding-bottom:40px}
    @media(min-width:860px){.cols{grid-template-columns:1.4fr 1fr 1fr 1.4fr}}
    h4{letter-spacing:.3em;text-transform:uppercase;font-size:12px;color:var(--pink2);margin:0 0 18px;font-weight:500}
    a.fl{display:block;padding:6px 0;color:#efe6cf;opacity:.9} a.fl:hover{opacity:1;color:var(--pink)}
    .logo-badge{background:var(--cream);border-radius:16px;display:inline-block;padding:8px 18px}
    .logo-badge img{height:64px;display:block}
    .join{display:flex}.join input{flex:1;padding:13px 15px;border:1px solid #7a6435;background:transparent;color:var(--cream);font-family:inherit;outline:none;border-radius:10px 0 0 10px;min-width:0}
    .join input::placeholder{color:#c9b98d}.join button{border-radius:0 10px 10px 0}
  `],
  template: `
  <footer>
    <div class="wrap cols">
      <div>
        <span class="logo-badge"><img src="assets/logo.svg" alt="Elaré"></span>
        <p style="opacity:.85;max-width:320px">Soft, feminine beauty — makeup, perfumes & skincare chosen with love, delivered across Egypt. <app-flower></app-flower></p>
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
        <a class="fl" routerLink="/pre-order">Pre-Order</a>
      </div>
      <div><h4>Help</h4>
        <a class="fl" routerLink="/help/contact">Contact</a>
        <a class="fl" routerLink="/help/shipping">Shipping</a>
        <a class="fl" routerLink="/help/returns">Returns</a>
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
      © {{year}} Elaré 🌸 · Authentic · 7-day returns · Secure checkout</div>
  </footer>`,
})
export class FooterComponent {
  email = ''; joined = signal(false); year = new Date().getFullYear();
  constructor(public api: ApiService) {}
  join() { if (this.email.includes('@')) this.joined.set(true); }
  waLink() { return 'https://wa.me/' + (this.api.settings().whatsapp || '').replace(/[^0-9]/g, ''); }
}
