import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { environment } from '../environments/environment';
import { Product, Settings, Order, CartItem } from './models';
import { SEED_PRODUCTS, SEED_SETTINGS } from './seed';

const API = environment.apiUrl;
export const imgUrl = (src?: string) => {
  if (!src) return 'assets/logo.svg';
  if (/^(https?:|data:|blob:|assets\/)/.test(src)) return src;
  return API.replace(/\/api\/?$/, '') + (src.startsWith('/') ? src : '/' + src);
};
const unwrap = (r: any, key: string) => Array.isArray(r) ? r : (r?.[key] ?? r);
const norm = (p: any): Product => ({
  ...p, images: p.images?.length ? p.images : ['assets/logo.svg'],
  shades: (p.shades || []).map((s: any) => ({ name: s.name, colorHex: s.colorHex || '#e8b4bc', images: s.images || [], stock: s.stock ?? 0 })),
  stock: p.stock ?? 0, inStock: p.inStock ?? ((p.stock ?? 0) > 0),
});

@Injectable({ providedIn: 'root' })
export class AuthService {
  token = signal<string | null>(localStorage.getItem('elare_token'));
  constructor(private http: HttpClient) {}
  get headers() { return new HttpHeaders(this.token() ? { Authorization: `Bearer ${this.token()}` } : {}); }
  login(email: string, password: string): Observable<any> {
    return this.http.post<any>(`${API}/auth/login`, { email, password }).pipe(timeout(8000), map(r => {
      const t = r.token || r.accessToken; if (!t) throw new Error('No token returned');
      localStorage.setItem('elare_token', t); this.token.set(t); return r;
    }));
  }
  logout() { localStorage.removeItem('elare_token'); this.token.set(null); }
}

export interface ProductQuery { category?: string; subcategory?: string; search?: string; offer?: boolean; featured?: boolean; addon?: boolean; }
const filterSeed = (q: ProductQuery) => SEED_PRODUCTS.filter(p =>
  (!q.category || p.category === q.category) &&
  (!q.subcategory || p.subcategory.toLowerCase() === q.subcategory.toLowerCase()) &&
  (!q.offer || p.isOffer) && (!q.featured || p.isFeatured) && (!q.addon || p.isAddon) &&
  (!q.search || `${p.brand} ${p.name} ${p.subcategory}`.toLowerCase().includes(q.search.toLowerCase())));

@Injectable({ providedIn: 'root' })
export class ApiService {
  apiDown = signal(false);
  settings = signal<Settings>(SEED_SETTINGS);
  constructor(private http: HttpClient, private auth: AuthService) { this.loadSettings().subscribe(); }

  getProducts(q: ProductQuery = {}, strict = false): Observable<Product[]> {
    let params = new HttpParams();
    if (q.category) params = params.set('category', q.category);
    if (q.subcategory) params = params.set('subcategory', q.subcategory);
    if (q.search) params = params.set('search', q.search);
    if (q.offer) params = params.set('offer', 'true');
    if (q.featured) params = params.set('featured', 'true');
    if (q.addon) params = params.set('addon', 'true');
    return this.http.get<any>(`${API}/products`, { params }).pipe(timeout(4000),
      map(r => { this.apiDown.set(false); return (unwrap(r, 'products') as any[]).map(norm); }),
      catchError(e => { this.apiDown.set(true); return strict ? throwError(() => e) : of(filterSeed(q)); }));
  }
  getProduct(id: string): Observable<Product> {
    return this.http.get<any>(`${API}/products/${id}`).pipe(timeout(4000),
      map(r => norm(unwrap(r, 'product'))),
      catchError(() => { this.apiDown.set(true); const p = SEED_PRODUCTS.find(x => x._id === id);
        return p ? of(p) : throwError(() => new Error('Product not found')); }));
  }
  createProduct(p: Partial<Product>) { return this.http.post<any>(`${API}/products`, p, { headers: this.auth.headers }).pipe(timeout(10000), map(r => norm(unwrap(r, 'product')))); }
  updateProduct(id: string, p: Partial<Product>) { return this.http.put<any>(`${API}/products/${id}`, p, { headers: this.auth.headers }).pipe(timeout(10000), map(r => norm(unwrap(r, 'product')))); }
  deleteProduct(id: string) { return this.http.delete<any>(`${API}/products/${id}`, { headers: this.auth.headers }).pipe(timeout(10000)); }
  upload(files: File[]): Observable<string[]> {
    const fd = new FormData(); files.forEach(f => fd.append('images', f));
    return this.http.post<any>(`${API}/upload`, fd, { headers: this.auth.headers }).pipe(timeout(30000),
      map(r => (r.urls || r.images || []) as string[]));
  }
  uploadPayment(file: File): Observable<string[]> {
    const fd = new FormData(); fd.append('images', file);
    return this.http.post<any>(`${API}/upload/payment`, fd).pipe(timeout(30000),
      map(r => (r.urls || []) as string[]));
  }
  loadSettings(strict = false): Observable<Settings> {
    return this.http.get<any>(`${API}/settings`).pipe(timeout(4000),
      map(r => { const s = { ...SEED_SETTINGS, ...unwrap(r, 'settings') }; this.settings.set(s); return s; }),
      catchError(e => strict ? throwError(() => e) : of(this.settings())));
  }
  updateSettings(s: Settings) { return this.http.put<any>(`${API}/settings`, s, { headers: this.auth.headers }).pipe(timeout(10000),
    map(r => { const v = { ...SEED_SETTINGS, ...unwrap(r, 'settings') }; this.settings.set(v); return v; })); }
  createOrder(payload: any): Observable<Order & { demo?: boolean }> {
    return this.http.post<any>(`${API}/orders`, payload).pipe(timeout(12000),
      map(r => unwrap(r, 'order')),
      catchError(e => {
        // Storefront demo fallback only when API is unreachable (status 0 / timeout), not on validation errors.
        if (e?.status && e.status !== 0) return throwError(() => e);
        this.apiDown.set(true);
        const items = payload._demoItems || [];
        const subtotal = items.reduce((a: number, i: any) => a + i.price * i.qty, 0);
        const s = this.settings();
        const shippingFee = subtotal >= s.freeDeliveryThreshold ? 0 : s.shippingFee;
        return of({ _id: 'demo', orderNumber: 'EL-' + Math.floor(1000 + Math.random() * 9000),
          customer: payload.customer, items, subtotal, shippingFee, total: subtotal + shippingFee,
          paymentMethod: payload.paymentMethod, paymentScreenshot: payload.paymentScreenshot,
          status: 'pending', createdAt: new Date().toISOString(), demo: true } as Order & { demo?: boolean });
      }));
  }
  createPreOrder(payload: any) { return this.http.post<any>(`${API}/pre-orders`, payload).pipe(timeout(12000), map(r => unwrap(r, 'preOrder'))); }
  getPreOrders() { return this.http.get<any>(`${API}/pre-orders`, { headers: this.auth.headers }).pipe(timeout(10000), map(r => unwrap(r, 'preOrders') as any[])); }
  setPreOrderStatus(id: string, status: string) { return this.http.patch<any>(`${API}/pre-orders/${id}/status`, { status }, { headers: this.auth.headers }).pipe(timeout(10000), map(r => unwrap(r, 'preOrder'))); }
  getOrders() { return this.http.get<any>(`${API}/orders`, { headers: this.auth.headers }).pipe(timeout(10000), map(r => unwrap(r, 'orders') as Order[])); }
  getOrder(id: string) { return this.http.get<any>(`${API}/orders/${id}`, { headers: this.auth.headers }).pipe(timeout(10000), map(r => unwrap(r, 'order') as Order)); }
  setOrderStatus(id: string, status: string) { return this.http.patch<any>(`${API}/orders/${id}/status`, { status }, { headers: this.auth.headers }).pipe(timeout(10000), map(r => unwrap(r, 'order') as Order)); }
}

@Injectable({ providedIn: 'root' })
export class CartService {
  items = signal<CartItem[]>(this.load());
  drawerOpen = signal(false);
  toast = signal('');
  count = computed(() => this.items().reduce((a, i) => a + i.qty, 0));
  subtotal = computed(() => this.items().reduce((a, i) => a + i.price * i.qty, 0));
  private toastTimer: any;
  private load(): CartItem[] { try { return JSON.parse(localStorage.getItem('elare_cart') || '[]'); } catch { return []; } }
  private save() { localStorage.setItem('elare_cart', JSON.stringify(this.items())); }
  showToast(msg: string) { this.toast.set(msg); clearTimeout(this.toastTimer); this.toastTimer = setTimeout(() => this.toast.set(''), 2600); }
  add(p: Product, qty = 1, shadeName?: string, openDrawer = true, source?: Event | HTMLElement) {
    const shade = p.shades?.find(s => s.name === shadeName);
    const stock = shade ? shade.stock : p.stock;
    if (!p.inStock || stock <= 0) { this.showToast('Sorry, this item is out of stock'); return; }
    const key = (i: CartItem) => i.productId === p._id && (i.shadeName || '') === (shadeName || '');
    const existing = this.items().find(key);
    if (existing) {
      if (existing.qty + qty > stock) { this.showToast(`Only ${stock} available`); qty = stock - existing.qty; if (qty <= 0) return; }
      this.items.update(list => list.map(i => key(i) ? { ...i, qty: i.qty + qty } : i));
    } else {
      this.items.update(list => [...list, { productId: p._id, name: p.name, brand: p.brand, price: p.price,
        oldPrice: p.oldPrice, image: shade?.images?.[0] || p.images[0], shadeName, qty: Math.min(qty, stock), stock }]);
    }
    this.save();
    const flew = this.flyToBag(shade?.images?.[0] || p.images[0], source);
    if (flew) {
      setTimeout(() => this.showToast('Added to your bag ♡'), 620);
      if (openDrawer) setTimeout(() => this.drawerOpen.set(true), 820);
    } else {
      this.showToast('Added to your bag ♡');
      if (openDrawer) this.drawerOpen.set(true);
    }
  }

  /** Animate a thumbnail of the added product flying into the navbar bag. Returns false when it cannot run. */
  private flyToBag(image: string | undefined, source?: Event | HTMLElement): boolean {
    try {
      if (typeof document === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      const bag = document.querySelector<HTMLElement>('[data-cart-btn]');
      if (!bag) return false;
      const el = source instanceof HTMLElement ? source : (source?.currentTarget as HTMLElement) || (source?.target as HTMLElement);
      // Prefer the product photo near the clicked button; fall back to the button itself.
      const host = el?.closest('article, .card, section, main') as HTMLElement | null;
      const photo = host?.querySelector<HTMLImageElement>('img');
      const from = (photo || el)?.getBoundingClientRect();
      if (!from || !from.width) return false;
      const to = bag.getBoundingClientRect();
      const size = Math.min(84, Math.max(52, from.width * 0.45));
      const ghost = document.createElement('img');
      ghost.src = imgUrl(image);
      ghost.alt = '';
      ghost.setAttribute('aria-hidden', 'true');
      Object.assign(ghost.style, {
        position: 'fixed', zIndex: '9999', pointerEvents: 'none', objectFit: 'cover',
        left: `${from.left + from.width / 2 - size / 2}px`, top: `${from.top + from.height / 2 - size / 2}px`,
        width: `${size}px`, height: `${size}px`, borderRadius: '18px',
        boxShadow: '0 18px 38px rgba(75,56,15,.35)', border: '2px solid rgba(255,253,246,.9)',
      } as CSSStyleDeclaration);
      document.body.appendChild(ghost);
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height / 2 - (from.top + from.height / 2);
      const anim = ghost.animate([
        { transform: 'translate(0,0) scale(1) rotate(0deg)', borderRadius: '18px', opacity: 1 },
        { transform: `translate(${dx * 0.55}px, ${dy * 0.72 - 70}px) scale(.62) rotate(-6deg)`, borderRadius: '42%', opacity: 1, offset: 0.55 },
        { transform: `translate(${dx}px, ${dy}px) scale(.14) rotate(8deg)`, borderRadius: '50%', opacity: 0.85 },
      ], { duration: 780, easing: 'cubic-bezier(.22,.9,.28,1)', fill: 'forwards' });
      anim.onfinish = () => {
        ghost.remove();
        bag.classList.remove('bag-pop'); void bag.offsetWidth; bag.classList.add('bag-pop');
        setTimeout(() => bag.classList.remove('bag-pop'), 600);
      };
      setTimeout(() => ghost.remove(), 1200);
      return true;
    } catch { return false; }
  }
  setQty(item: CartItem, qty: number) {
    if (qty <= 0) return this.remove(item);
    this.items.update(list => list.map(i => i === item ? { ...i, qty: Math.min(qty, i.stock || qty) } : i)); this.save();
  }
  remove(item: CartItem) { this.items.update(list => list.filter(i => i !== item)); this.save(); }
  clear() { this.items.set([]); this.save(); }
}
export const apiError = (e: any) =>
  e?.status === 0 || e?.name === 'TimeoutError'
    ? 'Cannot reach the API (http://localhost:5000). Please make sure the backend is running, then try again.'
    : (e?.error?.message || e?.message || 'Something went wrong. Please try again.');
