/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ShippingRate {
  id: string;
  fromCountry: string;
  toCountry: string;
  carrier: string;
  basePrice: number;    // Base price for up to 1 kg
  pricePerKg: number;   // Extra price per additional kg
  estimatedDays: string; // Estimated delivery duration
}

export interface Country {
  code: string;
  nameAr: string;
  nameEn: string;
  flag: string;
}

export interface User {
  email: string;
  isAdmin: boolean;
  registeredAt: string;
  walletBalance?: number;
  uid?: string;
  fullName?: string;
  phone?: string;
}

export interface ShipmentEstimate {
  id: string;
  userEmail?: string;
  fromCountry: string;
  toCountry: string;
  weight: number;         // Actual weight entered
  length: number;         // in cm or inch
  width: number;          // in cm or inch
  height: number;         // in cm or inch
  volumetricWeight: number; // (L * W * H) / 5000
  ratedWeight: number;    // Math.max(weight, volumetricWeight)
  results: {
    carrier: string;
    price: number;
    days: string;
  }[];
  createdAt: string;
  unit?: 'cm' | 'inch';
}

export interface PackageBox {
  id: string;
  weight: number;
  length: number;
  width: number;
  height: number;
  volumetricWeight?: number;
  ratedWeight?: number;
}

export interface SavedAddress {
  id: string;
  name: string;
  phone: string;
  address: string;
  shortAddress?: string;
  label?: string; // e.g. 'منزل', 'عمل'
  isDefaultSender?: boolean;
  isDefaultReceiver?: boolean;
}

export interface ShippingOrder {
  id: string;
  userEmail: string;
  fromCountry: string;
  toCountry: string;
  weight: number;
  length: number;
  width: number;
  height: number;
  volumetricWeight: number;
  ratedWeight: number;
  unit: 'cm' | 'inch';
  carrier: string;
  price: number;
  recipientName: string;
  recipientPhone: string;
  recipientAddress: string;
  recipientShortAddress?: string;
  senderShortAddress?: string;
  senderName?: string;
  senderPhone?: string;
  senderAddress?: string;
  pickupDate?: string;
  pickupTime?: string;
  packages?: PackageBox[];
  bankAccount: string;
  receiptImage: string; // Base64 data url for the receipt
  status: 'pending' | 'confirmed' | 'cancelled'; // pending = في انتظار التدقيق, confirmed = تم التأكيد وإصدار البوليصة, cancelled = ملغي
  waybillNumber?: string; // رقم بوليصة الشحن
  waybillFile?: string; // Base64 waybill document / image if uploaded
  adminNotes?: string; // ملاحظات خاصة بالإدارة
  shipmentContent?: string; // محتويات الشحنة التفصيلية
  itemsCost?: number; // القيمة الإجمالية المقدرة للأغراض بالريال
  couponCode?: string; // كود الخصم المستخدم إن وجد
  discountAmount?: number; // قيمة الخصم المطبق بالريال
  paymentMethod?: 'bank' | 'card' | 'wallet'; // قناة الدفع الفعالة
  createdAt: string;
}

export interface DiscountCoupon {
  code: string; // كود الخصم (مكتوب بأحرف كبيرة)
  type: 'percentage' | 'fixed'; // نوع الخصم: نسبة مئوية (%) أو مبلغ ثابت بالريال
  value: number; // النسبة (مثال: 15 للـ 15%) أو قيمة المبلغ بالريال (مثال: 30)
  isActive: boolean; // حالة الكود: نشط أم معطل
  minOrderValue?: number; // الحد الأدنى لقيمة الشحن الأساسي لتفعيل الكود بالريال
  usageLimit?: number; // الحد الأقصى للمرات المسموحة لاستخدام الكود إجمالاً
  usageCount: number; // عدد مرات الاستخدام الفعلي حالياً
  expiryDate?: string; // تاريخ الانتهاء بصيغة YYYY-MM-DD
}

export interface OtoSubCarrierConfig {
  id: string; // e.g. 'aramex'
  name: string; // e.g. 'أرامكس (Aramex)'
  isEnabled: boolean; // whether it should be shown
  markupType: 'percentage' | 'fixed';
  markupValue: number;
  estimatedDays?: string; // custom estimated days
  volumetricDivisor?: number; // custom volumetric weight divisor, e.g., 5000
  useVolumetricWeight?: boolean; // whether to calculate and use volumetric weight for this individual company
  heavyWeightActive?: boolean; // enable excess weight calculation markup for this individual company
  heavyWeightThreshold?: number; // Threshold in kg
  heavyWeightUnit?: number; // Multiplier weight block in kg
  heavyWeightFee?: number; // Fee per block
  logoUrl?: string; // Custom logo image URL or base64 data URL
}

export interface Carrier {
  id: string; // e.g. 'aramex'
  name: string; // e.g. 'أرامكس (Aramex)'
  subtitle: string; // e.g. 'خيار الشحن الاقتصادي'
  color: string; // Tailind class OR hex color code
  logoChar: string; // Single letter character
  logoUrl?: string; // Custom logo image URL or base64 data URL
  isActive: boolean; // Active or disabled status
  isCustom?: boolean; // True if added by the admin
  defaultBasePrice: number; // Base price if no route rate is found
  defaultPricePerKg: number; // Extra per-kg rate if no route rate is found
  defaultEstimatedDays: string; // Estimated shipping days
  apiActive?: boolean;
  apiEndpoint?: string;
  apiKey?: string;
  apiUserName?: string;
  apiPassword?: string;
  apiAccountNumber?: string;
  profitType?: 'percentage' | 'fixed'; // 'percentage' or 'fixed'
  profitValue?: number; // can be percentage (e.g. 15) or SAR fixed amount (e.g. 50)
  hazardSurcharges?: { [countryCode: string]: number }; // country code -> hazard surcharge amount
  oversizeThreshold?: number; // carton dimension threshold in cm (e.g., if any of L, W, H exceeds this)
  oversizeSurcharge?: number; // extra shipping fee in SAR for oversized cartons
  otoEnabledCarriers?: string[]; // Sub-carriers enabled under OTO integration
  otoSubCarriersConfig?: OtoSubCarrierConfig[]; // Detailed settings for individual OTO sub-carriers
  otoHeavyWeightActive?: boolean; // Enable excess weight calculation markup
  otoHeavyWeightThreshold?: number; // Threshold in kg (e.g. 15 kg)
  otoHeavyWeightUnit?: number; // Multiplier weight block in kg (e.g. 5 kg)
  otoHeavyWeightFee?: number; // Fee per block (e.g. 5 SAR)
  heavyWeightActive?: boolean; // Enable excess weight calculation markup for manual carrier
  heavyWeightThreshold?: number; // Threshold in kg
  heavyWeightUnit?: number; // Multiplier weight block in kg
  heavyWeightFee?: number; // Fee per block
  visibility?: 'both' | 'local' | 'international'; // Where to display: both, local, or international
}

export interface CountryZone {
  countryCode: string;
  zone: string;
}

export interface ZoneRate {
  id: string;
  fromZone: string;
  toZone: string;
  carrier: string;
  weightLimit: number; // Maximum weight limit for this slice (e.g. 0.5, 1, 2, 5, 10, 20)
  price: number; // Total price to pay for up to this weight
  estimatedDays: string;
}

export interface SavedUserRecord {
  email: string;
  password?: string;
  fullName?: string;
  phone?: string;
  registeredAt: string;
  status?: string;
  notes?: string;
  isGoogleUser?: boolean;
  recoveryCode?: string;
  recoveryRequestedAt?: string;
  resetRequested?: boolean;
  resetRequestedAt?: string;
  walletBalance?: number;
}

export interface USPurchaseItem {
  id: string;
  productUrl: string;
  productName?: string;
  quantity: number;
  notes?: string;
}

export interface USPurchaseRequest {
  id: string;
  userEmail: string;
  customerName: string;
  customerPhone: string;
  productUrl: string;
  productTitle?: string;
  quantity: number;
  customerNotes: string;
  items?: USPurchaseItem[];
  status: 'pending_quote' | 'quoted' | 'approved' | 'purchased' | 'shipped' | 'completed' | 'cancelled';
  adminProductDetails?: string;
  productCost?: number;
  shippingCost?: number;
  totalCost?: number;
  usdPrice?: number;
  exchangeRate?: number;
  estimatedDelivery?: string;
  adminNotes?: string;
  quotedAt?: string;
  customerPaymentMethod?: 'bank' | 'wallet' | 'whatsapp';
  customerPaymentReceipt?: string;
  trackingNumber?: string;
  createdAt: string;
  updatedAt?: string;
}
