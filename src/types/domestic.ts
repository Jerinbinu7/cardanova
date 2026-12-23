export type WeightOption = '50g' | '100g' | '250g' | '500g' | '1kg' | string;
export type PackagingType = 'Bottle' | 'Square Box' | 'Premium Packaging Pouch' | string;

export interface WeightVariant {
  weight: WeightOption;
  label: string;
  packagingType?: PackagingType;
  priceInr: number;
  originalPriceInr: number;
  inStock: boolean;
}

export interface PackagingOption {
  id: string;
  weight: WeightOption;
  weightKg: number;
  packagingType: PackagingType;
  title: string;
  subtitle: string;
  description: string;
  badge?: string;
  idealFor: string;
  priceInr: number;
  originalPriceInr: number;
  inStock: boolean;
  image: string;
  gallery?: string[];
  highlights?: string[];
  specs: {
    format: string;
    sealing: string;
    shelfLife: string;
  };
}

export interface RetailPacketProduct {
  id: string;
  name: string;
  gradeBadge: string;
  packagingBadge?: string;
  podDiameter: string;
  tagline: string;
  description: string;
  image: string;
  gallery?: string[];
  idealFor?: string;
  highlights?: string[];
  colorTheme: 'emerald' | 'obsidian' | 'ivory' | 'sage';
  accentColor: string;
  variants: WeightVariant[];
  specs: {
    origin: string;
    speciality: string;
    grade: string;
    moisture: string;
    essentialOil: string;
    packaging: string;
    shelfLife: string;
  };
  inStock: boolean;
  featured?: boolean;
}

export interface StoreConfig {
  vpa: string;
  payeeName: string;
  currency: string;
  freeShippingAboveInr: number;
  standardShippingFeeInr: number;
  supportPhone: string;
  supportWhatsApp: string;
  deliveryMinDays: number;
  deliveryMaxDays: number;
  dispatchCutoffHour: number;
}

export interface CustomerShippingDetails {
  fullName: string;
  phone: string;
  email?: string;
  addressLine: string;
  city: string;
  state: string;
  pincode: string;
  notes?: string;
}

export interface CustomGiftLabel {
  occasion: string;
  recipientName: string;
  customMessage?: string;
}

export interface DomesticOrderItem {
  productId: string;
  productName: string;
  gradeBadge: string;
  weight: WeightOption;
  quantity: number;
  unitPriceInr: number;
  totalPriceInr: number;
  image: string;
  customLabel?: CustomGiftLabel;
}

export interface DomesticOrder {
  id?: string;
  orderNumber: string;
  items: DomesticOrderItem[];
  customer: CustomerShippingDetails;
  totalAmountInr: number;
  shippingFeeInr: number;
  finalAmountInr: number;
  paymentMethod: 'UPI';
  paymentStatus: 'pending_verification' | 'paid' | 'failed' | 'refunded';
  orderStatus: 'received' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';
  upiReferenceUtr?: string;
  courierTrackingNumber?: string;
  createdAt?: string;
}
