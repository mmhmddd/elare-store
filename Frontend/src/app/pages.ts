import { Component, Input, OnInit, OnChanges, OnDestroy, AfterViewInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Product, Order, egp, MAKEUP_SUBS, PERFUME_SUBS, SKINCARE_SUBS } from './models';
import { ApiService, CartService, imgUrl, apiError } from './services';
import { ProductCardComponent, ProductSkeletonComponent, FlowerComponent, AddonsComponent, FreeBarComponent } from './shared';
import { SEED_PRODUCTS } from './seed';

const heroImg = 'https://images.pexels.com/photos/2417855/pexels-photo-2417855.jpeg?auto=compress&cs=tinysrgb&w=1200';
const makeupImg = 'https://images.pexels.com/photos/7256136/pexels-photo-7256136.jpeg?auto=compress&cs=tinysrgb&w=1200';
const perfumeImg = 'https://images.pexels.com/photos/3059609/pexels-photo-3059609.jpeg?auto=compress&cs=tinysrgb&w=1200';
const skincareImg = 'https://images.pexels.com/photos/4938449/pexels-photo-4938449.jpeg?auto=compress&cs=tinysrgb&w=1200';

@Component({
  selector: 'app-home', standalone: true, imports: [CommonModule, RouterLink, FormsModule, ProductCardComponent, ProductSkeletonComponent, FlowerComponent],
  styles: [`
    .hero{position:relative;overflow:hidden;background:linear-gradient(180deg,#f7ccd6 0%,#f9e3d9 46%,var(--cream) 100%);text-align:center}
    .hero::before{content:"";position:absolute;inset:0;background:radial-gradient(620px 340px at 50% -8%,rgba(237,169,187,.85),transparent 65%),radial-gradient(420px 300px at 6% 30%,rgba(246,205,214,.95),transparent 70%),radial-gradient(420px 300px at 94% 30%,rgba(240,226,196,.95),transparent 70%);pointer-events:none}
    .cat-card img,.tile img,.ring img{filter:saturate(1.16) contrast(1.06)}
    .hero-in{position:relative;z-index:1;padding-top:34px;padding-bottom:0}
    @media(min-width:900px){.hero-in{padding-top:48px}}
    .hero-logo-wrap{position:relative;width:fit-content;max-width:92vw;margin:0 auto}
    .hero-logo-wrap::before{content:"";position:absolute;inset:8% -6% 2%;border-radius:50%;background:radial-gradient(ellipse at center,rgba(255,255,255,.85),rgba(243,217,220,.45) 55%,transparent 72%);filter:blur(18px);animation:heroGlow 4.5s ease-in-out infinite alternate;pointer-events:none}
    .hero-logo-wrap::after{content:"✦";position:absolute;right:2%;top:6%;color:var(--rose);font-size:18px;opacity:.75;animation:twinkle 2.6s ease-in-out infinite;pointer-events:none}
    @keyframes heroGlow{from{opacity:.65;transform:scale(.97)}to{opacity:1;transform:scale(1.04)}}
    @keyframes twinkle{0%,100%{opacity:.25;transform:scale(.8) rotate(0deg)}50%{opacity:.9;transform:scale(1.15) rotate(20deg)}}
    .hero-logo{position:relative;width:min(430px,82vw);height:auto;display:block;margin:2px auto 0;filter:drop-shadow(0 10px 22px rgba(75,56,15,.14));animation:heroLogoIn 1.1s cubic-bezier(.22,.8,.24,1) both,heroFloat 5s ease-in-out 1.2s infinite alternate}
    @keyframes heroLogoIn{from{opacity:0;transform:translateY(14px) scale(.96);filter:blur(6px) drop-shadow(0 10px 22px rgba(75,56,15,.14))}to{opacity:1;transform:none;filter:blur(0) drop-shadow(0 10px 22px rgba(75,56,15,.14))}}
    @keyframes heroFloat{from{transform:translateY(0)}to{transform:translateY(-6px)}}
    .hero-orn{display:flex;align-items:center;justify-content:center;gap:10px;margin:14px auto 0;color:var(--rose);animation:fadeUp .8s .25s cubic-bezier(.22,.8,.24,1) both}
    .hero-orn::before,.hero-orn::after{content:"";width:52px;height:1px;background:linear-gradient(90deg,transparent,rgba(183,110,121,.65))}
    .hero-orn::after{background:linear-gradient(90deg,rgba(183,110,121,.65),transparent)}
    .hero-tag{animation-delay:.12s}.hero-sub{animation-delay:.32s}.hero-ctas{animation-delay:.42s}.hero-cats{animation-delay:.52s}
    @media(min-width:900px){.hero-logo{width:520px}}
    .hero-tag{font-family:'Playfair Display',serif;font-style:italic;font-size:clamp(21px,5.4vw,32px);color:var(--brown);margin:2px auto 0;line-height:1.25;max-width:640px;padding:0 6px}
    .hero-tag em{color:var(--rose)}
    .hero-sub{font-size:15px;line-height:1.65;color:#6b5a38;max-width:520px;margin:12px auto 0;padding:0 8px}
    .hero-ctas{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:22px;padding:0 4px}
    .hero-ctas .btn{box-shadow:0 14px 28px rgba(75,56,15,.18);flex:0 1 auto}
    @media(max-width:480px){.hero-ctas .btn{flex:1 1 140px;padding-left:14px;padding-right:14px}}
    .hero-cats{position:relative;z-index:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;max-width:920px;margin:34px auto 0;padding:0 18px}
    @media(min-width:760px){.hero-cats{gap:20px;margin-top:44px}}
    .cat-card{position:relative;border-radius:28px;overflow:hidden;box-shadow:0 22px 44px rgba(75,56,15,.20),inset 0 0 0 1px rgba(255,255,255,.55);aspect-ratio:3/4.05;display:block;background:var(--pink);transition:transform .45s cubic-bezier(.22,1,.36,1),box-shadow .45s}
    .cat-card::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 52%,rgba(59,39,8,.46));pointer-events:none}
    .cat-card:hover{transform:translateY(-6px);box-shadow:0 30px 54px rgba(75,56,15,.26)}
    .cat-card.mid{transform:translateY(-14px)}.cat-card.mid:hover{transform:translateY(-20px)}
    @media(min-width:760px){.cat-card.mid{transform:translateY(-24px)}.cat-card.mid:hover{transform:translateY(-30px)}}
    .cat-card img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .7s cubic-bezier(.22,1,.36,1)}.cat-card:hover img{transform:scale(1.07)}
    .cat-card span{position:absolute;z-index:1;left:12px;right:12px;bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(255,253,246,.88);backdrop-filter:blur(12px);color:var(--brown);border-radius:18px;padding:10px 12px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;font-weight:700;white-space:nowrap}
    .cat-card span::after{content:"↗";display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--brown);color:var(--cream);font-size:14px;letter-spacing:0;flex:0 0 auto}
    @media(max-width:560px){.cat-card{border-radius:22px}.cat-card span{left:8px;right:8px;bottom:8px;padding:8px;font-size:9px;letter-spacing:.1em}.cat-card span::after{width:22px;height:22px}}
    .marquee{position:relative;z-index:1;margin-top:30px;background:var(--brown);color:var(--cream);overflow:hidden;padding:11px 0;transform:rotate(-.6deg) scale(1.02)}
    .marquee-track{display:flex;gap:0;width:max-content;animation:mq 26s linear infinite;font-size:11px;letter-spacing:.34em;text-transform:uppercase;white-space:nowrap}
    .marquee-track span{padding:0 18px}
    @keyframes mq{from{transform:translateX(0)}to{transform:translateX(-50%)}}
    .petal{position:absolute;color:rgba(183,110,121,.38);pointer-events:none;z-index:0;animation:petalFloat 7s ease-in-out infinite alternate}
    .petal:nth-of-type(2){animation-duration:9s;animation-delay:-3s}.petal:nth-of-type(3){animation-duration:8s;animation-delay:-5s}
    @keyframes petalFloat{from{transform:translateY(0) rotate(0deg)}to{transform:translateY(16px) rotate(24deg)}}
    @media(prefers-reduced-motion:reduce){.petal,.hero-logo,.hero-logo-wrap::before,.hero-logo-wrap::after{animation:none}}
    .tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;max-width:1000px;margin:0 auto}@media(min-width:760px){.tiles{grid-template-columns:repeat(5,1fr)}}@media(min-width:760px){.tiles{gap:18px}}
    .tile{position:relative;border-radius:26px;overflow:hidden;aspect-ratio:3/4;display:block;box-shadow:0 18px 38px rgba(75,56,15,.16);transition:transform .45s cubic-bezier(.22,1,.36,1),box-shadow .45s}.tile:hover{transform:translateY(-5px);box-shadow:0 26px 48px rgba(75,56,15,.22)}@media(min-width:760px){.tile{aspect-ratio:4/3}}
    .tile img{width:100%;height:100%;object-fit:cover;transition:transform .6s}.tile:hover img{transform:scale(1.06)}
    .tile .cap{position:absolute;inset:auto 10px 10px;padding:14px;background:rgba(255,253,246,.88);backdrop-filter:blur(12px);border-radius:18px;color:var(--brown);text-align:left}.tile .cap span:last-child{font-size:12px;font-weight:700;color:var(--rose)}.tile .cap .eyebrow{display:none}@media(min-width:760px){.tile .cap{padding:16px}.tile .cap .eyebrow{display:block}}
    .tile .cap h3{color:var(--brown);font-size:18px;margin:2px 0}@media(min-width:760px){.tile .cap h3{font-size:26px}}
    .ring-wrap{overflow:hidden;padding:10px 0 26px;perspective:1200px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none}.ring-wrap.dragging{cursor:grabbing}.ring-wrap img{-webkit-user-drag:none;pointer-events:none}
    .ring{position:relative;width:190px;height:250px;margin:26px auto 8px;transform-style:preserve-3d;will-change:transform}
    .ring a{position:absolute;inset:0;border-radius:20px;overflow:hidden;box-shadow:0 24px 44px rgba(75,56,15,.28);backface-visibility:hidden;background:var(--pink)}
    .ring img{width:100%;height:100%;object-fit:cover;display:block}
    .ring .brand-chip{position:absolute;left:50%;bottom:12px;transform:translateX(-50%);background:rgba(246,244,233,.94);border-radius:999px;padding:5px 14px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;font-weight:600;color:var(--brown);white-space:nowrap}
    @media(max-width:600px){.ring{width:150px;height:205px}}
    @media(prefers-reduced-motion:reduce){.ring{transition:none}}
    .preorder-tile{background:linear-gradient(160deg,#f3d9dc,var(--rose));color:#fff}.preorder-tile .cap{background:linear-gradient(transparent,rgba(120,45,60,.55))}.preorder-banner{max-width:1000px;margin:18px auto 0;background:linear-gradient(120deg,var(--pink),#fff8f9);border:1px solid #efcdd3;border-radius:24px;padding:26px;text-align:center;box-shadow:0 18px 36px rgba(183,110,121,.16)}.preorder-banner h3{font-size:30px;margin:4px 0}.preorder-banner p{color:#6b5a38;margin:6px auto 16px;max-width:560px}.story{background:linear-gradient(120deg,var(--pink),var(--cream2));border-radius:28px;padding:48px 30px;text-align:center}
    .perks{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;text-align:center}
    @media(min-width:860px){.perks{grid-template-columns:repeat(4,1fr)}}
    .perk{background:var(--white);border:1px solid #eee5cf;border-radius:16px;padding:22px 14px}
  `],
  template: `
  <section class="hero">
    <svg class="petal" style="top:26px;left:4%" width="54" height="54" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1.8 2.2 1.8 5 0 7-1.8-2-1.8-4.8 0-7Zm7.8 4.2c-.4 2.9-2.2 4.9-4.9 5.4.3-2.8 2-4.9 4.9-5.4ZM20 15c-2.4 1.6-5.2 1.5-7.2-.2 2.2-1.7 4.9-1.7 7.2.2Zm-8 7c-1.8-2.2-1.8-5 0-7 1.8 2 1.8 4.8 0 7Zm-8-7c2.3-1.9 5-1.9 7.2-.2-2 1.7-4.8 1.8-7.2.2Zm.2-8.8c2.9.5 4.6 2.6 4.9 5.4-2.7-.5-4.5-2.5-4.9-5.4Z"/></svg>
    <svg class="petal" style="top:90px;right:5%" width="40" height="40" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1.8 2.2 1.8 5 0 7-1.8-2-1.8-4.8 0-7Zm7.8 4.2c-.4 2.9-2.2 4.9-4.9 5.4.3-2.8 2-4.9 4.9-5.4ZM20 15c-2.4 1.6-5.2 1.5-7.2-.2 2.2-1.7 4.9-1.7 7.2.2Zm-8 7c-1.8-2.2-1.8-5 0-7 1.8 2 1.8 4.8 0 7Zm-8-7c2.3-1.9 5-1.9 7.2-.2-2 1.7-4.8 1.8-7.2.2Zm.2-8.8c2.9.5 4.6 2.6 4.9 5.4-2.7-.5-4.5-2.5-4.9-5.4Z"/></svg>
    <svg class="petal" style="top:46%;left:2%" width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2c1.8 2.2 1.8 5 0 7-1.8-2-1.8-4.8 0-7Zm7.8 4.2c-.4 2.9-2.2 4.9-4.9 5.4.3-2.8 2-4.9 4.9-5.4ZM20 15c-2.4 1.6-5.2 1.5-7.2-.2 2.2-1.7 4.9-1.7 7.2.2Zm-8 7c-1.8-2.2-1.8-5 0-7 1.8 2 1.8 4.8 0 7Zm-8-7c2.3-1.9 5-1.9 7.2-.2-2 1.7-4.8 1.8-7.2.2Zm.2-8.8c2.9.5 4.6 2.6 4.9 5.4-2.7-.5-4.5-2.5-4.9-5.4Z"/></svg>
    <div class="wrap hero-in">
      <div class="hero-logo-wrap"><img class="hero-logo" src="assets/logo.svg" alt="Elaré"></div>
      <p class="hero-tag fade-up">Beauty, <em>chosen with care.</em></p>
      <div class="hero-orn" aria-hidden="true"><app-flower></app-flower></div>
      <p class="hero-sub fade-up">Original makeup, fragrances and skincare — chosen with care, for you or as a gift. 🌸</p>
      <div class="hero-ctas fade-up">
        <a class="btn" routerLink="/shop/all">Shop all</a>
        <a class="btn ghost" routerLink="/shop/offers">Today's offers</a>
      </div>
    </div>
    <div class="hero-cats fade-up">
      <a class="cat-card" routerLink="/shop/makeup"><img [src]="makeupImg" alt="Makeup"><span>Makeup</span></a>
      <a class="cat-card mid" routerLink="/shop/perfumes"><img [src]="perfumeImg" alt="Perfumes"><span>Perfumes</span></a>
      <a class="cat-card" routerLink="/shop/skincare"><img [src]="skincareImg" alt="Skincare"><span>Skincare</span></a>
    </div>
    <div class="marquee" aria-hidden="true"><div class="marquee-track">
      <span>Authentic 🌸</span><span>Chosen with love 🌸</span><span>Delivered across Egypt 🌸</span><span>InstaPay &amp; Vodafone Cash 🌸</span><span>New arrivals weekly 🌸</span>
      <span>Authentic 🌸</span><span>Chosen with love 🌸</span><span>Delivered across Egypt 🌸</span><span>InstaPay &amp; Vodafone Cash 🌸</span><span>New arrivals weekly 🌸</span>
    </div></div>
  </section>

  <section class="section wrap" style="padding-top:26px;padding-bottom:6px">
    <div class="tiles">
      <a class="tile" routerLink="/shop/makeup"><img [src]="makeupImg" alt="Makeup">
        <div class="cap"><span class="eyebrow" style="color:var(--rose)">Face · Lips · Eyes · Bundles</span><h3>Makeup</h3><span>Shop now →</span></div></a>
      <a class="tile" routerLink="/shop/perfumes"><img [src]="perfumeImg" alt="Perfumes">
        <div class="cap"><span class="eyebrow" style="color:var(--rose)">Floral · Musk · Oriental</span><h3>Perfumes</h3><span>Shop now →</span></div></a>
      <a class="tile" routerLink="/shop/skincare"><img [src]="skincareImg" alt="Skincare">
        <div class="cap"><span class="eyebrow" style="color:var(--rose)">Cleanser · Serum · SPF</span><h3>Skincare</h3><span>Shop now →</span></div></a>
      <a class="tile" routerLink="/shop/offers"><img [src]="heroImg" alt="Offers">
        <div class="cap"><span class="eyebrow" style="color:var(--rose)">Limited time</span><h3>Offers</h3><span>Shop now →</span></div></a>
    </div>
  </section>

  <section class="wrap"><div class="preorder-banner"><span class="eyebrow">Can't find it?</span><h3>Pre-Order</h3><p><strong>Request Order</strong> — tell us the product you want and we'll get it for you.</p><a class="btn pink" routerLink="/pre-order">Request Order</a></div></section>
  <section class="section wrap" style="padding-bottom:10px">
    <div class="section-head"><span class="eyebrow">Original, chosen with love</span><h2>Shop the favourites</h2>
    <p style="color:var(--muted);margin:8px auto 0">Swipe to spin · tap any piece to shop it 🌸</p></div>
    <div class="ring-wrap" [class.dragging]="dragging" (pointerdown)="ringDown($event)" (pointermove)="ringMove($event)" (pointerup)="ringUp($event)" (pointercancel)="ringUp($event)" (pointerleave)="ringUp($event)"><div class="ring" [style.transform]="ringStyle()">
      @for (p of ring(); let i = $index; track p._id) {
        <a [routerLink]="['/product',p._id]" [style.transform]="ringTransform(i)" (click)="ringClick($event)" draggable="false"><img [src]="img(p.images[0])" [alt]="p.name" loading="lazy"><span class="brand-chip">{{p.brand}}</span></a>
      }
    </div></div>
    <div class="chips" style="justify-content:center">
      <a class="chip" routerLink="/shop/all">All products</a><a class="chip" routerLink="/shop/makeup">Makeup</a>
      <a class="chip" routerLink="/shop/skincare">Skincare</a><a class="chip" routerLink="/shop/perfumes">Perfumes</a>
      <a class="chip" routerLink="/pre-order">Pre-Order · Request Order</a>
    </div>
  </section>

  <section class="section wrap">
    <div class="section-head"><span class="eyebrow">Loved by you <app-flower></app-flower></span><h2>Featured favourites</h2></div>
    @if (loading()) { <app-product-skeleton [count]="4"></app-product-skeleton> } @else { <div class="grid">@for (p of featured(); track p._id) { <app-product-card [p]="p"></app-product-card> }</div> }
  </section>

  <section class="section" style="background:linear-gradient(180deg,var(--pink),var(--cream));padding-top:56px">
    <div class="wrap">
      <div class="section-head"><span class="eyebrow">Limited time</span><h2>Offers you'll love</h2></div>
      @if (loading()) { <app-product-skeleton [count]="4"></app-product-skeleton> } @else { <div class="grid">@for (p of offers(); track p._id) { <app-product-card [p]="p"></app-product-card> }</div> }
      <div style="text-align:center;margin-top:34px"><a class="btn ghost" routerLink="/shop/offers">View all offers</a></div>
    </div>
  </section>

  <section class="section wrap">
    <div class="story">
      <img src="assets/logo.svg" alt="Elaré" style="height:84px">
      <h2 style="font-size:clamp(26px,4vw,38px);margin:14px 0">Our story</h2>
      <p style="max-width:640px;margin:0 auto;color:#6b5a38">Elaré began with a simple idea: beauty should feel soft, simple and joyful. Every product in our little shop is chosen the way we'd choose it for ourselves — pretty packaging, honest quality, and shades that make you feel like you, only more radiant. 🌸</p>
      <p style="margin-top:16px"><a class="link-u" href="https://www.instagram.com/elare.eg" target="_blank" rel="noopener">Follow &#64;elare.eg on Instagram</a></p>
    </div>
    <div class="perks" style="margin-top:26px">
      <div class="perk"><div style="font-size:26px">🌸</div><strong>Authentic</strong><p style="color:var(--muted);font-size:14px;margin:4px 0 0">Original products, always</p></div>
      <div class="perk"><div style="font-size:26px">🚚</div><strong>Fast delivery</strong><p style="color:var(--muted);font-size:14px;margin:4px 0 0">Across Egypt, free over {{egp(api.settings().freeDeliveryThreshold)}}</p></div>
      <div class="perk"><div style="font-size:26px">🎀</div><strong>Carefully packed</strong><p style="color:var(--muted);font-size:14px;margin:4px 0 0">Prepared with love</p></div>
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
export class HomeComponent implements OnInit, OnDestroy, AfterViewInit {
  featured = signal<Product[]>([]); ring = signal<Product[]>([]); offers = signal<Product[]>([]); loading = signal(true);
  email = ''; joined = signal(false); egp = egp; heroImg = heroImg; makeupImg = makeupImg; perfumeImg = perfumeImg; skincareImg = skincareImg;
  constructor(public api: ApiService) {}
  ngOnInit() {
    this.api.getProducts({ featured: true }).subscribe(l => { this.featured.set(l.slice(0, 8)); this.ring.set(l.slice(0, 8)); this.loading.set(false); }); this.api.getProducts({}).subscribe(l => { if (this.ring().length < 6) this.ring.set(l.slice(0, 8)); });
    this.api.getProducts({ offer: true }).subscribe(l => this.offers.set(l.slice(0, 4)));
  }
  img = imgUrl;
  rotation = signal(0); dragging = false;
  private lastX = 0; private moved = 0; private velocity = 0; private lastT = 0;
  private raf = 0; private resumeAt = 0; private suppressClick = false;
  ringStyle(){ return `rotateY(${this.rotation()}deg)`; }
  ringTransform(i:number){ const n=Math.max(this.ring().length,1); const r = typeof window!=='undefined' && window.innerWidth<600 ? 230 : 300; return `rotateY(${i*360/n}deg) translateZ(${r}px)`; }
  ringDown(e:PointerEvent){ this.dragging=true; this.lastX=e.clientX; this.moved=0; this.velocity=0; this.lastT=performance.now(); this.resumeAt=Number.POSITIVE_INFINITY; (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId); }
  ringMove(e:PointerEvent){ if(!this.dragging) return; const dx=e.clientX-this.lastX; const now=performance.now(); const dt=Math.max(now-this.lastT,1); this.lastX=e.clientX; this.lastT=now; this.moved+=Math.abs(dx); const deg=dx*0.35; this.rotation.update(v=>v+deg); this.velocity=deg/dt*16; }
  ringUp(e:PointerEvent){ if(!this.dragging) return; this.dragging=false; this.suppressClick=this.moved>8; this.resumeAt=performance.now()+2500; }
  ringClick(e:Event){ if(this.suppressClick){ e.preventDefault(); e.stopPropagation(); this.suppressClick=false; } }
  private tick=()=>{ const now=performance.now(); if(!this.dragging){ if(Math.abs(this.velocity)>0.02){ this.rotation.update(v=>v+this.velocity); this.velocity*=0.95; } else if(now>=this.resumeAt && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){ this.rotation.update(v=>v-0.18); } } this.raf=requestAnimationFrame(this.tick); };
  ngAfterViewInit(){ this.raf=requestAnimationFrame(this.tick); }
  ngOnDestroy(){ cancelAnimationFrame(this.raf); }
  join() { if (this.email.includes('@')) this.joined.set(true); }
}

@Component({
  selector: 'app-shop', standalone: true, imports: [CommonModule, RouterLink, FormsModule, ProductCardComponent, ProductSkeletonComponent],
  styles: [`
    .mood{margin:2px 0 14px;text-align:center}
    .mood h2{font-size:clamp(24px,4.6vw,34px);margin:4px 0 2px}
    .mood p{color:var(--muted);margin:0;font-size:14px}
    .mood-wrap{position:relative;height:244px;margin:16px -20px 6px;overflow:hidden;perspective:900px;touch-action:pan-y;cursor:grab;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
    .mood-wrap.dragging{cursor:grabbing}
    .mood-wrap img{-webkit-user-drag:none;pointer-events:none}
    .mood-card{position:absolute;left:50%;top:50%;width:150px;height:214px;padding:0;border:1px solid rgba(255,255,255,.65);border-radius:18px;overflow:hidden;background:var(--pink);box-shadow:0 18px 36px rgba(75,56,15,.22);font-family:inherit;cursor:pointer;will-change:transform;backface-visibility:hidden;transition:none!important;animation:none!important}
    .mood-card:active{transform:none}
    .mood-card img{transition:none!important}
    .mood-card::after{content:'';position:absolute;inset:auto 0 0;height:46%;background:linear-gradient(to top,rgba(75,56,15,.34),transparent);pointer-events:none}
    .mood-card img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(1.12) contrast(1.05)}
    .mood-card .mood-label{position:absolute;z-index:1;left:10px;bottom:10px;max-width:calc(100% - 20px);background:rgba(255,252,246,.96);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600;color:var(--brown);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;box-shadow:0 4px 14px rgba(75,56,15,.18)}
    .mood-card.active{outline:3px solid var(--rose);outline-offset:-3px}
    .mood-card.active .mood-label{background:var(--brown);color:var(--cream)}
    @media(min-width:601px){.mood-wrap{height:286px}.mood-card{width:182px;height:252px;border-radius:20px}.mood-card .mood-label{font-size:14px;padding:7px 14px}}
    .shop-chips{flex-wrap:wrap;overflow:visible;max-width:100%}
    .shop-chips .chip{flex:0 1 auto;max-width:100%}
  `],
  template: `
  <section class="wrap" style="padding:38px 20px 70px">
    <p style="color:var(--muted);font-size:14px"><a routerLink="/">Home</a> &nbsp;/&nbsp; {{title()}}</p>
    <h1 style="font-size:clamp(36px,6vw,56px);margin:8px 0 26px">{{brand() || title()}}</h1>@if(brand()){<p style="color:var(--muted);margin:-16px 0 20px">{{title()}} by {{brand()}} · <button class="link-u" (click)="reset()">clear</button></p>}
    @if (isCategory()) {
    <div class="mood">
      <span class="eyebrow">Pick a mood</span>
      <h2>Shop by {{categoryLabel()}}</h2>
      <p>Pick a mood, or scroll down for every piece.</p>
      <div class="mood-wrap" [class.dragging]="moodDragging" (pointerdown)="moodDown($event)" (pointermove)="moodMove($event)" (pointerup)="moodUp($event)" (pointercancel)="moodUp($event)" (lostpointercapture)="moodUp($event)" (dragstart)="$event.preventDefault()">
        @for (s of moodLoop(); let i = $index; track i) {
          <button type="button" class="mood-card" [class.active]="sub()===s" [style.transform]="moodTransform(i)" [style.z-index]="moodZ(i)" (click)="moodPick(s,$event)" [attr.aria-label]="'Filter by '+s">
            <img [src]="subImg(s)" [alt]="s" loading="lazy"><span class="mood-label">{{s}}</span>
          </button>
        }
      </div>
    </div>
    }
    <div class="chips shop-chips">
      @for (s of subs(); track s) {
        <button class="chip" [class.active]="sub()===s" (click)="setSub(s)">{{s}}</button>
      }
    </div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin:6px 0 26px">
      <input class="input" type="search" style="flex:1 1 180px;min-width:0" placeholder="Search products…" [(ngModel)]="search" (ngModelChange)="apply()">
      <select class="input" style="flex:0 1 auto;width:auto;max-width:100%;min-width:0" [(ngModel)]="sort" (ngModelChange)="apply()">
        <option value="featured">Sort: Featured</option><option value="price-asc">Price: Low to high</option>
        <option value="price-desc">Price: High to low</option><option value="name">Name A–Z</option>
      </select>
    </div>
    @if (loading()) { <app-product-skeleton [count]="6"></app-product-skeleton> }
    @else if (!shown().length) { <div class="empty"><h3>Nothing here yet 🌸</h3><p>Try another category or search.</p>
      <button class="btn ghost" (click)="reset()">Clear filters</button></div> }
    @else { <div class="grid">@for (p of shown(); track p._id) { <app-product-card [p]="p"></app-product-card> }</div> }
  </section>`,
})
export class ShopComponent implements OnInit, OnChanges, OnDestroy, AfterViewInit {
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
  isCategory() { return ['makeup','perfumes','skincare'].includes(this.category); }
  categoryLabel() { return ({ makeup: 'makeup mood', perfumes: 'scent mood', skincare: 'skin mood' } as any)[this.category] || 'mood'; }
  moodSubs() { return this.subs().filter(s => s !== 'All'); }
  subImg(s: string) {
    const prod = this.all().find(p => p.subcategory === s && p.images?.[0]);
    if (prod) return imgUrl(prod.images[0]);
    // Before the API responds, use each subcategory's own seed photo so
    // cards never all flash the same category fallback (e.g. lipstick).
    const seed = SEED_PRODUCTS.find(p => p.category === this.category && p.subcategory === s && p.images?.[0]);
    if (seed) return imgUrl(seed.images[0]);
    if (s === 'Fresh') return imgUrl(SEED_PRODUCTS.find(p => p.subcategory === 'Musk')?.images?.[1] || perfumeImg);
    return this.category === 'perfumes' ? perfumeImg : this.category === 'skincare' ? skincareImg : makeupImg;
  }
  // Continuous, un-normalised offset: it only ever grows/shrinks by the
  // exact pixels dragged (plus inertia/auto drift). Normalising happens
  // purely at render time in moodX(), so there is no edge, no snap-to-card
  // and no alignment jump — the strip is free-flowing and loops forever.
  moodOffset = signal(0); moodDragging = false;
  private moodPointerId: number | null = null;
  private moodStartX = 0; private moodStartOffset = 0;
  private moodLastX = 0; private moodMoved = 0; private moodVelocity = 0; private moodLastT = 0;
  private moodRaf = 0; private moodResumeAt = 0; private moodSuppress = false; private moodAuto = 0; private moodDir = 1;
  // 7 copies of the sequence: the visible window always sits in the middle
  // copies, so the last item is always followed by the first (and vice
  // versa) with no edge, gap or snap-back in either drag direction.
  moodLoop(){ const m=this.moodSubs(); return [...m,...m,...m,...m,...m,...m,...m]; }
  private moodStep(){ return typeof window!=='undefined' && window.innerWidth>600 ? 200 : 166; }
  private moodTotal(){ return Math.max(this.moodSubs().length,1)*this.moodStep(); }
  private moodNorm(v:number){ const t=this.moodTotal(); return ((v%t)+t)%t; }
  private moodX(i:number){ const step=this.moodStep(); const total=this.moodTotal(); return i*step-this.moodNorm(this.moodOffset())-3*total; }
  moodTransform(i:number){ const x=this.moodX(i); const vw=typeof window!=='undefined'?window.innerWidth:390; const norm=Math.max(-1,Math.min(1,x/(vw*0.55))); const tilt=norm*38; const scale=1-Math.abs(norm)*0.06; return `translate(-50%,-50%) translateX(${x}px) rotateY(${tilt}deg) scale(${scale})`; }
  moodZ(i:number){ return 100-Math.round(Math.abs(this.moodX(i))/10); }
  moodDown(e:PointerEvent){
    // Anchor to the CURRENT offset (wherever inertia/auto left it, even
    // mid-flight or between rapid drags) so every new drag accumulates
    // from exactly where the strip is — nothing is lost or reset.
    this.moodDragging=true; this.moodPointerId=e.pointerId;
    this.moodStartX=e.clientX; this.moodStartOffset=this.moodOffset();
    this.moodLastX=e.clientX; this.moodMoved=0; this.moodVelocity=0; this.moodAuto=0;
    this.moodLastT=performance.now(); this.moodResumeAt=Number.POSITIVE_INFINITY;
    try{ (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }catch{}
  }
  moodMove(e:PointerEvent){
    if(!this.moodDragging || e.pointerId!==this.moodPointerId) return;
    // Absolute anchoring: position = startOffset - total finger travel.
    // 1:1 tracking regardless of dropped/coalesced move events, and the
    // latest coalesced point keeps fast drags from lagging behind.
    const pts = typeof e.getCoalescedEvents==='function' ? e.getCoalescedEvents() : [];
    const x = pts.length ? pts[pts.length-1].clientX : e.clientX;
    const now=performance.now(); const dt=Math.max(now-this.moodLastT,1);
    const dx=x-this.moodLastX;
    this.moodMoved=Math.max(this.moodMoved,Math.abs(x-this.moodStartX));
    if(dx!==0) this.moodDir=dx>0?-1:1;
    this.moodOffset.set(this.moodStartOffset-(x-this.moodStartX));
    const v=Math.max(-28,Math.min(28,-dx/dt*16));
    this.moodVelocity=this.moodVelocity*0.6+v*0.4;
    this.moodLastX=x; this.moodLastT=now;
  }
  moodUp(e?:PointerEvent){
    if(!this.moodDragging) return;
    if(e && this.moodPointerId!==null && e.pointerId!==this.moodPointerId) return;
    // Final position from the release point itself, so the last pixels of
    // a fast flick are never dropped.
    if(e && (e.type==='pointerup')) this.moodOffset.set(this.moodStartOffset-(e.clientX-this.moodStartX));
    this.moodDragging=false; this.moodPointerId=null;
    this.moodSuppress=this.moodMoved>8;
    if(performance.now()-this.moodLastT>90 || this.moodMoved<=8) this.moodVelocity=0;
    this.moodResumeAt=performance.now()+4200;
  }
  moodPick(s:string, e:Event){ if(this.moodSuppress){ e.preventDefault(); e.stopPropagation(); this.moodSuppress=false; return; } this.setSub(this.sub()===s ? 'All' : s); }
  private moodTick=()=>{ const now=performance.now(); if(!this.moodDragging){ if(Math.abs(this.moodVelocity)>0.08){ this.moodDir=this.moodVelocity>0?1:-1; this.moodOffset.update(v=>v+this.moodVelocity); this.moodVelocity*=0.94; if(Math.abs(this.moodVelocity)<=0.08){ this.moodVelocity=0; this.moodResumeAt=Math.max(this.moodResumeAt,now+2600); } } else if(now>=this.moodResumeAt && typeof window!=='undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){ this.moodAuto=Math.min(this.moodAuto+0.006,0.34); this.moodOffset.update(v=>v+this.moodDir*this.moodAuto); }
    // Rebase occasionally by whole loops only — visually identical, keeps
    // the float precise after hours of auto-drift.
    const t=this.moodTotal(); if(Math.abs(this.moodOffset())>t*500) this.moodOffset.update(v=>v-Math.trunc(v/t)*t);
  } this.moodRaf=requestAnimationFrame(this.moodTick); };
  ngAfterViewInit(){ this.moodRaf=requestAnimationFrame(this.moodTick); }
  ngOnDestroy(){ cancelAnimationFrame(this.moodRaf); }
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
            <button class="btn" style="flex:1;min-width:200px" [disabled]="!p()!.inStock || stock()<=0" (click)="addToBag($event)">
              {{(!p()!.inStock || stock()<=0) ? 'Out of stock' : 'Add to bag · ' + egp(p()!.price*qty())}}</button>
          </div>
          <div style="border-top:1px solid var(--line);padding-top:20px">
            <h3 style="font-size:20px;margin-bottom:8px">About this product <app-flower></app-flower></h3>
            <p style="color:#6b5a38">{{p()!.description}}</p>
            <p style="color:var(--muted);font-size:14px">Authentic · Free delivery over {{egp(api.settings().freeDeliveryThreshold)}}</p>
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
  addToBag(e?: Event) { if (this.p()) this.cart.add(this.p()!, this.qty(), this.shadeName(), true, e); }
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
    .pay{position:relative;border:1.5px solid var(--line);border-radius:20px;padding:18px;background:linear-gradient(180deg,#fffefa,#fffaf0);cursor:pointer;display:block;overflow:hidden;transition:border-color .35s,box-shadow .35s,transform .35s cubic-bezier(.2,.8,.25,1)}
    .pay:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(75,56,15,.12)}
    .pay.active{border-color:var(--brown);box-shadow:0 0 0 3px var(--pink),0 18px 38px rgba(75,56,15,.14)}
    .pay input[type=radio]{position:absolute;opacity:0;pointer-events:none}
    .pay-head{display:flex;align-items:center;gap:14px}
    .pay-logo{flex:none;display:grid;place-items:center;width:158px;height:58px;padding:7px 12px;border-radius:16px;background:#fff;border:1px solid rgba(75,56,15,.10);box-shadow:0 10px 26px rgba(75,56,15,.10),inset 0 1px 0 rgba(255,255,255,.9);overflow:hidden}
    .pay-logo img{width:100%;height:100%;object-fit:contain;display:block}
    .pay-logo.instapay{background:#4b0082;border-color:#4b0082;padding:10px 13px}
    .pay-logo.vodafone{padding:5px 10px}
    @media(max-width:560px){.pay-logo{width:132px;height:52px}.pay-sub{display:none}}
    .pay-sub{color:var(--muted);font-size:13.5px}
    .pay-check{margin-left:auto;width:26px;height:26px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;color:transparent;transition:.3s;flex:none}
    .pay.active .pay-check{background:var(--brown);border-color:var(--brown);color:var(--cream)}
    .pay-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.2,.8,.25,1)}
    .pay.active .pay-body{grid-template-rows:1fr}
    .pay-body>div{overflow:hidden;min-height:0}
    .pay-inner{margin-top:16px;border-top:1px dashed var(--line);padding-top:16px;color:#6b5a38;opacity:0;transform:translateY(8px);transition:opacity .4s .08s,transform .4s .08s}
    .pay.active .pay-inner{opacity:1;transform:none}
    .pay-num{display:flex;align-items:center;justify-content:space-between;gap:14px;width:100%;text-align:left;background:linear-gradient(180deg,#fffefa,#fbf7ea);border:1px solid rgba(75,56,15,.14);border-radius:18px;padding:14px 16px;margin:12px 0 4px;box-shadow:inset 0 1px 0 #fff,0 8px 22px rgba(75,56,15,.06);transition:border-color .3s,box-shadow .3s,transform .3s cubic-bezier(.2,.8,.25,1)}
    .pay-num:hover{border-color:rgba(194,67,107,.35);box-shadow:inset 0 1px 0 #fff,0 12px 28px rgba(75,56,15,.10);transform:translateY(-1px)}
    .pay-num:active{transform:scale(.992)}
    .pay-num .num-label{display:block;font-size:10.5px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted);margin-bottom:3px}
    .pay-num strong{font-family:'Manrope','Jost',system-ui,sans-serif;font-size:clamp(20px,5.4vw,25px);font-weight:700;letter-spacing:.14em;font-variant-numeric:tabular-nums;color:var(--brown);white-space:nowrap}
    .copy-chip{flex:none;display:inline-flex;align-items:center;gap:7px;border:1px solid rgba(75,56,15,.14);background:var(--pink);color:var(--brown);border-radius:999px;padding:9px 14px;font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;transition:background .3s,color .3s,transform .3s}
    .copy-chip svg{width:15px;height:15px}
    .pay-num.copied .copy-chip{background:#2e7d4f;border-color:#2e7d4f;color:#fff;transform:scale(1.03)}
    .pay-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}
    .pay-open{display:inline-flex;align-items:center;gap:8px;color:#fff!important;border:0;padding:13px 24px;border-radius:999px;font-size:12px;letter-spacing:.16em;text-transform:uppercase;font-weight:600;transition:transform .3s,box-shadow .3s,filter .3s}
    .pay-open:hover{transform:translateY(-2px);filter:brightness(1.07);box-shadow:0 14px 28px rgba(0,0,0,.22)}
    .pay-open.instapay{background:linear-gradient(120deg,#3b1d8f,#7b2ff7 55%,#e91e8c)}
    .pay-open.vodafone{background:linear-gradient(120deg,#8f0000,#e60000 60%,#ff3b30)}
    .pay-qr{width:190px;border-radius:14px;border:1px solid var(--line);margin-top:14px;box-shadow:0 12px 26px rgba(75,56,15,.12)}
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
        <div style="display:grid;gap:14px">
          <div class="pay" role="radio" tabindex="0" [attr.aria-checked]="method==='instapay'" [class.active]="method==='instapay'" (click)="method='instapay'" (keydown.enter)="method='instapay'">
            <input type="radio" name="method" value="instapay" [(ngModel)]="method">
            <span class="pay-head">
              <span class="pay-logo instapay"><img src="assets/instapay-logo.svg" alt="InstaPay"></span>
              <span class="pay-sub">Instant transfer<br>from any bank app</span>
              <span class="pay-check">✓</span>
            </span>
            <span class="pay-body"><div><span class="pay-inner" style="display:block">
              <span>Transfer <strong>{{egp(total())}}</strong> to our InstaPay:</span>
              <button type="button" class="pay-num" [class.copied]="copied()==='instapay'" (click)="copy(api.settings().instapayNumber,'instapay'); $event.stopPropagation()" aria-label="Copy InstaPay number">
                <span><span class="num-label">InstaPay number · tap to copy</span><strong>{{api.settings().instapayNumber || '—'}}</strong></span>
                <span class="copy-chip">@if (copied()==='instapay') { <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>Copied } @else { <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>Copy }</span>
              </button>
              <span class="pay-actions">
                @if (instapayHref()) { <a class="pay-open instapay" [href]="instapayHref()" target="_blank" rel="noopener" (click)="$event.stopPropagation()">Open InstaPay ↗</a> }
                <button type="button" class="btn ghost small" (click)="copy(amountText()); $event.preventDefault()">Copy amount {{egp(total())}}</button>
              </span>
              @if (!instapayHref()) { <span style="display:block;margin-top:10px;font-size:13.5px;color:var(--muted)">Open the InstaPay app, send to the number above, then upload your screenshot below.</span> }
              @if (api.settings().instapayQr) { <img class="pay-qr" [src]="img(api.settings().instapayQr)" alt="InstaPay QR"> }
            </span></div></span>
          </div>
          <div class="pay" role="radio" tabindex="0" [attr.aria-checked]="method==='vodafone_cash'" [class.active]="method==='vodafone_cash'" (click)="method='vodafone_cash'" (keydown.enter)="method='vodafone_cash'">
            <input type="radio" name="method" value="vodafone_cash" [(ngModel)]="method">
            <span class="pay-head">
              <span class="pay-logo vodafone"><img src="assets/vodafone-cash-logo.svg" alt="Vodafone Cash"></span>
              <span class="pay-sub">Mobile wallet<br>transfer</span>
              <span class="pay-check">✓</span>
            </span>
            <span class="pay-body"><div><span class="pay-inner" style="display:block">
              <span>Transfer <strong>{{egp(total())}}</strong> to our Vodafone Cash wallet:</span>
              <button type="button" class="pay-num" [class.copied]="copied()==='vodafone'" (click)="copy(api.settings().vodafoneNumber,'vodafone'); $event.stopPropagation()" aria-label="Copy Wallet number">
                <span><span class="num-label">Wallet number · tap to copy</span><strong>{{api.settings().vodafoneNumber || '—'}}</strong></span>
                <span class="copy-chip">@if (copied()==='vodafone') { <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>Copied } @else { <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>Copy }</span>
              </button>
              <span class="pay-actions">
                @if (vodafoneHref()) { <a class="pay-open vodafone" [href]="vodafoneHref()" (click)="$event.stopPropagation()">Pay with Vodafone Cash ↗</a> }
                <button type="button" class="btn ghost small" (click)="copy(amountText()); $event.preventDefault()">Copy amount {{egp(total())}}</button>
              </span>
              <span style="display:block;margin-top:10px;font-size:13.5px;color:var(--muted)">The button dials the transfer code with our number and your total filled in — just confirm with your wallet PIN, then upload your screenshot below.</span>
              @if (api.settings().vodafoneQr) { <img class="pay-qr" [src]="img(api.settings().vodafoneQr)" alt="Vodafone Cash QR"> }
            </span></div></span>
          </div>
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
  error = signal(''); placed = signal<Order | null>(null); demo = signal(false); copied = signal('');
  egp = egp; img = imgUrl;
  constructor(public api: ApiService, public cart: CartService) {}
  shipping() { const s = this.api.settings(); return this.cart.subtotal() >= s.freeDeliveryThreshold ? 0 : s.shippingFee; }
  total() { return this.cart.subtotal() + this.shipping(); }
  payLabel(m: string) { return m === 'vodafone_cash' ? 'Vodafone Cash' : 'InstaPay'; }
  copy(t: string, key = '') {
    const value = (t || '').replace(/\s+/g, '');
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(value).catch(() => {});
    if (key) { this.copied.set(key); setTimeout(() => { if (this.copied() === key) this.copied.set(''); }, 2200); }
    this.cart.showToast('Copied ♡');
  }
  amountText() { return String(Math.round(this.total())); }
  instapayHref() { const l = (this.api.settings().instapayLink || '').trim(); return /^https:\/\//i.test(l) ? l : ''; }
  vodafoneHref() {
    const s = this.api.settings(); const l = (s.vodafoneLink || '').trim();
    if (/^https:\/\//i.test(l)) return l;
    const num = (s.vodafoneNumber || '').replace(/[^0-9]/g, '');
    return num ? `tel:*9*7*${num}*${Math.round(this.total())}%23` : '';
  }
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
    @for (para of content().body; track para) {
      @if (para.startsWith('## ')) { <h2 style="font-size:26px;margin:30px 0 8px">{{para.slice(3)}}</h2> }
      @else { <p style="color:#6b5a38;font-size:17px">{{para}}</p> }
    }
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
      'privacy-policy': { title: 'Privacy Policy', body: [
        'Your privacy matters to us. This page explains, in simple words, what information we collect when you shop with Elaré and how we use it.',
        '## Information we collect',
        'When you place an order or a pre-order, we may collect your name, phone number, city and delivery address, the products you ordered, and the payment screenshot you upload to confirm your InstaPay or Vodafone Cash payment.',
        '## How we use it',
        'We use this information only to confirm and prepare your order, arrange delivery, contact you about your order, and answer your questions. We do not sell your personal information.',
        'To complete your delivery, the courier may receive the name, phone number and address needed to bring your order to you.',
        '## Your bag and wishlist',
        'Your shopping bag and wishlist are saved in your own browser so they are still there when you come back. They are not used to identify you.',
        '## Returns and exchanges',
        'For hygiene and product-safety reasons, we are unable to accept returns or exchanges once an order has been received or a product has been opened. Please take a moment to check your order details, shade and size before confirming, and message us before ordering if you would like help choosing.',
        'If something looks wrong with your order, please contact us as soon as you receive it and we will be happy to look into it with you.',
        '## Contact',
        'For any privacy question, message us on Instagram @elare.eg or TikTok @elare.eg. We may update this page from time to time, and the latest version will always be available here.'] },
    };
    return pages[this.page] || pages['contact'];
  }
}

@Component({
  selector: 'app-pre-order', standalone: true, imports: [CommonModule, FormsModule, FlowerComponent],
  styles: [`
    .steps{display:grid;gap:14px;max-width:560px;margin:26px auto 30px;text-align:left}
    .step{display:flex;gap:14px;align-items:center;font-size:16px;color:var(--brown)}
    .step b{flex:0 0 38px;height:38px;border-radius:50%;background:var(--pink);color:var(--rose);display:grid;place-items:center;font-family:'Playfair Display',serif}
    .req-card{background:var(--white);border:1px solid #f0dfe2;border-radius:26px;padding:30px 26px;box-shadow:0 24px 50px rgba(183,110,121,.16);max-width:640px;margin:0 auto}
    .req-card h3{font-size:30px;margin:0 0 20px}
    .req-card .input{border-radius:14px;padding:15px 16px;background:#fffdf8}
    .send{width:100%;border:0;border-radius:999px;padding:16px;background:var(--rose);color:#fff;font-size:16px;font-weight:600;cursor:pointer;transition:.2s}
    .send:hover:not(:disabled){filter:brightness(1.07)} .send:disabled{opacity:.6}
  `],
  template: `
  <section class="wrap" style="padding:44px 20px 80px;max-width:820px">
    <div class="section-head"><span class="eyebrow">Looking for something? <app-flower></app-flower></span>
      <h2>Pre-Order</h2><p class="eyebrow" style="color:var(--rose);margin-top:6px">Request Order</p>
      <p style="color:var(--muted);max-width:520px;margin:12px auto 0">Tell us the product you want and we'll get it for you.</p></div>
    <div class="steps">
      <div class="step"><b>1</b><span>Tell us the product you want</span></div>
      <div class="step"><b>2</b><span>We send you a price on WhatsApp</span></div>
      <div class="step"><b>3</b><span>It lands in Egypt and comes to you</span></div>
    </div>
    @if (done()) { <div class="banner ok" style="text-align:center;padding:28px;max-width:640px;margin:0 auto">Thank you 🌸 Your request is saved. We'll send you the price on WhatsApp soon.</div> }
    @else {
      @if (error()) { <div class="banner error" style="max-width:640px;margin:0 auto 16px">{{error()}}</div> }
      <form class="req-card" (ngSubmit)="submit()">
        <h3>Request Order</h3><p style="color:var(--muted);margin:-12px 0 18px">Request a product</p>
        <div class="field"><input class="input" name="productName" [(ngModel)]="form.productName" placeholder="Product name *" required></div>
        <div class="field"><input class="input" name="link" [(ngModel)]="form.link" placeholder="Link (optional)"></div>
        <div class="field"><input class="input" name="brand" [(ngModel)]="form.brand" placeholder="Brand (optional)"></div>
        <div class="field"><input class="input" name="customerName" [(ngModel)]="form.customerName" placeholder="Your name *" required></div>
        <div class="field"><input class="input" name="phone" [(ngModel)]="form.phone" placeholder="WhatsApp number *" required></div>
        <div class="field"><textarea class="input" name="notes" [(ngModel)]="form.notes" rows="3" placeholder="Shade, size, notes…"></textarea></div>
        <p style="color:var(--muted);font-size:13px;margin:4px 0 18px">We use your number only to send the quote and updates about this request.</p>
        <button class="send" [disabled]="busy()">{{busy() ? 'Sending…' : 'Send request'}}</button>
      </form>
    }
    <h2 style="text-align:center;font-size:34px;margin:56px 0 8px">Pre-order <em style="color:var(--rose)">favourites</em></h2>
    <p style="text-align:center;color:var(--muted)">The pieces everyone asks us for 🌸</p>
  </section>`,
})
export class PreOrderComponent {
  form = { productName: '', link: '', brand: '', customerName: '', phone: '', notes: '' };
  busy = signal(false); done = signal(false); error = signal('');
  constructor(private api: ApiService) {}
  submit() {
    if (!this.form.productName.trim() || !this.form.customerName.trim() || !this.form.phone.trim()) {
      this.error.set('Please fill product name, your name and WhatsApp number.'); return;
    }
    this.busy.set(true); this.error.set('');
    this.api.createPreOrder(this.form).subscribe({
      next: () => { this.busy.set(false); this.done.set(true); },
      error: () => { this.busy.set(false); this.error.set('Could not send right now — please try again or message us on Instagram @elare.eg'); },
    });
  }
}
