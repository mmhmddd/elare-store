import { Component, Input, OnInit, OnChanges, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product, Order, egp, MAKEUP_SUBS, PERFUME_SUBS, SKINCARE_SUBS } from './models';
import { ApiService, CartService, imgUrl, apiError } from './services';
import { ProductCardComponent, FlowerComponent, AddonsComponent, FreeBarComponent } from './shared';

const heroImg = 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=1200&auto=format&fit=crop';
const makeupImg = 'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?q=80&w=900&auto=format&fit=crop';
const perfumeImg = 'https://images.unsplash.com/photo-1541643600914-78b084683601?q=80&w=900&auto=format&fit=crop';
const skincareImg = 'https://images.unsplash.com/photo-1556228720-195a672e8a03?q=80&w=900&auto=format&fit=crop';

@Component({
  selector: 'app-home', standalone: true, imports: [CommonModule, RouterLink, FormsModule, ProductCardComponent, FlowerComponent],
  styles: [`
    .hero{position:relative;overflow:hidden;background:radial-gradient(720px 420px at 88% -10%,#f7cdd3 0%,transparent 60%),radial-gradient(560px 380px at -10% 110%,#efe3c2 0%,transparent 55%),linear-gradient(125deg,#fbf8ee 0%,#f6f4e9 38%,#f6dde0 78%,#efc3ca 125%)}
    .hero::after{content:"";position:absolute;inset:auto -10% -46% -10%;height:220px;background:radial-gradient(50% 100% at 50% 0%,rgba(255,253,246,.75),transparent 70%);pointer-events:none}
    .hero-in{position:relative;z-index:1;display:grid;grid-template-columns:minmax(0,1fr);gap:30px;align-items:center;padding-top:38px;padding-bottom:44px}
    @media(min-width:900px){.hero-in{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:48px;padding-top:64px;padding-bottom:58px}}
    .hero-copy{min-width:0;max-width:560px}
    .hero-pill{display:inline-flex;align-items:center;gap:9px;background:rgba(255,253,246,.72);border:1px solid rgba(183,110,121,.35);color:var(--rose);border-radius:999px;padding:8px 16px;font-size:10px;letter-spacing:.3em;text-transform:uppercase;font-weight:600;backdrop-filter:blur(4px)}
    .hero h1{font-size:clamp(42px,11vw,72px);line-height:1.04;margin:20px 0 0;letter-spacing:.005em}
    @media(min-width:900px){.hero h1{font-size:clamp(56px,5.6vw,76px)}}
    .hero h1 em{color:var(--rose);font-style:italic}
    .hero-rule{display:flex;align-items:center;gap:12px;margin:22px 0 18px;color:var(--rose)}
    .hero-rule::before,.hero-rule::after{content:"";height:1px;width:44px;background:linear-gradient(90deg,transparent,var(--pink2))}
    .hero-rule::after{background:linear-gradient(90deg,var(--pink2),transparent)}
    .hero-sub{font-size:17px;line-height:1.65;color:#6b5a38;max-width:470px;margin:0}
    .hero-ctas{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}
    .hero-ctas .btn{box-shadow:0 14px 28px rgba(75,56,15,.18)}
    .hero-trust{display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:26px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#7d6a45}
    .hero-trust span{display:inline-flex;align-items:center;gap:7px}.hero-trust i{width:6px;height:6px;border-radius:50%;background:var(--rose);display:inline-block}
    .hero-visual{position:relative;min-width:0;max-width:520px;width:100%;margin:0 auto}
    .hero-visual::before{content:"";position:absolute;inset:18px -14px -18px 18px;border:1px solid rgba(183,110,121,.45);border-radius:210px 210px 30px 30px;pointer-events:none}
    .hero-img{position:relative;border-radius:210px 210px 30px 30px;overflow:hidden;border:7px solid rgba(255,253,246,.85);box-shadow:0 34px 64px rgba(183,110,121,.38);aspect-ratio:4/5;max-height:500px;width:100%}
    .hero-img img{width:100%;height:100%;object-fit:cover;display:block}
    .hero-card{position:absolute;left:14px;bottom:22px;background:rgba(255,253,246,.92);backdrop-filter:blur(6px);border:1px solid rgba(221,211,186,.9);border-radius:16px;padding:12px 16px;box-shadow:0 16px 34px rgba(75,56,15,.18);max-width:calc(100% - 28px)}
    .hero-card strong{font-family:'Playfair Display',serif;color:var(--brown);font-size:17px;display:block;line-height:1.2}
    .hero-card span{font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--rose)}
    .hero-badge{position:absolute;top:20px;right:14px;background:var(--brown);color:var(--cream);border-radius:999px;padding:9px 15px;font-size:10px;letter-spacing:.22em;text-transform:uppercase;box-shadow:0 12px 26px rgba(75,56,15,.28)}
    .petal{position:absolute;color:rgba(183,110,121,.34);pointer-events:none;z-index:0}
    @media(max-width:640px){.hero-copy{text-align:center;margin:0 auto}.hero-rule{justify-content:center}.hero-sub{margin:0 auto}.hero-ctas{justify-content:center}.hero-ctas .btn{flex:1 1 150px}.hero-trust{justify-content:center}.hero-visual{max-width:430px}.hero-in{padding-top:32px;padding-bottom:40px}}
    .tiles{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;max-width:1000px;margin:0 auto}@media(min-width:760px){.tiles{grid-template-columns:repeat(4,1fr)}}@media(min-width:760px){.tiles{gap:18px}}
    .tile{position:relative;border-radius:18px;overflow:hidden;aspect-ratio:3/4;display:block}@media(min-width:760px){.tile{aspect-ratio:4/3}}
    .tile img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.tile:hover img{transform:scale(1.06)}
    .tile .cap{position:absolute;inset:auto 0 0 0;padding:30px 14px 12px;background:linear-gradient(transparent,rgba(75,56,15,.72));color:var(--cream);text-align:center}.tile .cap .eyebrow{display:none}@media(min-width:760px){.tile .cap{padding:36px 20px 16px}.tile .cap .eyebrow{display:block}}
    .tile .cap h3{color:var(--cream);font-size:18px;margin:2px 0}@media(min-width:760px){.tile .cap h3{font-size:26px}}
    .story{background:linear-gradient(120deg,var(--pink),var(--cream2));border-radius:28px;padding:48px 30px;text-align:center}
    .perks{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;text-align:center}
    @media(min-width:860px){.perks{grid-template-columns:repeat(4,1fr)}}
    .perk{background:var(--white);border:1px solid #eee5cf;border-radius:16px;padding:22px 14px}
  `],
  template: `
  <section class="hero">
    <svg class="petal" style="top:22px;left:3%" width="58" height="58" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1.8 2.2 1.8 5 0 7-1.8-2-1.8-4.8 0-7Zm7.8 4.2c-.4 2.9-2.2 4.9-4.9 5.4.3-2.8 2-4.9 4.9-5.4ZM20 15c-2.4 1.6-5.2 1.5-7.2-.2 2.2-1.7 4.9-1.7 7.2.2Zm-8 7c-1.8-2.2-1.8-5 0-7 1.8 2 1.8 4.8 0 7Zm-8-7c2.3-1.9 5-1.9 7.2-.2-2 1.7-4.8 1.8-7.2.2Zm.2-8.8c2.9.5 4.6 2.6 4.9 5.4-2.7-.5-4.5-2.5-4.9-5.4Z"/></svg>
    <svg class="petal" style="bottom:26px;right:4%" width="42" height="42" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1.8 2.2 1.8 5 0 7-1.8-2-1.8-4.8 0-7Zm7.8 4.2c-.4 2.9-2.2 4.9-4.9 5.4.3-2.8 2-4.9 4.9-5.4ZM20 15c-2.4 1.6-5.2 1.5-7.2-.2 2.2-1.7 4.9-1.7 7.2.2Zm-8 7c-1.8-2.2-1.8-5 0-7 1.8 2 1.8 4.8 0 7Zm-8-7c2.3-1.9 5-1.9 7.2-.2-2 1.7-4.8 1.8-7.2.2Zm.2-8.8c2.9.5 4.6 2.6 4.9 5.4-2.7-.5-4.5-2.5-4.9-5.4Z"/></svg>
    <div class="wrap hero-in">
      <div class="hero-copy fade-up">
        <span class="hero-pill">Elaré 🌸 Makeup, Perfumes &amp; Skincare</span>
        <h1>Soft beauty,<br><em>made to bloom.</em></h1>
        <div class="hero-rule" aria-hidden="true">🌸</div>
        <p class="hero-sub">Pretty, feminine makeup and fragrances — blush, lipstick, foundation and perfumes chosen with love, just for you.</p>
        <div class="hero-ctas">
          <a class="btn" routerLink="/shop/makeup">Shop makeup</a>
          <a class="btn ghost" routerLink="/shop/perfumes">Shop perfumes</a>
        </div>
        <div class="hero-trust"><span><i></i>Authentic</span><span><i></i>Chosen with love</span><span><i></i>Across Egypt</span></div>
      </div>
      <div class="hero-visual fade-up">
        <div class="hero-img"><img [src]="heroImg" alt="Elaré makeup"></div>
        <div class="hero-badge">New arrivals 🌸</div>
        <div class="hero-card"><span>Makeup · Perfumes · Skincare · Offers</span><strong>Pretty things, picked for you</strong></div>
      </div>
    </div>
  </section>

  <section class="section wrap" style="padding-top:26px;padding-bottom:6px">
    <div class="tiles">
      <a class="tile" routerLink="/shop/makeup"><img [src]="makeupImg" alt="Makeup">
        <div class="cap"><span class="eyebrow" style="color:var(--pink)">Face · Lips · Eyes · Bundles</span><h3>Makeup</h3><span>Shop now →</span></div></a>
      <a class="tile" routerLink="/shop/perfumes"><img [src]="perfumeImg" alt="Perfumes">
        <div class="cap"><span class="eyebrow" style="color:var(--pink)">Floral · Musk · Oriental</span><h3>Perfumes</h3><span>Shop now →</span></div></a>
      <a class="tile" routerLink="/shop/skincare"><img [src]="skincareImg" alt="Skincare">
        <div class="cap"><span class="eyebrow" style="color:var(--pink)">Cleanser · Serum · SPF</span><h3>Skincare</h3><span>Shop now →</span></div></a>
      <a class="tile" routerLink="/shop/offers"><img [src]="heroImg" alt="Offers">
        <div class="cap"><span class="eyebrow" style="color:var(--pink)">Limited time</span><h3>Offers</h3><span>Shop now →</span></div></a>
    </div>
  </section>

  <section class="section wrap">
    <div class="section-head"><span class="eyebrow">Loved by you <app-flower></app-flower></span><h2>Featured favourites</h2></div>
    @if (loading()) { <p style="text-align:center;color:var(--muted)">Loading pretty things…</p> }
    <div class="grid">@for (p of featured(); track p._id) { <app-product-card [p]="p"></app-product-card> }</div>
  </section>

  <section class="section" style="background:linear-gradient(180deg,var(--pink),var(--cream));padding-top:56px">
    <div class="wrap">
      <div class="section-head"><span class="eyebrow">Limited time</span><h2>Offers you'll love</h2></div>
      <div class="grid">@for (p of offers(); track p._id) { <app-product-card [p]="p"></app-product-card> }</div>
      <div style="text-align:center;margin-top:34px"><a class="btn ghost" routerLink="/shop/offers">View all offers</a></div>
    </div>
  </section>

  <section class="section wrap">
    <div class="story">
      <img src="assets/logo.svg" alt="Elaré" style="height:84px">
      <h2 style="font-size:clamp(26px,4vw,38px);margin:14px 0">Our story</h2>
      <p style="max-width:640px;margin:0 auto;color:#6b5a38">Elaré began with a simple idea: beauty should feel soft, feminine and joyful. Every product in our little shop is chosen the way we'd choose it for ourselves — pretty packaging, honest quality, and shades that make you feel like you, only more radiant. 🌸</p>
      <p style="margin-top:16px"><a class="link-u" href="https://www.instagram.com/elare.eg" target="_blank" rel="noopener">Follow &#64;elare.eg on Instagram</a></p>
    </div>
    <div class="perks" style="margin-top:26px">
      <div class="perk"><div style="font-size:26px">🌸</div><strong>Authentic</strong><p style="color:var(--muted);font-size:14px;margin:4px 0 0">Original products, always</p></div>
      <div class="perk"><div style="font-size:26px">🚚</div><strong>Fast delivery</strong><p style="color:var(--muted);font-size:14px;margin:4px 0 0">Across Egypt, free over {{egp(api.settings().freeDeliveryThreshold)}}</p></div>
      <div class="perk"><div style="font-size:26px">↩️</div><strong>7-day returns</strong><p style="color:var(--muted);font-size:14px;margin:4px 0 0">On unopened items</p></div>
      <div class="perk"><div style="font-size:26px">💗</div><strong>Easy payment</strong><p style="color:var(--muted);font-size:14px;margin:4px 0 0">InstaPay & Vodafone Cash</p></div>
    </div>
  </section>

  <section class="wrap" style="padding-bottom:70px">
    <div style="text-align:center;max-width:560px;margin:0 auto">
      <span class="eyebrow">Join the community</span>
      <h2 style="font-size:34px;margin:10px 0">New arrivals & offers, first.</h2>
      @if (joined()) { <div class="banner ok">Welcome to the Elaré community 🌸</div> }
      @else { <form (ngSubmit)="join()" style="display:flex;gap:10px;margin-top:20px">
        <input class="input" type="email" name="email" [(ngModel)]="email" placeholder="Email address" required>
        <button class="btn pink" type="submit">Join</button></form> }
    </div>
  </section>`,
})
export class HomeComponent implements OnInit {
  featured = signal<Product[]>([]); offers = signal<Product[]>([]); loading = signal(true);
  email = ''; joined = signal(false); egp = egp; heroImg = heroImg; makeupImg = makeupImg; perfumeImg = perfumeImg; skincareImg = skincareImg;
  constructor(public api: ApiService) {}
  ngOnInit() {
    this.api.getProducts({ featured: true }).subscribe(l => { this.featured.set(l.slice(0, 8)); this.loading.set(false); });
    this.api.getProducts({ offer: true }).subscribe(l => this.offers.set(l.slice(0, 4)));
  }
  join() { if (this.email.includes('@')) this.joined.set(true); }
}

@Component({
  selector: 'app-shop', standalone: true, imports: [CommonModule, RouterLink, FormsModule, ProductCardComponent],
  template: `
  <section class="wrap" style="padding:38px 20px 70px">
    <p style="color:var(--muted);font-size:14px"><a routerLink="/">Home</a> &nbsp;/&nbsp; {{title()}}</p>
    <h1 style="font-size:clamp(36px,6vw,56px);margin:8px 0 26px">{{brand() || title()}}</h1>@if(brand()){<p style="color:var(--muted);margin:-16px 0 20px">{{title()}} by {{brand()}} · <button class="link-u" (click)="reset()">clear</button></p>}
    <div class="chips">
      @for (s of subs(); track s) {
        <button class="chip" [class.active]="sub()===s" (click)="setSub(s)">{{s}}</button>
      }
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin:6px 0 26px">
      <input class="input" style="flex:1;min-width:200px" placeholder="Search products…" [(ngModel)]="search" (ngModelChange)="apply()">
      <select class="input" style="width:auto" [(ngModel)]="sort" (ngModelChange)="apply()">
        <option value="featured">Sort: Featured</option><option value="price-asc">Price: Low to high</option>
        <option value="price-desc">Price: High to low</option><option value="name">Name A–Z</option>
      </select>
    </div>
    @if (loading()) { <p style="color:var(--muted)">Loading…</p> }
    @else if (!shown().length) { <div class="empty"><h3>Nothing here yet 🌸</h3><p>Try another category or search.</p>
      <button class="btn ghost" (click)="reset()">Clear filters</button></div> }
    @else { <div class="grid">@for (p of shown(); track p._id) { <app-product-card [p]="p"></app-product-card> }</div> }
  </section>`,
})
export class ShopComponent implements OnInit, OnChanges {
  @Input() category = 'makeup';
  all = signal<Product[]>([]); shown = signal<Product[]>([]); loading = signal(true);
  sub = signal('All'); brand = signal(''); search = ''; sort = 'featured';
  constructor(private api: ApiService, private route: ActivatedRoute) {}
  title() { return ({ makeup: 'All Makeup', perfumes: 'All Perfumes', skincare: 'All Skincare', offers: 'Offers', all: 'Shop All' } as any)[this.category] || 'Shop'; }
  subs() { return ['All', ...(this.category === 'perfumes' ? PERFUME_SUBS : this.category === 'makeup' ? MAKEUP_SUBS : this.category === 'skincare' ? SKINCARE_SUBS : [...MAKEUP_SUBS, ...PERFUME_SUBS, ...SKINCARE_SUBS])]; }
  ngOnInit() { this.route.queryParams.subscribe(qp => { this.search = qp['search'] || ''; this.brand.set(qp['brand'] || ''); this.sub.set(qp['sub'] || 'All'); this.load(); }); }
  ngOnChanges() { this.load(); }
  private load() {
    this.loading.set(true);
    const q = this.category === 'offers' ? { offer: true } : this.category === 'all' ? {} : { category: this.category };
    this.api.getProducts(q).subscribe(l => { this.all.set(l); this.loading.set(false); this.apply(); });
  }
  setSub(s: string) { this.sub.set(s); this.apply(); }
  reset() { this.sub.set('All'); this.brand.set(''); this.search = ''; this.apply(); }
  apply() {
    let l = this.all().filter(p =>
      (this.sub() === 'All' || p.subcategory === this.sub()) && (!this.brand() || p.brand.toLowerCase() === this.brand().toLowerCase()) &&
      (!this.search || `${p.brand} ${p.name} ${p.subcategory}`.toLowerCase().includes(this.search.toLowerCase())));
    if (this.sort === 'price-asc') l = [...l].sort((a, b) => a.price - b.price);
    if (this.sort === 'price-desc') l = [...l].sort((a, b) => b.price - a.price);
    if (this.sort === 'name') l = [...l].sort((a, b) => a.name.localeCompare(b.name));
    if (this.sort === 'featured') l = [...l].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    this.shown.set(l);
  }
}

@Component({
  selector: 'app-product', standalone: true, imports: [CommonModule, RouterLink, ProductCardComponent, FlowerComponent],
  styles: [`
    .layout{display:grid;grid-template-columns:1fr;gap:36px;padding:36px 0 20px}
    @media(min-width:900px){.layout{grid-template-columns:1fr 1fr;gap:56px}}
    .main-img{border-radius:24px;overflow:hidden;background:linear-gradient(150deg,var(--pink),var(--cream2));aspect-ratio:4/5}
    .main-img img{width:100%;height:100%;object-fit:cover}
    .thumbs{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}
    .thumbs button{width:72px;height:88px;padding:0;border:2px solid transparent;border-radius:12px;overflow:hidden;background:var(--pink)}
    .thumbs button.active{border-color:var(--brown)} .thumbs img{width:100%;height:100%;object-fit:cover}
    .shade{width:42px;height:42px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px var(--line);padding:0;transition:.2s}
    .shade.active{box-shadow:0 0 0 2px var(--brown);transform:scale(1.1)} .shade:disabled{opacity:.35}
  `],
  template: `
  <section class="wrap">
    @if (error()) { <div class="empty"><h3>Product not found</h3><a class="btn" routerLink="/shop/all">Shop all</a></div> }
    @else if (!p()) { <p style="padding:60px 0;color:var(--muted)">Loading…</p> }
    @else {
      <p style="color:var(--muted);font-size:14px;padding-top:26px"><a routerLink="/">Home</a> / <a [routerLink]="['/shop',p()!.category]">{{p()!.category==='makeup'?'Makeup':p()!.category==='skincare'?'Skincare':'Perfumes'}}</a> / {{p()!.name}}</p>
      <div class="layout">
        <div>
          <div class="main-img"><img [src]="img(gallery()[activeImg()])" [alt]="p()!.name" (error)="onErr($event)"></div>
          @if (gallery().length > 1) { <div class="thumbs">
            @for (g of gallery(); let i = $index; track i) {
              <button [class.active]="activeImg()===i" (click)="activeImg.set(i)"><img [src]="img(g)" alt="" (error)="onErr($event)"></button> }
          </div> }
        </div>
        <div>
          <span class="brand">{{p()!.brand}} · {{p()!.subcategory}}</span>
          <h1 style="font-size:clamp(32px,5vw,46px);margin:10px 0">{{p()!.name}}</h1>
          <div style="font-size:22px"><span class="price">{{egp(p()!.price)}}</span>
            @if (p()!.oldPrice) { <span class="old">{{egp(p()!.oldPrice!)}}</span> <span class="pill">Offer</span> }</div>
          @if (p()!.sizeMl) { <p style="color:var(--muted)">{{p()!.sizeType==='mini'?'Mini size':'Full size'}} · {{p()!.sizeMl}} ml</p> }
          @if (p()!.shades.length) {
            <label class="lbl" style="margin-top:22px">Shade — {{selectedShade()?.name || 'choose'}}</label>
            <div style="display:flex;gap:12px;flex-wrap:wrap">
              @for (s of p()!.shades; track s.name) {
                <button class="shade" [class.active]="selectedShade()?.name===s.name" [style.background]="s.colorHex"
                  [title]="s.name + (s.stock<=0?' (out of stock)':'')" [disabled]="s.stock<=0" (click)="pickShade(s.name)"></button> }
            </div>
          }
          <p style="margin:20px 0 4px">
            @if (!p()!.inStock || stock()<=0) { <span class="pill red">Out of stock</span> }
            @else if (stock()<=5) { <span class="pill">Only {{stock()}} left 🌸</span> }
            @else { <span class="pill green">In stock</span> }
          </p>
          <div style="display:flex;gap:12px;align-items:center;margin:22px 0;flex-wrap:wrap">
            <span class="qty"><button (click)="qty.set(max(1,qty()-1))">−</button><span>{{qty()}}</span><button (click)="qty.set(qty()+1)">+</button></span>
            <button class="btn" style="flex:1;min-width:200px" [disabled]="!p()!.inStock || stock()<=0" (click)="addToBag()">
              {{(!p()!.inStock || stock()<=0) ? 'Out of stock' : 'Add to bag · ' + egp(p()!.price*qty())}}</button>
          </div>
          <div style="border-top:1px solid var(--line);padding-top:20px">
            <h3 style="font-size:20px;margin-bottom:8px">About this product <app-flower></app-flower></h3>
            <p style="color:#6b5a38">{{p()!.description}}</p>
            <p style="color:var(--muted);font-size:14px">Authentic · 7-day returns on unopened items · Free delivery over {{egp(api.settings().freeDeliveryThreshold)}}</p>
          </div>
        </div>
      </div>
      @if (related().length) {
        <div class="section" style="padding-top:30px">
          <div class="section-head"><span class="eyebrow">You may also love</span><h2>Related products</h2></div>
          <div class="grid">@for (r of related(); track r._id) { <app-product-card [p]="r"></app-product-card> }</div>
        </div> }
    }
  </section>`,
})
export class ProductComponent implements OnInit, OnChanges {
  @Input() id = '';
  p = signal<Product | null>(null); related = signal<Product[]>([]); error = signal(false);
  activeImg = signal(0); qty = signal(1); shadeName = signal<string | undefined>(undefined);
  egp = egp; img = imgUrl; max = Math.max;
  constructor(public api: ApiService, private cart: CartService) {}
  ngOnInit() { this.load(); }
  ngOnChanges() { this.load(); }
  private load() {
    if (!this.id) return;
    this.p.set(null); this.error.set(false); this.activeImg.set(0); this.qty.set(1);
    this.api.getProduct(this.id).subscribe({
      next: prod => { this.p.set(prod);
        this.shadeName.set(prod.shades.find(s => s.stock > 0)?.name ?? prod.shades[0]?.name);
        this.api.getProducts({ category: prod.category }).subscribe(l =>
          this.related.set(l.filter(x => x._id !== prod._id).slice(0, 4))); },
      error: () => this.error.set(true),
    });
  }
  selectedShade() { return this.p()?.shades.find(s => s.name === this.shadeName()); }
  gallery() { const s = this.selectedShade(); return s?.images?.length ? s.images : (this.p()?.images || []); }
  stock() { const s = this.selectedShade(); return s ? s.stock : (this.p()?.stock ?? 0); }
  pickShade(name: string) { this.shadeName.set(name); this.activeImg.set(0); }
  addToBag() { if (this.p()) this.cart.add(this.p()!, this.qty(), this.shadeName()); }
  onErr(e: Event) { (e.target as HTMLImageElement).src = 'assets/logo.svg'; }
}

@Component({
  selector: 'app-cart-page', standalone: true, imports: [CommonModule, RouterLink, AddonsComponent, FreeBarComponent],
  template: `
  <section class="wrap" style="padding:40px 20px 70px;max-width:860px">
    <h1 style="font-size:clamp(34px,6vw,50px)">Your bag ({{cart.count()}})</h1>
    @if (!cart.items().length) { <div class="empty"><h3>Your bag is empty</h3><p>Add something pretty 🌸</p>
      <a class="btn" routerLink="/shop/makeup">Start shopping</a></div> }
    @else {
      <div style="margin:24px 0"><app-free-bar></app-free-bar></div>
      @for (i of cart.items(); track i.productId + (i.shadeName||'')) {
        <div class="cart-row">
          <img [src]="img(i.image)" [alt]="i.name" (error)="onErr($event)">
          <div style="flex:1"><div class="brand">{{i.brand}}</div>
            <div class="serif" style="font-size:19px">{{i.name}}</div>
            @if (i.shadeName) { <div style="color:var(--muted);font-size:13px">Shade: {{i.shadeName}}</div> }
            <div class="price">{{egp(i.price)}}@if(i.oldPrice){<span class="old">{{egp(i.oldPrice)}}</span>}</div>
            <div style="display:flex;align-items:center;gap:14px;margin-top:8px">
              <span class="qty"><button (click)="cart.setQty(i,i.qty-1)">−</button><span>{{i.qty}}</span><button (click)="cart.setQty(i,i.qty+1)">+</button></span>
              <button class="link-u" (click)="cart.remove(i)">Remove</button></div>
          </div><strong>{{egp(i.price*i.qty)}}</strong>
        </div> }
      <app-addons></app-addons>
      <div style="border-top:1px solid var(--line);margin-top:26px;padding-top:20px">
        <div style="display:flex;justify-content:space-between;font-size:19px"><span>Subtotal</span><strong>{{egp(cart.subtotal())}}</strong></div>
        <p style="color:var(--muted);font-size:14px">Shipping calculated at checkout.</p>
        <a class="btn block" routerLink="/checkout">Checkout · {{egp(cart.subtotal())}}</a>
        <p style="text-align:center"><a class="link-u" routerLink="/shop/all">Continue shopping</a></p>
      </div>
    }
  </section>`,
})
export class CartPageComponent {
  egp = egp; img = imgUrl;
  constructor(public cart: CartService) {}
  onErr(e: Event) { (e.target as HTMLImageElement).src = 'assets/logo.svg'; }
}

@Component({
  selector: 'app-checkout', standalone: true, imports: [CommonModule, RouterLink, FormsModule],
  styles: [`.layout{display:grid;grid-template-columns:1fr;gap:36px;padding:36px 0 70px}
    @media(min-width:920px){.layout{grid-template-columns:1.25fr .85fr}}
    .pay{border:1px solid var(--line);border-radius:14px;padding:16px;background:var(--white);cursor:pointer;display:block}
    .pay.active{border-color:var(--brown);box-shadow:0 0 0 2px var(--pink)}
    .summary{background:var(--white);border:1px solid #eee5cf;border-radius:20px;padding:24px;height:fit-content}`],
  template: `
  <section class="wrap">
    @if (placed()) {
      <div style="text-align:center;padding:80px 20px;max-width:560px;margin:0 auto" class="fade-up">
        <img src="assets/logo.svg" alt="Elaré" style="height:90px">
        <h1 style="font-size:42px;margin:18px 0 8px">Thank you, {{placed()!.customer.name}}! 🌸</h1>
        <p>Your order <strong>{{placed()!.orderNumber}}</strong> has been placed successfully.</p>
        <p style="color:var(--muted)">Total: <strong>{{egp(placed()!.total)}}</strong> · Payment: {{payLabel(placed()!.paymentMethod)}}<br>
        We'll confirm your payment and contact you on {{placed()!.customer.phone}} soon.</p>
        @if (demo()) { <div class="banner info">Demo mode: the backend API was unreachable, so this order was confirmed locally only and was not sent to the server.</div> }
        <a class="btn" routerLink="/shop/all" style="margin-top:14px">Continue shopping</a>
      </div>
    } @else if (!cart.items().length) {
      <div class="empty"><h3>Your bag is empty</h3><a class="btn" routerLink="/shop/makeup">Start shopping</a></div>
    } @else {
    <h1 style="font-size:clamp(34px,6vw,50px);padding-top:36px">Checkout</h1>
    <div class="layout">
      <form (ngSubmit)="submit()" #f="ngForm" novalidate>
        <h3 style="font-size:24px;margin-bottom:16px">Your details</h3>
        <div class="form-grid">
          <div class="field"><label class="lbl">Full name *</label><input class="input" name="name" [(ngModel)]="c.name" required #name="ngModel">
            @if (submitted() && name.invalid) { <div class="err">Please enter your name</div> }</div>
          <div class="field"><label class="lbl">Phone (WhatsApp) *</label><input class="input" name="phone" [(ngModel)]="c.phone" required pattern="[0-9+ ]{10,}" #phone="ngModel" placeholder="01xxxxxxxxx">
            @if (submitted() && phone.invalid) { <div class="err">Please enter a valid phone number</div> }</div>
          <div class="field"><label class="lbl">Email</label><input class="input" type="email" name="email" [(ngModel)]="c.email"></div>
          <div class="field"><label class="lbl">City *</label><input class="input" name="city" [(ngModel)]="c.city" required #city="ngModel">
            @if (submitted() && city.invalid) { <div class="err">Please enter your city</div> }</div>
          <div class="field full"><label class="lbl">Address *</label><input class="input" name="address" [(ngModel)]="c.address" required #address="ngModel" placeholder="Street, building, apartment">
            @if (submitted() && address.invalid) { <div class="err">Please enter your address</div> }</div>
          <div class="field full"><label class="lbl">Notes</label><textarea class="input" name="notes" rows="2" [(ngModel)]="c.notes" placeholder="Anything we should know?"></textarea></div>
        </div>

        <h3 style="font-size:24px;margin:26px 0 16px">Payment</h3>
        <div style="display:grid;gap:12px">
          <label class="pay" [class.active]="method==='instapay'">
            <input type="radio" name="method" value="instapay" [(ngModel)]="method"> <strong>InstaPay</strong>
            @if (method==='instapay') { <div style="margin-top:12px;color:#6b5a38">
              <p style="margin:0">Transfer <strong>{{egp(total())}}</strong> to InstaPay number:</p>
              <p style="font-size:20px;letter-spacing:.06em;margin:6px 0"><strong>{{api.settings().instapayNumber || '—'}}</strong>
                <button type="button" class="link-u" (click)="copy(api.settings().instapayNumber)">Copy</button></p>
              @if (api.settings().instapayQr) { <img [src]="img(api.settings().instapayQr)" alt="InstaPay QR" style="width:190px;border-radius:12px;border:1px solid var(--line)"> }
            </div> }
          </label>
          <label class="pay" [class.active]="method==='vodafone_cash'">
            <input type="radio" name="method" value="vodafone_cash" [(ngModel)]="method"> <strong>Vodafone Cash</strong>
            @if (method==='vodafone_cash') { <div style="margin-top:12px;color:#6b5a38">
              <p style="margin:0">Transfer <strong>{{egp(total())}}</strong> to Vodafone Cash number:</p>
              <p style="font-size:20px;letter-spacing:.06em;margin:6px 0"><strong>{{api.settings().vodafoneNumber || '—'}}</strong>
                <button type="button" class="link-u" (click)="copy(api.settings().vodafoneNumber)">Copy</button></p>
              @if (api.settings().vodafoneQr) { <img [src]="img(api.settings().vodafoneQr)" alt="Vodafone Cash QR" style="width:190px;border-radius:12px;border:1px solid var(--line)"> }
            </div> }
          </label>
        </div>
        <div class="field" style="margin-top:18px">
          <label class="lbl">Payment screenshot *</label>
          <input class="input" type="file" accept="image/*" (change)="onFile($event)">
          @if (shotPreview()) { <img [src]="shotPreview()" alt="Payment screenshot" style="width:170px;border-radius:12px;margin-top:12px;border:1px solid var(--line)"> }
          @if (submitted() && !shotFile) { <div class="err">Please upload your payment screenshot so we can confirm your order</div> }
        </div>
        @if (error()) { <div class="banner error">{{error()}}</div> }
        <button class="btn block" type="submit" [disabled]="busy()" style="margin-top:8px">
          {{busy() ? 'Placing your order…' : 'Place order · ' + egp(total())}}</button>
      </form>

      <aside class="summary">
        <h3 style="font-size:23px;margin-bottom:14px">Order summary</h3>
        @for (i of cart.items(); track i.productId + (i.shadeName||'')) {
          <div style="display:flex;gap:12px;padding:10px 0;border-bottom:1px solid #f0e8d2">
            <img [src]="img(i.image)" [alt]="i.name" style="width:52px;height:64px;object-fit:cover;border-radius:8px" (error)="onErr($event)">
            <div style="flex:1"><div class="serif">{{i.name}}</div>
              <div style="color:var(--muted);font-size:13px">@if(i.shadeName){ {{i.shadeName}} · } Qty {{i.qty}}</div></div>
            <strong>{{egp(i.price*i.qty)}}</strong>
          </div> }
        <div style="display:flex;justify-content:space-between;margin-top:16px"><span>Subtotal</span><span>{{egp(cart.subtotal())}}</span></div>
        <div style="display:flex;justify-content:space-between;margin-top:6px"><span>Shipping</span>
          <span>@if (shipping()===0) { <span class="pill green">Free 🌸</span> } @else { {{egp(shipping())}} }</span></div>
        <div style="display:flex;justify-content:space-between;font-size:20px;border-top:1px solid var(--line);margin-top:14px;padding-top:14px">
          <strong>Total</strong><strong>{{egp(total())}}</strong></div>
      </aside>
    </div> }
  </section>`,
})
export class CheckoutComponent {
  c = { name: '', phone: '', email: '', address: '', city: '', notes: '' };
  method = 'instapay'; shotFile: File | null = null;
  shotPreview = signal(''); submitted = signal(false); busy = signal(false);
  error = signal(''); placed = signal<Order | null>(null); demo = signal(false);
  egp = egp; img = imgUrl;
  constructor(public api: ApiService, public cart: CartService) {}
  shipping() { const s = this.api.settings(); return this.cart.subtotal() >= s.freeDeliveryThreshold ? 0 : s.shippingFee; }
  total() { return this.cart.subtotal() + this.shipping(); }
  payLabel(m: string) { return m === 'vodafone_cash' ? 'Vodafone Cash' : 'InstaPay'; }
  copy(t: string) { navigator.clipboard?.writeText(t || ''); this.cart.showToast('Number copied ♡'); }
  onFile(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    this.shotFile = f;
    const r = new FileReader(); r.onload = () => this.shotPreview.set(r.result as string); r.readAsDataURL(f);
  }
  onErr(e: Event) { (e.target as HTMLImageElement).src = 'assets/logo.svg'; }
  async submit() {
    this.submitted.set(true); this.error.set('');
    if (!this.c.name || !this.c.phone || !this.c.city || !this.c.address || !this.shotFile) return;
    this.busy.set(true);
    let screenshot = this.shotPreview();
    try { const urls = await this.api.uploadPayment(this.shotFile).toPromise(); if (urls?.[0]) screenshot = urls[0]; }
    catch { /* API down or upload unavailable: fall back to embedded image */ }
    const payload = {
      customer: this.c, paymentMethod: this.method, paymentScreenshot: screenshot,
      items: this.cart.items().map(i => ({ productId: i.productId, shadeName: i.shadeName, qty: i.qty })),
      _demoItems: this.cart.items().map(i => ({ name: i.name, brand: i.brand, shadeName: i.shadeName, price: i.price, qty: i.qty, image: i.image })),
    };
    this.api.createOrder(payload).subscribe({
      next: order => { this.placed.set(order); this.demo.set(!!order.demo); this.cart.clear(); this.busy.set(false); window.scrollTo(0, 0); },
      error: e => { this.error.set(apiError(e)); this.busy.set(false); },
    });
  }
}

@Component({
  selector: 'app-info', standalone: true, imports: [CommonModule, RouterLink],
  template: `
  <section class="wrap" style="padding:44px 20px 80px;max-width:780px">
    <span class="eyebrow">Help</span>
    <h1 style="font-size:clamp(34px,6vw,50px);margin:10px 0 24px">{{content().title}}</h1>
    @for (para of content().body; track para) { <p style="color:#6b5a38;font-size:17px">{{para}}</p> }
    <p style="margin-top:28px"><a class="btn ghost" routerLink="/shop/all">Continue shopping</a></p>
  </section>`,
})
export class InfoComponent {
  @Input() page = 'contact';
  constructor(public api: ApiService) {}
  content() {
    const s = this.api.settings();
    const pages: Record<string, { title: string; body: string[] }> = {
      contact: { title: 'Contact us 🌸', body: [
        'We would love to hear from you! Message us on Instagram @elare.eg or TikTok @elare.eg and we will reply as soon as we can.',
        s.whatsapp ? `You can also reach us on WhatsApp: ${s.whatsapp}.` : 'You can also reach us through our social pages for order updates and product questions.',
        'For order questions, please include your order number so we can help you faster.'] },
      shipping: { title: 'Shipping', body: [
        `We deliver across Egypt. Shipping is ${egp(s.shippingFee)}, and free on orders over ${egp(s.freeDeliveryThreshold)}.`,
        'Orders are confirmed after we verify your InstaPay or Vodafone Cash payment screenshot, then prepared with love and handed to the courier.',
        'Delivery times vary by city; we will contact you on your phone number with updates.'] },
      returns: { title: 'Returns', body: [
        'Changed your mind? Unopened items can be returned within 7 days of delivery.',
        'For hygiene reasons, opened makeup and perfume items cannot be returned unless they arrived damaged or incorrect.',
        'To start a return, message us on Instagram @elare.eg with your order number and a photo of the item.'] },
    };
    return pages[this.page] || pages['contact'];
  }
}

@Component({
  selector: 'app-pre-order', standalone: true, imports: [CommonModule, FormsModule, FlowerComponent],
  template: `
  <section class="wrap" style="padding:44px 20px 80px;max-width:720px">
    <div class="section-head"><span class="eyebrow">Looking for something? <app-flower></app-flower></span>
      <h2>Pre-Order</h2>
      <p style="color:var(--muted);max-width:520px;margin:12px auto 0">Tell us the product you want — name and brand — and we'll do our best to get it for you, then contact you on your phone.</p></div>
    @if (done()) { <div class="banner ok" style="text-align:center;padding:28px">Thank you 🌸 Your pre-order request is saved. We'll contact you soon.</div> }
    @else {
      @if (error()) { <div class="banner error">{{error()}}</div> }
      <form (ngSubmit)="submit()" style="background:var(--white);border:1px solid #eee5cf;border-radius:20px;padding:28px">
        <div class="field"><label class="lbl">Product name *</label>
          <input class="input" name="productName" [(ngModel)]="form.productName" placeholder="e.g. Rare Beauty Soft Pinch Blush" required></div>
        <div class="field"><label class="lbl">Brand</label>
          <input class="input" name="brand" [(ngModel)]="form.brand" placeholder="Brand name"></div>
        <div class="form-grid">
          <div class="field"><label class="lbl">Your name *</label>
            <input class="input" name="customerName" [(ngModel)]="form.customerName" required></div>
          <div class="field"><label class="lbl">Phone / WhatsApp *</label>
            <input class="input" name="phone" [(ngModel)]="form.phone" placeholder="01xxxxxxxxx" required></div>
        </div>
        <div class="field"><label class="lbl">Notes</label>
          <textarea class="input" name="notes" [(ngModel)]="form.notes" rows="3" placeholder="Shade, size, or anything else…"></textarea></div>
        <button class="btn block" [disabled]="busy()">{{busy() ? 'Sending…' : 'Send pre-order request'}}</button>
      </form>
    }
  </section>`,
})
export class PreOrderComponent {
  form = { productName: '', brand: '', customerName: '', phone: '', notes: '' };
  busy = signal(false); done = signal(false); error = signal('');
  constructor(private api: ApiService) {}
  submit() {
    if (!this.form.productName.trim() || !this.form.customerName.trim() || !this.form.phone.trim()) {
      this.error.set('Please fill product name, your name and phone.'); return;
    }
    this.busy.set(true); this.error.set('');
    this.api.createPreOrder(this.form).subscribe({
      next: () => { this.busy.set(false); this.done.set(true); },
      error: () => { this.busy.set(false); this.error.set('Could not send right now — please try again or message us on Instagram @elare.eg'); },
    });
  }
}
