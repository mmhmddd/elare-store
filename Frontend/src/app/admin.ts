import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, CanActivateFn } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { inject } from '@angular/core';
import { Product, Order, Settings, Shade, egp, MAKEUP_SUBS, PERFUME_SUBS, SKINCARE_SUBS, ORDER_STATUSES } from './models';
import { ApiService, AuthService, imgUrl, apiError } from './services';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService); const router = inject(Router);
  return auth.token() ? true : router.createUrlTree(['/admin/login']);
};

@Component({
  selector: 'app-admin-login', standalone: true, imports: [CommonModule, FormsModule, RouterLink],
  template: `
  <section class="wrap" style="padding:70px 20px;max-width:440px">
    <div style="text-align:center"><img src="assets/logo.svg" alt="Elaré" style="height:80px">
      <h1 style="font-size:36px;margin:14px 0 6px">Admin login</h1>
      <p style="color:var(--muted)">Welcome back 🌸</p></div>
    <form (ngSubmit)="login()" style="background:var(--white);border:1px solid #eee5cf;border-radius:20px;padding:28px;margin-top:24px">
      <div class="field"><label class="lbl">Email</label><input class="input" type="email" name="email" [(ngModel)]="email" required></div>
      <div class="field"><label class="lbl">Password</label><input class="input" type="password" name="password" [(ngModel)]="password" required></div>
      @if (error()) { <div class="banner error">{{error()}}</div> }
      <button class="btn block" [disabled]="busy()">{{busy() ? 'Signing in…' : 'Sign in'}}</button>
      <p style="text-align:center;margin:16px 0 0"><a class="link-u" routerLink="/">Back to store</a></p>
    </form>
  </section>`,
})
export class AdminLoginComponent {
  email = ''; password = ''; busy = signal(false); error = signal('');
  constructor(private auth: AuthService, private router: Router) {}
  login() {
    this.busy.set(true); this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(['/admin']),
      error: e => { this.error.set(e?.status === 401 || e?.status === 400 ? 'Invalid email or password.' : apiError(e)); this.busy.set(false); },
    });
  }
}

const blankProduct = (): any => ({ name: '', brand: 'ELARE', category: 'makeup', subcategory: 'Face', price: 0, oldPrice: null,
  description: '', sizeMl: null, sizeType: null, images: [], shades: [], stock: 0, inStock: true,
  isOffer: false, isAddon: false, isFeatured: false });

@Component({
  selector: 'app-admin', standalone: true, imports: [CommonModule, FormsModule, RouterLink],
  styles: [`
    .tabs{display:flex;gap:10px;flex-wrap:wrap;margin:22px 0}
    .stats{display:grid;grid-template-columns:repeat(2,1fr);gap:16px;margin:22px 0}
    @media(min-width:860px){.stats{grid-template-columns:repeat(4,1fr)}}
    .stat{background:var(--white);border:1px solid #eee5cf;border-radius:18px;padding:22px}
    .stat b{font-family:'Playfair Display',serif;font-size:32px;color:var(--brown);display:block}
    .panel{background:var(--white);border:1px solid #eee5cf;border-radius:20px;padding:26px;margin:20px 0}
    .thumb{width:52px;height:64px;object-fit:cover;border-radius:8px}
    .mini{padding:6px 12px;font-size:10px}
  `],
  template: `
  <section class="wrap" style="padding:36px 20px 80px">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px">
      <div><span class="eyebrow">Elaré admin 🌸</span><h1 style="font-size:40px;margin-top:6px">Dashboard</h1></div>
      <div style="display:flex;gap:10px"><a class="btn ghost small" routerLink="/">View store</a>
        <button class="btn small" (click)="logout()">Log out</button></div>
    </div>
    @if (error()) { <div class="banner error">{{error()}}</div> }
    @if (notice()) { <div class="banner ok">{{notice()}}</div> }

    <div class="stats">
      <div class="stat"><b>{{products().length}}</b>Products</div>
      <div class="stat"><b>{{orders().length}}</b>Orders</div>
      <div class="stat"><b>{{pending()}}</b>Pending orders</div>
      <div class="stat"><b>{{egp(revenue())}}</b>Revenue (non-cancelled)</div>
    </div>

    <div class="tabs">
      <button class="chip" [class.active]="tab()==='products'" (click)="tab.set('products')">Products</button>
      <button class="chip" [class.active]="tab()==='orders'" (click)="tab.set('orders')">Orders @if(pending()){({{pending()}})}</button>
      <button class="chip" [class.active]="tab()==='preorders'" (click)="tab.set('preorders')">Pre-Orders @if(newPreOrders()){({{newPreOrders()}})}</button>
      <button class="chip" [class.active]="tab()==='settings'" (click)="tab.set('settings')">Settings</button>
    </div>

    @if (tab()==='products') {
      <button class="btn" (click)="newProduct()">+ Add product</button>
      @if (editing()) {
        <form class="panel" (ngSubmit)="saveProduct()">
          <h3 style="font-size:26px;margin-bottom:18px">{{form._id ? 'Edit product' : 'New product'}}</h3>
          <div class="form-grid">
            <div class="field"><label class="lbl">Name *</label><input class="input" name="name" [(ngModel)]="form.name" required></div>
            <div class="field"><label class="lbl">Brand</label><input class="input" name="brand" [(ngModel)]="form.brand"></div>
            <div class="field"><label class="lbl">Category</label>
              <select class="input" name="category" [(ngModel)]="form.category" (ngModelChange)="form.subcategory = subsFor()[0]">
                <option value="makeup">Makeup</option><option value="perfumes">Perfumes</option><option value="skincare">Skincare</option></select></div>
            <div class="field"><label class="lbl">Subcategory</label>
              <select class="input" name="subcategory" [(ngModel)]="form.subcategory">
                @for (s of subsFor(); track s) { <option [value]="s">{{s}}</option> }</select></div>
            <div class="field"><label class="lbl">Price (EGP) *</label><input class="input" type="number" min="0" name="price" [(ngModel)]="form.price" required></div>
            <div class="field"><label class="lbl">Old price (EGP)</label><input class="input" type="number" min="0" name="oldPrice" [(ngModel)]="form.oldPrice"></div>
            <div class="field"><label class="lbl">Size (ml)</label><input class="input" type="number" min="0" step="0.5" name="sizeMl" [(ngModel)]="form.sizeMl"></div>
            <div class="field"><label class="lbl">Size type</label>
              <select class="input" name="sizeType" [(ngModel)]="form.sizeType">
                <option [ngValue]="null">—</option><option value="mini">Mini</option><option value="full">Full</option></select></div>
            <div class="field"><label class="lbl">Stock</label><input class="input" type="number" min="0" name="stock" [(ngModel)]="form.stock"></div>
            <div class="field" style="display:flex;gap:22px;align-items:end;padding-bottom:14px;flex-wrap:wrap">
              <label class="check"><button type="button" class="toggle" [class.on]="form.inStock" (click)="form.inStock=!form.inStock"><i></i></button> In stock</label>
              <label class="check"><button type="button" class="toggle" [class.on]="form.isOffer" (click)="form.isOffer=!form.isOffer"><i></i></button> Offer</label>
              <label class="check"><button type="button" class="toggle" [class.on]="form.isAddon" (click)="form.isAddon=!form.isAddon"><i></i></button> Add-on</label>
              <label class="check"><button type="button" class="toggle" [class.on]="form.isFeatured" (click)="form.isFeatured=!form.isFeatured"><i></i></button> Featured</label>
            </div>
            <div class="field full"><label class="lbl">Description</label><textarea class="input" rows="3" name="description" [(ngModel)]="form.description"></textarea></div>
          </div>

          <label class="lbl">Product images</label>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px">
            @for (im of form.images; let i = $index; track i) {
              <span style="position:relative"><img [src]="img(im)" class="thumb" style="width:76px;height:92px" alt="">
                <button type="button" class="icon-btn" style="position:absolute;top:-8px;right:-8px;width:26px;height:26px;background:var(--cream)" (click)="form.images.splice(i,1)">✕</button></span> }
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px">
            <input class="input" style="flex:1;min-width:220px" placeholder="Image URL…" [(ngModel)]="imageUrl" name="imageUrl">
            <button type="button" class="btn ghost small" (click)="addImageUrl()">Add URL</button>
            <label class="btn pink small" style="cursor:pointer">{{uploading() ? 'Uploading…' : 'Upload images'}}
              <input type="file" accept="image/*" multiple hidden (change)="uploadImages($event)"></label>
          </div>

          <label class="lbl">Shades</label>
          @for (s of form.shades; let i = $index; track i) {
            <div style="display:grid;grid-template-columns:1fr 64px 90px;gap:10px;margin-bottom:8px">
              <input class="input" placeholder="Shade name" [(ngModel)]="s.name" [name]="'shadeName'+i">
              <input class="input" type="color" style="padding:4px;height:48px" [(ngModel)]="s.colorHex" [name]="'shadeHex'+i">
              <input class="input" type="number" min="0" placeholder="Stock" [(ngModel)]="s.stock" [name]="'shadeStock'+i">
            </div>
            <div style="display:flex;gap:10px;margin-bottom:16px">
              <input class="input" placeholder="Shade image URLs (comma separated)" [ngModel]="s.images.join(', ')"
                (ngModelChange)="s.images = splitUrls($event)" [name]="'shadeImgs'+i">
              <button type="button" class="btn ghost small" (click)="form.shades.splice(i,1)">Remove shade</button>
            </div>
          }
          <button type="button" class="btn ghost small" (click)="addShade()">+ Add shade</button>
          <div style="display:flex;gap:12px;margin-top:26px;flex-wrap:wrap">
            <button class="btn" [disabled]="busy()">{{busy() ? 'Saving…' : 'Save product'}}</button>
            <button type="button" class="btn ghost" (click)="editing.set(false)">Cancel</button>
          </div>
        </form>
      }
      <div class="tbl-wrap" style="margin-top:22px"><table class="tbl">
        <tr><th></th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>In stock</th><th>Offer</th><th>Add-on</th><th>Featured</th><th></th></tr>
        @for (p of products(); track p._id) {
          <tr>
            <td><img class="thumb" [src]="img(p.images[0])" [alt]="p.name" (error)="onErr($event)"></td>
            <td><strong>{{p.name}}</strong><br><span style="color:var(--muted)">{{p.brand}}@if(p.shades.length){ · {{p.shades.length}} shades}</span></td>
            <td>{{p.category}} / {{p.subcategory}}</td>
            <td>{{egp(p.price)}}@if(p.oldPrice){<span class="old">{{egp(p.oldPrice)}}</span>}</td>
            <td>{{p.stock}}</td>
            <td><button class="toggle" [class.on]="p.inStock" (click)="toggle(p,'inStock')" [title]="p.inStock?'In stock — click to mark out':'Out of stock — click to mark in'"><i></i></button></td>
            <td><button class="toggle" [class.on]="p.isOffer" (click)="toggle(p,'isOffer')"><i></i></button></td>
            <td><button class="toggle" [class.on]="p.isAddon" (click)="toggle(p,'isAddon')"><i></i></button></td>
            <td><button class="toggle" [class.on]="p.isFeatured" (click)="toggle(p,'isFeatured')"><i></i></button></td>
            <td style="white-space:nowrap"><button class="btn ghost small mini" (click)="edit(p)">Edit</button>
              <button class="btn ghost small mini" style="margin-left:6px;color:var(--err);border-color:#efc3c8" (click)="remove(p)">Delete</button></td>
          </tr> }
        @if (!products().length && !loading()) { <tr><td colspan="10" style="text-align:center;color:var(--muted)">No products yet. Add your first one 🌸</td></tr> }
      </table></div>
    }

    @if (tab()==='orders') {
      <div class="tbl-wrap"><table class="tbl">
        <tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th></th></tr>
        @for (o of orders(); track o._id) {
          <tr><td><strong>{{o.orderNumber}}</strong></td><td>{{o.createdAt | date:'d MMM, h:mm a'}}</td>
            <td>{{o.customer.name}}<br><span style="color:var(--muted)">{{o.customer.phone}}</span></td>
            <td>{{itemCount(o)}}</td><td>{{egp(o.total)}}</td><td>{{o.paymentMethod}}</td>
            <td><span class="pill" [class.green]="o.status==='delivered'" [class.red]="o.status==='cancelled'" [class.gray]="o.status==='pending'">{{o.status}}</span></td>
            <td><button class="btn ghost small mini" (click)="openOrder(o)">View</button></td></tr> }
        @if (!orders().length && !loading()) { <tr><td colspan="8" style="text-align:center;color:var(--muted)">No orders yet.</td></tr> }
      </table></div>

      @if (selected(); as o) {
        <div class="panel">
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px">
            <h3 style="font-size:26px">Order {{o.orderNumber}}</h3>
            <button class="icon-btn" (click)="selected.set(null)">✕</button></div>
          <p style="color:#6b5a38">{{o.customer.name}} · {{o.customer.phone}}@if(o.customer.email){ · {{o.customer.email}}}<br>
            {{o.customer.address}}, {{o.customer.city}}@if(o.customer.notes){<br>Notes: {{o.customer.notes}}}</p>
          @for (i of o.items; let idx = $index; track idx) {
            <div style="display:flex;gap:12px;padding:9px 0;border-bottom:1px solid #f0e8d2;align-items:center">
              <img class="thumb" [src]="img(i.image)" [alt]="i.name" (error)="onErr($event)">
              <div style="flex:1"><strong>{{i.name}}</strong> <span style="color:var(--muted)">{{i.brand}}@if(i.shadeName){ · {{i.shadeName}}} · ×{{i.qty}}</span></div>
              <span>{{egp(i.price*i.qty)}}</span></div> }
          <p>Subtotal {{egp(o.subtotal)}} · Shipping {{egp(o.shippingFee)}} · <strong>Total {{egp(o.total)}}</strong> · {{o.paymentMethod}}</p>
          @if (o.paymentScreenshot) {
            <label class="lbl">Payment screenshot</label>
            <a [href]="img(o.paymentScreenshot)" target="_blank" rel="noopener">
              <img [src]="img(o.paymentScreenshot)" alt="Payment screenshot" style="max-width:320px;border-radius:14px;border:1px solid var(--line)"></a>
          } @else { <p style="color:var(--muted)">No payment screenshot uploaded.</p> }
          <div style="display:flex;gap:12px;align-items:end;margin-top:20px;flex-wrap:wrap">
            <div class="field" style="margin:0;min-width:220px"><label class="lbl">Status</label>
              <select class="input" [(ngModel)]="statusDraft" name="status">
                @for (s of statuses; track s) { <option [value]="s">{{s}}</option> }</select></div>
            <button class="btn" [disabled]="busy()" (click)="saveStatus()">Update status</button>
          </div>
        </div> }
    }

    @if (tab()==='preorders') {
      <div class="tbl-wrap"><table class="tbl">
        <tr><th>Date</th><th>Product</th><th>Brand</th><th>Customer</th><th>Notes</th><th>Status</th></tr>
        @for (r of preOrders(); track r._id) {
          <tr><td>{{r.createdAt | date:'d MMM, h:mm a'}}</td><td><strong>{{r.productName}}</strong></td><td>{{r.brand}}</td>
            <td>{{r.customerName}}<br><span style="color:var(--muted)">{{r.phone}}</span></td><td>{{r.notes}}</td>
            <td><select class="input" style="width:auto;padding:8px" [ngModel]="r.status" (ngModelChange)="setPreStatus(r,$event)">
              @for (st of preStatuses; track st) { <option [value]="st">{{st}}</option> }</select></td></tr> }
        @if (!preOrders().length && !loading()) { <tr><td colspan="6" style="text-align:center;color:var(--muted)">No pre-order requests yet.</td></tr> }
      </table></div>
    }

    @if (tab()==='settings') {
      <form class="panel" (ngSubmit)="saveSettings()">
        <h3 style="font-size:26px;margin-bottom:18px">Store settings</h3>
        <div class="form-grid">
          <div class="field"><label class="lbl">InstaPay number</label><input class="input" name="instapayNumber" [(ngModel)]="settings.instapayNumber"></div>
          <div class="field"><label class="lbl">Vodafone Cash number</label><input class="input" name="vodafoneNumber" [(ngModel)]="settings.vodafoneNumber"></div>
          <div class="field"><label class="lbl">InstaPay payment link (ipn.eg)</label><input class="input" name="instapayLink" [(ngModel)]="settings.instapayLink" placeholder="https://ipn.eg/S/name/instapay/xxxxxx"></div>
          <div class="field"><label class="lbl">Vodafone Cash link (optional)</label><input class="input" name="vodafoneLink" [(ngModel)]="settings.vodafoneLink" placeholder="Leave empty to use the *9*7*number*amount# dial code"></div>
          <div class="field"><label class="lbl">InstaPay QR (image URL)</label><input class="input" name="instapayQr" [(ngModel)]="settings.instapayQr">
            <label class="btn pink small" style="cursor:pointer;margin-top:8px">Upload QR<input type="file" accept="image/*" hidden (change)="uploadQr($event,'instapayQr')"></label>
            @if (settings.instapayQr) { <img [src]="img(settings.instapayQr)" alt="InstaPay QR" style="width:130px;display:block;margin-top:10px;border-radius:10px"> }</div>
          <div class="field"><label class="lbl">Vodafone QR (image URL)</label><input class="input" name="vodafoneQr" [(ngModel)]="settings.vodafoneQr">
            <label class="btn pink small" style="cursor:pointer;margin-top:8px">Upload QR<input type="file" accept="image/*" hidden (change)="uploadQr($event,'vodafoneQr')"></label>
            @if (settings.vodafoneQr) { <img [src]="img(settings.vodafoneQr)" alt="Vodafone QR" style="width:130px;display:block;margin-top:10px;border-radius:10px"> }</div>
          <div class="field"><label class="lbl">Shipping fee (EGP)</label><input class="input" type="number" min="0" name="shippingFee" [(ngModel)]="settings.shippingFee"></div>
          <div class="field"><label class="lbl">Free delivery threshold (EGP)</label><input class="input" type="number" min="0" name="freeDeliveryThreshold" [(ngModel)]="settings.freeDeliveryThreshold"></div>
          <div class="field"><label class="lbl">WhatsApp</label><input class="input" name="whatsapp" [(ngModel)]="settings.whatsapp" placeholder="+20 1xx xxx xxxx"></div>
          <div class="field"><label class="lbl">Instagram</label><input class="input" name="instagram" [(ngModel)]="settings.instagram"></div>
        </div>
        <button class="btn" [disabled]="busy()">{{busy() ? 'Saving…' : 'Save settings'}}</button>
      </form>
    }
  </section>`,
})
export class AdminComponent implements OnInit {
  tab = signal<'products' | 'orders' | 'preorders' | 'settings'>('products');
  preOrders = signal<any[]>([]); preStatuses = ['new', 'contacted', 'ordered', 'done', 'cancelled'];
  products = signal<Product[]>([]); orders = signal<Order[]>([]);
  loading = signal(true); busy = signal(false); uploading = signal(false);
  error = signal(''); notice = signal(''); editing = signal(false);
  selected = signal<Order | null>(null); statusDraft = 'pending';
  form: any = blankProduct(); imageUrl = '';
  settings: Settings = { instapayNumber: '', instapayQr: '', instapayLink: '', vodafoneNumber: '', vodafoneQr: '', vodafoneLink: '',
    shippingFee: 70, freeDeliveryThreshold: 3000, whatsapp: '', instagram: '@elare.eg' };
  egp = egp; img = imgUrl; statuses = ORDER_STATUSES;
  constructor(private api: ApiService, private auth: AuthService, private router: Router) {}
  ngOnInit() { this.reload(); this.api.loadSettings(true).subscribe({
    next: s => this.settings = { ...s }, error: e => this.fail(e) }); }
  reload() {
    this.loading.set(true);
    this.api.getProducts({}, true).subscribe({ next: l => { this.products.set(l); this.loading.set(false); },
      error: e => { this.fail(e); this.loading.set(false); } });
    this.api.getOrders().subscribe({ next: l => this.orders.set(l), error: e => this.fail(e) });
    this.api.getPreOrders().subscribe({ next: l => this.preOrders.set(l), error: () => {} });
  }
  private fail(e: any) { this.error.set(apiError(e)); if (e?.status === 401) { this.auth.logout(); this.router.navigate(['/admin/login']); } }
  private ok(msg: string) { this.notice.set(msg); this.error.set(''); setTimeout(() => this.notice.set(''), 3500); }
  newPreOrders() { return this.preOrders().filter(r => r.status === 'new').length; }
  setPreStatus(r: any, status: string) { this.api.setPreOrderStatus(r._id, status).subscribe({ next: u => { r.status = u.status; this.ok('Pre-order updated'); }, error: e => this.fail(e) }); }
  pending() { return this.orders().filter(o => o.status === 'pending').length; }
  revenue() { return this.orders().filter(o => o.status !== 'cancelled').reduce((a, o) => a + (o.total || 0), 0); }
  itemCount(o: Order) { return o.items?.reduce((a, i) => a + i.qty, 0) || 0; }
  subsFor() { return this.form.category === 'perfumes' ? PERFUME_SUBS : this.form.category === 'skincare' ? SKINCARE_SUBS : MAKEUP_SUBS; }
  splitUrls(v: string) { return v.split(',').map(s => s.trim()).filter(Boolean); }
  logout() { this.auth.logout(); this.router.navigate(['/admin/login']); }
  onErr(e: Event) { (e.target as HTMLImageElement).src = 'assets/logo.svg'; }

  newProduct() { this.form = blankProduct(); this.editing.set(true); window.scrollTo(0, 0); }
  edit(p: Product) { this.form = JSON.parse(JSON.stringify(p)); this.editing.set(true); window.scrollTo(0, 0); }
  addShade() { this.form.shades.push({ name: '', colorHex: '#e8b4bc', images: [], stock: 0 } as Shade); }
  addImageUrl() { if (this.imageUrl.trim()) { this.form.images.push(this.imageUrl.trim()); this.imageUrl = ''; } }
  uploadImages(e: Event) {
    const files = Array.from((e.target as HTMLInputElement).files || []); if (!files.length) return;
    this.uploading.set(true);
    this.api.upload(files).subscribe({ next: urls => { this.form.images.push(...urls); this.uploading.set(false); this.ok('Images uploaded 🌸'); },
      error: err => { this.fail(err); this.uploading.set(false); } });
  }
  saveProduct() {
    if (!this.form.name || !(this.form.price >= 0)) { this.error.set('Please add a product name and price.'); return; }
    this.busy.set(true);
    const payload = { ...this.form, oldPrice: this.form.oldPrice || null, sizeMl: this.form.sizeMl || null,
      shades: this.form.shades.filter((s: Shade) => s.name.trim()) };
    const req = this.form._id ? this.api.updateProduct(this.form._id, payload) : this.api.createProduct(payload);
    req.subscribe({ next: () => { this.busy.set(false); this.editing.set(false); this.ok('Product saved 🌸'); this.reload(); },
      error: e => { this.busy.set(false); this.fail(e); } });
  }
  toggle(p: Product, key: 'inStock' | 'isOffer' | 'isAddon' | 'isFeatured') {
    const updated = { ...p, [key]: !p[key] };
    this.products.update(l => l.map(x => x._id === p._id ? updated : x));
    this.api.updateProduct(p._id, updated).subscribe({ error: e => { this.fail(e); this.reload(); } });
  }
  remove(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    this.api.deleteProduct(p._id).subscribe({ next: () => { this.ok('Product deleted.'); this.reload(); }, error: e => this.fail(e) });
  }
  openOrder(o: Order) {
    this.selected.set(o); this.statusDraft = o.status;
    this.api.getOrder(o._id).subscribe({ next: full => { this.selected.set(full); this.statusDraft = full.status; }, error: () => {} });
  }
  saveStatus() {
    const o = this.selected(); if (!o) return;
    this.busy.set(true);
    this.api.setOrderStatus(o._id, this.statusDraft).subscribe({
      next: updated => { this.busy.set(false); this.selected.set({ ...o, ...updated, status: this.statusDraft }); this.ok('Order status updated 🌸'); this.reload(); },
      error: e => { this.busy.set(false); this.fail(e); } });
  }
  uploadQr(e: Event, key: 'instapayQr' | 'vodafoneQr') {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    this.api.upload([f]).subscribe({ next: urls => { if (urls[0]) this.settings[key] = urls[0]; this.ok('QR uploaded 🌸'); },
      error: err => this.fail(err) });
  }
  saveSettings() {
    this.busy.set(true);
    this.api.updateSettings(this.settings).subscribe({ next: s => { this.settings = { ...s }; this.busy.set(false); this.ok('Settings saved 🌸'); },
      error: e => { this.busy.set(false); this.fail(e); } });
  }
}
