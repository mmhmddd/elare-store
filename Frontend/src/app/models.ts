export type Category = 'makeup' | 'perfumes' | 'skincare';
export interface Shade { name: string; colorHex: string; images: string[]; stock: number; }
export interface Product {
  _id: string; name: string; brand: string; category: Category; subcategory: string;
  price: number; oldPrice?: number | null; description: string;
  sizeMl?: number | null; sizeType?: 'mini' | 'full' | null;
  images: string[]; shades: Shade[]; stock: number; inStock: boolean;
  isOffer: boolean; isAddon: boolean; isFeatured: boolean; createdAt?: string;
}
export interface Settings {
  instapayNumber: string; instapayQr: string; instapayLink?: string; vodafoneNumber: string; vodafoneQr: string; vodafoneLink?: string;
  shippingFee: number; freeDeliveryThreshold: number; whatsapp: string; instagram: string;
}
export interface OrderItem { productId?: string; name: string; brand: string; shadeName?: string; price: number; qty: number; image: string; }
export interface Order {
  _id: string; orderNumber: string;
  customer: { name: string; phone: string; email?: string; address: string; city: string; notes?: string };
  items: OrderItem[]; subtotal: number; shippingFee: number; total: number;
  paymentMethod: string; paymentScreenshot?: string; status: string; createdAt: string;
}
export interface CartItem {
  productId: string; name: string; brand: string; price: number; oldPrice?: number | null;
  image: string; shadeName?: string; qty: number; stock: number;
}
export const egp = (n: number) => 'EGP ' + Number(n || 0).toLocaleString('en-EG');
export const MAKEUP_SUBS = ['Face', 'Lips', 'Eyes', 'Bundles'];
export const PERFUME_SUBS = ['Floral', 'Woody', 'Musk', 'Fresh', 'Oriental'];
export const SKINCARE_SUBS = ['Cleanser', 'Serum', 'Moisturizer', 'Sunscreen', 'Mask'];
export const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
