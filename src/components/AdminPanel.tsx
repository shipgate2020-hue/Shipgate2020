/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useMemo } from 'react';
import { ShippingRate, ShipmentEstimate, Country, ShippingOrder, Carrier, CountryZone, ZoneRate, DiscountCoupon, SavedUserRecord, OtoSubCarrierConfig } from '../types';
import {
  COUNTRIES,
  exportRatesToCsv,
  parseCsvToRates,
  exportCountryZonesToCsv,
  parseCsvToCountryZones,
  exportZoneRatesToCsv,
  parseCsvToZoneRates,
} from '../data';
import {
  FileSpreadsheet,
  Download,
  Upload,
  Edit2,
  Trash2,
  Check,
  Search,
  Plus,
  RefreshCw,
  Database,
  History,
  Info,
  CreditCard,
  CheckCircle2,
  Cloud,
  Loader2,
  ExternalLink,
  XCircle,
  Clock,
  Eye,
  EyeOff,
  Power,
  FileText,
  Save,
  X,
  ToggleLeft,
  ToggleRight,
  Sparkles,
  Compass,
  Phone,
  TrendingUp,
  Globe,
  Key,
  Percent,
  Ticket,
  Megaphone,
  ShieldAlert,
  Maximize,
  Truck,
  Scale,
  ChevronDown,
  ChevronUp,
  Users,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import GoogleDriveBackup from './GoogleDriveBackup';
import OrdersCalendar from './OrdersCalendar';
import AdminAnalyticsTabContent from './AdminAnalyticsTabContent';

interface AdminPanelProps {
  userAccounts: SavedUserRecord[];
  setUserAccounts: React.Dispatch<React.SetStateAction<SavedUserRecord[]>>;
  rates: ShippingRate[];
  setRates: React.Dispatch<React.SetStateAction<ShippingRate[]>>;
  savedShipments: ShipmentEstimate[];
  orders: ShippingOrder[];
  setOrders: React.Dispatch<React.SetStateAction<ShippingOrder[]>>;
  carriers: Carrier[];
  setCarriers: React.Dispatch<React.SetStateAction<Carrier[]>>;
  countryZones: CountryZone[];
  setCountryZones: React.Dispatch<React.SetStateAction<CountryZone[]>>;
  zoneRates: ZoneRate[];
  setZoneRates: React.Dispatch<React.SetStateAction<ZoneRate[]>>;
  adminWhatsApp: string;
  setAdminWhatsApp: React.Dispatch<React.SetStateAction<string>>;
  adminEmail: string;
  setAdminEmail: React.Dispatch<React.SetStateAction<string>>;
  googleAnalyticsId: string;
  setGoogleAnalyticsId: React.Dispatch<React.SetStateAction<string>>;
  bankName: string;
  setBankName: React.Dispatch<React.SetStateAction<string>>;
  bankAccountName: string;
  setBankAccountName: React.Dispatch<React.SetStateAction<string>>;
  bankAccountNumber: string;
  setBankAccountNumber: React.Dispatch<React.SetStateAction<string>>;
  bankIban: string;
  setBankIban: React.Dispatch<React.SetStateAction<string>>;
  profitMargin: number;
  setProfitMargin: React.Dispatch<React.SetStateAction<number>>;
  isBankTransferEnabled: boolean;
  setIsBankTransferEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  isCardPaymentEnabled?: boolean;
  setIsCardPaymentEnabled?: React.Dispatch<React.SetStateAction<boolean>>;
  isWalletPaymentEnabled: boolean;
  setIsWalletPaymentEnabled: React.Dispatch<React.SetStateAction<boolean>>;
  promoBannerActive: boolean;
  setPromoBannerActive: React.Dispatch<React.SetStateAction<boolean>>;
  promoBannerImage: string;
  setPromoBannerImage: React.Dispatch<React.SetStateAction<string>>;
  promoBannerLink: string;
  setPromoBannerLink: React.Dispatch<React.SetStateAction<string>>;
  promoBannerTitle: string;
  setPromoBannerTitle: React.Dispatch<React.SetStateAction<string>>;
  promoBannerSubtitle: string;
  setPromoBannerSubtitle: React.Dispatch<React.SetStateAction<string>>;
  footerCol1Title: string;
  setFooterCol1Title: React.Dispatch<React.SetStateAction<string>>;
  footerCol1Desc: string;
  setFooterCol1Desc: React.Dispatch<React.SetStateAction<string>>;
  footerCol2Title: string;
  setFooterCol2Title: React.Dispatch<React.SetStateAction<string>>;
  footerCol2Bullet1: string;
  setFooterCol2Bullet1: React.Dispatch<React.SetStateAction<string>>;
  footerCol2Bullet2: string;
  setFooterCol2Bullet2: React.Dispatch<React.SetStateAction<string>>;
  footerCol2Bullet3: string;
  setFooterCol2Bullet3: React.Dispatch<React.SetStateAction<string>>;
  footerCol3Title: string;
  setFooterCol3Title: React.Dispatch<React.SetStateAction<string>>;
  footerCol3Desc: string;
  setFooterCol3Desc: React.Dispatch<React.SetStateAction<string>>;
  footerCol3Contact: string;
  setFooterCol3Contact: React.Dispatch<React.SetStateAction<string>>;
  footerCopyright: string;
  setFooterCopyright: React.Dispatch<React.SetStateAction<string>>;
  heroBadgeText: string;
  setHeroBadgeText: React.Dispatch<React.SetStateAction<string>>;
  heroTitle: string;
  setHeroTitle: React.Dispatch<React.SetStateAction<string>>;
  heroDesc: string;
  setHeroDesc: React.Dispatch<React.SetStateAction<string>>;
  heroImage: string;
  setHeroImage: React.Dispatch<React.SetStateAction<string>>;
  heroFeature1: string;
  setHeroFeature1: React.Dispatch<React.SetStateAction<string>>;
  heroFeature2: string;
  setHeroFeature2: React.Dispatch<React.SetStateAction<string>>;
  heroFeature3: string;
  setHeroFeature3: React.Dispatch<React.SetStateAction<string>>;
  heroStat1Number: string;
  setHeroStat1Number: React.Dispatch<React.SetStateAction<string>>;
  heroStat1Label: string;
  setHeroStat1Label: React.Dispatch<React.SetStateAction<string>>;
  heroStat2Number: string;
  setHeroStat2Number: React.Dispatch<React.SetStateAction<string>>;
  heroStat2Label: string;
  setHeroStat2Label: React.Dispatch<React.SetStateAction<string>>;
  couponsList: DiscountCoupon[];
  setCouponsList: React.Dispatch<React.SetStateAction<DiscountCoupon[]>>;
  fetchOTORates?: (params: {
    sender_city: string;
    delivery_city: string;
    weight: number;
    length: number;
    width: number;
    height: number;
    sender_country?: string;
    delivery_country?: string;
    actualWeight?: number;
  }) => Promise<any[]>;
  otoApiKey: string;
  setOtoApiKey: (k: string) => void;
  splNationalAddressApiKey: string;
  setSplNationalAddressApiKey: (k: string) => void;
  otoEnabled: boolean;
  setOtoEnabled: (b: boolean) => void;
  otoMarkupType: 'percentage' | 'fixed';
  setOtoMarkupType: (t: 'percentage' | 'fixed') => void;
  otoMarkupValue: number;
  setOtoMarkupValue: (n: number) => void;
  isMaintenanceModeEnabled?: boolean;
  setIsMaintenanceModeEnabled?: (b: boolean) => void;
}

export default function AdminPanel({
  isMaintenanceModeEnabled,
  setIsMaintenanceModeEnabled,
  rates,
  setRates,
  savedShipments,
  orders,
  setOrders,
  carriers,
  setCarriers,
  countryZones,
  setCountryZones,
  zoneRates,
  setZoneRates,
  adminWhatsApp,
  setAdminWhatsApp,
  adminEmail,
  setAdminEmail,
  googleAnalyticsId,
  setGoogleAnalyticsId,
  bankName,
  setBankName,
  bankAccountName,
  setBankAccountName,
  bankAccountNumber,
  setBankAccountNumber,
  bankIban,
  setBankIban,
  profitMargin,
  setProfitMargin,
  isBankTransferEnabled,
  setIsBankTransferEnabled,
  isCardPaymentEnabled,
  setIsCardPaymentEnabled,
  isWalletPaymentEnabled,
  setIsWalletPaymentEnabled,
  promoBannerActive,
  setPromoBannerActive,
  promoBannerImage,
  setPromoBannerImage,
  promoBannerLink,
  setPromoBannerLink,
  promoBannerTitle,
  setPromoBannerTitle,
  promoBannerSubtitle,
  setPromoBannerSubtitle,
  footerCol1Title,
  setFooterCol1Title,
  footerCol1Desc,
  setFooterCol1Desc,
  footerCol2Title,
  setFooterCol2Title,
  footerCol2Bullet1,
  setFooterCol2Bullet1,
  footerCol2Bullet2,
  setFooterCol2Bullet2,
  footerCol2Bullet3,
  setFooterCol2Bullet3,
  footerCol3Title,
  setFooterCol3Title,
  footerCol3Desc,
  setFooterCol3Desc,
  footerCol3Contact,
  setFooterCol3Contact,
  footerCopyright,
  setFooterCopyright,
  heroBadgeText,
  setHeroBadgeText,
  heroTitle,
  setHeroTitle,
  heroDesc,
  setHeroDesc,
  heroImage,
  setHeroImage,
  heroFeature1,
  setHeroFeature1,
  heroFeature2,
  setHeroFeature2,
  heroFeature3,
  setHeroFeature3,
  heroStat1Number,
  setHeroStat1Number,
  heroStat1Label,
  setHeroStat1Label,
  heroStat2Number,
  setHeroStat2Number,
  heroStat2Label,
  setHeroStat2Label,
  userAccounts,
  setUserAccounts,
  couponsList,
  setCouponsList,
  fetchOTORates,
  otoApiKey,
  setOtoApiKey,
  splNationalAddressApiKey,
  setSplNationalAddressApiKey,
  otoEnabled,
  setOtoEnabled,
  otoMarkupType,
  setOtoMarkupType,
  otoMarkupValue,
  setOtoMarkupValue,
}: AdminPanelProps) {
  const hashSecurely = async (passwordStr: string): Promise<string> => {
    const msgUint8 = new TextEncoder().encode(passwordStr);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  };

  const [activeTab, setActiveTab ] = useState<'rates' | 'zones' | 'orders' | 'shipments' | 'carriers' | 'users' | 'payments' | 'coupons' | 'margins' | 'oto-settings' | 'display-settings' | 'analytics'>('analytics');
  const [apiCardExpandedId, setApiCardExpandedId] = useState<string | null>('oto');
  const [profitCardExpandedId, setProfitCardExpandedId] = useState<string | null>(null);
  const [hazardCardExpandedId, setHazardCardExpandedId] = useState<string | null>(null);
  const [oversizeCardExpandedId, setOversizeCardExpandedId] = useState<string | null>(null);
  const [selectedHazardCountry, setSelectedHazardCountry] = useState<string>('YE');
  const [hazardPriceInput, setHazardPriceInput] = useState<string>('');
  const [showOtoKey, setShowOtoKey] = useState<boolean>(true);

  // New States for editing a carrier company
  const [editingCarrierId, setEditingCarrierId] = useState<string | null>(null);
  const [editCarrierName, setEditCarrierName] = useState('');
  const [editCarrierSubtitle, setEditCarrierSubtitle] = useState('');
  const [editCarrierLogoChar, setEditCarrierLogoChar] = useState('');
  const [editCarrierLogoUrl, setEditCarrierLogoUrl] = useState('');
  const [editCarrierColor, setEditCarrierColor] = useState('#2563eb');
  const [editCarrierBasePrice, setEditCarrierBasePrice] = useState(40);
  const [editCarrierPricePerKg, setEditCarrierPricePerKg] = useState(10);
  const [editCarrierEstimatedDays, setEditCarrierEstimatedDays] = useState('3-5 أيام');
  const [editCarrierVisibility, setEditCarrierVisibility] = useState<'both' | 'local' | 'international'>('both');
  const [editCarrierHeavyWeightActive, setEditCarrierHeavyWeightActive] = useState(false);
  const [editCarrierHeavyWeightThreshold, setEditCarrierHeavyWeightThreshold] = useState(15);
  const [editCarrierHeavyWeightUnit, setEditCarrierHeavyWeightUnit] = useState(5);
  const [editCarrierHeavyWeightFee, setEditCarrierHeavyWeightFee] = useState(5);

  const handleStartEditCarrier = (carrier: Carrier) => {
    setEditingCarrierId(carrier.id);
    setEditCarrierName(carrier.name || '');
    setEditCarrierSubtitle(carrier.subtitle || '');
    setEditCarrierLogoChar(carrier.logoChar || '');
    setEditCarrierLogoUrl(carrier.logoUrl || '');
    setEditCarrierColor(carrier.color || '#2563eb');
    setEditCarrierBasePrice(carrier.defaultBasePrice || 0);
    setEditCarrierPricePerKg(carrier.defaultPricePerKg || 0);
    setEditCarrierEstimatedDays(carrier.defaultEstimatedDays || '');
    setEditCarrierVisibility(carrier.visibility || 'both');
    setEditCarrierHeavyWeightActive(carrier.heavyWeightActive || false);
    setEditCarrierHeavyWeightThreshold(carrier.heavyWeightThreshold || 15);
    setEditCarrierHeavyWeightUnit(carrier.heavyWeightUnit || 5);
    setEditCarrierHeavyWeightFee(carrier.heavyWeightFee || 5);
  };

  const handleSaveCarrierDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCarrierId) return;

    const trimmedLogoUrl = editCarrierLogoUrl.trim() || undefined;

    setCarriers((prev) =>
      prev.map((c) => {
        if (c.id === editingCarrierId) {
          return {
            ...c,
            name: editCarrierName.trim(),
            subtitle: editCarrierSubtitle.trim(),
            logoChar: editCarrierLogoChar.trim().substring(0, 1).toUpperCase(),
            logoUrl: trimmedLogoUrl,
            color: editCarrierColor,
            defaultBasePrice: editCarrierBasePrice,
            defaultPricePerKg: editCarrierPricePerKg,
            defaultEstimatedDays: editCarrierEstimatedDays.trim(),
            visibility: editCarrierVisibility,
            heavyWeightActive: editCarrierHeavyWeightActive,
            heavyWeightThreshold: editCarrierHeavyWeightThreshold,
            heavyWeightUnit: editCarrierHeavyWeightUnit,
            heavyWeightFee: editCarrierHeavyWeightFee,
          };
        }
        if (c.id === 'oto' && Array.isArray(c.otoSubCarriersConfig)) {
          return {
            ...c,
            otoSubCarriersConfig: c.otoSubCarriersConfig.map((sc) =>
              sc.id === editingCarrierId ? { ...sc, logoUrl: trimmedLogoUrl } : sc
            ),
          };
        }
        return c;
      })
    );

    setEditingCarrierId(null);
  };
  
  // Tab 1 (Rates Management) State
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const [searchCarrier, setSearchCarrier] = useState('');
  const [editingRateId, setEditingRateId] = useState<string | null>(null);
  const [editBasePrice, setEditBasePrice] = useState<number>(0);
  const [editPricePerKg, setEditPricePerKg] = useState<number>(0);
  const [editDays, setEditDays] = useState<string>('');

  // Manual rating creators
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFromCountry, setNewFromCountry] = useState('SA');
  const [newToCountry, setNewToCountry] = useState('EG');
  const [newCarrier, setNewCarrier] = useState<string>('aramex');
  const [newBasePrice, setNewBasePrice] = useState(50);
  const [newPricePerKg, setNewPricePerKg] = useState(15);
  const [newDays, setNewDays] = useState('4-6 أيام');

  // Multi-Company Upload Controller State
  const [uploadStatus, setUploadStatus] = useState<{ type: 'done' | 'fail'; msg: string } | null>(null);
  const [carrierUploadTarget, setCarrierUploadTarget] = useState<string | null>(null);
  const carrierFileInputRef = useRef<HTMLInputElement>(null);

  // New Zones Pricing management states
  const [zoneCountrySearchText, setZoneCountrySearchText] = useState('');
  const [zoneRateSearchFromZone, setZoneRateSearchFromZone] = useState('');
  const [zoneRateSearchToZone, setZoneRateSearchToZone] = useState('');
  const [zoneRateSearchCarrier, setZoneRateSearchCarrier] = useState('');
  
  const [editingZoneRateId, setEditingZoneRateId] = useState<string | null>(null);
  const [editZonePrice, setEditZonePrice] = useState<number>(0);
  const [editZoneWeightLimit, setEditZoneWeightLimit] = useState<number>(0);
  const [editZoneDays, setEditZoneDays] = useState<string>('');

  const [showBracketCreateForm, setShowBracketCreateForm] = useState(false);
  const [bracketFromZone, setBracketFromZone] = useState('1');
  const [bracketToZone, setBracketToZone] = useState('2');
  const [bracketCarrier, setBracketCarrier] = useState('aramex');
  const [bracketWeight, setBracketWeight] = useState(1.0);
  const [bracketPrice, setBracketPrice] = useState(150);
  const [bracketDays, setBracketDays] = useState('5-7 أيام');

  const countryZonesFileInputRef = useRef<HTMLInputElement>(null);
  const zoneRatesFileInputRef = useRef<HTMLInputElement>(null);

  // Tab 2 (Orders Management) State
  const [orderSearchText, setOrderSearchText] = useState('');
  const [orderFilterStatus, setOrderFilterStatus] = useState<string>('');
  const [orderFilterCarrier, setOrderFilterCarrier] = useState<string>('');
  const [orderFilterDate, setOrderFilterDate] = useState<Date | null>(null);
  const [ordersGroupMode, setOrdersGroupMode] = useState<'list' | 'customer'>('customer');
  const [expandedCustomers, setExpandedCustomers] = useState<Record<string, boolean>>({});
  
  // Image Lightbox Overlay State
  const [lightboxImageUrl, setLightboxImageUrl] = useState<string | null>(null);

  // Confirming Order Overlay State
  const [confirmingOrder, setConfirmingOrder] = useState<ShippingOrder | null>(null);
  const [waybillNumInput, setWaybillNumInput] = useState('');
  const [waybillFileInputBase64, setWaybillFileInputBase64] = useState('');
  const [waybillFileName, setWaybillFileName] = useState('');
  const waybillUploadRef = useRef<HTMLInputElement>(null);
  const [isConfirmingOrderLoading, setIsConfirmingOrderLoading] = useState(false);

  // Google Drive states for receipts
  const [gdriveLoadingOrderId, setGdriveLoadingOrderId] = useState<string | null>(null);
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const [bulkUploadProgress, setBulkUploadProgress] = useState(0);
  const [bulkUploadTotal, setBulkUploadTotal] = useState(0);

  // Editing Order details State
  const [editingOrder, setEditingOrder] = useState<ShippingOrder | null>(null);
  const [editOrderRecipient, setEditOrderRecipient] = useState('');
  const [editOrderPhone, setEditOrderPhone] = useState('');
  const [editOrderAddress, setEditOrderAddress] = useState('');
  const [editOrderSenderName, setEditOrderSenderName] = useState('');
  const [editOrderSenderPhone, setEditOrderSenderPhone] = useState('');
  const [editOrderSenderAddress, setEditOrderSenderAddress] = useState('');
  const [editOrderPrice, setEditOrderPrice] = useState<number>(0);
  const [editOrderStatus, setEditOrderStatus] = useState<'pending' | 'confirmed' | 'cancelled'>('pending');
  const [editOrderWaybillNum, setEditOrderWaybillNum] = useState('');
  const [editOrderFromCountry, setEditOrderFromCountry] = useState('');
  const [editOrderToCountry, setEditOrderToCountry] = useState('');
  const [editOrderShipmentContent, setEditOrderShipmentContent] = useState('');
  const [editOrderItemsCost, setEditOrderItemsCost] = useState<number | ''>('');

  // ================= ADMIN CUSTOMERS & INVOICES MANAGEMENT STATES =================

  const [selectedUserEmail, setSelectedUserEmail] = useState<string | null>(null);
  const [walletAmountInput, setWalletAmountInput] = useState<string>('');

  // States for Editing/Adding User notes & fields
  const [editingUser, setEditingUser] = useState<any | null>(null);
  const [editUserFullName, setEditUserFullName] = useState('');
  const [editUserPhone, setEditUserPhone] = useState('');
  const [editUserNotes, setEditUserNotes] = useState('');
  const [editUserStatus, setEditUserStatus] = useState<'active' | 'suspended'>('active');
  const [editUserPassword, setEditUserPassword] = useState('');

  // Custom non-blocking modal states (replaces window.confirm / window.alert inside iframe)
  const [customAlertMessage, setCustomAlertMessage] = useState<string | null>(null);
  const [customConfirmConfig, setCustomConfirmConfig] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
    confirmText?: string;
    cancelText?: string;
    isDestructive?: boolean;
  } | null>(null);

  const triggerAlert = (message: string) => {
    setCustomAlertMessage(message);
  };

  const triggerConfirm = (
    title: string,
    message: string,
    onConfirm: () => void,
    isDestructive: boolean = false,
    confirmText: string = 'تأكيد',
    cancelText: string = 'تراجع'
  ) => {
    setCustomConfirmConfig({
      title,
      message,
      onConfirm: () => {
        onConfirm();
        setCustomConfirmConfig(null);
      },
      confirmText,
      cancelText,
      isDestructive
    });
  };

  // Shipment Selection for building Invoice
  const [selectedShipmentIds, setSelectedShipmentIds] = useState<Record<string, boolean>>({});

  // Generated Invoice State Overlay
  const [generatedInvoice, setGeneratedInvoice] = useState<any | null>(null);

  // Search filter for users list
  const [userSearchText, setUserSearchText] = useState('');

  // Search query to filter admin tabs/sections dynamically and interactively
  const [tabSearchQuery, setTabSearchQuery] = useState('');

  const allTabsList = [
    { id: 'analytics', label: 'لوحة تحليلات ذكاء الأعمال (BI)', keywords: ['تحليلات', 'تقارير', 'ذكاء', 'أعمال', 'مبيعات', 'ارباح', 'إحصائيات', 'charts', 'bi', 'dashboard', 'reports', 'بيانات', 'رسومات'] },
    { id: 'orders', label: 'طلبات الشحن والتحصيل', keywords: ['طلبات', 'شحن', 'تحصيل', 'orders', 'shipments', 'requests', 'دخول', 'فوري', 'دفع'] },
    { id: 'shipments', label: 'سجل استعلامات التتبع', keywords: ['سجل', 'استعلام', 'تتبع', 'tacking', 'history', 'بوليصة', 'بوليصات'] },
    { id: 'rates', label: 'تسعير شركات الشحن (CSV)', keywords: ['تسعير', 'شركات', 'csv', 'rates', 'pricing', 'excel', 'أسعار'] },
    { id: 'zones', label: 'زونات وأوزان الدول', keywords: ['زونات', 'أوزان', 'دول', 'مناطق', 'weights', 'zones', 'countries'] },
    { id: 'margins', label: 'هوامش الأرباح الإضافية', keywords: ['أرباح', 'هوامش', 'زيادة', 'margins', 'profits', 'markups'] },
    { id: 'carriers', label: 'شركات الشحن والشركاء', keywords: ['شركات', 'شركاء', 'ناقلين', 'carriers', 'shipping'] },
    { id: 'oto-settings', label: 'الشحن الداخلي', keywords: ['الشحن الداخلي', 'شحن داخلي', 'ربط', 'أوتو', 'oto', 'integration', 'gateway'] },
    { id: 'users', label: 'إدارة الحسابات والعملاء', keywords: ['عملاء', 'مستخدمين', 'حسابات', 'users', 'customers', 'clients'] },
    { id: 'coupons', label: 'كوبونات وأكواد الخصم', keywords: ['كوبونات', 'أكواد', 'خصم', 'ترويج', 'coupons', 'discounts', 'promo'] },
    { id: 'display-settings', label: 'تخصيص مظهر الموقع والواجهة', keywords: ['مظهر', 'نصوص', 'واجهة', 'شعار', 'تصميم', 'display', 'settings', 'texts', 'look'] },
    { id: 'payments', label: 'خيارات الدفع والنسخ الاحتياطي', keywords: ['دفع', 'حسابات', 'بنكية', 'بنك', 'نسخة', 'احتياطي', 'payments', 'bank', 'backup', 'transfer'] }
  ];

  const shouldShowTab = (tabId: string) => {
    if (!tabSearchQuery.trim()) return true;
    const tabObj = allTabsList.find(t => t.id === tabId);
    if (!tabObj) return false;
    const q = tabSearchQuery.toLowerCase();
    return tabObj.label.toLowerCase().includes(q) || tabObj.keywords.some(k => k.toLowerCase().includes(q));
  };

  // ================= ADMIN SECURITY & ASSISTANT DELEGATES STATES =================
  const [showAdminSettingsWorkspace, setShowAdminSettingsWorkspace] = useState(true);
  
  const [assistantAdmins, setAssistantAdmins] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('shipgate_assistant_admins');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [adminChangeTargetEmail, setAdminChangeTargetEmail] = useState('shipgate2020@gmail.com');
  const [adminNewPassword, setAdminNewPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [adminPassStatusMsg, setAdminPassStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Footer local form states inside AdminPanel
  const [f1Title, setF1Title] = useState(footerCol1Title);
  const [f1Desc, setF1Desc] = useState(footerCol1Desc);
  const [f2Title, setF2Title] = useState(footerCol2Title);
  const [f2B1, setF2B1] = useState(footerCol2Bullet1);
  const [f2B2, setF2B2] = useState(footerCol2Bullet2);
  const [f2B3, setF2B3] = useState(footerCol2Bullet3);
  const [f3Title, setF3Title] = useState(footerCol3Title);
  const [f3Desc, setF3Desc] = useState(footerCol3Desc);
  const [f3Contact, setF3Contact] = useState(footerCol3Contact);
  const [fCopyright, setFCopyright] = useState(footerCopyright);
  const [footerSaveMsg, setFooterSaveMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSaveFooterSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setFooterSaveMsg(null);

    // Apply standard updates to active state setters passed from App.tsx
    setFooterCol1Title(f1Title);
    setFooterCol1Desc(f1Desc);
    setFooterCol2Title(f2Title);
    setFooterCol2Bullet1(f2B1);
    setFooterCol2Bullet2(f2B2);
    setFooterCol2Bullet3(f2B3);
    setFooterCol3Title(f3Title);
    setFooterCol3Desc(f3Desc);
    setFooterCol3Contact(f3Contact);
    setFooterCopyright(fCopyright);

    setFooterSaveMsg({
      type: 'success',
      text: 'تم تحديث وحفظ كافة نصوص وأقسام الفوتر بنجاح! ستظهر التعديلات فوراً للعملاء أسفل الصفحة 🚀'
    });
    
    // Auto clear alert
    setTimeout(() => {
      setFooterSaveMsg(null);
    }, 5000);
  };

  // Hero Section local form states inside AdminPanel
  const [hBadge, setHBadge] = useState(heroBadgeText);
  const [hTitle, setHTitle] = useState(heroTitle);
  const [hDesc, setHDesc] = useState(heroDesc);
  const [hImage, setHImage] = useState(heroImage);
  const [hFeature1, setHFeature1] = useState(heroFeature1 || '');
  const [hFeature2, setHFeature2] = useState(heroFeature2 || '');
  const [hFeature3, setHFeature3] = useState(heroFeature3 || '');
  const [hStat1Number, setHStat1Number] = useState(heroStat1Number || '12');
  const [hStat1Label, setHStat1Label] = useState(heroStat1Label || 'وجهات ودول تخديمية');
  const [hStat2Number, setHStat2Number] = useState(heroStat2Number || '3');
  const [hStat2Label, setHStat2Label] = useState(heroStat2Label || 'شركات لوجستية رائدة');
  const [heroSaveMsg, setHeroSaveMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSaveHeroSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setHeroSaveMsg(null);

    // Apply standard updates to active state setters passed from App.tsx
    setHeroBadgeText(hBadge);
    setHeroTitle(hTitle);
    setHeroDesc(hDesc);
    setHeroImage(hImage);
    setHeroFeature1(hFeature1);
    setHeroFeature2(hFeature2);
    setHeroFeature3(hFeature3);
    setHeroStat1Number(hStat1Number);
    setHeroStat1Label(hStat1Label);
    setHeroStat2Number(hStat2Number);
    setHeroStat2Label(hStat2Label);

    setHeroSaveMsg({
      type: 'success',
      text: 'تم تحديث وحفظ تصميم ونصوص البانر الرئيسي والميزات الثلاث والإحصائيات الرقمية بنجاح! التغييرات ستظهر للعملاء فوراً 🚀'
    });

    // Auto clear alert
    setTimeout(() => {
      setHeroSaveMsg(null);
    }, 5000);
  };

  const [settingsSaveMsg, setSettingsSaveMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSaveSystemSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaveMsg(null);

    // Persist directly and synchronously to prevent any state delay
    localStorage.setItem('shipgate_admin_whatsapp', adminWhatsApp);
    localStorage.setItem('shipgate_admin_email', adminEmail);
    localStorage.setItem('shipgate_bank_name', bankName);
    localStorage.setItem('shipgate_bank_acc_name', bankAccountName);
    localStorage.setItem('shipgate_bank_acc_num', bankAccountNumber);
    localStorage.setItem('shipgate_bank_iban', bankIban);

    // Trigger parent setters to ensure app-wide reactivity
    setAdminWhatsApp(adminWhatsApp);
    setAdminEmail(adminEmail);
    setBankName(bankName);
    setBankAccountName(bankAccountName);
    setBankAccountNumber(bankAccountNumber);
    setBankIban(bankIban);

    setSettingsSaveMsg({
      type: 'success',
      text: 'تم حفظ كافة الإعدادات (رقم الواتساب، البريد، وتفاصيل الحساب المصرفي) بالنظم وتحديثها حواسب مقارنة الشحن فورا!'
    });

    setTimeout(() => {
      setSettingsSaveMsg(null);
    }, 4500);
  };

  const [profitSaveMsg, setProfitSaveMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSaveProfitSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setProfitSaveMsg(null);

    // Save directly to localStorage
    localStorage.setItem('shipgate_saved_carriers', JSON.stringify(carriers));
    localStorage.setItem('shipgate_profit_margin', String(profitMargin));

    // Force updates on parents to invoke immediate server synchronization
    setProfitMargin(profitMargin);
    setCarriers([...carriers]);

    setProfitSaveMsg({
      type: 'success',
      text: 'تم حفظ وتعميم كافة هوامش الأرباح الموحدة للمنصة والنسب الإضافية، ورسوم الأبعاد الزائدة ومستويات الأبعاد المخصصة لشركاء الشحن بنجاح في السيرفر وتحديثها فوراً لجميع المتصفحات الاخرى! 💾'
    });

    setTimeout(() => {
      setProfitSaveMsg(null);
    }, 6000);
  };

  // ================= ADMIN MARGINS LIVE PREVIEW DEMO STATE =================
  const [demoBasePrice, setDemoBasePrice] = useState<number>(100);

  // ================= ADMIN DISCOUNT COUPON CODES MANAGEMENT =================

  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCouponValue, setNewCouponValue] = useState<number | ''>('');
  const [newCouponMinOrderValue, setNewCouponMinOrderValue] = useState<number | ''>('');
  const [newCouponUsageLimit, setNewCouponUsageLimit] = useState<number | ''>('');
  const [newCouponExpiryDate, setNewCouponExpiryDate] = useState('');
  const [couponStatusMsg, setCouponStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponStatusMsg(null);

    const code = newCouponCode.trim().toUpperCase();
    if (!code) {
      setCouponStatusMsg({ type: 'error', text: 'يرجى إدخال كود خصم للتفعيل.' });
      return;
    }

    if (couponsList.some(c => c.code.toUpperCase() === code)) {
      setCouponStatusMsg({ type: 'error', text: 'كود الخصم هذا مكرر بالفعل ومسجل مسبقاً بالنظام!' });
      return;
    }

    if (Number(newCouponValue) <= 0 || !newCouponValue) {
      setCouponStatusMsg({ type: 'error', text: 'يرجى تحديد قيمة خصم صالحة مئوية أو بالريال وتكون أكبر من الصفر.' });
      return;
    }

    if (newCouponType === 'percentage' && Number(newCouponValue) > 100) {
      setCouponStatusMsg({ type: 'error', text: 'عذراً، الخصم بالنسبة المئوية يجب أن لا يتخطى الـ 100%.' });
      return;
    }

    const newCoupon: DiscountCoupon = {
      code,
      type: newCouponType,
      value: Number(newCouponValue),
      isActive: true,
      minOrderValue: newCouponMinOrderValue ? Number(newCouponMinOrderValue) : undefined,
      usageLimit: newCouponUsageLimit ? Number(newCouponUsageLimit) : undefined,
      usageCount: 0,
      expiryDate: newCouponExpiryDate || undefined
    };

    const updated = [newCoupon, ...couponsList];
    setCouponsList(updated);
    localStorage.setItem('shipgate_discount_coupons', JSON.stringify(updated));

    // Reset fields
    setNewCouponCode('');
    setNewCouponValue('');
    setNewCouponMinOrderValue('');
    setNewCouponUsageLimit('');
    setNewCouponExpiryDate('');

    setCouponStatusMsg({ type: 'success', text: `تم تفعيل وتعميم كود الخصم الجديد بنجاح: (${code}) 🎉` });
  };

  const handleToggleCouponActive = (code: string) => {
    const updated = couponsList.map(c => {
      if (c.code.toUpperCase() === code.toUpperCase()) {
        return { ...c, isActive: !c.isActive };
      }
      return c;
    });
    setCouponsList(updated);
    localStorage.setItem('shipgate_discount_coupons', JSON.stringify(updated));
  };

  const [couponToDelete, setCouponToDelete] = useState<string | null>(null);

  const handleDeleteCoupon = (code: string) => {
    const updated = couponsList.filter(c => c.code.toUpperCase() !== code.toUpperCase());
    setCouponsList(updated);
    localStorage.setItem('shipgate_discount_coupons', JSON.stringify(updated));
    setCouponToDelete(null);
  };

  const [assistantEmailInput, setAssistantEmailInput] = useState('');
  const [assistantPasswordInput, setAssistantPasswordInput] = useState('');
  const [assistantFullNameInput, setAssistantFullNameInput] = useState('');
  const [assistantPhoneInput, setAssistantPhoneInput] = useState('');
  const [assistantStatusMsg, setAssistantStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // ================= DYNAMIC COUNTRIES STATE & HANDLERS =================
  const [panelCountries, setPanelCountries] = useState<any[]>(() => {
    return [...COUNTRIES];
  });
  
  const [newCountryCode, setNewCountryCode] = useState('');
  const [newCountryNameAr, setNewCountryNameAr] = useState('');
  const [newCountryNameEn, setNewCountryNameEn] = useState('');
  const [newCountryFlag, setNewCountryFlag] = useState('');
  const [newCountryZone, setNewCountryZone] = useState('غير محدد');
  const [newCountryStatusMsg, setNewCountryStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleAddNewCountry = (e: React.FormEvent) => {
    e.preventDefault();
    setNewCountryStatusMsg(null);
    
    const code = newCountryCode.trim().toUpperCase();
    const nameAr = newCountryNameAr.trim();
    const nameEn = newCountryNameEn.trim();
    const flag = newCountryFlag.trim() || '🏳️';
    
    if (code.length !== 2) {
      setNewCountryStatusMsg({ type: 'error', text: 'رمز الدولة يجب أن يتكون من حرفين فقط (ISO 2). مثال: TR' });
      return;
    }
    
    if (!nameAr || !nameEn) {
      setNewCountryStatusMsg({ type: 'error', text: 'يرجى إدخال اسم الدولة باللغة العربية والإنجليزية.' });
      return;
    }
    
    if (panelCountries.some(c => c.code.toUpperCase() === code)) {
      setNewCountryStatusMsg({ type: 'error', text: `الدولة ذات الرمز (${code}) مضافة بالفعل مسبقاً بالنظام.` });
      return;
    }
    
    const newCountryObj = { code, nameAr, nameEn, flag };
    
    // Push directly in memory
    COUNTRIES.push(newCountryObj);
    
    // Save to localStorage
    const updatedList = [...panelCountries, newCountryObj];
    localStorage.setItem('shipgate_countries_list', JSON.stringify(updatedList));
    
    setPanelCountries(updatedList);
    
    // Automatically map to zone if selected
    if (newCountryZone && newCountryZone !== 'غير محدد') {
      updateIndividualCountryZone(code, newCountryZone);
    }
    
    setNewCountryStatusMsg({ type: 'success', text: `تم إضافة دولة "${nameAr} (${code})" وتثبيتها بنجاح!` });
    
    // Clear inputs
    setNewCountryCode('');
    setNewCountryNameAr('');
    setNewCountryNameEn('');
    setNewCountryFlag('');
    setNewCountryZone('غير محدد');
  };

  // Persists assistant admins
  React.useEffect(() => {
    localStorage.setItem('shipgate_assistant_admins', JSON.stringify(assistantAdmins));
  }, [assistantAdmins]);

  const handleUpdateAdminPassword = async (targetEmail: string, newPass: string) => {
    const hashed = await hashSecurely(newPass);
    let updated = false;
    const nextAccounts = userAccounts.map(account => {
      if (account.email.toLowerCase() === targetEmail.toLowerCase()) {
        updated = true;
        return { ...account, password: hashed };
      }
      return account;
    });

    if (updated) {
      setUserAccounts(nextAccounts);
    } else {
      // If the admin user wasn't in userAccounts list yet, let's add them
      const newAdminRecord = {
        email: targetEmail.toLowerCase(),
        password: hashed,
        fullName: targetEmail.toLowerCase() === 'shipgate2020@gmail.com' ? 'المدير العام الرئيسي' : 'حساب إداري مساعد',
        phone: '0500000000',
        registeredAt: new Date().toISOString(),
        status: 'active',
        notes: 'حساب إداري مضاف للنظام'
      };
      setUserAccounts([...userAccounts, newAdminRecord]);
    }
  };

  const handleAdminResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminPassStatusMsg(null);

    const emailToChange = adminChangeTargetEmail.trim().toLowerCase();
    if (!emailToChange || !emailToChange.includes('@')) {
      setAdminPassStatusMsg({ type: 'error', text: 'يرجى إدخال بريد إلكتروني صحيح لتعديل كلمة مروره.' });
      return;
    }

    if (!adminNewPassword || adminNewPassword.length < 4) {
      setAdminPassStatusMsg({ type: 'error', text: 'يجب أن تتكون كلمة المرور الجديدة من 4 خانات على الأقل.' });
      return;
    }

    if (adminNewPassword !== adminConfirmPassword) {
      setAdminPassStatusMsg({ type: 'error', text: 'كلمتا المرور غير متابقتين. يرجى تأكيد معرَّف الإدخال بدقة.' });
      return;
    }

    // Call update helper
    await handleUpdateAdminPassword(emailToChange, adminNewPassword);
    setAdminPassStatusMsg({ type: 'success', text: `تم تغيير كلمة المرور للحساب ${emailToChange} بنجاح وآمن بالنظام!` });
    
    setAdminNewPassword('');
    setAdminConfirmPassword('');
  };

  const handleAddAssistantAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssistantStatusMsg(null);

    const emailToAdd = assistantEmailInput.trim().toLowerCase();
    const passToAdd = assistantPasswordInput.trim();
    const nameToAdd = assistantFullNameInput.trim();
    const phoneToAdd = assistantPhoneInput.trim();

    if (!emailToAdd || !emailToAdd.includes('@')) {
      setAssistantStatusMsg({ type: 'error', text: 'يرجى إدخال بريد إلكتروني صحيح للمساعد الجديد.' });
      return;
    }

    if (!passToAdd || passToAdd.length < 4) {
      setAssistantStatusMsg({ type: 'error', text: 'يرجى كتابة كلمة مرور من 4 خانات أو أكثر للمساعد.' });
      return;
    }

    if (!nameToAdd) {
      setAssistantStatusMsg({ type: 'error', text: 'يرجى إدخال الاسم الكامل للمساعد.' });
      return;
    }

    // Check if duplicate assistant
    if (assistantAdmins.map(a => a.toLowerCase()).includes(emailToAdd) || emailToAdd === 'shipgate2020@gmail.com') {
      setAssistantStatusMsg({ type: 'error', text: 'حساب هذا المسؤول أو المساعد مضاف مسبقاً بالنظام كصاحب صلاحية.' });
      return;
    }

    // 1. Add email to assistant emails list
    setAssistantAdmins(prev => [...prev, emailToAdd]);

    const hashedPass = await hashSecurely(passToAdd);

    // 2. Add full user record in userAccounts (which saves to shipgate_user_accounts) so they can log in
    const alreadyExists = userAccounts.find(u => u.email.toLowerCase() === emailToAdd);
    if (!alreadyExists) {
      const newUserRecord = {
        email: emailToAdd,
        password: hashedPass,
        fullName: nameToAdd,
        phone: phoneToAdd || 'غير متوفر',
        registeredAt: new Date().toISOString(),
        status: 'active',
        notes: '🤖 حساب إداري مساعد مرخص بجميع الصلاحيات'
      };
      setUserAccounts(prev => [...prev, newUserRecord]);
    } else {
      // If user exists, elevate them and update password!
      setUserAccounts(prev => prev.map(u => {
        if (u.email.toLowerCase() === emailToAdd) {
          return {
            ...u,
            password: hashedPass,
            fullName: nameToAdd,
            phone: phoneToAdd || u.phone || 'غير متوفر',
            notes: '🤖 حساب إداري مساعد مرخص بجميع الصلاحيات'
          };
        }
        return u;
      }));
    }

    setAssistantStatusMsg({ type: 'success', text: `تمت إضافة المساعد الجديد ${nameToAdd} بنجاح ومنحه صلاحيات الإدارة!` });

    // Clear inputs
    setAssistantEmailInput('');
    setAssistantPasswordInput('');
    setAssistantFullNameInput('');
    setAssistantPhoneInput('');
  };

  const handleRevokeAssistantAdmin = (email: string) => {
    // 1. Remove from assistant permissions list
    setAssistantAdmins(prev => prev.filter(a => a.toLowerCase() !== email.toLowerCase()));

    // 2. Demote or delete user notes
    setUserAccounts(prev => prev.map(u => {
      if (u.email.toLowerCase() === email.toLowerCase()) {
        return {
          ...u,
          notes: 'كان مساعد إداري وتم سحب صلاحياته اللوجستية للعموم.'
        };
      }
      return u;
    }));
  };

  const handleEditUserClick = (client: any) => {
    setEditingUser(client);
    setEditUserFullName(client.fullName || '');
    setEditUserPhone(client.phone || '');
    setEditUserNotes(client.notes || '');
    setEditUserStatus(client.status || 'active');
    setEditUserPassword('');
  };

  const handleSaveUserEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    
    let updatedPassword = editingUser.password;
    if (editUserPassword.trim().length > 0) {
      if (editUserPassword.trim().length < 6) {
        alert("كلمة المرور الجديدة يجب أن تتكون من 6 خانات على الأقل.");
        return;
      }
      updatedPassword = await hashSecurely(editUserPassword.trim());
    }
    
    setUserAccounts(prev => prev.map(acc => {
      if (acc.email === editingUser.email) {
        return {
          ...acc,
          fullName: editUserFullName,
          phone: editUserPhone,
          notes: editUserNotes,
          status: editUserStatus,
          password: updatedPassword,
          resetRequested: false,
          resetRequestedAt: undefined
        };
      }
      return acc;
    }));
    
    setEditingUser(null);
  };

  const clearPasswordResetRequest = (email: string) => {
    setUserAccounts(prev => prev.map(acc => {
      if (acc.email === email) {
        return {
          ...acc,
          resetRequested: false,
          resetRequestedAt: undefined
        };
      }
      return acc;
    }));
    triggerAlert(`تم إلغاء وإزالة طلب استرداد كلمة المرور للعميل ذو البريد ${email} بنجاح!`);
  };

  const handleDeleteUserAccount = (email: string) => {
    if (window.confirm(`هل أنت متأكد من حذف حساب العميل ${email} بشكل نهائي من النظام؟`)) {
      setUserAccounts(prev => prev.filter(acc => acc.email !== email));
      if (selectedUserEmail === email) setSelectedUserEmail(null);
    }
  };

  // Toggles selected status of shipment in invoicing
  const handleToggleShipmentSelection = (id: string) => {
    setSelectedShipmentIds(prev => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  // Generates combined invoice
  const handleGenerateInvoice = (email: string) => {
    const client = userAccounts.find(x => x.email === email);
    const clientName = client ? client.fullName || client.email : email;
    const clientPhone = client ? client.phone || 'غير مسجل' : 'غير مسجل';

    // Get the shipments for this client that are SELECTED
    const clientOrders = orders.filter(o => o.userEmail === email && selectedShipmentIds[o.id]);
    
    if (clientOrders.length === 0) {
      alert('الرجاء اختيار شحنة واحدة على الأقل لإصدار الفاتورة الموحدة للعميل.');
      return;
    }

    const totalBasePrice = clientOrders.reduce((sum, o) => sum + o.price, 0);
    const netTotal = totalBasePrice;

    setGeneratedInvoice({
      invoiceNo: `INV-${Date.now().toString().slice(-6)}`,
      date: new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'numeric', day: 'numeric' }),
      clientName,
      clientEmail: email,
      clientPhone,
      items: clientOrders.map(o => ({
        id: o.id,
        carrier: o.carrier,
        ratedWeight: o.ratedWeight,
        from: o.fromCountry,
        to: o.toCountry,
        price: o.price,
      })),
      totalSub: totalBasePrice,
      total: netTotal,
    });
  };

  // Country code to flag helper
  const getCountryName = (code: string) => {
    const c = COUNTRIES.find((x) => x.code === code);
    return c ? `${c.flag} ${c.nameAr}` : code;
  };

  // Carrier ID to name helper
  const getCarrierDisplayName = (carrierId: string) => {
    if (!carrierId) return '';
    const found = carriers.find(c => c.id.toLowerCase().trim() === carrierId.toLowerCase().trim());
    if (found) return found.name;
    const lower = carrierId.toLowerCase().trim();
    if (lower === 'aramex') return 'أرامكس (Aramex)';
    if (lower === 'fedex') return 'فيدكس (FedEx)';
    if (lower === 'dhl') return 'دي اتش ال (DHL Express)';
    if (lower === 'fastlo') return 'فاستلو (Fastlo)';
    if (lower === 'oto') return 'بوابة OTO';
    return carrierId;
  };

  // 1. Rates CMS inline triggers
  const startEdit = (rate: ShippingRate) => {
    setEditingRateId(rate.id);
    setEditBasePrice(rate.basePrice);
    setEditPricePerKg(rate.pricePerKg);
    setEditDays(rate.estimatedDays);
  };

  const saveEdit = (id: string) => {
    setRates((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              basePrice: editBasePrice,
              pricePerKg: editPricePerKg,
              estimatedDays: editDays.trim(),
            }
          : r
      )
    );
    setEditingRateId(null);
  };

  const deleteRate = (id: string) => {
    if (confirm('هل أنت متأكد من حذف سعر الشحن هذا؟')) {
      setRates((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const handleCreateRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newFromCountry === newToCountry) {
      alert('لا يمكن إعداد سعر شحن لنفس البلد المرسل والمستلم.');
      return;
    }

    const exists = rates.some(
      (r) =>
        r.fromCountry === newFromCountry &&
        r.toCountry === newToCountry &&
        r.carrier === newCarrier
    );

    if (exists) {
      alert('يوجد تسعيرة بالفعل لهذا المسار ونفس شركة الشحن! يرجى تعديلها في الجدول.');
      return;
    }

    const newRate: ShippingRate = {
      id: `custom_${Date.now()}`,
      fromCountry: newFromCountry,
      toCountry: newToCountry,
      carrier: newCarrier,
      basePrice: newBasePrice,
      pricePerKg: newPricePerKg,
      estimatedDays: newDays,
    };

    setRates((prev) => [newRate, ...prev]);
    setShowCreateForm(false);
    alert('تمت إضافة خط التسعير الجديد بنجاح!');
  };

  // Tab 4 (Carriers Management) State
  const [newCarrierId, setNewCarrierId] = useState('');
  const [newCarrierName, setNewCarrierName] = useState('');
  const [newCarrierSubtitle, setNewCarrierSubtitle] = useState('');
  const [newCarrierColor, setNewCarrierColor] = useState('#2563eb');
  const [newCarrierLogoChar, setNewCarrierLogoChar] = useState('');
  const [newCarrierLogoUrl, setNewCarrierLogoUrl] = useState('');
  const [newCarrierBasePrice, setNewCarrierBasePrice] = useState(40);
  const [newCarrierPricePerKg, setNewCarrierPricePerKg] = useState(10);
  const [newCarrierEstimatedDays, setNewCarrierEstimatedDays] = useState('3-5 أيام');
  const [newCarrierVisibility, setNewCarrierVisibility] = useState<'both' | 'local' | 'international'>('both');
  const [newCarrierHeavyWeightActive, setNewCarrierHeavyWeightActive] = useState(false);
  const [newCarrierHeavyWeightThreshold, setNewCarrierHeavyWeightThreshold] = useState(15);
  const [newCarrierHeavyWeightUnit, setNewCarrierHeavyWeightUnit] = useState(5);
  const [newCarrierHeavyWeightFee, setNewCarrierHeavyWeightFee] = useState(5);
  const [expandedOtoSub, setExpandedOtoSub] = useState<string | null>(null);

  const toggleCarrierStatus = (id: string) => {
    setCarriers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const updateCarrierDetails = (
    id: string,
    fields: Partial<Carrier>
  ) => {
    setCarriers((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...fields } : c))
    );
  };

  const deleteCarrier = (id: string) => {
    if (confirm('هل أنت متأكد من رغبتك في حذف شريك الشحن هذا بالكامل؟ سيتم مسح كافة الأسعار المسجلة باسمه في النظام.')) {
      setCarriers((prev) => prev.filter((c) => c.id !== id));
      setRates((prev) => prev.filter((r) => r.carrier !== id));
    }
  };

  const handleCreateCarrierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idClean = newCarrierId.toLowerCase().replace(/\s+/g, '-').trim();
    if (!idClean || !newCarrierName || !newCarrierLogoChar) {
      alert('الرجاء كتابة الحقول المطلوبة: المعرّف، الاسم، ورمز الشعار.');
      return;
    }
    if (carriers.some((c) => c.id === idClean)) {
      alert('مُعرّف شركة الشحن موجود بالفعل! يرجى اختيار معرّف فريد ومختلف.');
      return;
    }

    const newC: Carrier = {
      id: idClean,
      name: newCarrierName.trim(),
      subtitle: newCarrierSubtitle.trim() || 'شريك شحن مخصص معتمد',
      color: newCarrierColor,
      logoChar: newCarrierLogoChar.trim().substring(0, 1).toUpperCase(),
      logoUrl: newCarrierLogoUrl.trim() || undefined,
      isActive: true,
      isCustom: true,
      defaultBasePrice: newCarrierBasePrice,
      defaultPricePerKg: newCarrierPricePerKg,
      defaultEstimatedDays: newCarrierEstimatedDays.trim() || '4-7 أيام',
      visibility: newCarrierVisibility,
      heavyWeightActive: newCarrierHeavyWeightActive,
      heavyWeightThreshold: newCarrierHeavyWeightThreshold,
      heavyWeightUnit: newCarrierHeavyWeightUnit,
      heavyWeightFee: newCarrierHeavyWeightFee,
    };

    setCarriers((prev) => [...prev, newC]);
    setNewCarrierId('');
    setNewCarrierName('');
    setNewCarrierSubtitle('');
    setNewCarrierColor('#2563eb');
    setNewCarrierLogoChar('');
    setNewCarrierLogoUrl('');
    setNewCarrierVisibility('both');
    setNewCarrierHeavyWeightActive(false);
    setNewCarrierHeavyWeightThreshold(15);
    setNewCarrierHeavyWeightUnit(5);
    setNewCarrierHeavyWeightFee(5);
    alert('تم تسجيل وإطلاق بوابة شركة الشحن الجديدة بنجاح!');
  };

  // CSV Global Export
  const triggerCsvExport = () => {
    const csvContent = exportRatesToCsv(rates);
    const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'shipgate_shipping_rates.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Carrier Specific File Selection
  const triggerCarrierFileInput = (carrier: string) => {
    setCarrierUploadTarget(carrier);
    setTimeout(() => {
      carrierFileInputRef.current?.click();
    }, 50);
  };

  const handleCarrierFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!carrierUploadTarget) return;
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        const text = loadEvent.target?.result as string;
        processCarrierCsvUpload(text, carrierUploadTarget);
      };
      reader.readAsText(file, 'UTF-8');
      
      // Reset input value to allow uploading same file
      e.target.value = '';
    }
  };

  const processCarrierCsvUpload = (content: string, carrier: string) => {
    try {
      const parsedRates = parseCsvToRates(content);
      if (parsedRates.length === 0) {
        setUploadStatus({
          type: 'fail',
          msg: `الملف المدخل لشركة ${carrier.toUpperCase()} فارغ أو لا يحتوي على مسارات تسعير صالحة.`,
        });
        return;
      }

      // Convert all parsed rows to this shipping company target to override correctly
      const normalizedRates = parsedRates.map(r => ({
        ...r,
        carrier
      }));

      setRates((prev) => {
        // Filter out all current rates for this carrier
        const unmodifiedCarriersRates = prev.filter(r => r.carrier !== carrier);
        // Combine with the new ones
        return [...unmodifiedCarriersRates, ...normalizedRates];
      });

      setUploadStatus({
        type: 'done',
        msg: `تم بنجاح تحديث واستيراد ${normalizedRates.length} خط أسعار جديد خاص بشركة ${carrier.toUpperCase()}!`,
      });
      setTimeout(() => setUploadStatus(null), 5000);
    } catch (err: any) {
      setUploadStatus({
        type: 'fail',
        msg: `فشل تحليل البيانات لشركة ${carrier.toUpperCase()}. يرجى التأكد من اتباع نموذج الأعمدة المعتمد. (${err.message})`,
      });
    }
  };

  const resetToFactoryDefaults = () => {
    if (confirm('هل أنت متأكد من رغبتك في إعادة ضبط جميع الأسعار للقيم الافتراضية للمنصة؟')) {
      localStorage.removeItem('shipgate_custom_rates');
      window.location.reload();
    }
  };

  // Filter rates list based on inputs
  const filteredRates = rates.filter((rate) => {
    const matchFrom = !searchFrom || rate.fromCountry.toUpperCase() === searchFrom.toUpperCase();
    const matchTo = !searchTo || rate.toCountry.toUpperCase() === searchTo.toUpperCase();
    const matchCarrier = !searchCarrier || rate.carrier === searchCarrier;
    return matchFrom && matchTo && matchCarrier;
  });

  // Filter orders based on state
  const filteredOrders = useMemo(() => {
    return [...orders].filter((order) => {
      const query = orderSearchText.toLowerCase().trim();
      const matchQuery = !query || 
        order.id.toLowerCase().includes(query) ||
        order.userEmail.toLowerCase().includes(query) ||
        order.recipientName.toLowerCase().includes(query) ||
        (order.senderName && order.senderName.toLowerCase().includes(query));
        
      const matchStatus = !orderFilterStatus || order.status === orderFilterStatus;
      const matchCarrier = !orderFilterCarrier || 
        order.carrier.toLowerCase().includes(orderFilterCarrier.toLowerCase());
      
      let matchDate = true;
      if (orderFilterDate && order.createdAt) {
        const orderDate = new Date(order.createdAt);
        matchDate = 
          orderDate.getFullYear() === orderFilterDate.getFullYear() &&
          orderDate.getMonth() === orderFilterDate.getMonth() &&
          orderDate.getDate() === orderFilterDate.getDate();
      }
      
      return matchQuery && matchStatus && matchCarrier && matchDate;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, orderSearchText, orderFilterStatus, orderFilterCarrier, orderFilterDate]);

  // Grouping filtered orders by customer email/name
  const groupedOrders = useMemo(() => {
    const groups: Record<string, {
      customerEmail: string;
      customerName: string;
      customerPhone: string;
      orders: typeof filteredOrders;
      totalSpend: number;
    }> = {};

    filteredOrders.forEach((order) => {
      const emailKey = (order.userEmail || 'unknown-client@shipgatepro.com').trim().toLowerCase();
      
      if (!groups[emailKey]) {
        // Try to find customer details from userAccounts
        const acc = userAccounts.find(u => u.email.trim().toLowerCase() === emailKey);
        const name = acc?.fullName || order.senderName || order.userEmail || "عميل غير مسمى";
        const phone = acc?.phone || order.senderPhone || "بدون هاتف";
        
        groups[emailKey] = {
          customerEmail: order.userEmail || emailKey,
          customerName: name,
          customerPhone: phone,
          orders: [],
          totalSpend: 0,
        };
      }
      
      groups[emailKey].orders.push(order);
      // Clean and add price
      const priceNum = parseFloat(String(order.price).replace(/[^0-9\.]/g, '')) || 0;
      groups[emailKey].totalSpend += priceNum;
    });

    return Object.values(groups).sort((a, b) => b.orders.length - a.orders.length);
  }, [filteredOrders, userAccounts]);

  const renderOrderRow = (order: ShippingOrder) => {
    return (
      <tr key={order.id} className="hover:bg-slate-50/10 transition duration-150">
        {/* ID & Date */}
        <td className="p-4 whitespace-nowrap">
          <div className="font-bold text-blue-900 leading-tight text-xs font-mono">{order.id}</div>
          <div className="text-[10px] text-slate-400 mt-1 font-mono">
            {new Date(order.createdAt).toLocaleString('ar-EG', {
              hour: '2-digit',
              minute: '2-digit',
              year: 'numeric',
              month: 'numeric',
              day: 'numeric',
            })}
          </div>
        </td>

        {/* Customer & Recipient */}
        <td className="p-4 whitespace-normal max-w-xs">
          {/* Sender details */}
          <div className="rounded-lg bg-indigo-50/40 border border-indigo-100 p-2 mb-2 space-y-0.5 text-right text-xs">
            <span className="text-[9px] font-black text-indigo-800 block mb-0.5">📦 من (المرسل):</span>
            {order.senderName ? (
              <>
                <div className="font-black text-slate-800 text-[10px] leading-tight">{order.senderName}</div>
                <div className="text-[9.5px] text-slate-600 font-mono leading-none">{order.senderPhone}</div>
                <div className="text-[9.5px] text-slate-500 leading-normal max-w-xs line-clamp-2" title={order.senderAddress}>{order.senderAddress}</div>
                {order.senderShortAddress && (
                  <div className="mt-1 font-bold text-[9px] text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200/40 max-w-max flex items-center gap-0.5">
                    <span>🇸🇦 العنوان المختصر:</span>
                    <span className="font-mono">{order.senderShortAddress}</span>
                  </div>
                )}
                {order.fromCountry && (
                  <div className="mt-1 font-bold text-[9px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200/40 max-w-max flex items-center gap-1">
                    <span>🌍 بلد المرسل:</span>
                    <span>{getCountryName(order.fromCountry)}</span>
                  </div>
                )}
              </>
            ) : (
              <span className="text-[9.5px] text-slate-400 italic">بدون بيانات مرسل إضافية</span>
            )}
            <div className="text-[9px] text-slate-400 font-mono pt-1 border-t border-slate-100 mt-1">
              حساب المرسل: {order.userEmail}
            </div>
          </div>

          {/* Recipient details */}
          <div className="rounded-lg bg-blue-50/30 border border-blue-100 p-2 space-y-0.5 text-right text-xs">
            <span className="text-[9px] font-black text-blue-800 block mb-0.5">📍 إلى (المستلم):</span>
            <div className="font-black text-slate-800 text-[10px] leading-tight">{order.recipientName}</div>
            <div className="text-[9.5px] text-slate-650 font-mono leading-none">{order.recipientPhone}</div>
            <div className="text-[9.5px] text-slate-500 leading-normal max-w-xs line-clamp-2" title={order.recipientAddress}>{order.recipientAddress}</div>
            {order.toCountry && (
              <div className="mt-1 font-bold text-[9px] text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200/40 max-w-max flex items-center gap-1">
                <span>🌍 بلد المستلم:</span>
                <span>{getCountryName(order.toCountry)}</span>
              </div>
            )}
          </div>
        </td>

        {/* Package and Carrier Details */}
        <td className="p-4 whitespace-nowrap">
          {(() => {
            const c = carriers.find((ca) => ca.id === order.carrier);
            const isHex = c?.color.startsWith('#');
            const mainColor = isHex ? c?.color : undefined;
            return (
              <span
                className="rounded-md px-2 py-0.5 text-[10px] font-black uppercase inline-block border pr-1.5"
                style={{
                  backgroundColor: isHex ? `${mainColor}10` : undefined,
                  color: isHex ? mainColor : undefined,
                  borderColor: isHex ? `${mainColor}25` : undefined,
                }}
              >
                {c ? c.name : order.carrier.toUpperCase()}
              </span>
            );
          })()}
          
          <div className="font-mono text-[11px] font-bold text-slate-700 mt-1.5 flex items-center gap-1">
            <span>{order.weight} كجم</span>
            {(order.packages && order.packages.length > 1) && (
              <span className="text-[9px] text-blue-700 bg-blue-50 px-1 py-0.2 rounded font-sans">
                ({order.packages.length} كرتون)
              </span>
            )}
          </div>
          {order.packages && order.packages.length > 1 ? (
            <div className="space-y-0.5 mt-1 border-t border-slate-100 pt-1 text-[9px] text-slate-500 font-mono">
              {order.packages.map((pkg, idx) => (
                <div key={pkg.id}>
                  ك{idx+1}: {pkg.weight}كج ({pkg.length}×{pkg.width}×{pkg.height} {order.unit === 'inch' ? 'إنش' : 'سم'})
                </div>
              ))}
            </div>
          ) : (
            <div className="text-[10px] text-slate-400 mt-0.5 font-sans leading-none">
              {order.length}×{order.width}×{order.height} {order.unit === 'inch' ? 'إنش' : 'سم'}
            </div>
          )}
          {order.recipientShortAddress && (
            <div className="mt-1 font-bold text-[9px] text-sky-700 bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200/40 max-w-max flex items-center gap-0.5">
              <span>🇸🇦 العنوان المختصر:</span>
              <span className="font-mono">{order.recipientShortAddress}</span>
            </div>
          )}
          {order.pickupDate && (
            <div className="mt-1 font-bold text-[9px] text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-150/40 max-w-max flex items-center gap-0.5">
              <span>📅 بيكاب:</span>
              <span>{order.pickupDate} ({order.pickupTime})</span>
            </div>
          )}
          {order.shipmentContent && (
            <div className="mt-1 font-medium text-[9.5px] text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 max-w-max flex items-center gap-1">
              <span className="font-bold text-slate-500">📋 المحتوى:</span>
              <span>{order.shipmentContent}</span>
            </div>
          )}
          {order.itemsCost !== undefined && order.itemsCost !== null && (
            <div className="mt-1 font-medium text-[9.5px] text-slate-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 max-w-max flex items-center gap-1">
              <span className="font-bold text-emerald-600">💰 القيمة:</span>
              <span className="font-mono font-bold text-emerald-700">{order.itemsCost} ريال</span>
            </div>
          )}
        </td>

        {/* Bank Receipt (Interactive Lightbox) */}
        <td className="p-4 whitespace-nowrap">
          {order.receiptImage ? (
            <div className="flex flex-col items-center gap-1.5">
              <div className="relative group overflow-hidden h-12 w-16 rounded border border-slate-200 bg-slate-50 cursor-zoom-in" onClick={() => setLightboxImageUrl(order.receiptImage)}>
                {order.receiptImage.startsWith('http') ? (
                  <div className="h-full w-full flex flex-col items-center justify-center bg-indigo-50 text-indigo-600">
                    <Cloud className="h-5 w-5" />
                    <span className="text-[7.5px] font-bold mt-0.5 text-indigo-700">سحابي</span>
                  </div>
                ) : (
                  <img
                    src={order.receiptImage}
                    alt="إيصال"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover group-hover:scale-105 transition"
                  />
                )}
                <div className="absolute inset-0 bg-slate-900/10 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                  <Eye className="h-4.5 w-4.5 text-white drop-shadow-sm" />
                </div>
              </div>

              {/* GDrive individual upload button if not already uploaded & GDrive is connected */}
              {!order.receiptImage.startsWith('http') && localStorage.getItem('shipgate_gdrive_access_token') && (
                <button
                  type="button"
                  disabled={gdriveLoadingOrderId === order.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    uploadOrderReceiptToGDrive(order);
                  }}
                  className="inline-flex items-center gap-0.5 rounded bg-indigo-50 border border-indigo-150 text-indigo-600 px-1.5 py-0.5 text-[9px] font-black hover:bg-indigo-100 transition"
                  title="رفع هذا الإيصال يدوياً إلى Google Drive"
                >
                  {gdriveLoadingOrderId === order.id ? (
                    <Loader2 className="h-2.5 w-2.5 animate-spin" />
                  ) : (
                    <Cloud className="h-2.5 w-2.5" />
                  )}
                  <span>رفع لدرايف</span>
                </button>
              )}

              {order.receiptImage.startsWith('http') && (
                <span className="text-[8px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded flex items-center gap-0.5">
                  <CheckCircle2 className="h-2 w-2" />
                  <span>مخزن سحابياً</span>
                </span>
              )}
            </div>
          ) : order.paymentMethod === 'wallet' ? (
            <div className="text-[10px] text-emerald-700 font-bold border border-emerald-100 bg-emerald-50 py-1 px-2 rounded max-w-fit leading-none">مدفوع من المحفظة</div>
          ) : (
            <div className="text-[10px] text-red-500 font-bold border border-red-100 bg-red-50 py-1 px-2 rounded max-w-fit leading-none">لا يوجد إيصال!</div>
          )}
        </td>

        {/* Price / Bank */}
        <td className="p-4 whitespace-nowrap font-mono text-right">
          <div className="font-black text-slate-800 text-xs text-[#163A6E]">{order.price} ر.س</div>
          <div className="text-[9px] text-slate-400 font-sans mt-1 leading-normal max-w-[120px] truncate" title={order.bankAccount}>
            {order.bankAccount ? order.bankAccount.split(' - ')[0] : ''}
          </div>
        </td>

        {/* Status Badges and Waybill Info */}
        <td className="p-4 whitespace-normal">
          {order.status === 'confirmed' ? (
            <div className="space-y-1">
              <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] font-black border ${
                order.waybillNumber
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                  : 'bg-blue-50 text-blue-700 border-blue-100'
              }`}>
                {order.waybillNumber ? (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                    <span>تم التأكيد والشحن</span>
                  </>
                ) : (
                  <>
                    <Clock className="h-3 w-3 text-blue-600" />
                    <span>مؤكد - بانتظار إصدار البوليصة</span>
                  </>
                )}
              </span>
              
              {order.waybillNumber && (
                <div className="rounded bg-slate-50 border border-slate-200 p-1 text-[10px] text-slate-700 max-w-[160px]">
                  <div className="font-bold flex items-center justify-between gap-1 leading-none">
                    <span className="shrink-0 text-[8px] text-slate-400">البوليصة:</span>
                    <span className="font-mono text-slate-800 select-all font-bold">{order.waybillNumber}</span>
                  </div>
                  {order.waybillFile && (
                    <button
                      type="button"
                      onClick={() => setLightboxImageUrl(order.waybillFile || null)}
                      className="text-[9px] text-blue-600 hover:underline mt-1 font-bold flex items-center gap-0.5 justify-center leading-none"
                    >
                      <FileText className="h-2.5 w-2.5" />
                      <span>معاينة مستند المسار</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : order.status === 'cancelled' ? (
            <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-[10px] font-black text-red-700 border border-red-100">
              <XCircle className="h-3 w-3 text-red-655" />
              <span>طلب شحن ملغي</span>
            </span>
          ) : (
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[10px] font-black text-amber-700 border border-amber-100 animate-pulse">
                <Clock className="h-3 w-3 text-amber-600" />
                <span>
                  {order.paymentMethod === 'wallet'
                    ? 'مسدد بالمحفظة - بانتظار تأكيد الإدارة'
                    : 'بانتظار التحصيل ومراجعة الحوالة'}
                </span>
              </span>
            </div>
          )}
        </td>

        {/* Interactive Controls & Waybill Management Area */}
        <td className="p-4 whitespace-nowrap text-center">
          <div className="flex flex-col gap-1 md:flex-row md:justify-center">
            {/* Confirm Payment trigger */}
            {!(order.status === 'confirmed' && Boolean(order.waybillNumber)) && (
              <button
                type="button"
                onClick={() => handleOpenConfirmOverlay(order)}
                className="rounded bg-blue-600 hover:bg-blue-700 text-white py-1 px-2 text-[10px] font-bold transition flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="h-3 w-3" />
                <span>تأكيد وإصدار بوليصة</span>
              </button>
            )}
            
            {/* Edit Details Trigger */}
            <button
              type="button"
              onClick={() => handleOpenEditOrder(order)}
              className="rounded border border-slate-200 hover:bg-slate-50 text-slate-655 py-1 px-2 text-[10px] font-bold transition flex items-center justify-center gap-1"
              title="تعديل تفاصيل الطلب والبوليصة"
            >
              <Edit2 className="h-3 w-3 text-blue-600" />
              <span>تعديل الطلب</span>
            </button>

            {/* Cancel Order trigger */}
            {order.status === 'pending' && (
              <button
                type="button"
                onClick={() => cancelOrderPayment(order)}
                className="rounded border border-red-150 hover:bg-red-50 text-red-500 py-1 px-2 text-[10px] font-bold transition flex items-center justify-center gap-1"
                title="رفض الحوالة وإلغاء الطلب"
              >
                <XCircle className="h-3 w-3" />
                <span>رفض وإلغاء</span>
              </button>
            )}

            {/* Delete Order trigger */}
            <button
              type="button"
              onClick={() => deleteOrder(order.id)}
              className="rounded border border-rose-200 hover:bg-rose-50 text-rose-600 py-1 px-2 text-[10px] font-bold transition flex items-center justify-center gap-1"
              title="حذف الطلب نهائياً من سجل النظام"
            >
              <Trash2 className="h-3 w-3" />
              <span>حذف الطلب</span>
            </button>
          </div>
        </td>
      </tr>
    );
  };

  // 2. Order Confirmation Functions
  const handleOpenConfirmOverlay = (order: ShippingOrder) => {
    setConfirmingOrder(order);
    setWaybillNumInput(order.waybillNumber || `SG-WAY-${Math.floor(Date.now() / 1000)}`);
    setWaybillFileInputBase64(order.waybillFile || '');
    setWaybillFileName(order.waybillFile ? 'بوليصة_مرفوعة.png' : '');
  };

  const uploadOrderReceiptToGDrive = async (order: ShippingOrder) => {
    const token = localStorage.getItem('shipgate_gdrive_access_token');
    if (!token) {
      triggerAlert('يرجى الاتصال بحساب Google Drive أولاً من تبويب الإعدادات -> النسخ الاحتياطي.');
      return;
    }
    if (!order.receiptImage || !order.receiptImage.startsWith('data:')) {
      triggerAlert('الإيصال مرفوع بالفعل على Google Drive أو غير موجود.');
      return;
    }

    setGdriveLoadingOrderId(order.id);
    try {
      const { uploadReceiptToDrive } = await import('../utils/googleDrive');
      const result = await uploadReceiptToDrive(token, order.receiptImage, order.id, order.createdAt);
      
      setOrders(prev => 
        prev.map(o => o.id === order.id ? { ...o, receiptImage: result.webViewLink } : o)
      );
      triggerAlert(`تم رفع الإيصال للطلب ${order.id} بنجاح إلى Google Drive وحفظ المساحة! 🎉`);
    } catch (err: any) {
      console.error(err);
      triggerAlert(`فشل الرفع إلى Google Drive: ${err.message || 'خطأ غير معروف'}`);
    } finally {
      setGdriveLoadingOrderId(null);
    }
  };

  const handleBulkUploadReceiptsToGDrive = async () => {
    const token = localStorage.getItem('shipgate_gdrive_access_token');
    if (!token) {
      triggerAlert('يرجى الاتصال بحساب Google Drive أولاً من إعدادات النسخ الاحتياطي.');
      return;
    }

    const localReceiptOrders = orders.filter(o => o.receiptImage && o.receiptImage.startsWith('data:'));
    if (localReceiptOrders.length === 0) {
      triggerAlert('كافة إيصالات الطلبات مرفوعة بالفعل على Google Drive أو لا توجد إيصالات للرفع!');
      return;
    }

    setIsBulkUploading(true);
    setBulkUploadTotal(localReceiptOrders.length);
    setBulkUploadProgress(0);

    let successCount = 0;
    let failedCount = 0;

    try {
      const { uploadReceiptToDrive } = await import('../utils/googleDrive');
      let currentOrders = [...orders];

      for (let i = 0; i < localReceiptOrders.length; i++) {
        const order = localReceiptOrders[i];
        try {
          const result = await uploadReceiptToDrive(token, order.receiptImage, order.id, order.createdAt);
          currentOrders = currentOrders.map(o => o.id === order.id ? { ...o, receiptImage: result.webViewLink } : o);
          successCount++;
        } catch (err) {
          console.error(`Failed to upload receipt for order ${order.id}:`, err);
          failedCount++;
        }
        setBulkUploadProgress(i + 1);
      }

      setOrders(currentOrders);
      triggerAlert(`اكتملت العملية! تم رفع ${successCount} إيصال بنجاح إلى Google Drive. ${failedCount > 0 ? `فشل رفع ${failedCount} إيصال.` : ''}`);
    } catch (err: any) {
      console.error(err);
      triggerAlert(`حدث خطأ أثناء الرفع الجماعي: ${err.message}`);
    } finally {
      setIsBulkUploading(false);
    }
  };

  const handleConfirmOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmingOrder) return;
    if (!waybillNumInput.trim()) {
      triggerAlert('الرجاء كتابة رقم البوليصة.');
      return;
    }

    setIsConfirmingOrderLoading(true);
    let finalReceiptImage = '';

    const token = localStorage.getItem('shipgate_gdrive_access_token');
    if (token && confirmingOrder.receiptImage && confirmingOrder.receiptImage.startsWith('data:')) {
      try {
        const { uploadReceiptToDrive } = await import('../utils/googleDrive');
        const uploadResult = await uploadReceiptToDrive(token, confirmingOrder.receiptImage, confirmingOrder.id, confirmingOrder.createdAt);
        finalReceiptImage = uploadResult.webViewLink;
      } catch (err) {
        console.error('Auto-upload receipt to GDrive failed:', err);
      }
    }

    setOrders((prev) => 
      prev.map((ord) => 
        ord.id === confirmingOrder.id 
          ? {
              ...ord,
              status: 'confirmed',
              waybillNumber: waybillNumInput.trim(),
              waybillFile: waybillFileInputBase64 || undefined,
              ...(finalReceiptImage ? { receiptImage: finalReceiptImage } : {})
            }
          : ord
      )
    );

    const targetOrderId = confirmingOrder.id;
    setIsConfirmingOrderLoading(false);
    setConfirmingOrder(null);
    triggerAlert(`تم تأكيد الطلب ${targetOrderId} بنجاح وإصدار بوليصة شحن رقم (${waybillNumInput})!${finalReceiptImage ? ' وتم نقل إيصال الدفع تلقائياً إلى حساب Google Drive الخاص بك لحفظ المساحة والأمان ☁️' : ''}`);
  };

  const compressImage = (file: File, maxWidth = 1000, maxHeight = 1000, quality = 0.75): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(event.target?.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        };
        img.onerror = () => {
          resolve(event.target?.result as string);
        };
      };
      reader.onerror = (err) => {
        reject(err);
      };
    });
  };

  const compressLogoImage = (file: File, maxSize = 256): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (!result) {
          resolve('');
          return;
        }
        if (file.type === 'image/svg+xml' && file.size < 150 * 1024) {
          resolve(result);
          return;
        }
        const img = new Image();
        img.src = result;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > maxSize) {
              height = Math.round((height * maxSize) / width);
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width = Math.round((width * maxSize) / height);
              height = maxSize;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(result);
            return;
          }
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/png'));
        };
        img.onerror = () => resolve(result);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleWaybillDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setWaybillFileName(file.name);
      
      try {
        if (file.type.startsWith('image/')) {
          const compressed = await compressImage(file);
          setWaybillFileInputBase64(compressed);
        } else {
          const reader = new FileReader();
          reader.onload = (loadEvent) => {
            if (loadEvent.target?.result) {
              setWaybillFileInputBase64(loadEvent.target.result as string);
            }
          };
          reader.readAsDataURL(file);
        }
      } catch (err) {
        console.error('Error compressing waybill image:', err);
        // Fallback
        const reader = new FileReader();
        reader.onload = (loadEvent) => {
          if (loadEvent.target?.result) {
            setWaybillFileInputBase64(loadEvent.target.result as string);
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const deleteOrder = (id: string) => {
    triggerConfirm(
      'حذف الطلب نهائياً',
      `هل أنت متأكد من رغبتك في حذف وإزالة الطلب رقم ${id} نهائياً من سجل النظام؟ لا يمكن التراجع عن هذا الإجراء.`,
      () => {
        setOrders(prev => prev.filter(o => o.id !== id));
        triggerAlert(`تم حذف وإزالة الطلب رقم ${id} بنجاح!`);
      },
      true
    );
  };

   // 3. Dynamic Edit Order Details (تأكيد الطلب وتعديل عليها في حال يحتاج التعديل)
  const handleOpenEditOrder = (order: ShippingOrder) => {
    setEditingOrder(order);
    setEditOrderRecipient(order.recipientName);
    setEditOrderPhone(order.recipientPhone);
    setEditOrderAddress(order.recipientAddress);
    setEditOrderSenderName(order.senderName || '');
    setEditOrderSenderPhone(order.senderPhone || '');
    setEditOrderSenderAddress(order.senderAddress || '');
    setEditOrderPrice(order.price);
    setEditOrderStatus(order.status);
    setEditOrderWaybillNum(order.waybillNumber || '');
    setEditOrderFromCountry(order.fromCountry || 'SA');
    setEditOrderToCountry(order.toCountry || 'SA');
    setEditOrderShipmentContent(order.shipmentContent || '');
    setEditOrderItemsCost(order.itemsCost !== undefined && order.itemsCost !== null ? order.itemsCost : '');
  };

  const handleSaveOrderEditing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrder) return;

    setOrders(prev =>
      prev.map(ord =>
        ord.id === editingOrder.id
          ? {
              ...ord,
              recipientName: editOrderRecipient.trim(),
              recipientPhone: editOrderPhone.trim(),
              recipientAddress: editOrderAddress.trim(),
              senderName: editOrderSenderName.trim() || undefined,
              senderPhone: editOrderSenderPhone.trim() || undefined,
              senderAddress: editOrderSenderAddress.trim() || undefined,
              price: editOrderPrice,
              status: editOrderStatus,
              waybillNumber: editOrderWaybillNum.trim() || undefined,
              fromCountry: editOrderFromCountry,
              toCountry: editOrderToCountry,
              shipmentContent: editOrderShipmentContent.trim() || undefined,
              itemsCost: editOrderItemsCost !== '' ? Number(editOrderItemsCost) : undefined,
            }
          : ord
      )
    );

    const targetOrderId = editingOrder.id;
    setEditingOrder(null);
    triggerAlert(`تم حفظ التعديلات على الطلب ${targetOrderId} بنجاح!`);
  };

  const cancelOrderPayment = (order: ShippingOrder) => {
    triggerConfirm(
      'رفض وإلغاء الطلب',
      `هل أنت متأكد من رغبتك في إلغاء وتجميد الطلب رقم ${order.id} ورفض الحوالة؟`,
      () => {
        setOrders(prev =>
          prev.map(ord =>
            ord.id === order.id ? { ...ord, status: 'cancelled' } : ord
          )
        );
        triggerAlert(`تم إلغاء الطلب رقم ${order.id} بنجاح!`);
      },
      true
    );
  };

  // ================= ZONE-TO-ZONE MANAGEMENT HELPERS =================
  const startEditZoneRate = (zr: ZoneRate) => {
    setEditingZoneRateId(zr.id);
    setEditZonePrice(zr.price);
    setEditZoneWeightLimit(zr.weightLimit);
    setEditZoneDays(zr.estimatedDays);
  };

  const saveEditZoneRate = (id: string) => {
    setZoneRates((prev) =>
      prev.map((zr) =>
        zr.id === id
          ? {
              ...zr,
              price: editZonePrice,
              weightLimit: editZoneWeightLimit,
              estimatedDays: editZoneDays.trim(),
            }
          : zr
      )
    );
    setEditingZoneRateId(null);
  };

  const deleteZoneRate = (id: string) => {
    if (confirm('هل أنت متأكد من حذف سعر شريحة الوزن للزون هذا؟')) {
      setZoneRates((prev) => prev.filter((zr) => zr.id !== id));
    }
  };

  const handleCreateZoneRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bracketFromZone.trim() || !bracketToZone.trim()) {
      alert('الرجاء التأكد من كتابة أرقام زون المنشأ وزون الوجهة.');
      return;
    }

    const newBracketRule: ZoneRate = {
      id: `zr_custom_${Date.now()}`,
      fromZone: bracketFromZone.trim(),
      toZone: bracketToZone.trim(),
      carrier: bracketCarrier,
      weightLimit: bracketWeight,
      price: bracketPrice,
      estimatedDays: bracketDays,
    };

    setZoneRates((prev) => [newBracketRule, ...prev]);
    setShowBracketCreateForm(false);
    alert('تمت إضافة شريحة التسعير اليدوية للزونات بنجاح!');
  };

  const handleCountryZonesUploadTrigger = () => {
    countryZonesFileInputRef.current?.click();
  };

  const handleCountryZonesFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        const text = loadEvent.target?.result as string;
        try {
          const parsed = parseCsvToCountryZones(text);
          if (parsed.length === 0) {
            alert('الملف فارغ أو لا يحتوي على تنسيق صالح لترميز زونات الدول (CountryCode,Zone).');
            return;
          }
          setCountryZones(parsed);
          alert(`تم بنجاح ربط واستيراد ${parsed.length} زونات دولة جديدة من ملف الإكسل!`);
        } catch (err: any) {
          alert(`فشل التحليل للملف: ${err.message}`);
        }
      };
      reader.readAsText(file, 'UTF-8');
      e.target.value = '';
    }
  };

  const handleZoneRatesUploadTrigger = () => {
    zoneRatesFileInputRef.current?.click();
  };

  const handleZoneRatesFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        const text = loadEvent.target?.result as string;
        try {
          const parsed = parseCsvToZoneRates(text);
          if (parsed.length === 0) {
            alert('الملف فارغ أو لا يحتوي على تنسيق صالح لأسعار الزونات والأوزان.');
            return;
          }
          setZoneRates(parsed);
          alert(`تم بنجاح تحديث وتغذية ${parsed.length} تعرفة أوزان وزونات جديدة في النظام للحسابات!`);
        } catch (err: any) {
          alert(`فشل التحليل للملف: ${err.message}`);
        }
      };
      reader.readAsText(file, 'UTF-8');
      e.target.value = '';
    }
  };

  const downloadCountryZonesTemplate = () => {
    const csvContent = exportCountryZonesToCsv(countryZones);
    const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'shipgate_country_zones_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadZoneRatesTemplate = () => {
    const csvContent = exportZoneRatesToCsv(zoneRates);
    const blob = new Blob([`\ufeff${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'shipgate_zone_rates_template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const updateIndividualCountryZone = (code: string, zoneNum: string) => {
    setCountryZones((prev) => {
      const exists = prev.some((x) => x.countryCode === code);
      if (exists) {
        return prev.map((x) => (x.countryCode === code ? { ...x, zone: zoneNum } : x));
      } else {
        return [...prev, { countryCode: code, zone: zoneNum }];
      }
    });
  };


  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm" dir="rtl">
      {/* CMS main title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5 mb-6">
        <div>
          <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
            <Database className="h-6 w-6 text-[#163A6E]" />
            <span>لوحة الإدارة والتحكم الشاملة (CMS)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            إدارة مسارات أسعار شركات الشحن بشكل مستقل، ومراجعة ومعاينة إيصالات التحويل البنكي وتأكيد الطلبات وإصدار البوليصات وتعديلها.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            title="تحديث كلمة المرور لحساب المدير العام الرئيسي"
            onClick={() => {
              setActiveTab('users');
              setSelectedUserEmail(null);
              setAdminChangeTargetEmail('shipgate2020@gmail.com');
              setTimeout(() => {
                const el = document.getElementById('admin-password-section-anchor');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
              }, 120);
            }}
            className="rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 px-4 py-2 text-xs font-black flex items-center gap-1.5 transition cursor-pointer"
          >
            <Key className="h-4 w-4 text-indigo-600" />
            <span>تغيير كلمة مرور الإدارة 🔑</span>
          </button>
        </div>
      </div>

      {/* ================= NEW UNIFIED HORIZONTAL TOP NAVIGATION HUB ================= */}
      <div className="bg-slate-50 border border-slate-200/70 rounded-2xl p-5 mb-6 space-y-5" dir="rtl">
        {/* Search & Header Row */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-blue-700 to-[#163A6E] text-white rounded-xl p-2.5 shadow-md">
              <Database className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-800">أقسام لوحة التحكم والـ CMS</h3>
              <p className="text-[10px] text-slate-400 font-bold">حدد القسم المطلوب أو ابحث بكلمات مفتاحية للوصول السريع</p>
            </div>
          </div>

          {/* Interactive Search Bar */}
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="ابحث عن أقسام (مثال: أسعار، تتبع، عملاء، كوبونات)..."
              value={tabSearchQuery}
              onChange={(e) => setTabSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-9 pl-8 text-xs font-bold text-slate-700 placeholder-slate-400 focus:border-[#163A6E] focus:outline-none focus:ring-1 focus:ring-[#163A6E] transition shadow-xs"
              dir="rtl"
            />
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
            {tabSearchQuery && (
              <button
                type="button"
                onClick={() => setTabSearchQuery('')}
                className="absolute left-3 top-2.5 text-slate-400 hover:text-slate-600 transition"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Grouped Visual Navigation Hub Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Group 1: الطلبات والمعاملات */}
          {(shouldShowTab('orders') || shouldShowTab('shipments') || shouldShowTab('analytics')) && (
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between space-y-3 hover:border-blue-200 transition duration-200">
              <span className="block text-[10px] text-[#163A6E] bg-blue-50/70 border border-blue-100/50 px-2 py-0.5 rounded-lg font-extrabold w-max">
                📦 العمليات والطلبات
              </span>
              <div className="space-y-1.5 flex-1 flex flex-col justify-end">
                {shouldShowTab('analytics') && (
                  <button
                    id="tab-analytics-btn"
                    type="button"
                    onClick={() => { setActiveTab('analytics'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'analytics'
                        ? 'bg-gradient-to-r from-blue-700 to-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                      <span>تحليلات ذكاء الأعمال والتقارير</span>
                    </div>
                    <span className="text-[7.5px] bg-indigo-50 text-indigo-700 px-1 py-0.5 rounded border border-indigo-100 font-bold">جديد BI</span>
                  </button>
                )}

                {shouldShowTab('orders') && (
                  <button
                    id="tab-orders-btn"
                    type="button"
                    onClick={() => { setActiveTab('orders'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'orders'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 shrink-0" />
                      <span>طلبات الشحن والتحصيل</span>
                    </div>
                    {orders.length > 0 && (
                      <span className={`rounded-md px-1.5 py-0.5 text-[8px] font-sans font-black ${activeTab === 'orders' ? 'bg-white text-[#163A6E]' : 'bg-slate-200 text-slate-700'}`}>
                        {orders.length}
                      </span>
                    )}
                  </button>
                )}

                {shouldShowTab('shipments') && (
                  <button
                    id="tab-shipments-btn"
                    type="button"
                    onClick={() => { setActiveTab('shipments'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'shipments'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <History className="h-3.5 w-3.5 shrink-0" />
                      <span>سجل استعلامات التتبع</span>
                    </div>
                    {savedShipments.length > 0 && (
                      <span className={`rounded-md px-1.5 py-0.5 text-[8px] font-sans font-black ${activeTab === 'shipments' ? 'bg-white text-[#163A6E]' : 'bg-slate-200 text-slate-700'}`}>
                        {savedShipments.length}
                      </span>
                    )}
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Group 2: التسعير والتكاليف */}
          {(shouldShowTab('rates') || shouldShowTab('zones') || shouldShowTab('margins')) && (
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between space-y-3 hover:border-emerald-200 transition duration-200">
              <span className="block text-[10px] text-emerald-700 bg-emerald-50/70 border border-emerald-100/50 px-2 py-0.5 rounded-lg font-extrabold w-max">
                💰 التسعير وتكاليف الشحن
              </span>
              <div className="space-y-1.5 flex-1 flex flex-col justify-end">
                {shouldShowTab('rates') && (
                  <button
                    id="tab-rates-btn"
                    type="button"
                    onClick={() => { setActiveTab('rates'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'rates'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" />
                      <span>تسعير شركات الشحن (CSV)</span>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 text-[8px] px-1 rounded font-bold">نشط</span>
                  </button>
                )}

                {shouldShowTab('zones') && (
                  <button
                    id="tab-zones-btn"
                    type="button"
                    onClick={() => { setActiveTab('zones'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'zones'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Scale className="h-3.5 w-3.5 shrink-0" />
                      <span>زونات وأوزان الدول</span>
                    </div>
                  </button>
                )}

                {shouldShowTab('margins') && (
                  <button
                    id="tab-margins-btn"
                    type="button"
                    onClick={() => { setActiveTab('margins'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'margins'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <TrendingUp className="h-3.5 w-3.5 shrink-0" />
                      <span>هوامش الأرباح الإضافية</span>
                    </div>
                    <span className={`text-[8px] font-sans font-black ${activeTab === 'margins' ? 'text-blue-100' : 'text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full'}`}>
                      +{profitMargin}%
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Group 3: الشركاء والعملاء */}
          {(shouldShowTab('carriers') || shouldShowTab('users') || shouldShowTab('coupons')) && (
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between space-y-3 hover:border-indigo-200 transition duration-200">
              <span className="block text-[10px] text-indigo-700 bg-indigo-50/70 border border-indigo-100/50 px-2 py-0.5 rounded-lg font-extrabold w-max">
                🤝 الناقلون والعملاء
              </span>
              <div className="space-y-1.5 flex-1 flex flex-col justify-end">
                {shouldShowTab('carriers') && (
                  <button
                    id="tab-carriers-btn"
                    type="button"
                    onClick={() => { setActiveTab('carriers'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'carriers'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Truck className="h-3.5 w-3.5 shrink-0" />
                      <span>شركات الشحن والشركاء</span>
                    </div>
                    <span className={`rounded-md px-1.5 py-0.5 text-[8px] font-sans font-black ${activeTab === 'carriers' ? 'bg-white text-blue-600' : 'bg-slate-200 text-slate-700'}`}>
                      {carriers.filter(c => c.id !== 'oto').length}
                    </span>
                  </button>
                )}

                {shouldShowTab('users') && (
                  <button
                    id="tab-users-btn"
                    type="button"
                    onClick={() => { setActiveTab('users'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'users'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 shrink-0" />
                      <span>إدارة الحسابات والعملاء</span>
                    </div>
                    <span className={`rounded-md px-1.5 py-0.5 text-[8px] font-sans font-black ${activeTab === 'users' ? 'bg-white text-blue-600' : 'bg-slate-200 text-slate-700'}`}>
                      {userAccounts.length}
                    </span>
                  </button>
                )}

                {shouldShowTab('coupons') && (
                  <button
                    id="tab-coupons-btn"
                    type="button"
                    onClick={() => { setActiveTab('coupons'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'coupons'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Ticket className="h-3.5 w-3.5 shrink-0" />
                      <span>كوبونات وأكواد الخصم</span>
                    </div>
                    <span className={`rounded-md px-1.5 py-0.5 text-[8px] font-sans font-black ${activeTab === 'coupons' ? 'bg-white text-blue-600' : 'bg-slate-200 text-slate-700'}`}>
                      {couponsList.length}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Group 4: البوابات والإعدادات */}
          {(shouldShowTab('oto-settings') || shouldShowTab('display-settings') || shouldShowTab('payments')) && (
            <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs flex flex-col justify-between space-y-3 hover:border-amber-200 transition duration-200">
              <span className="block text-[10px] text-amber-700 bg-amber-50/70 border border-amber-100/50 px-2 py-0.5 rounded-lg font-extrabold w-max">
                ⚙️ مظهر وإعدادات المنصة
              </span>
              <div className="space-y-1.5 flex-1 flex flex-col justify-end">
                {shouldShowTab('oto-settings') && (
                  <button
                    id="tab-oto-settings-btn"
                    type="button"
                    onClick={() => { setActiveTab('oto-settings'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'oto-settings'
                        ? 'bg-rose-600 text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Power className="h-3.5 w-3.5 shrink-0" />
                      <span>الشحن الداخلي</span>
                    </div>
                    <span className={`text-[7px] font-sans font-black px-1.5 py-0.5 rounded-md ${activeTab === 'oto-settings' ? 'bg-white text-rose-700' : otoEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-150 text-slate-500'}`}>
                      {otoEnabled ? 'نشط' : 'معطل'}
                    </span>
                  </button>
                )}

                {shouldShowTab('display-settings') && (
                  <button
                    id="tab-display-settings-btn"
                    type="button"
                    onClick={() => { setActiveTab('display-settings'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'display-settings'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      <span>تخصيص مظهر الموقع والواجهة</span>
                    </div>
                  </button>
                )}

                {shouldShowTab('payments') && (
                  <button
                    id="tab-payments-btn"
                    type="button"
                    onClick={() => { setActiveTab('payments'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-lg px-2.5 py-1.5 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'payments'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 bg-slate-50/50 hover:bg-slate-100 border border-slate-150/40'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <CreditCard className="h-3.5 w-3.5 shrink-0" />
                      <span>خيارات الدفع والنسخ الاحتياطي</span>
                    </div>
                  </button>
                )}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Main CMS Full-Width Layout */}
      <div className="w-full space-y-6">
        
        {/* Hidden Sidebar - Replaced by premium top navigation header */}
        <aside className="hidden">
          <div className="bg-slate-50/50 rounded-2xl p-4 border border-slate-100/80 sticky top-6 space-y-5">
            <div className="border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-full bg-blue-50 text-[#163A6E] border border-blue-100 flex items-center justify-center font-black text-sm">
                  👑
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400 font-bold">بوابة التحكم</span>
                  <span className="text-xs font-black text-slate-800">المدير العام للمنصة</span>
                </div>
              </div>

              {/* Dynamic Settings Search Input */}
              <div className="relative mt-3">
                <input
                  type="text"
                  placeholder="البحث عن إعداد أو قسم..."
                  value={tabSearchQuery}
                  onChange={(e) => setTabSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-1.5 pr-8 pl-3 text-[11px] font-bold text-slate-700 placeholder-slate-400 focus:border-[#163A6E] focus:outline-none focus:ring-1 focus:ring-[#163A6E]"
                  dir="rtl"
                />
                <Search className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
                {tabSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setTabSearchQuery('')}
                    className="absolute left-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Group 1 */}
            {(shouldShowTab('orders') || shouldShowTab('shipments') || shouldShowTab('analytics')) && (
              <div className="space-y-1.5">
                <span className="block text-[9px] text-slate-400 font-extrabold tracking-wider px-2 uppercase">إدارة الطلبات والمعاملات</span>
                
                {shouldShowTab('analytics') && (
                  <button
                    id="tab-analytics-sidebar-btn"
                    type="button"
                    onClick={() => { setActiveTab('analytics'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'analytics'
                        ? 'bg-gradient-to-r from-blue-700 to-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 shrink-0 text-indigo-500" />
                      <span>تحليلات ذكاء الأعمال (BI)</span>
                    </div>
                    <span className="text-[7.5px] bg-indigo-100 text-indigo-800 px-1 py-0.5 rounded border border-indigo-200 font-black">جديد</span>
                  </button>
                )}

                {shouldShowTab('orders') && (
                  <button
                    id="tab-orders-btn"
                    type="button"
                    onClick={() => { setActiveTab('orders'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'orders'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0" />
                      <span>طلبات الشحن والتحصيل</span>
                    </div>
                    {orders.length > 0 && (
                      <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${activeTab === 'orders' ? 'bg-white text-[#163A6E]' : 'bg-slate-200 text-slate-700'}`}>
                        {orders.length}
                      </span>
                    )}
                  </button>
                )}

                {shouldShowTab('shipments') && (
                  <button
                    id="tab-shipments-btn"
                    type="button"
                    onClick={() => { setActiveTab('shipments'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'shipments'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <History className="h-4 w-4 shrink-0" />
                      <span>سجل استعلامات التتبع</span>
                    </div>
                    {savedShipments.length > 0 && (
                      <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${activeTab === 'shipments' ? 'bg-white text-[#163A6E]' : 'bg-slate-200 text-slate-700'}`}>
                        {savedShipments.length}
                      </span>
                    )}
                  </button>
                )}
              </div>
            )}

            {/* Category Group 2 */}
            {(shouldShowTab('rates') || shouldShowTab('zones') || shouldShowTab('margins')) && (
              <div className="space-y-1.5">
                <span className="block text-[9px] text-slate-400 font-extrabold tracking-wider px-2 uppercase">التسعير وتكاليف الشحن</span>
                
                {shouldShowTab('rates') && (
                  <button
                    id="tab-rates-btn"
                    type="button"
                    onClick={() => { setActiveTab('rates'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'rates'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="h-4 w-4 shrink-0" />
                      <span>تسعير شركات الشحن (CSV)</span>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 text-[8px] px-1 rounded font-bold">نشط</span>
                  </button>
                )}

                {shouldShowTab('zones') && (
                  <button
                    id="tab-zones-btn"
                    type="button"
                    onClick={() => { setActiveTab('zones'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'zones'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Scale className="h-4 w-4 shrink-0" />
                      <span>زونات وأوزان الدول</span>
                    </div>
                  </button>
                )}

                {shouldShowTab('margins') && (
                  <button
                    id="tab-margins-btn"
                    type="button"
                    onClick={() => { setActiveTab('margins'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'margins'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 shrink-0" />
                      <span>هوامش الأرباح الإضافية</span>
                    </div>
                    <span className={`text-[9px] font-sans font-black ${activeTab === 'margins' ? 'text-blue-100' : 'text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full'}`}>
                      +{profitMargin}%
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Category Group 3 */}
            {(shouldShowTab('carriers') || shouldShowTab('oto-settings')) && (
              <div className="space-y-1.5">
                <span className="block text-[9px] text-slate-400 font-extrabold tracking-wider px-2 uppercase">الشركاء والربط الإلكتروني</span>

                {shouldShowTab('carriers') && (
                  <button
                    id="tab-carriers-btn"
                    type="button"
                    onClick={() => { setActiveTab('carriers'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'carriers'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4 shrink-0" />
                      <span>شركات الشحن والشركاء</span>
                    </div>
                    <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${activeTab === 'carriers' ? 'bg-white text-blue-600' : 'bg-slate-200 text-slate-700'}`}>
                      {carriers.filter(c => c.id !== 'oto').length}
                    </span>
                  </button>
                )}

                {shouldShowTab('oto-settings') && (
                  <button
                    id="tab-oto-settings-btn"
                    type="button"
                    onClick={() => { setActiveTab('oto-settings'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'oto-settings'
                        ? 'bg-rose-600 text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Power className="h-4 w-4 shrink-0" />
                      <span>إعدادات تكامل OTO Gateway</span>
                    </div>
                    <span className={`text-[8px] font-bold px-1 rounded ${otoEnabled ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-150 text-slate-500'}`}>
                      {otoEnabled ? 'نشط' : 'معطل'}
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Category Group 4 */}
            {(shouldShowTab('users') || shouldShowTab('coupons')) && (
              <div className="space-y-1.5">
                <span className="block text-[9px] text-slate-400 font-extrabold tracking-wider px-2 uppercase">العملاء والترويج</span>

                {shouldShowTab('users') && (
                  <button
                    id="tab-users-btn"
                    type="button"
                    onClick={() => { setActiveTab('users'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'users'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 shrink-0" />
                      <span>إدارة الحسابات والعملاء</span>
                    </div>
                    <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${activeTab === 'users' ? 'bg-white text-blue-600' : 'bg-slate-200 text-slate-700'}`}>
                      {userAccounts.length}
                    </span>
                  </button>
                )}

                {shouldShowTab('coupons') && (
                  <button
                    id="tab-coupons-btn"
                    type="button"
                    onClick={() => { setActiveTab('coupons'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'coupons'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Ticket className="h-4 w-4 shrink-0" />
                      <span>كوبونات وأكواد الخصم</span>
                    </div>
                    <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${activeTab === 'coupons' ? 'bg-white text-blue-600' : 'bg-slate-200 text-slate-700'}`}>
                      {couponsList.length}
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Category Group 5 */}
            {(shouldShowTab('display-settings') || shouldShowTab('payments')) && (
              <div className="space-y-1.5">
                <span className="block text-[9px] text-slate-400 font-extrabold tracking-wider px-2 uppercase">مظهر النظام والمالية</span>

                {shouldShowTab('display-settings') && (
                  <button
                    id="tab-display-settings-btn"
                    type="button"
                    onClick={() => { setActiveTab('display-settings'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'display-settings'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 shrink-0" />
                      <span>تخصيص مظهر الموقع والواجهة</span>
                    </div>
                  </button>
                )}

                {shouldShowTab('payments') && (
                  <button
                    id="tab-payments-btn"
                    type="button"
                    onClick={() => { setActiveTab('payments'); setUploadStatus(null); }}
                    className={`w-full text-right rounded-xl px-3 py-2 text-xs font-bold flex items-center justify-between transition cursor-pointer ${
                      activeTab === 'payments'
                        ? 'bg-[#163A6E] text-white shadow-sm font-black'
                        : 'text-slate-600 hover:bg-slate-100/80 font-bold'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 shrink-0" />
                      <span>خيارات الدفع والنسخ الاحتياطي</span>
                    </div>
                  </button>
                )}
              </div>
            )}

            {/* Interactive Real-Time Stats Block */}
            <div className="border-t border-slate-200 pt-4 mt-2">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1">
                <Database className="h-3 w-3 text-slate-400" />
                <span>مؤشرات الأداء والنظام الفوري</span>
              </h4>
              <div className="grid grid-cols-2 gap-2 text-right">
                <div className="bg-white p-2.5 rounded-xl border border-slate-100 shadow-sm">
                  <span className="block text-[9px] text-slate-400 font-bold">إجمالي العملاء</span>
                  <span className="text-sm font-black text-slate-800 font-sans">{userAccounts.length}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-100 shadow-sm relative">
                  <span className="block text-[9px] text-slate-400 font-bold">الطلبات المعلقة</span>
                  <span className="text-sm font-black text-red-600 font-sans">
                    {orders.filter(o => o.status === 'pending').length}
                  </span>
                  {orders.filter(o => o.status === 'pending').length > 0 && (
                    <span className="absolute top-2 left-2 flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
                    </span>
                  )}
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-100 shadow-sm">
                  <span className="block text-[9px] text-slate-400 font-bold">شركات شحن نشطة</span>
                  <span className="text-sm font-black text-indigo-700 font-sans">{carriers.filter(c => c.id !== 'oto').length}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-slate-100 shadow-sm">
                  <span className="block text-[9px] text-slate-400 font-bold">الربط الإلكتروني</span>
                  <span className={`text-[9px] font-black ${otoEnabled ? 'text-emerald-600' : 'text-slate-400'}`}>
                    {otoEnabled ? 'متصل ⚡' : 'غير متصل'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </aside>

        {/* LEFT COLUMN: Main CMS panel view (Full-Width layout for tabular data) */}
        <main className="w-full bg-slate-50/20 rounded-2xl p-4 lg:p-6 border border-slate-100/70 min-h-[600px] space-y-6">
          
          {/* INTERACTIVE BENTO STATS HEADER */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none mb-6">
            {/* Stat Card 1: Total Customers */}
            <div 
              onClick={() => { setActiveTab('users'); setSelectedUserEmail(null); }}
              className="bg-white hover:bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-xs transition duration-200 cursor-pointer group flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-slate-400 font-bold group-hover:text-blue-600 transition">إجمالي العملاء</span>
                <Globe className="h-4 w-4 text-blue-500 group-hover:scale-110 transition duration-200" />
              </div>
              <div>
                <span className="text-xl font-black text-slate-800 font-sans tracking-tight">{userAccounts.length}</span>
                <span className="block text-[9px] text-slate-400 font-medium mt-1">تعديل الحسابات وكلمات المرور</span>
              </div>
            </div>

            {/* Stat Card 2: Pending Orders */}
            <div 
              onClick={() => { setActiveTab('orders'); setOrderFilterStatus('pending'); }}
              className="bg-white hover:bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-xs transition duration-200 cursor-pointer group flex flex-col justify-between relative overflow-hidden"
            >
              {orders.filter(o => o.status === 'pending').length > 0 && (
                <div className="absolute top-0 right-0 h-1 w-full bg-red-500" />
              )}
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-slate-400 font-bold group-hover:text-red-600 transition">الطلبات المعلقة</span>
                <Clock className="h-4 w-4 text-red-500 group-hover:scale-110 transition duration-200" />
              </div>
              <div>
                <span className="text-xl font-black text-slate-800 font-sans tracking-tight">
                  {orders.filter(o => o.status === 'pending').length}
                </span>
                <span className="block text-[9px] text-slate-400 font-medium mt-1">اضغط لتدقيق الحوالات الفورية</span>
              </div>
            </div>

            {/* Stat Card 3: Active Carriers */}
            <div 
              onClick={() => { setActiveTab('carriers'); }}
              className="bg-white hover:bg-slate-50 p-4 rounded-2xl border border-slate-100 shadow-xs transition duration-200 cursor-pointer group flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-slate-400 font-bold group-hover:text-indigo-600 transition">شركات الشحن الشريكة</span>
                <Truck className="h-4 w-4 text-indigo-500 group-hover:scale-110 transition duration-200" />
              </div>
              <div>
                <span className="text-xl font-black text-slate-800 font-sans tracking-tight">
                  {carriers.filter(c => c.id !== 'oto').length}
                </span>
                <span className="block text-[9px] text-slate-400 font-medium mt-1">إدارة مسارات وناقلي الشحن النشطين</span>
              </div>
            </div>

            {/* Stat Card 4: OTO Integration */}
            <div 
              onClick={() => { setActiveTab('oto-settings'); }}
              className={`p-4 rounded-2xl border shadow-xs transition duration-200 cursor-pointer group flex flex-col justify-between ${
                otoEnabled 
                  ? 'bg-emerald-50/20 border-emerald-100 hover:bg-emerald-50/30' 
                  : 'bg-white border-slate-100 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-slate-400 font-bold">بوابة أوتو OTO</span>
                <Power className={`h-4 w-4 group-hover:scale-110 transition duration-200 ${otoEnabled ? 'text-emerald-500' : 'text-slate-400'}`} />
              </div>
              <div>
                <span className={`text-xs font-black ${otoEnabled ? 'text-emerald-700' : 'text-slate-500'}`}>
                  {otoEnabled ? '⚡ متصل ونشط' : '🔌 غير متصل'}
                </span>
                <span className="block text-[9px] text-slate-400 font-medium mt-1">إعدادات التكامل والربط الفوري للمنافذ</span>
              </div>
            </div>
          </div>

          {activeTab === 'analytics' ? (
            /* BUSINESS INTELLIGENCE & ANALYTICS DASHBOARD */
            <AdminAnalyticsTabContent
              orders={orders}
              carriers={carriers}
              userAccounts={userAccounts}
              savedShipments={savedShipments}
            />
          ) : activeTab === 'rates' ? (
        /* RATES & CSV MANAGEMENT SUB-TAB */
        <div className="space-y-6">
          <div className="rounded-xl border border-blue-50 bg-blue-50/20 p-4 space-y-2">
            <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
              <FileSpreadsheet className="h-4.5 w-4.5 text-emerald-600" />
              <span>إدارة ملفات الإكسل (CSV) المحدثة لكل شركة شحن على حدة</span>
            </h4>
            <p className="text-[11px] text-slate-500 leading-normal">
              ارفع ملف التسعير لكل شركة شحن بشكل منفصل. تحديث ملف إحدى الشركات يستبدل فقط مسارات تلك الشركة في الحسابات، مما يمنع حدوث تداخلات في جداول التسعير.
            </p>
            
            <div className="flex gap-2.5 pt-1">
              <button
                id="export-csv-btn"
                type="button"
                onClick={triggerCsvExport}
                className="rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-150 py-1.5 px-3.5 text-xs font-bold flex items-center gap-1.5 transition"
              >
                <Download className="h-3.5 w-3.5" />
                <span>إجازة وتصدير ملف الأسعار الحالي (CSV)</span>
              </button>
              
              <button
                id="reset-rates-btn"
                type="button"
                onClick={resetToFactoryDefaults}
                className="rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-650 py-1.5 px-3 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>إعادة ضبط المصنع</span>
              </button>
            </div>
          </div>

          {/* Dynamic Columns for Per-Company Spreadsheets */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {carriers.filter(c => c.id !== 'oto').map((carrier) => {
              const mainColor = carrier.color.startsWith('#') ? carrier.color : '#1e3a8a';
              return (
                <div
                  key={`upload-card-${carrier.id}`}
                  className="rounded-xl border p-4 space-y-2.5 hover:shadow-md transition duration-150 flex flex-col justify-between"
                  style={{
                    borderColor: carrier.color.startsWith('#') ? `${carrier.color}30` : '#e2e8f0',
                    backgroundColor: carrier.color.startsWith('#') ? `${carrier.color}03` : '#f8fafc03',
                  }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span
                        className="text-[10px] font-bold uppercase px-2 py-0.5 rounded border text-white"
                        style={{
                          backgroundColor: mainColor,
                          borderColor: `${mainColor}40`,
                        }}
                      >
                        {carrier.id}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold">
                        {carrier.isCustom ? 'شراكة إضافية' : 'شريك افتراضي'}
                      </span>
                    </div>
                    <h5 className="text-xs font-bold text-slate-800">تحديث جداول أسعار {carrier.name}</h5>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      ارفع ملف CSV لتسعيرات {carrier.name} ومساراتها. سيتم تصفية مسارات الناقل واستبدالها بالبيانات الجديدة.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => triggerCarrierFileInput(carrier.id)}
                    className="w-full rounded-lg text-white font-bold py-2 text-[10px] text-center transition flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: mainColor }}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>رفع ملف {carrier.id}.csv</span>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Hidden unified file input that acts conditionally for company */}
          <input
            ref={carrierFileInputRef}
            type="file"
            accept=".csv,text/csv,text/plain"
            onChange={handleCarrierFileChange}
            className="hidden"
          />

          {uploadStatus && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`rounded-xl p-4 text-xs font-bold border ${
                uploadStatus.type === 'done'
                  ? 'border-emerald-100 bg-emerald-50 text-emerald-800'
                  : 'border-red-100 bg-red-50 text-red-800'
              }`}
            >
              {uploadStatus.msg}
            </motion.div>
          )}

          {/* Manual rate creator trigger & Search list */}
          <div className="border-t border-slate-100 pt-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="flex flex-wrap items-center gap-2 flex-1">
                <Search className="h-4 w-4 text-slate-400 shrink-0" />
                
                <select
                  id="filter-from-select"
                  value={searchFrom}
                  onChange={(e) => setSearchFrom(e.target.value)}
                  className="rounded-lg border border-slate-250 bg-white p-1.5 text-xs text-slate-700"
                >
                  <option value="">بلد المنشأ (الكل)</option>
                  {panelCountries.map((c) => (
                    <option key={`filter-from-${c.code}`} value={c.code}>
                      {c.flag} {c.nameAr}
                    </option>
                  ))}
                </select>

                <select
                  id="filter-to-select"
                  value={searchTo}
                  onChange={(e) => setSearchTo(e.target.value)}
                  className="rounded-lg border border-slate-250 bg-white p-1.5 text-xs text-slate-700"
                >
                  <option value="">بلد الوجهة (الكل)</option>
                  {panelCountries.map((c) => (
                    <option key={`filter-to-${c.code}`} value={c.code}>
                      {c.flag} {c.nameAr}
                    </option>
                  ))}
                </select>

                <select
                  id="filter-carrier-select"
                  value={searchCarrier}
                  onChange={(e) => setSearchCarrier(e.target.value)}
                  className="rounded-lg border border-slate-250 bg-white p-1.5 text-xs text-slate-700"
                >
                  <option value="">شركة الشحن (الكل)</option>
                  {carriers.map((c) => (
                    <option key={`filter-carrier-opt-${c.id}`} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                id="show-create-form-btn"
                type="button"
                onClick={() => setShowCreateForm(!showCreateForm)}
                className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white py-1.5 px-4 text-xs font-bold flex items-center gap-1"
              >
                <Plus className="h-4 w-4" />
                <span>إضافة مسار تسعير يدوي</span>
              </button>
            </div>

            {showCreateForm && (
              <form onSubmit={handleCreateRate} className="rounded-xl border border-blue-100 bg-blue-50/20 p-5 space-y-4">
                <h4 className="text-xs font-bold text-blue-800">إدخال سعر شحن تفصيلي جديد</h4>
                <div className="grid grid-cols-2 gap-4 md:grid-cols-6 items-end">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">المنشأ</label>
                    <select
                      value={newFromCountry}
                      onChange={(e) => setNewFromCountry(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-800"
                    >
                      {panelCountries.map((c) => (
                        <option key={`new-from-${c.code}`} value={c.code}>
                          {c.flag} {c.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">الوجهة</label>
                    <select
                      value={newToCountry}
                      onChange={(e) => setNewToCountry(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-800"
                    >
                      {panelCountries.map((c) => (
                        <option key={`new-to-${c.code}`} value={c.code}>
                          {c.flag} {c.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">الناقل</label>
                    <select
                      value={newCarrier}
                      onChange={(e) => setNewCarrier(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-800"
                    >
                      {carriers.map((c) => (
                        <option key={`newrate-carrier-opt-${c.id}`} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">أساسي (أول كجم)</label>
                    <input
                      type="number"
                      value={newBasePrice}
                      onChange={(e) => setNewBasePrice(parseInt(e.target.value) || 0)}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-mono text-center text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">الزائد (لكل كجم)</label>
                    <input
                      type="number"
                      value={newPricePerKg}
                      onChange={(e) => setNewPricePerKg(parseInt(e.target.value) || 0)}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs font-mono text-center text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1">المدة التقريبية</label>
                    <input
                      type="text"
                      value={newDays}
                      onChange={(e) => setNewDays(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs text-slate-850 font-bold"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-xs text-slate-500 hover:bg-slate-50 transition"
                  >
                    إلغاء التراجع
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 text-xs font-bold"
                  >
                    حفظ وتسجيل الآن
                  </button>
                </div>
              </form>
            )}

            {/* Rates GRID Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-100 shadow-sm bg-white">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                    <th className="p-4 font-semibold">المسار (من ⇄ إلى)</th>
                    <th className="p-4 font-semibold">شركة الشحن</th>
                    <th className="p-4 font-semibold">سعر أساسي (أول كجم)</th>
                    <th className="p-4 font-semibold">سعر الوزن الزائد (/كجم)</th>
                    <th className="p-4 font-semibold">مدة التوصيل المبرمجة</th>
                    <th className="p-4 font-semibold text-center w-24">إجراءات التحكم</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRates.length > 0 ? (
                    filteredRates.map((rate) => {
                      const isEditing = editingRateId === rate.id;

                      return (
                        <tr key={rate.id} className="hover:bg-slate-50/20 transition">
                          <td className="p-4 whitespace-nowrap">
                            <div className="flex items-center gap-1">
                              <span className="font-semibold text-slate-800">{getCountryName(rate.fromCountry)}</span>
                              <span className="text-slate-400">←</span>
                              <span className="font-semibold text-slate-800">{getCountryName(rate.toCountry)}</span>
                            </div>
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            <span
                              className={`rounded-md px-2 py-0.5 text-[10px] font-black uppercase inline-block ${
                                rate.carrier.toLowerCase().trim() === 'aramex'
                                  ? 'bg-red-50 text-red-700 border border-red-100'
                                  : rate.carrier.toLowerCase().trim() === 'fedex'
                                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-150'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {getCarrierDisplayName(rate.carrier)}
                            </span>
                          </td>
                          <td className="p-4 whitespace-nowrap font-mono">
                            {isEditing ? (
                              <div className="flex items-center gap-1 max-w-[80px]">
                                <input
                                  type="number"
                                  value={editBasePrice}
                                  onChange={(e) => setEditBasePrice(parseInt(e.target.value) || 0)}
                                  className="w-full rounded border border-slate-300 bg-white p-1 text-center font-bold text-slate-850"
                                />
                                <span className="text-slate-400">ر.س</span>
                              </div>
                            ) : (
                              <span className="font-bold text-slate-700">{rate.basePrice} ر.س</span>
                            )}
                          </td>
                          <td className="p-4 whitespace-nowrap font-mono">
                            {isEditing ? (
                              <div className="flex items-center gap-1 max-w-[80px]">
                                <input
                                  type="number"
                                  value={editPricePerKg}
                                  onChange={(e) => setEditPricePerKg(parseInt(e.target.value) || 0)}
                                  className="w-full rounded border border-slate-300 bg-white p-1 text-center font-bold text-slate-850"
                                />
                                <span className="text-slate-400">ر.س</span>
                              </div>
                            ) : (
                              <span className="text-slate-650">{rate.pricePerKg} ر.س</span>
                            )}
                          </td>
                          <td className="p-4 whitespace-nowrap">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editDays}
                                onChange={(e) => setEditDays(e.target.value)}
                                className="rounded border border-slate-350 bg-white p-1 text-slate-850 max-w-[100px] text-center"
                              />
                            ) : (
                              <span className="font-bold text-slate-500">{rate.estimatedDays}</span>
                            )}
                          </td>
                          <td className="p-4 whitespace-nowrap text-center">
                            {isEditing ? (
                              <div className="flex justify-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => saveEdit(rate.id)}
                                  className="rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-100 p-1"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingRateId(null)}
                                  className="rounded-md border border-slate-200 text-slate-405 p-1"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => startEdit(rate)}
                                  className="rounded hover:bg-slate-100 text-blue-600 p-1"
                                  title="تعديل السعر"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteRate(rate.id)}
                                  className="rounded hover:bg-red-50 text-red-500 p-1"
                                  title="حذف"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-400 font-bold">
                        لا توجد أسعار تسعير معلنة تطابق مرشحات البحث الحالية.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === 'zones' ? (
        /* ZONES & BRACKETS PRICING SUB-TAB */
        <div className="space-y-6">
          {/* Informational Guidelines Header */}
          <div className="rounded-xl border border-indigo-150 bg-indigo-50/20 p-5 space-y-2.5">
            <h4 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
              <Compass className="h-5 w-5 text-indigo-600 animate-pulse" />
              <span>نظام تسعير شحنات زونات وأوزان الدول (Zone-to-Zone Pricing Control)</span>
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-normal">
              يتيح لك هذا النظام تعريف تسعير متقدم مستند إلى زونات الشحن (Zones) بدلاً من تعريف أسعار فردية لكل دولة. 
              يتم ترقيم الدول إلى زونات مخصصة (مثال: دول الخليج في زون 1، مصر والأردن في زون 2, إلخ)، ثم يتم تسعير الشحن من زون إلى زون مقابل شرائح الوزن بدقة متناهية.
            </p>
            <div className="text-[11px] text-indigo-800 bg-indigo-50/50 p-2.5 rounded-lg border border-indigo-100 flex items-center gap-2">
              <span className="font-bold">آلية عمل الحساب:</span>
              <span>يبحث النظام عن زون بلد المرسل وزون بلد المستلم، ثم يستعلم عن أفضل شريحة وزن ملائمة للوزن المقارن للطرود ليحسب التكلفة الإجمالية والمدة فورياً!</span>
            </div>
          </div>

          {/* Excel Export & Import Core Dual Action Panel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Step 1: Countries to Zones sheet */}
            <div className="rounded-xl border border-slate-100 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                <h5 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <Database className="h-4 w-4 text-emerald-600" />
                  <span>خطوة 1: ملف ربط وترقيم الدول إلى زونات (CSV)</span>
                </h5>
                <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded">
                  المجموع: {countryZones.length} دول
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                قم بتصدير أو استيراد ملف الإكسل (CSV) لربط كل دولة برقم زون مخصص.
                تنسيق الأعمدة المطلوبة بالترتيب: <code className="font-mono bg-slate-50 px-1 rounded text-slate-600 font-bold">countryCode,zone</code>.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  id="download-cz-btn"
                  type="button"
                  onClick={downloadCountryZonesTemplate}
                  className="flex-1 rounded-lg border border-[#163A6E] text-[#163A6E] hover:bg-slate-50 py-2 px-3 text-[10px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer font-sans"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>تحميل نموذج زونات الدول</span>
                </button>
                
                <button
                  id="upload-cz-btn"
                  type="button"
                  onClick={handleCountryZonesUploadTrigger}
                  className="flex-1 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 py-2 px-3 text-[10px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer font-sans"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>رفع ملف الزونات المحدث</span>
                </button>
              </div>
              
              {/* Hidden input */}
              <input
                ref={countryZonesFileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleCountryZonesFileChange}
                className="hidden"
              />
            </div>

            {/* Step 2: Zone weight-bracket prices sheet */}
            <div className="rounded-xl border border-slate-100 bg-white p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                <h5 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <FileSpreadsheet className="h-4 w-4 text-violet-600" />
                  <span>خطوة 2: ملف تسعير الأوزان والزونات (CSV)</span>
                </h5>
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-bold px-2 py-0.5 rounded">
                  المجموع: {zoneRates.length} شرائح
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                ملف أسعار أرامكس وفيدكس ودي إتش إل للوزن مقابل الزون.
                أعمدة الملف: <code className="font-mono bg-slate-50 px-1 rounded text-slate-600 font-bold">id,fromZone,toZone,carrier,weightLimit,price,estimatedDays</code>.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  id="download-zr-btn"
                  type="button"
                  onClick={downloadZoneRatesTemplate}
                  className="flex-1 rounded-lg border border-[#163A6E] text-[#163A6E] hover:bg-slate-50 py-2 px-3 text-[10px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer font-sans"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>تحميل نموذج الأسعار الحالي</span>
                </button>
                
                <button
                  id="upload-zr-btn"
                  type="button"
                  onClick={handleZoneRatesUploadTrigger}
                  className="flex-1 rounded-lg text-white hover:bg-indigo-700 py-2 px-3 text-[10px] font-bold flex items-center justify-center gap-1.5 transition cursor-pointer font-sans"
                  style={{ backgroundColor: '#4f46e5' }}
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>رفع ملف تسعير الأوزان المحدث</span>
                </button>
              </div>
              
              {/* Hidden input */}
              <input
                ref={zoneRatesFileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleZoneRatesFileChange}
                className="hidden"
              />
            </div>
            
          </div>

          {/* Two Interactive Tables split view */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Country Zones Interactive list - taking 4 cols */}
            <div className="lg:col-span-4 rounded-xl border border-slate-100 bg-white p-4 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-50 pb-2">
                <h5 className="text-xs font-bold text-slate-800">تعديل زونات الدول الفردية</h5>
                <span className="text-[10px] bg-slate-50 text-slate-600 px-2 py-0.5 rounded font-extrabold font-mono">
                  {panelCountries.length} دولة
                </span>
              </div>
              
              <input
                id="zone-country-search"
                type="text"
                placeholder="ابحث عن دولة..."
                value={zoneCountrySearchText}
                onChange={(e) => setZoneCountrySearchText(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-indigo-500 font-sans"
              />
              
              <div className="overflow-y-auto max-h-[280px] divide-y divide-slate-50 pr-1">
                {panelCountries.filter(c => 
                  c.nameAr.includes(zoneCountrySearchText) || 
                  c.nameEn.toLowerCase().includes(zoneCountrySearchText.toLowerCase()) ||
                  c.code.toLowerCase().includes(zoneCountrySearchText.toLowerCase())
                ).map((c) => {
                  const currentMappedZone = countryZones.find(cz => cz.countryCode === c.code)?.zone || 'غير محدد';
                  return (
                    <div key={`cz-row-${c.code}`} className="flex items-center justify-between py-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{c.flag}</span>
                        <span className="font-bold text-slate-700">{c.nameAr}</span>
                        <span className="text-[10px] text-slate-400 uppercase font-mono">({c.code})</span>
                      </div>
                      
                      <select
                        value={currentMappedZone}
                        onChange={(e) => updateIndividualCountryZone(c.code, e.target.value)}
                        className={`rounded-lg border border-slate-200 p-1 text-[11px] font-bold ${currentMappedZone === 'غير محدد' ? 'bg-amber-50 text-amber-800 font-semibold' : 'bg-indigo-50 text-indigo-900 border-indigo-100 font-extrabold'}`}
                      >
                        <option value="غير محدد">بلا زون</option>
                        <option value="1">زون 1 (Zone 1)</option>
                        <option value="2">زون 2 (Zone 2)</option>
                        <option value="3">زون 3 (Zone 3)</option>
                        <option value="4">زون 4 (Zone 4)</option>
                        <option value="5">زون 5 (Zone 5)</option>
                        <option value="6">زون 6 (Zone 6)</option>
                        <option value="7">زون 7 (Zone 7)</option>
                        <option value="8">زون 8 (Zone 8)</option>
                        <option value="9">زون 9 (Zone 9)</option>
                        <option value="10">زون 10 (Zone 10)</option>
                      </select>
                    </div>
                  );
                })}
              </div>

              {/* Add New Country Action Panel */}
              <div className="border-t border-slate-100 pt-3.5 space-y-3">
                <div className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[11px] font-black text-slate-800">➕ إضافة دولة جديدة للنظام والموقع:</span>
                </div>

                <form onSubmit={handleAddNewCountry} className="space-y-3.5 bg-slate-50/40 p-3 rounded-xl border border-slate-100 text-right">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] font-semibold text-slate-500 mb-1">رمز ISO الثنائي (TR, CA...):</label>
                      <input
                        type="text"
                        value={newCountryCode}
                        onChange={(e) => setNewCountryCode(e.target.value)}
                        placeholder="مثال: IQ"
                        maxLength={2}
                        className="w-full rounded-lg border border-slate-200 bg-white p-1.5 text-xs text-center font-mono font-bold uppercase text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-semibold text-slate-500 mb-1">علم الدولة (Emoji):</label>
                      <input
                        type="text"
                        value={newCountryFlag}
                        onChange={(e) => setNewCountryFlag(e.target.value)}
                        placeholder="مثال: 🇮🇶"
                        className="w-full rounded-lg border border-slate-200 bg-white p-1.5 text-xs text-center text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <label className="block text-[9px] font-semibold text-slate-500 mb-1">اسم الدولة (بالعربية):</label>
                      <input
                        type="text"
                        value={newCountryNameAr}
                        onChange={(e) => setNewCountryNameAr(e.target.value)}
                        placeholder="مثال: جمهورية العراق"
                        className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-semibold text-slate-500 mb-1">اسم الدولة (بالأجنبية En):</label>
                      <input
                        type="text"
                        value={newCountryNameEn}
                        onChange={(e) => setNewCountryNameEn(e.target.value)}
                        placeholder="مثال: Iraq"
                        className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2.5 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-semibold text-slate-500 mb-1">تعيين زون الشحن الافتراضي:</label>
                    <select
                      value={newCountryZone}
                      onChange={(e) => setNewCountryZone(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white p-1.5 text-[11px] font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      <option value="غير محدد">بلا زون حالياً</option>
                      <option value="1">زون 1 (Zone 1)</option>
                      <option value="2">زون 2 (Zone 2)</option>
                      <option value="3">زون 3 (Zone 3)</option>
                      <option value="4">زون 4 (Zone 4)</option>
                      <option value="5">زون 5 (Zone 5)</option>
                      <option value="6">زون 6 (Zone 6)</option>
                      <option value="7">زون 7 (Zone 7)</option>
                      <option value="8">زون 8 (Zone 8)</option>
                      <option value="9">زون 9 (Zone 9)</option>
                      <option value="10">زون 10 (Zone 10)</option>
                    </select>
                  </div>

                  {newCountryStatusMsg && (
                    <div className={`p-2 rounded-lg text-[10px] font-bold flex items-center gap-1.5 border ${
                      newCountryStatusMsg.type === 'success'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                        : 'bg-red-50 text-red-800 border-red-100'
                    }`}>
                      <span>{newCountryStatusMsg.text}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2 text-[11px] transition flex items-center justify-center gap-1 border-0 shadow-sm cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>تسجيل الدولة وتنشيط مساراتها</span>
                  </button>
                </form>
              </div>

            </div>

            {/* Zone rates Weight bracket pricing - taking 8 cols */}
            <div className="lg:col-span-8 rounded-xl border border-slate-100 bg-white p-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-50 pb-2">
                <div>
                  <h5 className="text-xs font-bold text-slate-800">تعرفة شرائح الأوزان المعتمدة بين الزونات</h5>
                  <p className="text-[10px] text-slate-400 mt-0.5">تسعير الزون من وإلى مقابل الوزن للناقل</p>
                </div>
                
                <button
                  id="trigger-show-bracket-form"
                  type="button"
                  onClick={() => setShowBracketCreateForm(!showBracketCreateForm)}
                  className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-1 px-3 text-[10px] flex items-center gap-1.5 transition shadow-sm font-sans"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>إضافة سعر شريحة وزن للزون</span>
                </button>
              </div>

              {/* Bracket creation Manual Form Overlay */}
              {showBracketCreateForm && (
                <form onSubmit={handleCreateZoneRate} className="rounded-xl border border-indigo-150 bg-indigo-50/20 p-4 space-y-4">
                  <h6 className="text-[11px] font-bold text-indigo-900 border-b border-indigo-100/50 pb-1">إضافة سعر شريحة للزون يدوياً</h6>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-6 items-end">
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5 font-sans">من زون (From Zone)</label>
                      <input
                        type="text"
                        value={bracketFromZone}
                        onChange={(e) => setBracketFromZone(e.target.value)}
                        placeholder="مثال: 1"
                        className="w-full rounded border border-slate-200 bg-white p-1.5 text-xs text-center font-bold text-slate-800 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5 font-sans">إلى زون (To Zone)</label>
                      <input
                        type="text"
                        value={bracketToZone}
                        onChange={(e) => setBracketToZone(e.target.value)}
                        placeholder="مثال: 2"
                        className="w-full rounded border border-slate-200 bg-white p-1.5 text-xs text-center font-bold text-slate-800 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5 font-sans">الناقل</label>
                      <select
                        value={bracketCarrier}
                        onChange={(e) => setBracketCarrier(e.target.value)}
                        className="w-full rounded border border-slate-200 bg-white p-1.5 text-[11px] text-slate-850"
                      >
                        {carriers.map(c => (
                          <option key={`bq-carrier-${c.id}`} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5 font-sans">أقصى وزن شريحة (كجم)</label>
                      <input
                        type="number"
                        step="0.01"
                        value={bracketWeight}
                        onChange={(e) => setBracketWeight(parseFloat(e.target.value) || 0.5)}
                        className="w-full rounded border border-slate-200 bg-white p-1.5 text-xs text-center font-mono font-bold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5 font-sans">السعر الإجمالي (ر.س)</label>
                      <input
                        type="number"
                        value={bracketPrice}
                        onChange={(e) => setBracketPrice(parseInt(e.target.value) || 0)}
                        className="w-full rounded border border-slate-200 bg-white p-1.5 text-xs text-center font-mono font-bold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5 font-sans">المدة المتوقعة</label>
                      <input
                        type="text"
                        value={bracketDays}
                        onChange={(e) => setBracketDays(e.target.value)}
                        className="w-full rounded border border-slate-200 bg-white p-1.5 text-xs font-bold text-slate-800"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowBracketCreateForm(false)}
                      className="rounded border border-slate-200 px-3 py-1 bg-white text-slate-500 hover:bg-slate-50 font-sans"
                    >
                      تراجع
                    </button>
                    <button
                      type="submit"
                      className="rounded bg-indigo-600 text-white px-4 py-1 font-bold hover:bg-indigo-700 font-sans"
                    >
                      حفظ وتسجيل السعر المخصص
                    </button>
                  </div>
                </form>
              )}

              {/* Filters Search controls */}
              <div className="flex flex-wrap items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100/50">
                <Search className="h-3.5 w-3.5 text-slate-400" />
                
                <input
                  id="search-from-zone-input"
                  type="text"
                  placeholder="من زون..."
                  value={zoneRateSearchFromZone}
                  onChange={(e) => setZoneRateSearchFromZone(e.target.value)}
                  className="rounded border border-slate-200 bg-white px-2 py-1 text-xs w-20 text-center font-bold font-mono"
                />

                <input
                  id="search-to-zone-input"
                  type="text"
                  placeholder="إلى زون..."
                  value={zoneRateSearchToZone}
                  onChange={(e) => setZoneRateSearchToZone(e.target.value)}
                  className="rounded border border-slate-200 bg-white px-2 py-1 text-xs w-20 text-center font-bold font-mono"
                />

                <select
                  value={zoneRateSearchCarrier}
                  onChange={(e) => setZoneRateSearchCarrier(e.target.value)}
                  className="rounded border border-slate-200 bg-white p-1 text-xs select-none"
                >
                  <option value="">كل الشركات (الكل)</option>
                  {carriers.map(c => (
                    <option key={`f-zr-carrier-${c.id}`} value={c.id}>{c.name}</option>
                  ))}
                </select>
                
                <span className="text-[10px] text-slate-400 font-bold mr-auto font-sans">
                  المطابقة: {
                    zoneRates.filter(zr => {
                      const matchFrom = !zoneRateSearchFromZone || zr.fromZone.toString() === zoneRateSearchFromZone.trim();
                      const matchTo = !zoneRateSearchToZone || zr.toZone.toString() === zoneRateSearchToZone.trim();
                      const matchCarrier = !zoneRateSearchCarrier || zr.carrier === zoneRateSearchCarrier;
                      return matchFrom && matchTo && matchCarrier;
                    }).length
                  } شرائح وزن
                </span>
              </div>

              {/* Brackets Grid Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-100 shadow-sm bg-white">
                <table className="w-full text-right text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                      <th className="p-3 font-semibold text-center">خط الزونات (من ⇄ إلى)</th>
                      <th className="p-3 font-semibold text-center">الشركة</th>
                      <th className="p-3 font-semibold text-center">أقصى وزن شريحة (كجم)</th>
                      <th className="p-3 font-semibold text-center">السعر الإجمالي</th>
                      <th className="p-3 font-semibold text-center">المدة الملتزم بها</th>
                      <th className="p-3 font-semibold text-center w-24">إجراءات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-center">
                    {zoneRates.filter(zr => {
                      const matchFrom = !zoneRateSearchFromZone || zr.fromZone.toString() === zoneRateSearchFromZone.trim();
                      const matchTo = !zoneRateSearchToZone || zr.toZone.toString() === zoneRateSearchToZone.trim();
                      const matchCarrier = !zoneRateSearchCarrier || zr.carrier === zoneRateSearchCarrier;
                      return matchFrom && matchTo && matchCarrier;
                    }).map((rate) => {
                      const isEditing = editingZoneRateId === rate.id;
                      return (
                        <tr key={rate.id} className="hover:bg-slate-50/10 transition">
                          <td className="p-3 whitespace-nowrap">
                            <div className="flex items-center justify-center gap-1 font-bold font-sans">
                              <span className="rounded bg-slate-100 text-slate-700 px-1.5 py-0.5 text-[10px]">Zone {rate.fromZone}</span>
                              <span className="text-slate-400">⇄</span>
                              <span className="rounded bg-indigo-50 text-indigo-700 px-1.5 py-0.5 text-[10px]">Zone {rate.toZone}</span>
                            </div>
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            <span className="rounded px-2 py-0.5 font-bold uppercase text-[9px] bg-slate-100 text-slate-650 border font-sans">
                              {getCarrierDisplayName(rate.carrier)}
                            </span>
                          </td>
                          <td className="p-3 whitespace-nowrap font-mono">
                            {isEditing ? (
                              <input
                                type="number"
                                step="0.01"
                                value={editZoneWeightLimit}
                                onChange={(e) => setEditZoneWeightLimit(parseFloat(e.target.value) || 0)}
                                className="w-16 rounded border text-center p-1 font-mono font-bold text-slate-850"
                              />
                            ) : (
                              <span className="font-bold text-slate-700">حتى {rate.weightLimit} كجم</span>
                            )}
                          </td>
                          <td className="p-3 whitespace-nowrap font-mono">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editZonePrice}
                                onChange={(e) => setEditZonePrice(parseInt(e.target.value) || 0)}
                                className="w-16 rounded border text-center p-1 font-mono font-bold text-[#163A6E]"
                              />
                            ) : (
                              <span className="font-extrabold text-[#163A6E]">{rate.price} ر.س</span>
                            )}
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editZoneDays}
                                onChange={(e) => setEditZoneDays(e.target.value)}
                                className="w-20 rounded border text-center p-1 text-slate-850 font-bold"
                              />
                            ) : (
                              <span className="text-slate-405 font-bold">{rate.estimatedDays}</span>
                            )}
                          </td>
                          <td className="p-3 whitespace-nowrap text-center">
                            {isEditing ? (
                              <div className="flex justify-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => saveEditZoneRate(rate.id)}
                                  className="rounded bg-emerald-50 text-emerald-600 p-1"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingZoneRateId(null)}
                                  className="rounded border text-slate-400 p-1 bg-white"
                                >
                                  <X className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            ) : (
                              <div className="flex justify-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => startEditZoneRate(rate)}
                                  className="rounded text-blue-600 hover:bg-slate-50 p-1"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteZoneRate(rate.id)}
                                  className="rounded text-red-500 hover:bg-slate-50 p-1"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

        </div>
      ) : activeTab === 'orders' ? (
        /* CUSTOMER ORDERS & PAYMENTS MANAGEMENT SUB-TAB */
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-slate-500 p-4 rounded-xl border border-blue-50 bg-blue-50/20 text-xs text-slate-650 leading-relaxed mb-1">
            <Info className="h-5 w-5 text-blue-600 shrink-0" />
            <span>
              قائمة طلبات الشحن المصرفية المقدمة من العملاء. يمكنك التحقق من صورة الإيصال وإصدار بوليصة شحن أو تعديل معلومات الشحنة والأسعار بما تقتضيه المصلحة التشغيلية واللوجستية.
            </span>
          </div>

          {/* Google Drive Status & Control Banner */}
          {(() => {
            const token = localStorage.getItem('shipgate_gdrive_access_token');
            const email = localStorage.getItem('shipgate_gdrive_user_email');
            const localReceiptOrdersCount = orders.filter(o => o.receiptImage && o.receiptImage.startsWith('data:')).length;
            
            if (!token) return null;
            return (
              <div className="bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm shrink-0">
                    <Cloud className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                      <span>محفظة Google Drive الذكية نشطة ☁️</span>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded-full" dir="ltr">متصل: {email}</span>
                    </h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      {localReceiptOrdersCount > 0 
                        ? `لديك عدد (${localReceiptOrdersCount}) إيصالات حوالات مخزنة محلياً في المتصفح. يمكنك ترحيلها فوراً لحسابك السحابي لحفظ المساحة والأمان.` 
                        : 'تهانينا! كافة إيصالات الحوالات مخزنة ومحمية بشكل آمن في حساب Google Drive الخاص بك.'}
                    </p>
                  </div>
                </div>

                {localReceiptOrdersCount > 0 && (
                  <button
                    type="button"
                    disabled={isBulkUploading}
                    onClick={handleBulkUploadReceiptsToGDrive}
                    className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-2.5 text-xs transition flex items-center gap-1.5 shadow-sm shrink-0 disabled:bg-indigo-400"
                  >
                    {isBulkUploading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>جاري ترحيل الإيصالات ({bulkUploadProgress}/{bulkUploadTotal})...</span>
                      </>
                    ) : (
                      <>
                        <Cloud className="h-3.5 w-3.5" />
                        <span>ترحيل كافة الإيصالات ({localReceiptOrdersCount}) لدرايف ↗</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })()}

          {/* التقويم التفاعلي لمتابعة وتصفية شحنات اليوم */}
          <OrdersCalendar
            orders={orders}
            selectedDate={orderFilterDate}
            onSelectDate={setOrderFilterDate}
          />

          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 select-none">
            <div className="flex flex-wrap items-center gap-2 flex-1">
              <Search className="h-4 w-4 text-slate-400 shrink-0" />
              
              <input
                id="search-order-input"
                type="text"
                placeholder="البحث برقم الطلب، اسم المستلم، البريد..."
                value={orderSearchText}
                onChange={(e) => setOrderSearchText(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-705 w-full md:w-64 focus:outline-none focus:ring-1 focus:ring-blue-300"
              />

              <select
                id="order-status-filter"
                value={orderFilterStatus}
                onChange={(e) => setOrderFilterStatus(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-xs text-slate-700"
              >
                <option value="">كل حالات الدفع (الكل)</option>
                <option value="pending">في انتظار التدقيق ومراجعة الحوالة</option>
                <option value="confirmed">تم التأكيد وإصدار البوليصة</option>
                <option value="cancelled">ملغي ومرفوض</option>
              </select>

              <select
                id="order-carrier-filter"
                value={orderFilterCarrier}
                onChange={(e) => setOrderFilterCarrier(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white p-1.5 text-xs text-slate-700"
              >
                <option value="">كل شركات الناقل (الكل)</option>
                {carriers.map((c) => (
                  <option key={`order-filter-carrier-${c.id}`} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="text-[10px] text-slate-400 font-bold">
              مجموع الطلبات المفلترة: {filteredOrders.length}
            </div>
          </div>

          {/* Group Mode Toggle Bar */}
          <div className="flex items-center justify-between bg-slate-50 border border-slate-100 rounded-xl p-3 select-none">
            <span className="text-xs font-black text-slate-700 flex items-center gap-1.5">
              <Users className="h-4 w-4 text-indigo-600" />
              <span>📌 نمط فرز وعرض الطلبات:</span>
            </span>
            <div className="flex bg-slate-200/60 rounded-lg p-0.5 border border-slate-250">
              <button
                type="button"
                onClick={() => setOrdersGroupMode('customer')}
                className={`px-3 py-1.5 rounded-md text-xs font-black transition flex items-center gap-1.5 cursor-pointer ${
                  ordersGroupMode === 'customer'
                    ? 'bg-white text-indigo-900 shadow-3xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Users className="h-3.5 w-3.5 text-indigo-600" />
                <span>فرز وتجميع تحت اسم العميل</span>
              </button>
              <button
                type="button"
                onClick={() => setOrdersGroupMode('list')}
                className={`px-3 py-1.5 rounded-md text-xs font-black transition flex items-center gap-1.5 cursor-pointer ${
                  ordersGroupMode === 'list'
                    ? 'bg-white text-blue-900 shadow-3xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <FileText className="h-3.5 w-3.5 text-[#163A6E]" />
                <span>جدول موحد تفصيلي</span>
              </button>
            </div>
          </div>

          {ordersGroupMode === 'customer' ? (
            /* GROUPED BY CUSTOMER VIEW */
            <div className="space-y-4">
              {groupedOrders.length > 0 ? (
                groupedOrders.map((group) => {
                  const isExpanded = !!expandedCustomers[group.customerEmail];
                  return (
                    <div key={`customer-group-${group.customerEmail}`} className="bg-white border border-slate-150 rounded-2xl p-4 shadow-3xs space-y-3 transition duration-155">
                      {/* Header */}
                      <div
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer"
                        onClick={() => setExpandedCustomers(prev => ({ ...prev, [group.customerEmail]: !prev[group.customerEmail] }))}
                      >
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-700 border border-indigo-100 font-bold text-sm shrink-0">
                            <span className="text-base">👤</span>
                          </div>
                          <div className="text-right">
                            <h4 className="text-xs font-black text-slate-850 flex items-center gap-1.5 flex-wrap">
                              <span>{group.customerName}</span>
                              <span className="text-[9.5px] bg-slate-100 text-slate-500 font-medium px-2 py-0.5 rounded-full font-mono">{group.customerEmail}</span>
                            </h4>
                            <p className="text-[10px] text-slate-450 mt-0.5">
                              📞 هاتف: <span className="font-mono">{group.customerPhone}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-100">
                          <div className="text-right select-none">
                            <div className="text-[9px] text-slate-450 font-bold">إجمالي طلبات الشحن</div>
                            <div className="text-xs font-black text-indigo-950 font-mono mt-0.5">{group.orders.length} شحنات</div>
                          </div>
                          <div className="text-right select-none border-r border-slate-100 pr-4">
                            <div className="text-[9px] text-slate-450 font-bold">مجموع المدفوعات والرسوم</div>
                            <div className="text-xs font-black text-emerald-700 font-mono mt-0.5">{group.totalSpend.toFixed(2)} ر.س</div>
                          </div>
                          <button
                            type="button"
                            className="p-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 transition cursor-pointer"
                          >
                            {isExpanded ? <ChevronUp className="h-4.5 w-4.5 text-indigo-600" /> : <ChevronDown className="h-4.5 w-4.5" />}
                          </button>
                        </div>
                      </div>

                      {/* Sub-table of orders for this customer */}
                      {isExpanded && (
                        <div className="border-t border-slate-100 pt-3 mt-3 overflow-x-auto">
                          <table className="w-full text-right text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50/70 text-slate-500 border-b border-slate-100">
                                <th className="p-4 font-black">رقم وتاريخ الطلب</th>
                                <th className="p-4 font-black">المستلم ودليل التوصيل</th>
                                <th className="p-4 font-black">تفاصيل الطرد والناقل</th>
                                <th className="p-4 font-black">إيصال الدفع البنكي</th>
                                <th className="p-4 font-black">التكلفة والرسوم</th>
                                <th className="p-4 font-black">الحالة والبوليصة</th>
                                <th className="p-4 font-black text-center w-36">إجراءات التحكم والتدقيق</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                              {group.orders.map((order) => renderOrderRow(order))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="bg-white border border-slate-150 rounded-2xl p-8 text-center text-slate-400 font-bold">
                  لا توجد طلبات جارية أو مسجلة للمطابقة حالياً.
                </div>
              )}
            </div>
          ) : (
            /* UNIFIED TABLE VIEW */
            <div className="overflow-x-auto rounded-xl border border-slate-100 shadow-sm bg-white">
              <table className="w-full text-right text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-100">
                    <th className="p-4 font-black">رقم وتاريخ الطلب</th>
                    <th className="p-4 font-black">العميل والمستلم ودليل التوصيل</th>
                    <th className="p-4 font-black">تفاصيل الطرد والناقل</th>
                    <th className="p-4 font-black">إيصال الدفع البنكي</th>
                    <th className="p-4 font-black">التكلفة والرسوم</th>
                    <th className="p-4 font-black">الحالة والبوليصة</th>
                    <th className="p-4 font-black text-center w-36">إجراءات التحكم والتدقيق</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredOrders.length > 0 ? (
                    filteredOrders.map((order) => renderOrderRow(order))
                  ) : (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-400 font-bold">
                        لا توجد طلبات محفوظة مسجلة في سجل النظام حتى الآن.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : activeTab === 'carriers' ? (
        <div className="space-y-6" dir="rtl">
          {/* Quick redirection notice to the dedicated OTO settings page */}
          <div className="rounded-2xl border border-sky-100 bg-gradient-to-r from-sky-50 to-indigo-50/25 p-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3 text-right">
              <div className="h-10 w-10 rounded-xl bg-sky-500/15 flex items-center justify-center text-sky-600 shrink-0">
                <Info className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-black text-slate-800">تكامل ربط وتسعير بوابات OTO الذكية</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
                  قمنا بنقل جميع إعدادات واجهة الـ API ومفاتيح ربط الـ API وهوامش الأرباح التفاعلية ومحاكي الأسعار الخاص بـ OTO إلى صفحة مستقلة خاصة بها للتأمين والتحقق الفوري.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('oto-settings')}
              className="py-2 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black transition shrink-0 shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              <span>الانتقال لغرفة إعدادات OTO الجديدة ⚙️</span>
            </button>
          </div>

      {/* CARRIERS & DYNAMIC PARTNERS MANAGEMENT SUB-TAB */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* List of registered carriers */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2 text-slate-500 p-4 rounded-xl border border-blue-50 bg-blue-50/20 text-xs text-slate-650 leading-relaxed mb-1">
              <Info className="h-5 w-5 text-blue-600 shrink-0" />
              <span>
                إدارة بوابات شركات الشحن المفعلة على محرك الأسعار في شوب قيت. يمكنك إيقاف تفعيل أي شركة مؤقتاً لحجبها عن العملاء، أو دمج شراكات نقل جديدة بكامل خياراتها الافتراضية.
              </span>
            </div>

            {/* NEW: Global & Carrier Specific Profit Margin Settings Panel */}
            <form onSubmit={handleSaveProfitSettings} className="rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 to-white p-5 shadow-sm space-y-4 mb-4 text-right w-full">
              <div className="flex items-center justify-between border-b border-sky-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-sm">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-850">إعدادات هوامش الأرباح المضافة للمنصة والشركات (Mazen Margins)</h4>
                    <p className="text-[10px] text-slate-400">تعديل النسبة التلقائي والمخصص المفروض عند احتساب عروض الأسعار للعملاء</p>
                  </div>
                </div>
              </div>

              {profitSaveMsg && (
                <div className={`p-3.5 rounded-xl text-xs font-bold border transition duration-200 shadow-sm ${
                  profitSaveMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800 pointer-events-auto' : 'bg-red-50 border-red-200 text-red-800'
                }`}>
                  {profitSaveMsg.text}
                </div>
              )}

              {/* Grid: Global Margins + Company Specifics */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                
                {/* Right: Master Margin (Used as default fallback) */}
                <div className="lg:col-span-4 bg-white/70 p-4 rounded-xl border border-sky-100/60 space-y-3">
                  <span className="text-[11px] font-black text-slate-700 block">📢 الهامش الافتراضي للمنصة (الاحتياطي)</span>
                  <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
                    يُطبق تلقائياً كـ (نسبة مئوية) على أي ناقل شحن لم يتم تحديد هامش مخصص له في الجدول المجاور.
                  </p>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2 select-none">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={profitMargin}
                      onChange={(e) => setProfitMargin(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full text-center font-mono font-black text-slate-800 bg-transparent focus:outline-none text-sm"
                      placeholder="15"
                    />
                    <span className="text-xs text-slate-450 font-bold shrink-0 border-r pr-2">% نسبة</span>
                  </div>
                </div>

                {/* Left: Per Carrier Specific Margins Grid */}
                <div className="lg:col-span-8 bg-white/80 p-4 rounded-xl border border-sky-150/60 space-y-3.5 w-full">
                  <span className="text-[11px] font-black text-slate-700 block">💼 هوامش الأرباح المخصصة لكل شركة شحن على حدة</span>
                  
                  <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                    {carriers.filter(c => c.id !== 'oto').map((carrier) => {
                      const isHex = carrier.color.startsWith('#');
                      const bgCol = isHex ? carrier.color : '#2563eb';
                      const pType = carrier.profitType || 'percentage';
                      const pVal = carrier.profitValue !== undefined ? carrier.profitValue : '';

                      return (
                        <div key={`profit-setting-${carrier.id}`} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2.5 rounded-lg border border-slate-100 bg-slate-50/40 hover:bg-slate-50 transition">
                          <div className="flex items-center gap-2.5">
                            <div 
                              className={`h-8 w-8 rounded-lg flex items-center justify-center font-extrabold text-xs shrink-0 overflow-hidden ${carrier.logoUrl ? 'bg-white border border-slate-200' : 'text-white'}`}
                              style={!carrier.logoUrl ? { backgroundColor: bgCol } : {}}
                            >
                              {carrier.logoUrl ? (
                                <img src={carrier.logoUrl} alt={carrier.name} className="h-full w-full object-contain p-0.5" referrerPolicy="no-referrer" />
                              ) : (
                                carrier.logoChar
                              )}
                            </div>
                            <div>
                              <span className="text-xs font-bold text-slate-800 block leading-tight">{carrier.name}</span>
                              <span className="text-[9px] text-slate-400 font-mono block">معرف: {carrier.id}</span>
                            </div>
                          </div>

                          {/* Control Controls */}
                          <div className="flex items-center gap-2 self-end sm:self-center">
                            {/* Type toggle */}
                            <div className="flex rounded-lg bg-white border p-0.5 shrink-0 font-sans">
                              <button
                                type="button"
                                onClick={() => updateCarrierDetails(carrier.id, { profitType: 'percentage' })}
                                className={`px-2 py-0.5 text-[8px] font-bold rounded-md transition ${pType !== 'fixed' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                              >
                                نسبة (%)
                              </button>
                              <button
                                type="button"
                                onClick={() => updateCarrierDetails(carrier.id, { profitType: 'fixed' })}
                                className={`px-2 py-0.5 text-[8px] font-bold rounded-md transition ${pType === 'fixed' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                              >
                                ثابت (ر.س)
                              </button>
                            </div>

                            {/* Value input */}
                            <div className="flex items-center gap-1 bg-white border rounded-lg p-1 w-28">
                              <input
                                type="number"
                                min={0}
                                value={pVal}
                                onChange={(e) => {
                                  const val = e.target.value === '' ? undefined : Math.max(0, parseFloat(e.target.value) || 0);
                                  updateCarrierDetails(carrier.id, { profitValue: val });
                                }}
                                className="w-full text-center font-mono font-bold text-slate-800 focus:outline-none text-[11px]"
                                placeholder={`العام: ${profitMargin}`}
                              />
                              <span className="text-[9px] text-slate-400 font-medium shrink-0">
                                {pType === 'fixed' ? 'ر.س' : '%'}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[9px] text-slate-450 leading-relaxed font-sans">
                    💡 <strong>ملاحظة:</strong> إذا تركت قيمة هامش الربح لإحدى الشركات فارغة أو 0، فسيعتمد النظام تلقائياً على <strong>الهامش الاحتياطي العام للمنصة ({profitMargin}%)</strong>.
                  </p>
                </div>

              </div>

              {/* Submit Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-sky-100/60 mt-2">
                <p className="text-[10px] text-slate-400 leading-normal max-w-md">
                  ⚠️ تأكد من النقر على زر الحفظ أدناه لتثبيت وتعميم هوامش الأرباح، ونسب الشركات، ورسوم الأبعاد الزائدة والبدلات على السيرفر مباشرة لتنعكس في المتصفحات والأجهزة الأخرى فورياً.
                </p>
                <button
                  type="submit"
                  className="rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-95 text-white font-extrabold py-2.5 px-6 text-xs transition duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
                >
                  <TrendingUp className="h-4 w-4" />
                  <span>حفظ وتعميم جميع عروض وإعدادات شركات الشحن 💾</span>
                </button>
              </div>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {carriers.filter(c => c.id !== 'oto').map((carrier) => {
                const isHex = carrier.color.startsWith('#');
                const mainColor = isHex ? carrier.color : '#2563eb';
                return (
                  <div
                    key={`carrier-manage-card-${carrier.id}`}
                    className={`rounded-2xl border bg-white p-5 space-y-4 flex flex-col justify-between transition duration-200 ${
                      carrier.isActive ? 'shadow-sm border-slate-100' : 'opacity-60 bg-slate-50 border-slate-250'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={`h-10 w-10 rounded-xl flex items-center justify-center font-extrabold shadow-sm text-sm overflow-hidden shrink-0 ${carrier.logoUrl ? 'bg-white border border-slate-200' : 'text-white'}`}
                            style={!carrier.logoUrl ? { backgroundColor: mainColor } : {}}
                          >
                            {carrier.logoUrl ? (
                              <img src={carrier.logoUrl} alt={carrier.name} className="h-full w-full object-contain p-1" referrerPolicy="no-referrer" />
                            ) : (
                              carrier.logoChar
                            )}
                          </div>
                          <div>
                            <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5 font-sans">
                              <span>{carrier.name}</span>
                              {carrier.isCustom && (
                                <span className="text-[8px] bg-slate-100 text-slate-500 px-1 py-0.5 rounded border">شريك مخصص</span>
                              )}
                              {carrier.apiActive && (
                                <span className="text-[8px] bg-emerald-50 text-emerald-600 px-1 py-0.5 rounded border border-emerald-100 font-bold">API نشط</span>
                              )}
                            </h4>
                            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">{carrier.id}</span>
                          </div>
                        </div>

                        {/* Toggle Pill status */}
                        <button
                          type="button"
                          onClick={() => toggleCarrierStatus(carrier.id)}
                          className="focus:outline-none cursor-pointer"
                          title={carrier.isActive ? 'انقر لتعطيل الشركة' : 'انقر لتفعيل الشركة'}
                        >
                          {carrier.isActive ? (
                            <div className="flex items-center gap-1 text-[10px] text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 font-bold">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                              <span>نشط ومعتمد</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200 font-bold">
                              <span>معطّل ومحجوب</span>
                            </div>
                          )}
                        </button>
                      </div>

                      <p className="text-[10px] text-slate-400 leading-normal">{carrier.subtitle}</p>

                      <div className="border-t border-slate-50 pt-3 space-y-1.5 select-none text-[10px]">
                        <div className="flex justify-between">
                          <span className="text-slate-400">نطاق عمل وتغطية البوابة:</span>
                          <span className="font-bold text-slate-700">
                            {carrier.visibility === 'local' ? (
                              <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 font-bold">الشحن المحلي (الداخلي) 🇸🇦</span>
                            ) : carrier.visibility === 'international' ? (
                              <span className="text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 font-bold">الشحن الدولي (الخارجي) 🌐</span>
                            ) : (
                              <span className="text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 font-bold">داخلي ودولي معاً 📦</span>
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">التسعير بالوزن الإضافي:</span>
                          <span className="font-mono font-bold text-slate-700">{carrier.defaultPricePerKg} ر.س / كجم زائد</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">التسعير الأساسي المتوقع:</span>
                          <span className="font-mono font-bold text-slate-705">{carrier.defaultBasePrice} ر.س (لأول كجم)</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">المدة التقريبية للتوصيل:</span>
                          <span className="font-bold text-slate-800">{carrier.defaultEstimatedDays}</span>
                        </div>
                        {carrier.heavyWeightActive ? (
                          <div className="flex justify-between items-center text-[9.5px] text-emerald-700 font-bold bg-emerald-55/10 border border-emerald-100/40 p-1.5 rounded-lg mt-1">
                            <span>⚖️ الوزن الزائد مفعل:</span>
                            <span>فوق {carrier.heavyWeightThreshold} كجم (+{carrier.heavyWeightFee} ر.س لكل {carrier.heavyWeightUnit} كجم)</span>
                          </div>
                        ) : (
                          <div className="flex justify-between text-[9px] text-slate-400">
                            <span>⚖️ رسوم الوزن الزائد:</span>
                            <span>غير نشط</span>
                          </div>
                        )}
                      </div>

                      {/* API Settings Section Toggle & Collapsible form */}
                      <div className="mt-3 border-t border-slate-100 pt-3 space-y-2">
                        <button
                          type="button"
                          onClick={() => setApiCardExpandedId(apiCardExpandedId === carrier.id ? null : carrier.id)}
                          className={`w-full text-center text-[10.5px] font-extrabold py-2 rounded-xl flex items-center justify-center gap-1.5 border transition-all duration-200 ${
                            carrier.id === 'oto'
                              ? 'bg-[#163A6E] text-white hover:bg-blue-900 border-[#102b54] shadow-md'
                              : carrier.apiActive
                              ? 'text-emerald-700 bg-emerald-50 border-emerald-200 hover:bg-emerald-100/50'
                              : apiCardExpandedId === carrier.id
                              ? 'text-indigo-700 bg-indigo-50 border-indigo-200'
                              : 'text-slate-600 bg-slate-50 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {carrier.id === 'oto' ? (
                            <>
                              <Key className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                              <span>⚙️ إعدادات ربط ومفتاح بوابة الشحن أوتو OTO / TOT 🔑</span>
                            </>
                          ) : (
                            <>
                              <Globe className="h-3 w-3 text-current shrink-0" />
                              <span>إعدادات ربط API والربط التلقائي {carrier.apiActive ? '● نشط' : ''}</span>
                            </>
                          )}
                        </button>

                        {apiCardExpandedId === carrier.id && (
                          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50 space-y-3.5 text-right">
                            {carrier.id === 'fastlo' ? (
                              <div className="space-y-2 text-right">
                                <div className="bg-blue-50/80 border border-blue-200 p-3.5 rounded-xl text-[10.5px] text-blue-900 leading-relaxed font-sans shadow-inner">
                                  💡 <span className="font-black text-blue-950 block mb-1">معلومات ربط وتكلفة فاستلو (Fastlo):</span>
                                  شركة فاستلو منفصلة تماماً عن شركة OTO وليس لها أي واجهة ربط API لديهم.
                                  <br />
                                  <span className="block mt-1 font-bold text-slate-800">أين يمكن وضع وتحديث تكلفة فاستلو؟</span>
                                  تكلفتها يتم حسابها واستعراضها بالكامل للعملاء بناءً على <strong>التسعير الأساسي والوزن الإضافي اليدوي</strong> الذي تدخله في هذا الكرت الخاص بها.
                                  <ol className="list-decimal list-inside mt-2 space-y-1.5 font-sans font-bold text-slate-800 pr-2">
                                    <li>انقر على زر <strong>تعديل</strong> الموجود بالأعلى (بجوار اسم فاستلو).</li>
                                    <li>قم بتعيين السعر الأساسي المتوقع (لأول كجم) والتسعير بالوزن الإضافي للمحافظات.</li>
                                    <li>انقر على <strong>حفظ وتطبيق التغييرات</strong> وسيتم تفعيل الأسعار فورياً لعملائك!</li>
                                  </ol>
                                </div>
                              </div>
                            ) : (
                              <>
                                {carrier.id === 'oto' && (
                                  <div className="bg-amber-50/70 border border-amber-200/50 p-2.5 rounded-lg text-[9.5px] font-bold text-amber-800 leading-relaxed font-sans mb-1">
                                    💡 لتفعيل الربط اللحظي وجلب أسعار شركات الشحن مسبقة الإعداد، يرجى ملء مفتاح الوصول (API Token) أدناه وتفعيل الخيار الأخضر بالأسفل. يمكنك الحصول على الرمز من حسابك في <a href="https://tryoto.com" target="_blank" rel="noopener noreferrer" className="underline text-blue-700 font-extrabold">منصة أوتو OTO</a> أو موقع المطورين <a href="https://apis.tryoto.com" target="_blank" rel="noopener noreferrer" className="underline text-blue-700 font-extrabold">apis.tryoto.com</a>.
                                  </div>
                                )}

                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] text-slate-500 font-bold">حالة الربط المباشر بـ {carrier.id === 'oto' ? 'OTO / TOT' : 'API'}</span>
                                  <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={!!carrier.apiActive}
                                      onChange={(e) => updateCarrierDetails(carrier.id, { apiActive: e.target.checked })}
                                      className="sr-only peer"
                                    />
                                    <div className="w-8 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-600"></div>
                                  </label>
                                </div>

                                {carrier.id === 'oto' ? (
                              <div className="space-y-4">
                                <div>
                                  <label className="block text-[11px] text-[#163A6E] font-black mb-1 font-sans">🔑 مفتاح الربط والوصول الفوري (API Key / Token)</label>
                                  <input
                                    type="text"
                                    placeholder="أدخل الـ API Token / Refresh Token الخاص بحساب بوابة OTO / TOT هنا..."
                                    value={carrier.apiKey || ''}
                                    onChange={(e) => updateCarrierDetails(carrier.id, { apiKey: e.target.value })}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-mono focus:outline-none placeholder-slate-400 font-bold"
                                  />
                                </div>

                                <div className="space-y-1.5 pt-2 border-t border-slate-200/50 text-right">
                                  <label className="block text-[11px] text-[#163A6E] font-black mb-1 font-sans">
                                    ⚙️ التحكم في شركات النقل وبوابة الأسعار وتحديد العمولات والمدة الخاصة بكل شركة:
                                  </label>
                                  <div className="space-y-2 mt-2 bg-slate-100/60 p-3 rounded-xl border border-slate-200/60">
                                    {[
                                      { id: 'aramex', name: 'أرامكس (Aramex)', defaultMarkup: 10 },
                                      { id: 'dhl', name: 'دي اتش ال (DHL Express)', defaultMarkup: 15 },
                                      { id: 'smsa', name: 'سمسا إكسبريس (SMSA)', defaultMarkup: 10 },
                                      { id: 'spl', name: 'سبل - البريد السعودي (SPL)', defaultMarkup: 8 },
                                      { id: 'fedex', name: 'فيدكس (FedEx)', defaultMarkup: 12 },
                                      { id: 'fastlo', name: 'فاستلو (Fastlo)', defaultMarkup: 10 }
                                    ].map((subC) => {
                                      const currentConfigList: OtoSubCarrierConfig[] = carrier.otoSubCarriersConfig || [
                                        { id: 'aramex', name: 'أرامكس (Aramex)', isEnabled: true, markupType: 'fixed', markupValue: 10, estimatedDays: '2-5 أيام' },
                                        { id: 'dhl', name: 'دي اتش ال (DHL Express)', isEnabled: true, markupType: 'fixed', markupValue: 15, estimatedDays: '1-3 أيام' },
                                        { id: 'smsa', name: 'سمسا إكسبريس (SMSA)', isEnabled: true, markupType: 'fixed', markupValue: 10, estimatedDays: '2-4 أيام' },
                                        { id: 'spl', name: 'سبل - البريد السعودي (SPL)', isEnabled: true, markupType: 'fixed', markupValue: 8, estimatedDays: '3-6 أيام' },
                                        { id: 'fedex', name: 'فيدكس (FedEx)', isEnabled: true, markupType: 'fixed', markupValue: 12, estimatedDays: '2-4 أيام' },
                                        { id: 'fastlo', name: 'فاستلو (Fastlo)', isEnabled: true, markupType: 'fixed', markupValue: 10, estimatedDays: '1-3 أيام' },
                                      ];

                                      // Find current config or build fallback
                                      let subConfig: OtoSubCarrierConfig = currentConfigList.find(sc => sc.id === subC.id) || {
                                        id: subC.id,
                                        name: subC.name,
                                        isEnabled: (carrier.otoEnabledCarriers || ['aramex', 'dhl', 'smsa', 'spl', 'fedex', 'fastlo']).includes(subC.id),
                                        markupType: 'fixed' as const,
                                        markupValue: subC.defaultMarkup,
                                        estimatedDays: ''
                                      };

                                      return (
                                        <div key={`oto-config-row-${subC.id}`} className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-lg border border-slate-200 bg-white shadow-xs">
                                          {/* Right: Checkbox and Name */}
                                          <div className="flex items-center gap-2 max-w-full">
                                            <input
                                              type="checkbox"
                                              checked={subConfig.isEnabled}
                                              id={`check-oto-sub-${subC.id}`}
                                              className="rounded border-slate-300 text-sky-600 peer-checked:bg-sky-600 h-3.5 w-3.5 cursor-pointer shrink-0"
                                              onChange={(e) => {
                                                const isChecked = e.target.checked;
                                                
                                                // Update item in config list
                                                let itemExists = false;
                                                const updatedConfigList = currentConfigList.map(item => {
                                                  if (item.id === subC.id) {
                                                    itemExists = true;
                                                    return { ...item, isEnabled: isChecked };
                                                  }
                                                  return item;
                                                  return item;
                                                });
                                                
                                                if (!itemExists) {
                                                  updatedConfigList.push({
                                                    id: subC.id,
                                                    name: subC.name,
                                                    isEnabled: isChecked,
                                                    markupType: 'fixed' as const,
                                                    markupValue: subC.defaultMarkup
                                                  });
                                                }

                                                // Update legacy array list
                                                const legacyEnabledList = isChecked 
                                                  ? [...(carrier.otoEnabledCarriers || ['aramex', 'dhl', 'smsa', 'spl', 'fedex', 'fastlo']), subC.id].filter((v, i, a) => a.indexOf(v) === i)
                                                  : (carrier.otoEnabledCarriers || ['aramex', 'dhl', 'smsa', 'spl', 'fedex', 'fastlo']).filter(item => item !== subC.id);

                                                updateCarrierDetails(carrier.id, { 
                                                  otoSubCarriersConfig: updatedConfigList,
                                                  otoEnabledCarriers: legacyEnabledList
                                                });
                                              }}
                                            />
                                            <label htmlFor={`check-oto-sub-${subC.id}`} className="font-sans font-black text-slate-800 text-xs cursor-pointer select-none">
                                              {subC.name}
                                            </label>
                                          </div>

                                          {/* Left Controls: custom estimatedDays and normal markup controls */}
                                          <div className="flex flex-wrap items-center gap-4 font-sans text-right">
                                            {/* Custom Delivery Days Input */}
                                            <div className="flex items-center gap-1">
                                              <span className="text-[10px] text-slate-500 font-extrabold shrink-0">المدة المقدرة:</span>
                                              <input
                                                type="text"
                                                className="w-24 rounded-md border border-slate-200 px-1.5 py-0.5 text-center text-xs font-bold text-slate-800 bg-white placeholder-slate-350 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                                placeholder="مثال: ٢-٤ أيام"
                                                value={subConfig.estimatedDays || ''}
                                                onChange={(e) => {
                                                  const val = e.target.value;
                                                  let itemExists = false;
                                                  const updatedConfigList = currentConfigList.map(item => {
                                                    if (item.id === subC.id) {
                                                      itemExists = true;
                                                      return { ...item, estimatedDays: val };
                                                    }
                                                    return item;
                                                  });
                                                  if (!itemExists) {
                                                    updatedConfigList.push({
                                                      id: subC.id,
                                                      name: subC.name,
                                                      isEnabled: true,
                                                      markupType: 'fixed' as const,
                                                      markupValue: subC.defaultMarkup,
                                                      estimatedDays: val
                                                    });
                                                  }
                                                  updateCarrierDetails(carrier.id, { otoSubCarriersConfig: updatedConfigList });
                                                }}
                                              />
                                            </div>

                                            {/* Markup settings container */}
                                             <div className="flex items-center gap-2">
                                               <span className="text-[10px] text-slate-500 font-extrabold shrink-0">عمولة الإضافة:</span>
                                               
                                               {/* Markup Type Toggle */}
                                               <div className="flex rounded-md border border-slate-200 p-0.5 bg-slate-50 text-[10px] font-bold shrink-0">
                                                 <button
                                                   type="button"
                                                   onClick={() => {
                                                     let itemExists = false;
                                                     const updatedConfigList = currentConfigList.map(item => {
                                                       if (item.id === subC.id) {
                                                         itemExists = true;
                                                         return { ...item, markupType: 'percentage' as const };
                                                       }
                                                       return item;
                                                     });
                                                     if (!itemExists) {
                                                       updatedConfigList.push({
                                                         id: subC.id,
                                                         name: subC.name,
                                                         isEnabled: true,
                                                         markupType: 'percentage' as const,
                                                         markupValue: subC.defaultMarkup
                                                       });
                                                     }
                                                     updateCarrierDetails(carrier.id, { otoSubCarriersConfig: updatedConfigList });
                                                   }}
                                                   className={`px-1.5 py-0.5 rounded transition ${subConfig.markupType === 'percentage' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                                              >
                                                % نسبة
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  let itemExists = false;
                                                  const updatedConfigList = currentConfigList.map(item => {
                                                    if (item.id === subC.id) {
                                                      itemExists = true;
                                                      return { ...item, markupType: 'fixed' as const };
                                                    }
                                                    return item;
                                                  });
                                                  if (!itemExists) {
                                                    updatedConfigList.push({
                                                      id: subC.id,
                                                      name: subC.name,
                                                      isEnabled: true,
                                                      markupType: 'fixed' as const,
                                                      markupValue: subC.defaultMarkup
                                                    });
                                                  }
                                                  updateCarrierDetails(carrier.id, { otoSubCarriersConfig: updatedConfigList });
                                                }}
                                                className={`px-1.5 py-0.5 rounded transition ${subConfig.markupType === 'fixed' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-500 hover:text-slate-800'}`}
                                              >
                                                ثابت ر.س
                                              </button>
                                            </div>

                                            {/* Markup Value Input */}
                                            <div className="relative flex items-center">
                                              <input
                                                type="number"
                                                min={0}
                                                className="w-16 rounded-md border border-slate-200 px-1 py-0.5 text-center text-xs font-bold text-slate-850 bg-white placeholder-slate-300 focus:outline-none"
                                                value={subConfig.markupValue}
                                                placeholder={subConfig.markupType === 'fixed' ? '10' : '15'}
                                                onChange={(e) => {
                                                  const val = Math.max(0, parseFloat(e.target.value) || 0);
                                                  let itemExists = false;
                                                  const updatedConfigList = currentConfigList.map(item => {
                                                    if (item.id === subC.id) {
                                                      itemExists = true;
                                                      return { ...item, markupValue: val };
                                                    }
                                                    return item;
                                                  });
                                                  if (!itemExists) {
                                                    updatedConfigList.push({
                                                      id: subC.id,
                                                      name: subC.name,
                                                      isEnabled: true,
                                                      markupType: 'fixed',
                                                      markupValue: val
                                                    });
                                                  }
                                                  updateCarrierDetails(carrier.id, { otoSubCarriersConfig: updatedConfigList });
                                                }}
                                              />
                                              <span className="absolute left-1.5 text-[9px] font-bold text-slate-400 select-none pointer-events-none">
                                                {subConfig.markupType === 'fixed' ? 'ر.س' : '%'}
                                              </span>
                                            </div>
                                          </div>
                                        </div>
                                      </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-1.5">
                              <div>
                                <label className="block text-[9px] text-slate-400 font-bold mb-0.5 font-sans">رابط خادم الاتصال (Endpoint URL)</label>
                                <input
                                  type="text"
                                  placeholder="https://api.carrier.com/v1/rates"
                                  value={carrier.apiEndpoint || ''}
                                  onChange={(e) => updateCarrierDetails(carrier.id, { apiEndpoint: e.target.value })}
                                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-mono text-left focus:outline-none"
                                />
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[9px] text-slate-400 font-bold mb-0.5 font-sans">مفتاح الوصول API Key</label>
                                  <input
                                    type="password"
                                    placeholder="••••••••••••••"
                                    value={carrier.apiKey || ''}
                                    onChange={(e) => updateCarrierDetails(carrier.id, { apiKey: e.target.value })}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-mono focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[9px] text-slate-400 font-bold mb-0.5 font-sans">اسم المستخدم / المعرف</label>
                                  <input
                                    type="text"
                                    placeholder="Username / ID"
                                    value={carrier.apiUserName || ''}
                                    onChange={(e) => updateCarrierDetails(carrier.id, { apiUserName: e.target.value })}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-mono focus:outline-none"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[9px] text-slate-400 font-bold mb-0.5 font-sans">كلمة مرور البوابة</label>
                                  <input
                                    type="password"
                                    placeholder="••••••••"
                                    value={carrier.apiPassword || ''}
                                    onChange={(e) => updateCarrierDetails(carrier.id, { apiPassword: e.target.value })}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-mono focus:outline-none"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[9px] text-slate-400 font-bold mb-0.5 font-sans font-sans">رقم الحساب لدى الناقل</label>
                                  <input
                                    type="text"
                                    placeholder="ACC1020304"
                                    value={carrier.apiAccountNumber || ''}
                                    onChange={(e) => updateCarrierDetails(carrier.id, { apiAccountNumber: e.target.value })}
                                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-mono focus:outline-none"
                                  />
                                </div>
                              </div>

                               <div className="mt-3 pt-3 border-t border-slate-200/60 space-y-3 text-right">
                                 <div className="flex items-center justify-between">
                                   <div className="text-right">
                                     <span className="block text-[10px] text-slate-700 font-bold font-sans">⚖️ تفعيل رسوم إضافية للوزن الزائد</span>
                                     <span className="block text-[8.5px] text-slate-400 font-sans">إضافة عمولة تلقائية عندما يتخطى وزن الشحنة حجزاً معيناً</span>
                                   </div>
                                   <label className="relative inline-flex items-center cursor-pointer">
                                     <input
                                       type="checkbox"
                                       checked={!!carrier.otoHeavyWeightActive}
                                       onChange={(e) => updateCarrierDetails(carrier.id, { otoHeavyWeightActive: e.target.checked })}
                                       className="sr-only peer"
                                     />
                                     <div className="w-8 h-4 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-600"></div>
                                   </label>
                                 </div>

                                 {carrier.otoHeavyWeightActive && (
                                   <div className="bg-amber-50/50 p-2.5 rounded-lg border border-amber-100 grid grid-cols-3 gap-2 text-right">
                                     <div>
                                       <label className="block text-[8.5px] text-amber-900 font-bold mb-0.5 font-sans">الأقصى (كجم)</label>
                                       <input
                                         type="number"
                                         min="0"
                                         value={carrier.otoHeavyWeightThreshold !== undefined ? carrier.otoHeavyWeightThreshold : 15}
                                         onChange={(e) => updateCarrierDetails(carrier.id, { otoHeavyWeightThreshold: parseFloat(e.target.value) || 0 })}
                                         className="w-full rounded-lg border border-amber-200 bg-white px-2 py-0.5 text-[9px] font-mono focus:outline-none text-center"
                                       />
                                     </div>
                                     <div>
                                       <label className="block text-[8.5px] text-amber-900 font-bold mb-0.5 font-sans">لكل زيادة (كجم)</label>
                                       <input
                                         type="number"
                                         min="1"
                                         value={carrier.otoHeavyWeightUnit !== undefined ? carrier.otoHeavyWeightUnit : 5}
                                         onChange={(e) => updateCarrierDetails(carrier.id, { otoHeavyWeightUnit: parseFloat(e.target.value) || 1 })}
                                         className="w-full rounded-lg border border-amber-200 bg-white px-2 py-0.5 text-[9px] font-mono focus:outline-none text-center"
                                       />
                                     </div>
                                     <div>
                                       <label className="block text-[8.5px] text-amber-900 font-bold mb-0.5 font-sans">الرسوم (ر.س)</label>
                                       <input
                                         type="number"
                                         min="0"
                                         value={carrier.otoHeavyWeightFee !== undefined ? carrier.otoHeavyWeightFee : 5}
                                         onChange={(e) => updateCarrierDetails(carrier.id, { otoHeavyWeightFee: parseFloat(e.target.value) || 0 })}
                                         className="w-full rounded-lg border border-amber-200 bg-white px-2 py-0.5 text-[9px] font-mono focus:outline-none text-center"
                                       />
                                     </div>
                                     <div className="col-span-3 text-[8.5px] text-amber-850 font-bold leading-normal font-sans">
                                       صيغة الشحن الأساسي حتى {carrier.otoHeavyWeightThreshold !== undefined ? carrier.otoHeavyWeightThreshold : 15} كجم، وتُضاف {carrier.otoHeavyWeightFee !== undefined ? carrier.otoHeavyWeightFee : 5} ريالات عن كل {carrier.otoHeavyWeightUnit !== undefined ? carrier.otoHeavyWeightUnit : 5} كجم إضافية.
                                     </div>
                                   </div>
                                 )}

                                 <div className="bg-sky-50/50 border border-sky-100 p-2 rounded-lg text-[8px] text-sky-850 leading-normal font-sans">
                                   📦 <strong>المعادلة الحجمية المعتمدة:</strong>
                                   <br />
                                   تُحسب تلقائياً بقسمة حاصل ضرب الأبعاد <strong>(الطول × العرض × الارتفاع) على 5000</strong>، ثم مقارنتها بالوزن الفعلي واحتساب السعر بناءً على الوزن الأكبر.
                                 </div>
                               </div>
                             </div>

                            )}

                             <p className="text-[8.5px] text-slate-400 leading-tight font-sans">
                              * تفعيل ربط API يلغي التسعيرة يدويًا ويقوم بحساب عروض الأسعار حياً وتحديثها مع إضافة هامش ربح الإدارة تلقائياً.
                            </p>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Carrier Specific Profit Settings Toggle & Collapsible form */}
                      <div className="mt-2 border-t border-slate-100 pt-2.5 space-y-2">
                        <button
                          type="button"
                          onClick={() => setProfitCardExpandedId(profitCardExpandedId === carrier.id ? null : carrier.id)}
                          className={`w-full text-center text-[10px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 border transition ${
                            (carrier.profitValue && carrier.profitValue > 0)
                              ? 'text-sky-700 bg-sky-50 border-sky-200 hover:bg-sky-100/50'
                              : profitCardExpandedId === carrier.id
                              ? 'text-indigo-700 bg-indigo-50 border-indigo-200'
                              : 'text-slate-600 bg-slate-50 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <TrendingUp className="h-3 w-3 text-current shrink-0" />
                          <span>تعديل هامش ربح {carrier.name} {(carrier.profitValue && carrier.profitValue > 0) ? `● (${carrier.profitValue} ${carrier.profitType === 'fixed' ? 'ر.س' : '%'})` : '● افتراضي'}</span>
                        </button>

                        {profitCardExpandedId === carrier.id && (
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/50 space-y-3.5 text-right">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-slate-500 font-bold">طريقة حساب الربح للشركة</span>
                              <div className="flex rounded-lg bg-white border p-0.5 max-w-xs shrink-0 font-sans">
                                <button
                                  type="button"
                                  onClick={() => updateCarrierDetails(carrier.id, { profitType: 'percentage' })}
                                  className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition ${carrier.profitType !== 'fixed' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                >
                                  نسبة مئوية (%)
                                </button>
                                <button
                                  type="button"
                                  onClick={() => updateCarrierDetails(carrier.id, { profitType: 'fixed' })}
                                  className={`px-2 py-0.5 text-[9px] font-bold rounded-md transition ${carrier.profitType === 'fixed' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                                >
                                  مبلغ ثابت (ر.س)
                                </button>
                              </div>
                            </div>

                            <div>
                              <div className="flex items-center justify-between gap-2">
                                <label className="block text-[9px] text-slate-400 font-bold mb-0.5 font-sans">قيمة الهامش المضاف لهذه الشركة</label>
                                <span className="text-[9px] text-sky-600 font-bold">
                                  {carrier.profitType === 'fixed' ? 'مبلغ ثابت يضاف على الشحنة' : 'نسبة مئوية تضاف على قيمة الشحنة'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 bg-white border rounded-xl p-2 select-none">
                                <input
                                  type="number"
                                  min={0}
                                  value={carrier.profitValue !== undefined ? carrier.profitValue : ''}
                                  onChange={(e) => {
                                    const val = Math.max(0, parseFloat(e.target.value) || 0);
                                    updateCarrierDetails(carrier.id, { profitValue: val });
                                  }}
                                  className="w-full text-center font-mono font-black text-slate-800 focus:outline-none text-xs"
                                  placeholder={carrier.profitType === 'fixed' ? 'مثال: 50' : 'مثال: 15'}
                                />
                                <span className="text-[10px] text-slate-450 font-bold shrink-0 border-r pr-2">
                                  {carrier.profitType === 'fixed' ? 'ر.س ثابت' : '% نسبة مئوية'}
                                </span>
                              </div>
                            </div>

                            <p className="text-[8px] text-slate-450 leading-tight font-sans">
                              * سيتم استخدام هذا الهامش المخصص لهذه الشركة بدلاً من هامش ربح المنصة الافتراضي الموحد ({profitMargin}%).
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Hazard Surcharge Settings Toggle & Collapsible form */}
                      <div className="mt-2 border-t border-slate-100 pt-2.5 space-y-2">
                        <button
                          type="button"
                          onClick={() => setHazardCardExpandedId(hazardCardExpandedId === carrier.id ? null : carrier.id)}
                          className={`w-full text-center text-[10px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 border transition ${
                            (carrier.hazardSurcharges && Object.keys(carrier.hazardSurcharges).length > 0)
                              ? 'text-amber-700 bg-amber-50 border-amber-200 hover:bg-amber-100/50'
                              : hazardCardExpandedId === carrier.id
                              ? 'text-indigo-700 bg-indigo-50 border-indigo-200'
                              : 'text-slate-600 bg-slate-50 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <ShieldAlert className="h-3 w-3 text-current shrink-0" />
                          <span>تعديل رسوم خطر الدول (بدل خطر) {(carrier.hazardSurcharges && Object.keys(carrier.hazardSurcharges).length > 0) ? `● (${Object.keys(carrier.hazardSurcharges).length} دولة)` : ''}</span>
                        </button>

                        {hazardCardExpandedId === carrier.id && (
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/50 space-y-3.5 text-right w-full">
                            <span className="text-[10px] text-slate-500 font-bold block">إضافة أو تحديث رسم خطر (بدل خطر) لدولة معينة:</span>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-right">
                              {/* Country Select */}
                              <div>
                                <label className="block text-[9px] text-slate-400 font-bold mb-0.5 font-sans">الدولة</label>
                                <select
                                  value={selectedHazardCountry}
                                  onChange={(e) => setSelectedHazardCountry(e.target.value)}
                                  className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] focus:outline-none"
                                >
                                  {COUNTRIES.map((c) => (
                                    <option key={c.code} value={c.code}>
                                      {c.flag} {c.nameAr} ({c.code})
                                    </option>
                                  ))}
                                </select>
                              </div>

                              {/* Amount Input */}
                              <div>
                                <label className="block text-[9px] text-slate-400 font-bold mb-0.5 font-sans font-sans">رسم الخطر (ر.س)</label>
                                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1 font-sans">
                                  <input
                                    type="number"
                                    min={0}
                                    value={hazardPriceInput}
                                    onChange={(e) => setHazardPriceInput(e.target.value)}
                                    placeholder="مثال: 50"
                                    className="w-full text-center font-mono font-bold text-slate-800 focus:outline-none text-[10px]"
                                  />
                                  <span className="text-[9px] text-slate-450 font-bold shrink-0">ر.س</span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const amount = parseFloat(hazardPriceInput) || 0;
                                if (amount <= 0) {
                                  alert('الرجاء إدخال قيمة رسم خطر أكبر من الصفر.');
                                  return;
                                }
                                const currentSurcharges = carrier.hazardSurcharges || {};
                                const updatedSurcharges = {
                                  ...currentSurcharges,
                                  [selectedHazardCountry]: amount,
                                };
                                updateCarrierDetails(carrier.id, { hazardSurcharges: updatedSurcharges });
                                setHazardPriceInput('');
                              }}
                              className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] py-1.5 rounded-lg transition"
                            >
                              إضافة / تحديث الرسم
                            </button>

                            {/* List of registered surcharges */}
                            {carrier.hazardSurcharges && Object.keys(carrier.hazardSurcharges).length > 0 && (
                              <div className="border-t border-slate-200/60 pt-2.5 space-y-1.5">
                                <span className="text-[9px] text-slate-400 font-bold block">الرسوم المضافة حالياً للشركة:</span>
                                <div className="space-y-1 max-h-[120px] overflow-y-auto pr-1">
                                  {Object.entries(carrier.hazardSurcharges).map(([cCode, amt]) => {
                                    const matchCountry = COUNTRIES.find(c => c.code === cCode);
                                    return (
                                      <div key={cCode} className="flex items-center justify-between bg-white border border-slate-100 rounded-lg p-1.5 text-[10px] font-sans">
                                        <div className="flex items-center gap-1 text-slate-700 font-bold">
                                          <span>{matchCountry?.flag || '🏳️'}</span>
                                          <span>{matchCountry?.nameAr || cCode}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <span className="font-mono font-extrabold text-amber-700 font-sans leading-none">+{amt} ر.س</span>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const updated = { ...carrier.hazardSurcharges };
                                              delete updated[cCode];
                                              updateCarrierDetails(carrier.id, { hazardSurcharges: updated });
                                            }}
                                            className="text-red-500 hover:text-red-700 p-0.5"
                                          >
                                            <Trash2 className="h-3 w-3" />
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Oversize Dimensions Surcharge Settings Toggle & Collapsible form */}
                      <div className="mt-2 border-t border-slate-100 pt-2.5 space-y-2">
                        <button
                          type="button"
                          onClick={() => setOversizeCardExpandedId(oversizeCardExpandedId === carrier.id ? null : carrier.id)}
                          className={`w-full text-center text-[10px] font-bold py-1.5 rounded-lg flex items-center justify-center gap-1 border transition ${
                            (carrier.oversizeThreshold && carrier.oversizeThreshold > 0 && carrier.oversizeSurcharge && carrier.oversizeSurcharge > 0)
                              ? 'text-orange-700 bg-orange-50 border-orange-200 hover:bg-orange-100/50'
                              : oversizeCardExpandedId === carrier.id
                              ? 'text-sky-700 bg-sky-50 border-sky-200'
                              : 'text-slate-600 bg-slate-50 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <Maximize className="h-3 w-3 text-current shrink-0" />
                          <span>تعديل رسوم الأبعاد الزائدة للكرتون {(carrier.oversizeThreshold && carrier.oversizeThreshold > 0) ? `● (أكبر من ${carrier.oversizeThreshold} سم)` : ''}</span>
                        </button>

                        {oversizeCardExpandedId === carrier.id && (
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/50 space-y-3 text-right w-full">
                            <span className="text-[10px] text-slate-505 font-bold block">تحديد حد الأبعاد الأقصى والرسوم الإضافية للشركة:</span>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-right">
                              {/* Dimension Threshold Input */}
                              <div>
                                <label className="block text-[9px] text-slate-400 font-bold mb-0.5 font-sans">حد الأبعاد الأقصى (سم)</label>
                                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1.5 font-sans font-sans">
                                  <input
                                    type="number"
                                    min={0}
                                    value={carrier.oversizeThreshold ?? ''}
                                    onChange={(e) => {
                                      const textVal = e.target.value;
                                      const val = textVal === '' ? undefined : Math.max(0, parseFloat(textVal) || 0);
                                      updateCarrierDetails(carrier.id, { oversizeThreshold: val });
                                    }}
                                    placeholder="مثال: 120"
                                    className="w-full text-center font-mono font-bold text-slate-800 focus:outline-none text-[10px]"
                                  />
                                  <span className="text-[9px] text-slate-450 font-bold shrink-0">سم</span>
                                </div>
                              </div>

                              {/* Oversize Surcharge Amount Input */}
                              <div>
                                <label className="block text-[9px] text-slate-400 font-bold mb-0.5 font-sans font-sans">الرسوم الإضافية للشركة (ر.س)</label>
                                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1.5 font-sans font-sans">
                                  <input
                                    type="number"
                                    min={0}
                                    value={carrier.oversizeSurcharge ?? ''}
                                    onChange={(e) => {
                                      const textVal = e.target.value;
                                      const val = textVal === '' ? undefined : Math.max(0, parseFloat(textVal) || 0);
                                      updateCarrierDetails(carrier.id, { oversizeSurcharge: val });
                                    }}
                                    placeholder="مثال: 100"
                                    className="w-full text-center font-mono font-bold text-slate-800 focus:outline-none text-[10px]"
                                  />
                                  <span className="text-[9px] text-slate-450 font-bold shrink-0">ر.س</span>
                                </div>
                              </div>
                            </div>
                            
                            <p className="text-[9px] text-indigo-650/90 leading-tight">
                              💡 سيتم تلقائياً تفعيل وإضافة رسوم قدرها <strong className="font-extrabold">({carrier.oversizeSurcharge || 0} ر.س)</strong> لو فاق أي بعد من أبعاد الكرتون (طول، عرض، ارتفاع) سقف الـ <strong className="font-extrabold">({carrier.oversizeThreshold || 0} سم)</strong>.
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-50/50 mt-1">
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => toggleCarrierStatus(carrier.id)}
                          className="text-[10px] font-bold text-indigo-600 hover:underline flex items-center gap-1 pr-1 font-sans cursor-pointer"
                        >
                          {carrier.isActive ? 'إلغاء التفعيل' : 'تفعيل البوابة'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleStartEditCarrier(carrier)}
                          className="text-[10px] font-bold text-blue-600 hover:underline flex items-center gap-1 font-sans cursor-pointer"
                        >
                          <Edit2 className="h-3 w-3" />
                          <span>تعديل البيانات</span>
                        </button>
                      </div>

                      {carrier.id !== 'oto' && (
                        <button
                          type="button"
                          onClick={() => deleteCarrier(carrier.id)}
                          className="text-[10px] font-bold text-red-500 hover:text-red-700 flex items-center gap-1 pl-1 font-sans cursor-pointer"
                          title="حذف شركة الشحن نهائياً"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>حذف الشراكة</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form to create new dynamic carrier */}
          <div className="rounded-2xl border border-slate-150/60 bg-white p-5 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h4 className="text-xs font-black text-[#163A6E] flex items-center gap-1">
                <Sparkles className="h-4.5 w-4.5 text-indigo-650" />
                <span>تسجيل بوابة شريك شحن إضافي</span>
              </h4>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                قم بتعبئة بيانات شريك الشحن لإدراجه فاعلاً في حساب الفروقات وتحديثات الأسعار المباشرة.
              </p>
            </div>

            <form onSubmit={handleCreateCarrierSubmit} className="space-y-3.5 text-right">
              <div>
                <label className="block text-[10px] text-slate-500 mb-1 font-bold">المُعرّف بالإنجليزية (بدون مسافات)*</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: smsa, dhl-express"
                  value={newCarrierId}
                  onChange={(e) => setNewCarrierId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/10 px-3 py-1.5 text-xs font-mono text-left font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 mb-1 font-bold">اسم الشركة المعتمد بالعربية*</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: سمسا إكسبريس - SMSA"
                  value={newCarrierName}
                  onChange={(e) => setNewCarrierName(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/10 px-3 py-1.5 text-xs text-slate-800 font-bold focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 mb-1 font-bold">الوصف التعريفي (البطاقة)</label>
                <input
                  type="text"
                  placeholder="مثال: شحن اقتصادي وسريع لجميع مناطق ومحافظات المملكة"
                  value={newCarrierSubtitle}
                  onChange={(e) => setNewCarrierSubtitle(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/10 px-3 py-1.5 text-xs text-slate-650 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">حرف شعار الشركة (1 حرف)*</label>
                  <input
                    type="text"
                    required
                    maxLength={1}
                    placeholder="مثال: S"
                    value={newCarrierLogoChar}
                    onChange={(e) => setNewCarrierLogoChar(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/10 py-1.5 text-center text-xs font-extrabold uppercase text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">لون الهوية البصرية الأساسية</label>
                  <div className="flex gap-1">
                    <input
                      type="color"
                      value={newCarrierColor}
                      onChange={(e) => setNewCarrierColor(e.target.value)}
                      className="h-7 w-8 rounded border border-slate-200 cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={newCarrierColor}
                      onChange={(e) => setNewCarrierColor(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 py-1 font-mono text-[10px] text-center text-slate-600"
                    />
                  </div>
                </div>
              </div>

              {/* Logo Image Upload / URL for New Carrier */}
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                <label className="block text-[10px] text-slate-600 font-bold">شعار شركة الشحن (صورة أو رابط - اختياري)</label>
                <div className="flex items-center gap-2.5">
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center font-extrabold text-sm shrink-0 overflow-hidden ${newCarrierLogoUrl ? 'bg-white border border-slate-200' : 'text-white'}`}
                    style={!newCarrierLogoUrl ? { backgroundColor: newCarrierColor } : {}}
                  >
                    {newCarrierLogoUrl ? (
                      <img src={newCarrierLogoUrl} alt="معاينة الشعار" className="h-full w-full object-contain p-1" />
                    ) : (
                      (newCarrierLogoChar || '?').toUpperCase()
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <label className="cursor-pointer rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 text-[10px] font-bold transition">
                        <span>رفع صورة الشعار</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const compressed = await compressLogoImage(file);
                              if (compressed) setNewCarrierLogoUrl(compressed);
                            }
                            e.target.value = '';
                          }}
                        />
                      </label>
                      {newCarrierLogoUrl && (
                        <button
                          type="button"
                          onClick={() => setNewCarrierLogoUrl('')}
                          className="rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-2 py-1 text-[10px] font-bold transition cursor-pointer"
                        >
                          إزالة الصورة
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      placeholder="أو الصق رابط صورة الشعار (URL)..."
                      value={newCarrierLogoUrl.startsWith('data:') ? '' : newCarrierLogoUrl}
                      onChange={(e) => setNewCarrierLogoUrl(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10px] font-mono text-left focus:outline-none focus:ring-1 focus:ring-indigo-400"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100/60 pt-3.5 my-1 text-slate-500 text-[10px]">خيارات التسعير الافتراضية كاحتياط</div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[9px] text-slate-400 mb-1 leading-none">أساسي (لأول كجم)*</label>
                  <input
                    type="number"
                    required
                    value={newCarrierBasePrice}
                    onChange={(e) => setNewCarrierBasePrice(parseInt(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/10 p-1 text-center font-mono text-xs font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-400 mb-1 leading-none">زائد (لكل كجم مضاف)*</label>
                  <input
                    type="number"
                    required
                    value={newCarrierPricePerKg}
                    onChange={(e) => setNewCarrierPricePerKg(parseInt(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/10 p-1 text-center font-mono text-xs font-bold text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[9px] text-slate-450 mb-1 leading-none">المدة (عربي)*</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: 3-5 أيام"
                    value={newCarrierEstimatedDays}
                    onChange={(e) => setNewCarrierEstimatedDays(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50/10 p-1 text-center text-xs text-slate-800 font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 mb-1 font-bold">نوع ومكان ظهور الشركة للعميل (أين تظهر؟)</label>
                <select
                  value={newCarrierVisibility}
                  onChange={(e) => setNewCarrierVisibility(e.target.value as any)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/10 px-3 py-1.5 text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-400"
                >
                  <option value="both">الشحن الداخلي والمحلي والدولي معاً (الكل)</option>
                  <option value="local">الشحن الداخلي فقط (داخل السعودية)</option>
                  <option value="international">الشحن الدولي فقط (خارجي)</option>
                </select>
              </div>

              {/* Overweight Fee Configuration (رسوم الوزن الزائد) */}
              <div className="border-t border-slate-100/60 pt-3.5 my-2 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-700 font-bold flex items-center gap-1">
                    <span>⚖️</span>
                    <span>إعداد رسوم الوزن الزائد للشركة</span>
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newCarrierHeavyWeightActive}
                      onChange={(e) => setNewCarrierHeavyWeightActive(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>

                {newCarrierHeavyWeightActive && (
                  <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-150 animate-fadeIn font-sans">
                    <div>
                      <label className="block text-[8px] text-slate-500 mb-1 leading-none font-bold">حد الوزن (كجم)</label>
                      <input
                        type="number"
                        min={0}
                        value={newCarrierHeavyWeightThreshold}
                        onChange={(e) => setNewCarrierHeavyWeightThreshold(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full rounded-lg border border-slate-200 bg-white p-1 text-center font-mono text-[11px] font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                        placeholder="فوق 15 كجم"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] text-slate-500 mb-1 leading-none font-bold">كل وحدة زائدة (كجم)</label>
                      <input
                        type="number"
                        min={1}
                        value={newCarrierHeavyWeightUnit}
                        onChange={(e) => setNewCarrierHeavyWeightUnit(Math.max(1, parseFloat(e.target.value) || 1))}
                        className="w-full rounded-lg border border-slate-200 bg-white p-1 text-center font-mono text-[11px] font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                        placeholder="مثلا لكل 5 كجم"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] text-slate-500 mb-1 leading-none font-bold">رسوم الوحدة (ر.س)</label>
                      <input
                        type="number"
                        min={0}
                        value={newCarrierHeavyWeightFee}
                        onChange={(e) => setNewCarrierHeavyWeightFee(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full rounded-lg border border-slate-200 bg-white p-1 text-center font-mono text-[11px] font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                        placeholder="+5 ر.س"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-2.5 mt-4 text-xs transition shadow-sm tracking-wide flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>ربط وإطلاق شريك الشحن فورا</span>
              </button>
            </form>
          </div>

          {/* Maintenance Mode Configuration Card */}
          <div className="rounded-2xl border border-red-100 bg-red-50/15 p-5 shadow-sm space-y-4 text-right">
            <div className="border-b border-red-100 pb-3 flex items-center justify-between" dir="rtl">
              <div>
                <h4 className="text-xs font-black text-red-950 flex items-center gap-1.5 leading-none">
                  <span className="p-1.5 rounded-lg bg-red-600 text-white"><ShieldAlert className="h-3.5 w-3.5" /></span>
                  <span>وضع صيانة المتجر (Maintenance Mode)</span>
                </h4>
                <p className="text-[10px] text-slate-500 mt-1.5 leading-normal">
                  تفعيل هذا الوضع سيغلق المتجر بالكامل أمام العملاء وعرض صفحة "تحت الصيانة"، مع تمكين فريق الإدارة فقط من الدخول والتصفح بشكل طبيعي.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsMaintenanceModeEnabled && setIsMaintenanceModeEnabled(!isMaintenanceModeEnabled)}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  isMaintenanceModeEnabled ? 'bg-red-600' : 'bg-slate-300'
                }`}
                id="toggle-maintenance-mode-btn"
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isMaintenanceModeEnabled ? '-translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
            
            <div className={`p-3.5 rounded-xl text-xs leading-relaxed ${
              isMaintenanceModeEnabled 
                ? 'bg-red-50 border border-red-200 text-red-800 font-bold' 
                : 'bg-emerald-50 border border-emerald-100 text-emerald-800'
            }`} dir="rtl">
              {isMaintenanceModeEnabled ? (
                <div className="flex gap-2">
                  <span className="text-base">⚠️</span>
                  <div>
                    <strong className="block font-black text-xs">وضع الصيانة نَشِط حالياً!</strong>
                    <span className="text-[11px] block mt-0.5 font-normal">الزوار والعملاء يشاهدون حالياً صفحة الصيانة المؤقتة مع إمكانية التواصل معك بالواتساب. بصفتك مديراً، يمكنك تصفح المتجر وإطلاق الفواتير بشكل طبيعي وإيقاف هذا الوضع في أي وقت.</span>
                  </div>
                </div>
              ) : (
                <div className="flex gap-2">
                  <span className="text-base font-sans mt-0.5">🟢</span>
                  <div>
                    <strong className="block font-black text-xs">المتجر مفتوح ومتاح للجميع</strong>
                    <span className="text-[11px] block mt-0.5 font-normal">بوابة شيب جيت تعمل بالكامل وتستقبل حسابات الشحن وتتبع الطلبات والدفع بشكل طبيعي للجمهور.</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Support and System Notification Settings */}
          <form onSubmit={handleSaveSystemSettings} className="rounded-2xl border border-emerald-100 bg-emerald-50/10 p-5 shadow-sm space-y-4 text-right">
            <div className="border-b border-emerald-100 pb-3">
              <h4 className="text-xs font-black text-emerald-950 flex items-center gap-1.5 leading-none">
                <span className="p-1.5 rounded-lg bg-emerald-600 text-white"><Phone className="h-3.5 w-3.5" /></span>
                <span>إعدادات إشعار الإدارة والدعم الفني</span>
              </h4>
              <p className="text-[10px] text-slate-500 mt-1.5 leading-normal">
                تحرير قنوات التواصل المعتمدة لعرضها للعملاء وإرسال تفاصيل الإيصالات بنجاح.
              </p>
            </div>

            {settingsSaveMsg && (
              <div className={`p-3 rounded-xl text-xs font-bold border ${
                settingsSaveMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                {settingsSaveMsg.text}
              </div>
            )}

            <div className="space-y-4" dir="rtl">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">رقم الوتساب الإداري المباشر</label>
                <input
                  type="text"
                  placeholder="مثال: 966578808983"
                  value={adminWhatsApp}
                  onChange={(e) => setAdminWhatsApp(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-sans font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <span className="text-[9px] text-slate-450 mt-1 block leading-normal">
                  اكتب الرقم مدمجاً برمز الدولة بدون أي فواصل أو علامة + ليتحول العميل له تلقائياً.
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">البريد الإلكتروني المعتمد للإدارة</label>
                <input
                  type="email"
                  placeholder="مثال: shipgate2020@gmail.com"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-sans font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <span className="text-[9px] text-slate-450 mt-1 block leading-normal">
                  البريد الإلكتروني المخصص لتوجيه المعاملات عليه ومراجعته.
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">معرف تتبع إحصائيات جوجل (Google Analytics ID)</label>
                <input
                  type="text"
                  placeholder="مثال: G-1234567890"
                  value={googleAnalyticsId}
                  onChange={(e) => setGoogleAnalyticsId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500"
                  dir="ltr"
                />
                <span className="text-[9px] text-slate-450 mt-1 block leading-normal">
                  أدخل رمز تتبع Google Analytics الخاص بك (يبدأ بـ G-). سيتم تفعيل وتثبيت كود قياس وتحليل الزوار تلقائياً في المتصفح لمراقبة حركة المرور وتدفق الزبائن على المنصة.
                </span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 px-4 text-xs transition duration-200 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer mt-2"
            >
              <span>حفظ وتعميم رقم الواتساب، البريد المعتمد ومعرف جوجل للتحليل 💾</span>
            </button>
          </form>

          {/* Bank Transfer Details Settings */}
          <form onSubmit={handleSaveSystemSettings} className="rounded-2xl border border-blue-100 bg-blue-50/10 p-5 shadow-sm space-y-4 text-right">
            <div className="border-b border-blue-100 pb-3">
              <h4 className="text-xs font-black text-blue-950 flex items-center gap-1.5 leading-none">
                <span className="p-1.5 rounded-lg bg-blue-600 text-white"><Phone className="h-3.5 w-3.5" /></span>
                <span>إعدادات الحساب البنكي الرسمي (لإيداع المدفوعات)</span>
              </h4>
              <p className="text-[10px] text-slate-500 mt-1.5 leading-normal">
                قم بتحديث وتغيير معلومات الحساب المصرفي المعروض للعملاء في نافذة الدفع المصرفي لضمان تحويل المبالغ.
              </p>
            </div>

            {settingsSaveMsg && (
              <div className={`p-3 rounded-xl text-xs font-bold border ${
                settingsSaveMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                {settingsSaveMsg.text}
              </div>
            )}

            <div className="space-y-4" dir="rtl">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">اسم المصرف / البنك</label>
                <input
                  type="text"
                  placeholder="مثال: مصرف الراجحي"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">اسم صاحب الحساب المستفيد</label>
                <input
                  type="text"
                  placeholder="مثال: مؤسسة بوابة شوب قيت للشحن اللوجستي"
                  value={bankAccountName}
                  onChange={(e) => setBankAccountName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">رقم الحساب الجاري</label>
                <input
                  type="text"
                  placeholder="رقم الحساب المصرفي"
                  value={bankAccountNumber}
                  onChange={(e) => setBankAccountNumber(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-right"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5">الآيبان الدولي (IBAN)</label>
                <input
                  type="text"
                  placeholder="مثال: SA824000..."
                  value={bankIban}
                  onChange={(e) => setBankIban(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500 text-right"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-2.5 px-4 text-xs transition duration-200 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer mt-2"
            >
              <span>حفظ وتعميم معلومات الحساب البنكي 💾</span>
            </button>
          </form>
        </div>
      </div>
      ) : activeTab === 'margins' ? (
        /* MARGINS & PROFITS SETTINGS SUB-TAB */
        <div className="space-y-6" dir="rtl">
          {/* Header Advice Card */}
          <div className="rounded-2xl border border-sky-100 bg-sky-50/20 p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="h-10 w-10 rounded-xl bg-sky-500/15 flex items-center justify-center text-sky-600 shrink-0">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-black text-slate-800">إدارة هوامش الأرباح المضافة للمنصة والشركات (Mazen Profit Settings)</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                  هنا يمكنك تفعيل وتحديد هامش الربح المالي لجميع عروض الأسعار المقارنة لعملائك. يمكنك فرض نسبة مئوية عامة للمستفيدين أو تخصيص مبالغ مقطوعة (ثابتة) أو مئوية فريدة لكل شركة ناقلة على حدة (فيدكس، أرامكس، دي إتش إل).
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Pricing Margin Simulator */}
          <div className="rounded-2xl border border-indigo-150 bg-indigo-50/5 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-indigo-50 pb-3">
              <h4 className="text-xs font-black text-slate-800 flex items-center gap-2">
                <Info className="h-4.5 w-4.5 text-indigo-600" />
                <span>محاكي فوري لاحتساب الأرباح (Live Simulation)</span>
              </h4>
              <span className="text-[10px] text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded font-bold uppercase tracking-wider font-mono">تحديث فوري تلقائي</span>
            </div>
            
            <p className="text-[11px] text-slate-500 max-w-2xl leading-normal">
              أدخل تكلفة شحن أساسية (سعر المصدر الافتراضي) لترى بدقة القيمة المُضافة كربح وصافي السعر النهائي الذي سيظهر للعميل في محرك البحث والفوترة:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm font-sans">
              <div className="space-y-1 md:col-span-1">
                <label className="block text-[11px] font-black text-slate-700">سعر المصنع/المصدر للتجربة:</label>
                <div className="relative rounded-lg bg-slate-50 border border-slate-200 p-2 flex items-center">
                  <input
                    type="number"
                    min={1}
                    value={demoBasePrice}
                    onChange={(e) => setDemoBasePrice(Math.max(1, parseFloat(e.target.value) || 0))}
                    className="w-full text-center font-mono font-black text-slate-850 bg-transparent focus:outline-none text-xs"
                  />
                  <span className="text-[10px] font-bold text-slate-400 shrink-0">ر.س</span>
                </div>
              </div>

              <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {carriers.map((carrier) => {
                  const pType = carrier.profitType || 'percentage';
                  const pVal = carrier.profitValue !== undefined ? carrier.profitValue : profitMargin;
                  
                  // Calculate dynamic added rate
                  let calculatedProfit = 0;
                  if (pType === 'fixed') {
                    calculatedProfit = Number(pVal);
                  } else {
                    calculatedProfit = (demoBasePrice * Number(pVal)) / 100;
                  }
                  
                  const finalCustomerPrice = demoBasePrice + calculatedProfit;

                  return (
                    <div key={`sim-${carrier.id}`} className="p-3 rounded-xl border border-slate-100 bg-slate-50/50 space-y-1.5 hover:shadow-inner transition">
                      <div className="flex items-center gap-1.5 mb-1 justify-between">
                        <span className="text-xs font-bold text-slate-800">{carrier.name}</span>
                        <span className="text-[9px] bg-slate-100 text-slate-400 px-1 py-0.5 rounded uppercase font-mono font-bold">{carrier.id}</span>
                      </div>
                      
                      <div className="text-[10px] text-slate-500 leading-normal font-sans space-y-0.5">
                        <div className="flex justify-between">
                          <span>الهامش المطبق:</span>
                          <span className="font-bold text-slate-750 font-mono">
                            {pType === 'fixed' ? `${pVal} ر.س` : `${pVal}%`}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>الربح المضاف:</span>
                          <span className="font-bold text-emerald-600 font-mono">+{calculatedProfit.toFixed(1)} ر.س</span>
                        </div>
                        <div className="flex justify-between text-[#163A6E] font-medium font-mono pt-1 border-t border-dashed border-slate-200">
                          <span>السعر للعميل:</span>
                          <span className="font-extrabold">{finalCustomerPrice.toFixed(1)} ر.س</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Form settings */}
          <form onSubmit={handleSaveProfitSettings} className="rounded-2xl border border-sky-100 bg-gradient-to-br from-white to-sky-50/15 p-6 shadow-sm space-y-5 text-right w-full">
            <div className="flex items-center justify-between border-b border-sky-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-sky-600 text-white flex items-center justify-center shadow-sm">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800">إعدادات هوامش الأرباح المضافة للمنصة والشركات (Mazen Margins)</h4>
                  <p className="text-[10px] text-slate-400">تعديل النسبة التلقائي والمخصص المفروض عند احتساب عروض الأسعار للعملاء</p>
                </div>
              </div>
            </div>

            {profitSaveMsg && (
              <div className={`p-4 rounded-xl text-xs font-bold border transition duration-200 shadow-sm ${
                profitSaveMsg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                {profitSaveMsg.text}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Fallback general margin */}
              <div className="lg:col-span-4 bg-white p-5 rounded-xl border border-sky-100 space-y-3 shadow-inner">
                <span className="text-[11px] font-black text-slate-700 block">📢 الهامش الافتراضي للمنصة (الاحتياطي)</span>
                <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
                  يُطبق تلقائياً كـ (نسبة مئوية) على أي ناقل شحن لم يتم تحديد هامش مخصص له في الجدول المجاور لشوب قيت.
                </p>
                <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5 select-none">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={profitMargin}
                    onChange={(e) => setProfitMargin(Math.max(0, parseFloat(e.target.value) || 0))}
                    className="w-full text-center font-mono font-black text-slate-800 bg-transparent focus:outline-none text-sm"
                    placeholder="15"
                  />
                  <span className="text-xs text-slate-400 font-bold shrink-0 border-r pr-2.5">% نسبة</span>
                </div>
              </div>

              {/* Per carrier specific configuration */}
              <div className="lg:col-span-8 bg-white p-5 rounded-xl border border-sky-150/60 space-y-4 w-full">
                <span className="text-[11px] font-black text-slate-700 block">💼 هوامش الأرباح المخصصة لكل شركة شحن على حدة</span>
                
                <div className="space-y-3 max-h-[355px] overflow-y-auto pr-1">
                  {carriers.filter(c => c.id !== 'oto').map((carrier) => {
                    const isHex = carrier.color.startsWith('#');
                    const bgCol = isHex ? carrier.color : '#2563eb';
                    const pType = carrier.profitType || 'percentage';
                    const pVal = carrier.profitValue !== undefined ? carrier.profitValue : '';

                    return (
                      <div key={`profit-setting-${carrier.id}`} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/40 hover:bg-slate-50 transition">
                        <div className="flex items-center gap-2.5">
                          <div 
                            className={`h-8.5 w-8.5 rounded-lg flex items-center justify-center font-extrabold text-xs shrink-0 shadow-sm overflow-hidden ${carrier.logoUrl ? 'bg-white border border-slate-200' : 'text-white'}`}
                            style={!carrier.logoUrl ? { backgroundColor: bgCol } : {}}
                          >
                            {carrier.logoUrl ? (
                              <img src={carrier.logoUrl} alt={carrier.name} className="h-full w-full object-contain p-0.5" referrerPolicy="no-referrer" />
                            ) : (
                              carrier.logoChar
                            )}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-slate-800 block leading-tight">{carrier.name}</span>
                            <span className="text-[9px] text-slate-400 font-mono block">معرف: {carrier.id}</span>
                          </div>
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {/* Type toggle */}
                          <div className="flex rounded-lg bg-white border p-0.5 shrink-0 font-sans">
                            <button
                              type="button"
                              onClick={() => updateCarrierDetails(carrier.id, { profitType: 'percentage' })}
                              className={`px-3 py-1 text-[9px] font-bold rounded-md transition ${pType !== 'fixed' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                            >
                              نسبة (%)
                            </button>
                            <button
                              type="button"
                              onClick={() => updateCarrierDetails(carrier.id, { profitType: 'fixed' })}
                              className={`px-3 py-1 text-[9px] font-bold rounded-md transition ${pType === 'fixed' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                            >
                              ثابت (ر.س)
                            </button>
                          </div>

                          {/* Value input */}
                          <div className="flex items-center gap-1 bg-white border rounded-lg p-1.5 w-32">
                            <input
                              type="number"
                              min={0}
                              value={pVal}
                              onChange={(e) => {
                                const val = e.target.value === '' ? undefined : Math.max(0, parseFloat(e.target.value) || 0);
                                updateCarrierDetails(carrier.id, { profitValue: val });
                              }}
                              className="w-full text-center font-mono font-bold text-slate-800 focus:outline-none text-xs"
                              placeholder={`العام: ${profitMargin}`}
                            />
                            <span className="text-[10px] text-slate-400 font-medium shrink-0">
                              {pType === 'fixed' ? 'ر.س' : '%'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[9px] text-slate-450 leading-relaxed font-sans">
                  💡 <strong>ملاحظة هامة:</strong> إذا تركت قيمة هامش الربح لإحدى الشركات فارغة أو 0، فسيعتمد النظام تلقائياً على الهامش الاحتياطي العام للمنصة ({profitMargin}%).
                </p>
              </div>

            </div>

            {/* Submit Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-sky-100/60 mt-2">
              <p className="text-[10px] text-slate-400 leading-normal max-w-md">
                ⚠️ تأكد من النقر على زر الحفظ لحفظ وتثبيت جميع الهوامش وتعديلات شركات الشحن والشركاء فورياً في محركات البحث ومقارنات الأوزان للعملاء.
              </p>
              <button
                type="submit"
                className="rounded-xl bg-sky-600 hover:bg-sky-700 active:scale-95 text-white font-extrabold py-3 px-6 text-xs transition duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <TrendingUp className="h-4 w-4" />
                <span>حفظ وتعميم عروض وإعدادات الأرباح للعملاء 💾</span>
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" dir="rtl">
          {/* Right Column: Customers List */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                <Database className="h-4.5 w-4.5 text-emerald-600 font-bold" />
                <span>قائمة العملاء المعتمدين والحسابات</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-1 leading-normal">
                تصفح مستخدمي بوابة شوب قيت، قم بتعطيل حساب، أو تعديل البيانات الشخصية ووضع ملاحظات سرية.
              </p>
            </div>

            {/* Filter */}
            <div className="relative">
              <input
                type="text"
                value={userSearchText}
                onChange={(e) => setUserSearchText(e.target.value)}
                placeholder="ابحث باسم العميل أو بريده أو جواله..."
                className="w-full rounded-xl border border-slate-205 bg-slate-50/50 p-2.5 pr-9 text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:bg-white"
              />
              <Search className="absolute right-3 top-3 h-4 w-4 text-slate-400" />
            </div>

            {/* Admin Security Settings Fast Toggler Box */}
            <div className="bg-gradient-to-br from-indigo-50/55 to-slate-50 rounded-xl p-3 border border-indigo-100/60 flex flex-col gap-1.5 text-right">
              <span className="text-[10px] font-black text-indigo-900 flex items-center gap-1 leading-none">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                <span>إدارة الصلاحيات والأمان والخصوصية:</span>
              </span>
              <button
                type="button"
                onClick={() => setSelectedUserEmail(null)}
                className={`w-full rounded-lg py-1.5 px-3 text-xs font-extrabold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  !selectedUserEmail
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white text-indigo-700 hover:bg-slate-100 border border-indigo-100'
                }`}
              >
                <Key className="h-3.5 w-3.5 shrink-0" />
                <span>تغيير كلمة المرور وإضافة حسابات مساعدة</span>
              </button>
            </div>

            {/* Clients Cards Scrollbox */}
            <div className="space-y-3.5 max-h-[600px] overflow-y-auto pr-1">
              {userAccounts
                .filter(u => 
                  u.email.toLowerCase().includes(userSearchText.toLowerCase()) || 
                  (u.fullName && u.fullName.toLowerCase().includes(userSearchText.toLowerCase())) ||
                  (u.phone && u.phone.includes(userSearchText))
                )
                .map((client) => {
                  const clientOrders = orders.filter(o => o.userEmail === client.email);
                  const isSelected = selectedUserEmail === client.email;
                  
                  return (
                    <div
                      key={client.email}
                      onClick={() => {
                        setSelectedUserEmail(client.email);
                        // Reset shipment checklist upon selection switch to avoid spilling over
                        setSelectedShipmentIds({});
                      }}
                      className={`rounded-xl p-3.5 border transition cursor-pointer text-right relative flex flex-col justify-between ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/20 ring-1 ring-emerald-600'
                          : 'border-slate-150 hover:border-slate-205 bg-white shadow-sm'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-black text-slate-850 block">
                            {client.fullName || 'عميل مسجل جديد'}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 block mt-0.5">
                            {client.email}
                          </span>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className={`px-2 py-0.5 text-[9px] font-bold rounded-lg ${
                            client.status === 'suspended'
                              ? 'bg-red-50 text-red-600 border border-red-100'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          }`}>
                            {client.status === 'suspended' ? '🚫 معطل وموقف' : '✅ نشط فعال'}
                          </span>
                          {client.resetRequested && (
                            <span className="px-2 py-0.5 text-[9px] font-black rounded-lg bg-amber-100 text-amber-800 border border-amber-200 animate-pulse">
                              ⚠️ طلب استعادة كلمة مرور
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-3.5 pt-2.5 border-t border-slate-100/60 text-[10px] text-slate-500 font-sans">
                        <div>
                          <strong>الجوال:</strong> {client.phone || 'غير مدرج'}
                        </div>
                        <div className="text-left font-bold text-slate-650 flex items-center justify-end gap-1.5 flex-wrap">
                          <span>📦 {clientOrders.length} شحنة</span>
                          <span className="bg-emerald-50 text-emerald-800 border border-emerald-150 font-black px-1.5 py-0.5 rounded">
                            🪙 {client.walletBalance !== undefined ? client.walletBalance.toFixed(2) : '0.00'} ر.س
                          </span>
                        </div>
                      </div>

                      {client.notes && (
                        <div className="mt-2 bg-slate-50 rounded-lg p-2 text-[9px] text-slate-500 font-medium line-clamp-1 border border-dashed border-slate-200">
                          📌 {client.notes}
                        </div>
                      )}

                      {/* Control buttons */}
                      <div className="flex gap-1.5 justify-end mt-3 border-t border-slate-100/40 pt-2.5 flex-wrap" onClick={e => e.stopPropagation()}>
                        {client.resetRequested && (
                          <button
                            type="button"
                            onClick={() => clearPasswordResetRequest(client.email)}
                            className="p-1 px-2 rounded-lg border border-amber-200 bg-amber-50 hover:bg-amber-100 text-[10px] font-black text-amber-700 flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="h-3 w-3 text-amber-600" />
                            <span>تم الحل / مسح الطلب</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleEditUserClick(client)}
                          className="p-1 px-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[10px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 className="h-3 w-3 text-slate-500" />
                          <span>تعديل الحساب</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUserAccount(client.email)}
                          className="p-1 px-2 rounded-lg border border-red-100 bg-red-50 hover:bg-red-100 text-[10px] font-bold text-red-600 flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3 text-red-500" />
                          <span>حذف</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

              {userAccounts.length === 0 && (
                <div className="text-center py-8 text-xs text-slate-400 font-bold">
                  لا يوجد أي حسابات عملاء مسجلين حالياً.
                </div>
              )}
            </div>
          </div>

          {/* Left Column: Customer Detailed Workspace & Invoicing Panel */}
          <div className="lg:col-span-7 space-y-6">
            {selectedUserEmail ? (() => {
              const client = userAccounts.find(x => x.email === selectedUserEmail);
              if (!client) return null;
              
              const clientOrders = orders.filter(o => o.userEmail === client.email);
              const selectedOrdersCount = clientOrders.filter(o => selectedShipmentIds[o.id]).length;

              return (
                <div className="space-y-6">
                  {/* Card 1: Client profile & Private note updating */}
                  <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4 text-right">
                    <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-black text-emerald-950 uppercase">بيانات الملف الشخصي والملاحظات للمستفيد</h4>
                        <p className="text-[10px] text-slate-400 mt-1">تعديل الملاحظات الإدارية السرية والاطلاع على رصيد الشحنات للعميل المعين</p>
                      </div>
                      <span className="text-xs font-black font-sans text-[#163A6E] bg-slate-100 rounded-xl px-3 py-1">
                        {client.fullName || client.email}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium text-slate-750 font-sans">
                      <div className="bg-slate-50/50 rounded-xl p-3 border">
                        <span className="text-[10px] text-slate-400 font-bold block">البريد الإلكتروني للعميل</span>
                        <span className="font-mono text-slate-800 font-bold block mt-1 break-all">{client.email}</span>
                      </div>
                      <div className="bg-slate-50/50 rounded-xl p-3 border">
                        <span className="text-[10px] text-slate-400 font-bold block">رقم الجوال</span>
                        <span className="font-mono text-slate-800 font-bold block mt-1">{client.phone || 'غير مسجل'}</span>
                      </div>
                      <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3 text-right">
                        <span className="text-[10px] text-emerald-800 font-bold block">💰 الرصيد الحالي للمحفظة</span>
                        <span className="font-mono font-black text-emerald-950 text-sm block mt-1">
                          {client.walletBalance !== undefined ? client.walletBalance.toFixed(2) : '0.00'} ر.س
                        </span>
                      </div>
                    </div>

                    {client.recoveryCode && (
                      <div className="bg-amber-50/90 border border-amber-200 rounded-xl p-3.5 text-right flex flex-col gap-1.5 font-sans">
                        <span className="text-[10px] font-black text-amber-850 flex items-center gap-1">
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse"></span>
                          <span>🔑 رمز استعادة الحساب المؤقت النشط المطلوب لهذا العميل:</span>
                        </span>
                        <div className="flex justify-between items-center bg-white p-2.5 rounded-xl border border-amber-200 mt-1">
                          <span className="font-mono text-sm font-black text-amber-950 tracking-widest">{client.recoveryCode}</span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(client.recoveryCode || '');
                              alert('تم نسخ رمز التفعيل المؤقت للعميل!');
                            }}
                            className="text-[10px] font-black text-amber-700 bg-amber-100 hover:bg-amber-200 rounded-lg px-3 py-1 transition cursor-pointer"
                          >
                            نسخ الرمز
                          </button>
                        </div>
                        <p className="text-[9px] text-amber-600 leading-normal mt-0.5">
                          * تم طلب رمز الاستعادة في: {client.recoveryRequestedAt ? new Date(client.recoveryRequestedAt).toLocaleString('ar-SA') : 'تاريخ غير معروف'}
                        </p>
                      </div>
                    )}

                    {/* Wallet Balance Adjuster */}
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-205 space-y-3 font-sans text-right">
                      <h5 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                        <span>🪙 إدارة وإيداع رصيد محفظة العميل</span>
                      </h5>
                      <p className="text-[10px] text-slate-500 leading-normal">
                        يمكنك شحن رصيد العميل مباشرة أو الخصم منه بالعملة المحلية (ريال سعودي). الرصيد الحالي المتوفر للعميل: <strong className="text-emerald-700 font-mono font-black">{client.walletBalance !== undefined ? client.walletBalance.toFixed(2) : '0.00'} ر.س</strong>
                      </p>

                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 pt-1">
                        <div className="relative w-full sm:w-44">
                          <input
                            type="number"
                            min="0.01"
                            step="0.01"
                            placeholder="0.00"
                            value={walletAmountInput}
                            onChange={(e) => setWalletAmountInput(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 pr-8 text-xs font-mono font-bold focus:outline-none focus:ring-1 focus:ring-emerald-500 text-center"
                          />
                          <span className="absolute left-2.5 top-2.5 text-[10px] font-bold text-slate-400">ر.س</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const val = parseFloat(walletAmountInput);
                            if (isNaN(val) || val <= 0) {
                              alert('يرجى تحديد مبلغ صحيح أكبر من الصفر.');
                              return;
                            }
                            const currentBal = client.walletBalance || 0;
                            const newBal = parseFloat((currentBal + val).toFixed(2));
                            setUserAccounts(prev => prev.map(u => u.email === client.email ? { ...u, walletBalance: newBal } : u));
                            setWalletAmountInput('');
                            alert(`تمت إضافة ${val} ر.س بنجاح لرصيد العميل ${client.fullName || client.email}`);
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-1.5 px-3.5 rounded-lg transition shrink-0 cursor-pointer"
                        >
                          ➕ إضافة للرصيد
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const val = parseFloat(walletAmountInput);
                            if (isNaN(val) || val <= 0) {
                              alert('يرجى تحديد مبلغ صحيح أكبر من الصفر.');
                              return;
                            }
                            const currentBal = client.walletBalance || 0;
                            if (currentBal < val) {
                              if (!window.confirm('رصيد العميل الحالي (المتبقي) أقل من المبلغ المراد سحبه/خصمه. هل تريد الاستمرار بالخصم وظهور رصيد مدين سالب؟')) {
                                return;
                              }
                            }
                            const newBal = parseFloat((currentBal - val).toFixed(2));
                            setUserAccounts(prev => prev.map(u => u.email === client.email ? { ...u, walletBalance: newBal } : u));
                            setWalletAmountInput('');
                            alert(`تم خصم ${val} ر.س بنجاح من رصيد العميل ${client.fullName || client.email}`);
                          }}
                          className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-1.5 px-3.5 rounded-lg transition shrink-0 cursor-pointer"
                        >
                          ➖ خصم من الرصيد
                        </button>
                      </div>
                    </div>

                    {/* Private Notes Section */}
                    <div className="space-y-2">
                      <label className="block text-xs font-black text-slate-705">✍️ ملاحظات الإدارة الخاصة بالعميل (سرية وغير مرئية للعميل في واجهته):</label>
                      <textarea
                        rows={3}
                        value={client.notes || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setUserAccounts(prev => prev.map(u => u.email === client.email ? { ...u, notes: val } : u));
                        }}
                        placeholder="اكتب هنا الملاحظات الائتمانية الخاصة أو الخصومات، والملحوظات الداخلية للعميل..."
                        className="w-full rounded-xl border border-slate-205 p-3 text-xs text-slate-850 font-medium bg-slate-50/20 focus:bg-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                      <div className="flex items-center gap-1.5 text-[10px] text-emerald-700 font-semibold bg-emerald-50/50 rounded-lg p-2 border border-emerald-100">
                        <Info className="h-4 w-4 shrink-0 text-emerald-600" />
                        <span>سيتم حفظ الملاحظات تلقائياً في المتصفح وتأمينها للنطاق الإداري فقط.</span>
                      </div>
                    </div>
                  </div>

                  {/* Card 2: Shipments List & Selection checkboxes */}
                  <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4 text-right">
                    <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-black text-blue-900 uppercase">سجل الشحنات والطلبات التابعة للعميل</h4>
                        <p className="text-[10px] text-slate-400 mt-1">اختر الشحنات المعينة لإصدار فاتورة موحدة مجمعة للعميل يدوياً</p>
                      </div>
                      <span className="text-[10px] bg-red-50 text-red-750 font-black px-2 py-1 rounded-lg border border-red-100">
                        القطع لحساب الفاتورة: {selectedOrdersCount} مختارة
                      </span>
                    </div>

                    {/* Filtered shipments list */}
                    <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1">
                      {clientOrders.map((order) => {
                        const isChecked = !!selectedShipmentIds[order.id];
                        
                        return (
                          <div
                            key={order.id}
                            className={`rounded-xl p-3 border transition flex items-start gap-3 text-right leading-relaxed ${
                              isChecked
                                ? 'border-blue-600 bg-blue-50/10'
                                : 'border-slate-150 hover:bg-slate-50/40 bg-white'
                            }`}
                          >
                            {/* Checkbox */}
                            <div className="pt-0.5">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleShipmentSelection(order.id)}
                                className="h-4 w-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300 cursor-pointer"
                              />
                            </div>

                            {/* Order Details Grid */}
                            <div className="flex-1 space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-black text-slate-800">
                                  طلب شحن #{order.id} ({order.carrier.toUpperCase()})
                                </span>
                                <span className={`px-2 py-0.5 text-[9px] font-bold rounded ${
                                  order.status === 'confirmed' && order.waybillNumber
                                    ? 'bg-emerald-50 text-emerald-800'
                                    : order.status === 'confirmed'
                                    ? 'bg-blue-50 text-blue-800'
                                    : order.status === 'cancelled'
                                    ? 'bg-red-50 text-red-700'
                                    : 'bg-amber-50 text-amber-800'
                                }`}>
                                  {order.status === 'confirmed' && order.waybillNumber ? 'تم التأكيد وإصدار بوليصة' : order.status === 'confirmed' ? 'مؤكد - بانتظار البوليصة' : order.status === 'cancelled' ? 'ملغي ومرفوض الحوالة' : 'في انتظار التحقق'}
                                </span>
                              </div>

                              <div className="grid grid-cols-3 gap-2 text-[10px] text-slate-500 font-sans">
                                <div>
                                  <strong>المدى الدولي:</strong> {getCountryName(order.fromCountry)} ⇄ {getCountryName(order.toCountry)}
                                </div>
                                <div>
                                  <strong>الوزن المعتمد:</strong> {order.ratedWeight} كجم
                                </div>
                                <div className="text-left font-bold text-[#163A6E] font-mono">
                                  قيمة الشحن: {order.price} ر.س
                                </div>
                              </div>

                              {/* Shipment Private notes editing */}
                              <div className="pt-2 border-t border-slate-100/60 flex items-center gap-1.5">
                                <span className="text-[10px] text-slate-400 font-bold shrink-0">📝 ملاحظة شحنة خاصة:</span>
                                <input
                                  type="text"
                                  value={order.adminNotes || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setOrders(prev => prev.map(o => o.id === order.id ? { ...o, adminNotes: val } : o));
                                  }}
                                  placeholder="اكتب ملاحظة محددة لهذه الشحنة (مثال: شحن سريع، كرتون ثقيل...)"
                                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50/50 p-1 px-2 text-[10px] text-slate-700 focus:bg-white focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {clientOrders.length === 0 && (
                        <div className="text-center py-6 text-[11px] text-slate-400 font-bold">
                          لا يوجد شحنات أو طلبات جارية لهذا العميل في النظام حالياً.
                        </div>
                      )}
                    </div>

                    {/* Generate Action Button */}
                    {selectedOrdersCount > 0 && (
                      <div className="pt-4 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => handleGenerateInvoice(client.email)}
                          className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white font-extrabold py-3 text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-700/10 cursor-pointer"
                        >
                          <FileText className="h-4.5 w-4.5" />
                          <span>إصدار فاتورة موحدة مجمعة لـ ({selectedOrdersCount}) شحنات مختارة</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })() : (
              <div className="space-y-6" dir="rtl">
                {/* 1. Admin Password Change Panel */}
                <div id="admin-password-section-anchor" className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4 text-right scroll-mt-6">
                  <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-black text-indigo-900 uppercase">🔑 تغيير كلمة المرور لحسابات الإدارة</h4>
                      <p className="text-[10px] text-slate-400 mt-1">تجديد أو تغيير كلمة المرور للمشرف الرئيسي أو المشرفين المساعدين المعينين بالنظام.</p>
                    </div>
                    <span className="text-[10px] bg-indigo-50 text-indigo-700 font-extrabold px-2.5 py-1 rounded-lg border border-indigo-100">
                      حماية الأمن الداخلي
                    </span>
                  </div>

                  <form onSubmit={handleAdminResetPasswordSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                          <span>اختر البريد الإلكتروني للمسؤول:</span>
                        </label>
                        <select
                          value={adminChangeTargetEmail}
                          onChange={(e) => setAdminChangeTargetEmail(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        >
                          <option value="shipgate2020@gmail.com">shipgate2020@gmail.com (المدير الرئيسي)</option>
                          {assistantAdmins.map(email => (
                            <option key={email} value={email}>{email} (مساعد إدارة)</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                          كلمة المرور الجديدة:
                        </label>
                        <input
                          type="password"
                          value={adminNewPassword}
                          onChange={(e) => setAdminNewPassword(e.target.value)}
                          placeholder="اكتب كلمة المرور الجديدة (4 خانات فأكثر)..."
                          className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-left font-mono"
                          dir="ltr"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                          تأكيد كلمة المرور الجديدة:
                        </label>
                        <input
                          type="password"
                          value={adminConfirmPassword}
                          onChange={(e) => setAdminConfirmPassword(e.target.value)}
                          placeholder="أعد كتابة كلمة المرور للتأكيد..."
                          className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-left font-mono"
                          dir="ltr"
                          required
                        />
                      </div>
                    </div>

                    {adminPassStatusMsg && (
                      <div className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                        adminPassStatusMsg.type === 'success'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-150'
                          : 'bg-red-50 text-red-800 border-red-150'
                      }`}>
                        {adminPassStatusMsg.type === 'success' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600 shrink-0" />
                        )}
                        <span>{adminPassStatusMsg.text}</span>
                      </div>
                    )}

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-6 py-2.5 text-xs transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Save className="h-4 w-4" />
                        <span>تحديث كلمة المرور الآمنة</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* 2. Add Assistant Admin Panel */}
                <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4 text-right">
                  <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-black text-[#163A6E] uppercase">👥 إضافة حساب مشرف مساعد جديد</h4>
                      <p className="text-[10px] text-slate-400 mt-1">توليد حساب مساعد ذو صلاحيات كاملة لإدارة حركات بوليصات الشحن والأسعار.</p>
                    </div>
                    <span className="text-[10px] bg-blue-50 text-blue-700 font-extrabold px-2.5 py-1 rounded-lg border border-blue-100">
                      تفويض العمليات
                    </span>
                  </div>

                  <form onSubmit={handleAddAssistantAdminSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1.5">البريد الإلكتروني للعميل المساعد:</label>
                        <input
                          type="email"
                          value={assistantEmailInput}
                          onChange={(e) => setAssistantEmailInput(e.target.value)}
                          placeholder="مثال: assistant@shipgate.com"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 text-left font-mono"
                          dir="ltr"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1.5">كلمة مرور الحساب المساعد:</label>
                        <input
                          type="password"
                          value={assistantPasswordInput}
                          onChange={(e) => setAssistantPasswordInput(e.target.value)}
                          placeholder="اكتب كلمة مرور المساعد (4 رموز أو أكثر)..."
                          className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 text-left font-mono"
                          dir="ltr"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1.5">الاسم والكنية للمساعد:</label>
                        <input
                          type="text"
                          value={assistantFullNameInput}
                          onChange={(e) => setAssistantFullNameInput(e.target.value)}
                          placeholder="مثال: خالد عبد الرحمن"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1.5">رقم جوال للتواصل (اختياري):</label>
                        <input
                          type="text"
                          value={assistantPhoneInput}
                          onChange={(e) => setAssistantPhoneInput(e.target.value)}
                          placeholder="مثال: 0500000000"
                          className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 text-right"
                        />
                      </div>
                    </div>

                    {assistantStatusMsg && (
                      <div className={`p-3 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                        assistantStatusMsg.type === 'success'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-150'
                          : 'bg-red-50 text-red-800 border-red-150'
                      }`}>
                        {assistantStatusMsg.type === 'success' ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-650 shrink-0" />
                        )}
                        <span>{assistantStatusMsg.text}</span>
                      </div>
                    )}

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        className="rounded-xl bg-[#163A6E] hover:bg-blue-900 text-white font-extrabold px-6 py-2.5 text-xs transition flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Plus className="h-4 w-4" />
                        <span>إضافة وتفويض المساعد</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* 3. Current Assistant Admins Privileges List */}
                <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4 text-right">
                  <div>
                    <h4 className="text-xs font-black text-slate-800">📋 المشرفون ومساعدو إدارة النظام المرخصون</h4>
                    <p className="text-[10px] text-slate-400 mt-1">تصفح المسؤولين الفعليين للنظام وإبطال تفويض الصلاحيات فوراً.</p>
                  </div>

                  <div className="border border-slate-100 rounded-xl overflow-hidden">
                    <div className="bg-slate-50 border-b border-slate-100 p-3 grid grid-cols-12 text-[10px] font-black text-slate-500 font-sans">
                      <div className="col-span-4">المشرف والبريد الإلكتروني</div>
                      <div className="col-span-3">الاسم بالكامل</div>
                      <div className="col-span-3">تاريخ التفويض</div>
                      <div className="col-span-2 text-left">الإجراء</div>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {/* Master Admin */}
                      <div className="p-3 grid grid-cols-12 text-[11px] items-center bg-slate-50/20">
                        <div className="col-span-4 font-mono font-bold text-indigo-950 text-left" dir="ltr">
                          shipgate2020@gmail.com
                        </div>
                        <div className="col-span-3 font-bold text-slate-800">المدير العام الرئيسي</div>
                        <div className="col-span-3 text-slate-400 font-mono">أساسي (صاحب البوابة)</div>
                        <div className="col-span-2 text-left">
                          <span className="px-2 py-0.5 text-[9px] bg-indigo-50 text-indigo-700 rounded border border-indigo-100 font-extrabold">
                            مُشيد النظام
                          </span>
                        </div>
                      </div>

                      {/* Assistants */}
                      {assistantAdmins.map((email) => {
                        const acc = userAccounts.find(u => u.email.toLowerCase() === email.toLowerCase());
                        const name = acc ? acc.fullName : 'مساعد إدارة غير مسمى';
                        const dateSaved = acc ? new Date(acc.registeredAt).toLocaleDateString('ar-SA') : 'غير محدد';
                        return (
                          <div key={email} className="p-3 grid grid-cols-12 text-[11px] items-center hover:bg-slate-50/20">
                            <div className="col-span-4 font-mono text-slate-600 text-left" dir="ltr">
                              {email}
                            </div>
                            <div className="col-span-3 font-bold text-slate-700">{name}</div>
                            <div className="col-span-3 text-slate-400 font-mono">{dateSaved}</div>
                            <div className="col-span-2 text-left">
                              <button
                                type="button"
                                onClick={() => handleRevokeAssistantAdmin(email)}
                                className="px-2 py-1 text-[9px] bg-red-50 text-red-600 hover:bg-red-100 rounded border border-red-100 font-black flex items-center justify-center gap-0.5 mx-auto cursor-pointer"
                              >
                                <Trash2 className="h-2.5 w-2.5 text-red-500" />
                                <span>سحب الترخيص</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {assistantAdmins.length === 0 && (
                        <div className="p-4 text-center text-[10px] text-slate-400 font-bold bg-slate-50/25">
                          لم يتم تسجيل مساعدين إداريين إضافيين في النظام حالياً. يمكنك استخدام الخيارات أعلاه لتسجيل وتفويض فريق العمل بالشركة.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6" dir="rtl">
          <div className="border-b border-slate-100 pb-4 text-right">
            <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5 justify-start">
              <CreditCard className="h-5 w-5 text-amber-600" />
              <span>إدارة وبوابات الدفع الإلكترونية والبنكية</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              تمكين أو تعطيل بوابات الدفع الإلكترونية لتعديل قنوات الدفع الفورية المفتوحة للعملاء عند إتمام حجز مسار البوليصة.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Payment Method 1: Bank Transfer */}
            <div className="rounded-2xl border border-slate-150 p-5 bg-slate-50/55 space-y-4 flex flex-col justify-between">
              <div className="space-y-2 text-right">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    🏢 التحويل البنكي الفوري
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsBankTransferEnabled(!isBankTransferEnabled)}
                    className="focus:outline-none"
                  >
                    {isBankTransferEnabled ? (
                      <ToggleRight className="h-9 w-9 text-emerald-600 cursor-pointer" />
                    ) : (
                      <ToggleLeft className="h-9 w-9 text-slate-400 cursor-pointer" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  بوابة رفع إيصال الدفع البنكي لحسابات مصرف الراجحي أو الأهلي المعتمدة. يعبئ العميل التفاصيل ويرفع الإيصال لمراجعته يدوياً من طرف الإدارة.
                </p>
              </div>

              <div className="pt-3 border-t flex justify-between items-center text-[10px] font-sans font-bold">
                <span className="text-slate-450 text-[9px]">حالة الارتباط للعملاء:</span>
                <span className={`px-2 py-0.5 rounded-lg ${
                  isBankTransferEnabled
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-150'
                    : 'bg-red-50 text-red-600 border border-red-150'
                }`}>
                  {isBankTransferEnabled ? 'نشط ويقبل التحويل بجميع المسارات' : 'موقف ومحجوب عن صفحة الدفع'}
                </span>
              </div>
            </div>

            {/* Payment Method 3: Wallet Payment Option */}
            <div className="rounded-2xl border border-slate-150 p-5 bg-slate-50/55 space-y-4 flex flex-col justify-between">
              <div className="space-y-2 text-right">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                    🪙 الدفع من رصيد المحفظة المتوفر
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsWalletPaymentEnabled(!isWalletPaymentEnabled)}
                    className="focus:outline-none"
                  >
                    {isWalletPaymentEnabled ? (
                      <ToggleRight className="h-9 w-9 text-emerald-600 cursor-pointer" />
                    ) : (
                      <ToggleLeft className="h-9 w-9 text-slate-400 cursor-pointer" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  بوابة رصيد المحفظة مسبقة الدفع. تمكن العميل المؤهل من الدفع الفوري والمباشر خصماً من رصيده المشحون مسبقاً بدلاً من بطاقات الدفع أو الحوالات البنكية.
                </p>
              </div>

              <div className="pt-3 border-t flex justify-between items-center text-[10px] font-sans font-bold">
                <span className="text-slate-450 text-[9px]">حالة الارتباط للعملاء:</span>
                <span className={`px-2 py-0.5 rounded-lg ${
                  isWalletPaymentEnabled
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-150'
                    : 'bg-red-50 text-red-600 border border-red-150'
                }`}>
                  {isWalletPaymentEnabled ? 'نشط ويقبل الدفع المباشر بالرصيد' : 'موقف ومحجوب عن خيار الدفع ومخفي بالكامل'}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-blue-100 bg-blue-50/20 p-4 text-[10px] text-slate-500 font-medium flex items-center gap-2 leading-relaxed text-right">
            <Info className="h-4.5 w-4.5 text-blue-600 shrink-0" />
            <span>تحديثات حالات التنشيط أعلاه تنعكس فورياً وتلقائياً على نافذة الـ Checkout للعملاء دون حاجة لإعادة بناء الكود أو تحميل المنصة من جديد.</span>
          </div>

          {/* Quick Admin Security Card inside Payments/Settings */}
          <div id="admin-payments-password-card" className="rounded-2xl border border-indigo-100 bg-indigo-50/10 p-5 space-y-4 text-right mt-6">
            <div className="border-b border-indigo-100 pb-3 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-black text-indigo-950 flex items-center gap-1.5 leading-none">
                  <span className="p-1.5 rounded-lg bg-indigo-600 text-white"><Key className="h-3.5 w-3.5" /></span>
                  <span>تغيير كلمة المرور لحساب الإدارة ({adminEmail})</span>
                </h4>
                <p className="text-[10px] text-slate-500 mt-1.5 leading-normal">
                  قم بتحديث وتغيير كلمة المرور لحساب الإدارة الرئيسي المعتمد لضمان الحماية السحابية التامة لبيانات شحنات عملائك.
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                setAdminChangeTargetEmail(adminEmail);
                handleAdminResetPasswordSubmit(e);
              }} 
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                    كلمة المرور الجديدة:
                  </label>
                  <input
                    type="password"
                    value={adminNewPassword}
                    onChange={(e) => setAdminNewPassword(e.target.value)}
                    placeholder="اكتب كلمة المرور الجديدة الآمنة..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                    تأكيد كلمة المرور الجديدة:
                  </label>
                  <input
                    type="password"
                    value={adminConfirmPassword}
                    onChange={(e) => setAdminConfirmPassword(e.target.value)}
                    placeholder="أعد كتابة كلمة المرور لتأكيد المطابقة..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                    required
                  />
                </div>
              </div>

              {adminPassStatusMsg && adminChangeTargetEmail === adminEmail && (
                <div className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                  adminPassStatusMsg.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-150'
                    : 'bg-red-50 text-red-800 border-red-155'
                }`}>
                  {adminPassStatusMsg.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-650 shrink-0" />
                  )}
                  <span>{adminPassStatusMsg.text}</span>
                </div>
              )}

              <div className="flex justify-end pt-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPromoBannerActive(true);
                    setPromoBannerImage('');
                    setPromoBannerLink('');
                    setPromoBannerTitle('مهرجان الهدايا الكبرى وعروض الأعياد من شوب قيت 🎉');
                    setPromoBannerSubtitle('احصل على خصم فوري يصل إلى 25% على شحنات الوزن الحجمي العالي لجميع دول الخليج 🇸🇦🇰وام🇦🇪');
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800 underline transition cursor-pointer text-right shrink-0"
                >
                  إعادة تعيين للبانر الافتراضي الأصلي 💫
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold px-6 py-2.5 text-xs transition flex items-center justify-center gap-1.5 shadow-sm cursor-pointer ml-auto"
                >
                  <Save className="h-4 w-4" />
                  <span>تحديث كلمة المرور الآمنة 💾</span>
                </button>
              </div>
            </form>
          </div>



            {/* Google Drive Sunchronous Cloud Backup */}
            <GoogleDriveBackup
              rates={rates}
              setRates={setRates}
              savedShipments={savedShipments}
              orders={orders}
              setOrders={setOrders}
              carriers={carriers}
              setCarriers={setCarriers}
              countryZones={countryZones}
              setCountryZones={setCountryZones}
              zoneRates={zoneRates}
              setZoneRates={setZoneRates}
              adminWhatsApp={adminWhatsApp}
              setAdminWhatsApp={setAdminWhatsApp}
              adminEmail={adminEmail}
              setAdminEmail={setAdminEmail}
              bankName={bankName}
              setBankName={setBankName}
              bankAccountName={bankAccountName}
              setBankAccountName={setBankAccountName}
              bankAccountNumber={bankAccountNumber}
              setBankAccountNumber={setBankAccountNumber}
              bankIban={bankIban}
              setBankIban={setBankIban}
              profitMargin={profitMargin}
              setProfitMargin={setProfitMargin}
              isBankTransferEnabled={isBankTransferEnabled}
              setIsBankTransferEnabled={setIsBankTransferEnabled}
              isCardPaymentEnabled={isCardPaymentEnabled}
              setIsCardPaymentEnabled={setIsCardPaymentEnabled}
              promoBannerActive={promoBannerActive}
              setPromoBannerActive={setPromoBannerActive}
              promoBannerImage={promoBannerImage}
              setPromoBannerImage={setPromoBannerImage}
              promoBannerLink={promoBannerLink}
              setPromoBannerLink={setPromoBannerLink}
              promoBannerTitle={promoBannerTitle}
              setPromoBannerTitle={setPromoBannerTitle}
              promoBannerSubtitle={promoBannerSubtitle}
              setPromoBannerSubtitle={setPromoBannerSubtitle}
              footerCol1Title={footerCol1Title}
              setFooterCol1Title={setFooterCol1Title}
              footerCol1Desc={footerCol1Desc}
              setFooterCol1Desc={setFooterCol1Desc}
              footerCol2Title={footerCol2Title}
              setFooterCol2Title={setFooterCol2Title}
              footerCol2Bullet1={footerCol2Bullet1}
              setFooterCol2Bullet1={setFooterCol2Bullet1}
              footerCol2Bullet2={footerCol2Bullet2}
              setFooterCol2Bullet2={setFooterCol2Bullet2}
              footerCol2Bullet3={footerCol2Bullet3}
              setFooterCol2Bullet3={setFooterCol2Bullet3}
              footerCol3Title={footerCol3Title}
              setFooterCol3Title={setFooterCol3Title}
              footerCol3Desc={footerCol3Desc}
              setFooterCol3Desc={setFooterCol3Desc}
              footerCol3Contact={footerCol3Contact}
              setFooterCol3Contact={setFooterCol3Contact}
              footerCopyright={footerCopyright}
              setFooterCopyright={setFooterCopyright}
              heroBadgeText={heroBadgeText}
              setHeroBadgeText={setHeroBadgeText}
              heroTitle={heroTitle}
              setHeroTitle={setHeroTitle}
              heroDesc={heroDesc}
              setHeroDesc={setHeroDesc}
              heroImage={heroImage}
              setHeroImage={setHeroImage}
              couponsList={couponsList}
              setCouponsList={setCouponsList}
            />
          </div>
        )}

      {activeTab === 'coupons' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-6 animate-fadeIn" dir="rtl">
          <div className="border-b border-slate-100 pb-4 text-right">
            <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5 justify-start">
              <Ticket className="h-5 w-5 text-teal-600 animate-pulse" />
              <span>نظام إدارة كوبونات وأكواد الخصم للعملاء</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              قم بإنشاء وتعديل وتجميد أكواد الخصم الترويجية لعملائك لزيادة المبيعات والطلب عبر المنصة.
            </p>
          </div>

          {/* Status Message */}
          {couponStatusMsg && (
            <div className={`rounded-xl p-4 text-xs font-bold border leading-relaxed text-right flex items-center gap-2 ${
              couponStatusMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border-emerald-150'
                : 'bg-red-50 text-red-650 border-red-150'
            }`}>
              {couponStatusMsg.type === 'success' ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
              ) : (
                <XCircle className="h-5 w-5 text-rose-600 shrink-0" />
              )}
              <span>{couponStatusMsg.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* COLUMN 1: Add Coupon Form */}
            <div className="bg-slate-50/60 rounded-2xl p-5 border border-slate-150/50 space-y-4">
              <h4 className="text-xs font-black text-slate-800 border-b pb-2 flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-teal-600" />
                <span>توليد كود خصم جديد</span>
              </h4>

              <form onSubmit={handleCreateCoupon} className="space-y-4 text-right">
                {/* Coupon Code input */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-700">رمز كود الخصم (أرقم وأحرف إنجليزية):</label>
                  <input
                    type="text"
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                    placeholder="مثال: ALRAJHI20"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold font-mono tracking-wider focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 text-left placeholder:text-right"
                    dir="ltr"
                    required
                  />
                </div>

                {/* Coupon Type & Value */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-700">نوع الخصم:</label>
                    <select
                      value={newCouponType}
                      onChange={(e) => setNewCouponType(e.target.value as 'percentage' | 'fixed')}
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold focus:border-teal-500 focus:outline-none"
                    >
                      <option value="percentage">نسبة مئوية (%)</option>
                      <option value="fixed">مبلغ ثابت (SAR)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-black text-slate-700">قيمة الخصم:</label>
                    <div className="relative">
                      <input
                        type="number"
                        value={newCouponValue}
                        onChange={(e) => setNewCouponValue(e.target.value === '' ? '' : Math.abs(Number(e.target.value)))}
                        placeholder="15"
                        min="1"
                        className="w-full rounded-lg border border-slate-200 bg-white pl-7 pr-3 py-2 text-xs font-bold font-sans focus:border-teal-500 focus:outline-none text-left"
                        required
                      />
                      <span className="absolute left-2.5 top-2 text-[10px] font-bold text-slate-400 select-none">
                        {newCouponType === 'percentage' ? '%' : 'ر.س'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Min Order Value */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-700">الحد الأدنى لقيمة الشحن الأساسي (اختياري):</label>
                  <div className="relative">
                    <input
                      type="number"
                      value={newCouponMinOrderValue}
                      onChange={(e) => setNewCouponMinOrderValue(e.target.value === '' ? '' : Math.abs(Number(e.target.value)))}
                      placeholder="الأقل للتطبيق (مثال: 50)"
                      className="w-full rounded-lg border border-slate-200 bg-white pl-10 pr-3 py-2 text-xs font-bold focus:border-teal-500 focus:outline-none text-left"
                    />
                    <span className="absolute left-2.5 top-2.5 text-[9px] font-bold text-slate-400">ريال</span>
                  </div>
                  <p className="text-[9px] text-slate-400 mt-0.5 leading-normal">لن يتم تفعيل الكود للعميل إلا إذا تخطى سعر حجز البوليصة هذا المبلغ.</p>
                </div>

                {/* Expiry Date */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-700">تاريخ انتهاء صلاحية الكود (اختياري):</label>
                  <input
                    type="date"
                    value={newCouponExpiryDate}
                    onChange={(e) => setNewCouponExpiryDate(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold focus:border-teal-500 focus:outline-none text-right font-sans"
                  />
                </div>

                {/* Max Usage Limit */}
                <div className="space-y-1">
                  <label className="block text-[11px] font-black text-slate-700">الحد الأقصى للاستخدامات الكلية (اختياري):</label>
                  <input
                    type="number"
                    value={newCouponUsageLimit}
                    onChange={(e) => setNewCouponUsageLimit(e.target.value === '' ? '' : Math.abs(Number(e.target.value)))}
                    placeholder="مثال: 100 مرة استخدام"
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold focus:border-teal-500 focus:outline-none text-left"
                  />
                  <p className="text-[9px] text-slate-400 mt-0.5 leading-normal">يتعطل الكود تلقائياً فور بلوغ هذا العدد الإجمالي لاستخدامات العملاء.</p>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white py-2.5 text-xs font-black transition-colors focus:outline-none cursor-pointer flex items-center justify-center gap-1.5 shadow"
                >
                  <Plus className="h-4 w-4" />
                  <span>توليد وتنشيط الكود الآن</span>
                </button>
              </form>
            </div>

            {/* COLUMN 2-3: Coupons List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-xs font-semibold text-slate-400 font-sans">إجمالي الأكواد والخصومات النشطة: ({couponsList.length})</span>
                <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <Ticket className="h-4 w-4 text-teal-600" />
                  <span>سجل أكواد الخصم الترويجية للعملاء</span>
                </h4>
              </div>

              {couponsList.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center space-y-3">
                  <Ticket className="h-10 w-10 text-slate-300 mx-auto" />
                  <p className="text-xs font-bold text-slate-500">لا يوجد أكواد خصم مسجلة حالياً بنظام الكوبونات.</p>
                  <p className="text-[10px] text-slate-400 max-w-sm mx-auto">قم بتوليد أول كود ترويجي من النموذج الجانبي ليبدأ عملاؤك بالاستفادة منه وتطبيقه في صفحات تأكيد الشحنة.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {couponsList.map((coupon) => {
                    const isExpired = coupon.expiryDate && new Date(coupon.expiryDate) < new Date(new Date().setHours(0, 0, 0, 0));
                    const isLimitReached = coupon.usageLimit !== undefined && coupon.usageCount >= coupon.usageLimit;
                    const canActivate = coupon.isActive && !isExpired && !isLimitReached;

                    return (
                      <div
                        key={coupon.code}
                        className={`rounded-2xl border p-4 flex flex-col justify-between space-y-3 transition bg-white shadow-sm hover:shadow-md ${
                          !coupon.isActive ? 'border-slate-100 opacity-65' : 'border-slate-150'
                        }`}
                      >
                        {/* Card Header Row */}
                        <div className="flex justify-between items-start flex-1">
                          {/* Trash & Confirmation state */}
                          {couponToDelete === coupon.code ? (
                            <div className="flex items-center gap-1.5 bg-red-50 border border-red-200/50 rounded-lg p-1 animate-fadeIn">
                              <span className="text-[10px] font-bold text-red-700">تأكيد؟</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteCoupon(coupon.code)}
                                className="bg-red-600 hover:bg-red-700 text-white rounded px-2 py-0.5 text-[9px] font-extrabold transition cursor-pointer"
                              >
                                نعم
                              </button>
                              <button
                                type="button"
                                onClick={() => setCouponToDelete(null)}
                                className="bg-slate-200 hover:bg-slate-300 text-slate-700 rounded px-2 py-0.5 text-[9px] font-bold transition cursor-pointer"
                              >
                                تراجع
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setCouponToDelete(coupon.code)}
                              className="rounded-lg p-1.5 text-slate-400 hover:text-red-600 hover:bg-slate-50 transition cursor-pointer"
                              title="حذف الكود نهائياً"
                            >
                              <Trash2 className="h-4.5 w-4.5" />
                            </button>
                          )}

                          {/* Badge with Code */}
                          <div className="text-right">
                            <span className="inline-block bg-teal-50 border border-teal-150 rounded-lg px-2.5 py-1 text-xs font-black font-mono text-teal-800 uppercase tracking-widest">
                              {coupon.code}
                            </span>
                            <div className="text-[10px] font-bold text-slate-400 mt-1 flex items-center justify-end gap-1 font-mono">
                              {coupon.type === 'percentage' ? (
                                <>
                                  <Percent className="h-3.5 w-3.5 text-teal-600" />
                                  <span>خصم بنسبة مئوية ({coupon.value}%)</span>
                                </>
                              ) : (
                                <>
                                  <CreditCard className="h-3.5 w-3.5 text-slate-500" />
                                  <span>خصم بمبلغ ثابت ({coupon.value} ر.س)</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Middle metadata details */}
                        <div className="border-t border-slate-50 pt-2 space-y-1.5 text-right text-[10px] font-medium leading-relaxed text-slate-500">
                          {coupon.minOrderValue && (
                            <div className="flex justify-between font-sans">
                              <span className="font-bold text-slate-700">{coupon.minOrderValue} ر.س</span>
                              <span>الحد الأدنى لقيمة الشحن:</span>
                            </div>
                          )}
                          <div className="flex justify-between font-sans">
                            <span className="font-bold text-slate-700">
                              {coupon.usageLimit !== undefined ? `${coupon.usageCount} / ${coupon.usageLimit}` : coupon.usageCount}
                            </span>
                            <span>عدد مرات الاستخدام الفعلي:</span>
                          </div>
                          {coupon.expiryDate && (
                            <div className="flex justify-between font-sans">
                              <span className={`font-bold ${isExpired ? 'text-red-600 line-through' : 'text-slate-700'}`}>
                                {coupon.expiryDate}
                              </span>
                              <span>تاريخ انتهاء الفعالية:</span>
                            </div>
                          )}
                        </div>

                        {/* Status Toggle buttons */}
                        <div className="pt-2 border-t border-slate-50 flex items-center justify-between text-[10px] font-sans">
                          {/* Active state indicator */}
                          <div className="flex items-center gap-1">
                            <span className={`h-2 w-2 rounded-full ${
                              !coupon.isActive
                                ? 'bg-slate-400'
                                : isExpired || isLimitReached
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`} />
                            <span className={`font-bold ${
                              !coupon.isActive
                                ? 'text-slate-400'
                                : isExpired
                                ? 'text-amber-600'
                                : isLimitReached
                                ? 'text-amber-600'
                                : 'text-emerald-700'
                            }`}>
                              {!coupon.isActive
                                ? 'معطل ومغلق'
                                : isExpired
                                ? 'منتهي الصلاحية'
                                : isLimitReached
                                ? 'نفدت الاستخدامات'
                                : 'نشط ومتاح للعملاء'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleCouponActive(coupon.code)}
                            className={`px-3 py-1 rounded-lg font-bold border transition ${
                              coupon.isActive
                                ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                                : 'bg-indigo-50 text-indigo-800 border-indigo-200 hover:bg-indigo-150'
                            }`}
                          >
                            {coupon.isActive ? 'تجميد الكود' : 'تنشيط الكود'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'display-settings' && (
        <div className="space-y-6 animate-fadeIn text-right" dir="rtl">
          {/* Main Title and Header */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
            <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5 justify-start">
              <Sparkles className="h-5 w-5 text-indigo-600 animate-pulse" />
              <span>🎨 إعدادات عرض وتصميم الموقع (CMS)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              تحكم بجميع نصوص البانر الرئيسي، والبروشور الإعلاني، ومعلومات وعناصر أسفل الصفحة (الفوتر) بدقة واحترافية متناهية.
            </p>
          </div>

          {/* 1. Hero Section customizer card */}
          <div id="admin-payments-hero-customizer-card-new" className="rounded-2xl border border-indigo-100 bg-white p-5 space-y-4 text-right shadow-sm">
            <div className="border-b border-indigo-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <div>
                <h4 className="text-xs font-black text-indigo-950 flex items-center gap-1.5 leading-none justify-start">
                  <span className="p-1.5 rounded-lg bg-indigo-600 text-white"><Sparkles className="h-3.5 w-3.5" /></span>
                  <span>🎨 إدارة القسم الرئيسي الافتتاحي وغلاف الصورة (Hero Section)</span>
                </h4>
                <p className="text-[10px] text-slate-500 mt-1.5 leading-normal font-sans">
                  خصص نصوص الترحيب، العنوان الرئيسي، وأوصاف البوابة المعروضة في صدر شاشة العملاء والميزات الثلاث المرفقة، بالإضافة لغلاف الصورة الجانبية.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveHeroSettings} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                    شارة العنوان الصغير (العنوان الدلالي):
                  </label>
                  <input
                    type="text"
                    value={hBadge}
                    onChange={(e) => setHBadge(e.target.value)}
                    placeholder="مثال: بوابة التسعير والمقارنة الفورية للوزن الحجمي..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                    العنوان الرئيسي العريض:
                  </label>
                  <input
                    type="text"
                    value={hTitle}
                    onChange={(e) => setHTitle(e.target.value)}
                    placeholder="مثال: شحن ذكي وسهل عبر بوابة ShipGate..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                  الوصف التفصيلي والنبذة الترحيبية للعملاء:
                </label>
                <textarea
                  value={hDesc}
                  onChange={(e) => setHDesc(e.target.value)}
                  placeholder="اكتب تفاصيل لخدمات الشحن..."
                  rows={3}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed font-sans"
                  required
                />
              </div>

              {/* Dynamic 3 features edit config block */}
              <div className="bg-slate-50/50 rounded-xl p-4 border border-slate-150 space-y-3">
                <span className="block text-[11px] font-bold text-indigo-950 font-sans">📌 تعديل نصوص ميزات البانر الثلاث (Highlight Badges under description):</span>
                <p className="text-[10px] text-slate-400 font-sans">ستظهر هذه العناصر كbadges مرافقة لعلامة الصح الأخضر تحت النبذة النصية للبانر الرئيسي.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1 font-sans">الميزة الأولى:</label>
                    <input
                      type="text"
                      value={hFeature1}
                      onChange={(e) => setHFeature1(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-400 font-bold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1 font-sans">الميزة الثانية:</label>
                    <input
                      type="text"
                      value={hFeature2}
                      onChange={(e) => setHFeature2(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-400 font-bold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-600 mb-1 font-sans">الميزة الثالثة:</label>
                    <input
                      type="text"
                      value={hFeature3}
                      onChange={(e) => setHFeature3(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-400 font-bold"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-indigo-100 bg-white/60 space-y-3">
                <label className="block text-[11px] font-bold text-slate-755 font-sans">
                  🖼️ تغيير الغلاف الجانبي (تحميل صورة مخصصة للقسم الرئيسي):
                </label>
                <p className="text-[10px] text-slate-400 font-sans">
                  عندما ترفع صورة، ستقوم بوابة شوب قيت باستبدال جدول الإحصائيات الرقمية تلقائياً وعرض هذه الصورة على يسار الشاشة بأسلوب عصري متناسق.
                </p>

                <div className="flex gap-3 items-center">
                  <input
                    type="file"
                    accept="image/*"
                    id="hero-banner-image-file-uploader-display"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          if (event.target?.result) {
                            setHImage(event.target.result as string);
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => document.getElementById('hero-banner-image-file-uploader-display')?.click()}
                    className="rounded-xl border border-slate-200 bg-white py-2 px-4 text-xs text-slate-700 hover:bg-slate-50 transition font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
                  >
                    <Upload className="h-4 w-4 text-indigo-650 animate-pulse" />
                    <span>{hImage ? 'تبديل صورة غلاف الهيرو 🖼️' : 'تحميل صورة غلاف مخصصة جديدة'}</span>
                  </button>

                  {hImage && (
                    <button
                      type="button"
                      onClick={() => setHImage('')}
                      className="rounded-xl border border-red-200 bg-red-50 text-red-650 hover:bg-red-100 px-3 py-2 text-xs font-bold transition shrink-0 cursor-pointer"
                      title="حذف الصورة"
                    >
                      إلغاء وحذف الصورة (استعادة الإحصائيات الافتراضية)
                    </button>
                  )}
                </div>

                {hImage && (
                  <div className="pt-2">
                    <span className="block text-[10px] font-bold text-indigo-500 mb-1.5">معاينة مصغرة لغلاف الصورة اللوجستية المفرزة:</span>
                    <img 
                      src={hImage} 
                      alt="معاينة الهيرو" 
                      className="h-20 w-auto object-cover rounded-lg border border-slate-200 shadow-xs"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
              </div>

              {/* Custom Stats Settings Block */}
              <div className="bg-slate-50/55 rounded-xl p-4 border border-slate-200/80 space-y-3">
                <span className="block text-[11px] font-black text-indigo-950 font-sans">📊 تعديل الإحصائيات الرقمية (عند عدم استخدام صورة الغلاف الجانبي):</span>
                <p className="text-[10px] text-slate-400 font-sans leading-relaxed">
                  عند عدم تعيين صورة غلاف، سيظهر مربع الإحصائيات الرقمية للعملاء يسار البانر. يمكنك تخصيص القيم والعناوين أدناه:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Stat 1 */}
                  <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-sm">
                    <span className="block text-[10px] font-black text-slate-700 font-sans">📉 الإحصائية الأولى (يمين):</span>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-1">
                        <label className="block text-[9px] font-black text-slate-500 mb-1 font-sans">الرقم:</label>
                        <input
                          type="text"
                          value={hStat1Number}
                          onChange={(e) => setHStat1Number(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 py-1.5 px-2 text-xs font-mono font-bold text-slate-850 text-center focus:outline-none focus:ring-1 focus:ring-indigo-400"
                          placeholder="مثال: 12"
                          required
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-[9px] font-black text-slate-500 mb-1 font-sans">العنوان التوضيحي:</label>
                        <input
                          type="text"
                          value={hStat1Label}
                          onChange={(e) => setHStat1Label(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 py-1.5 px-3 text-xs font-bold text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                          placeholder="مثال: وجهات ودول تخديمية"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Stat 2 */}
                  <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-sm">
                    <span className="block text-[10px] font-black text-slate-700 font-sans">📈 الإحصائية الثانية (يسار):</span>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-1">
                        <label className="block text-[9px] font-black text-slate-500 mb-1 font-sans">الرقم:</label>
                        <input
                          type="text"
                          value={hStat2Number}
                          onChange={(e) => setHStat2Number(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 py-1.5 px-2 text-xs font-mono font-bold text-slate-850 text-center focus:outline-none focus:ring-1 focus:ring-indigo-400"
                          placeholder="مثال: 3"
                          required
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-[9px] font-black text-slate-500 mb-1 font-sans">العنوان التوضيحي:</label>
                        <input
                          type="text"
                          value={hStat2Label}
                          onChange={(e) => setHStat2Label(e.target.value)}
                          className="w-full rounded-lg border border-slate-200 py-1.5 px-3 text-xs font-bold text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                          placeholder="مثال: شركات لوجستية رائدة"
                          required
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {heroSaveMsg && (
                <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-150 rounded-xl text-xs font-bold flex items-center gap-2 animate-pulse">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{heroSaveMsg.text}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pt-2 font-sans">
                <button
                  type="button"
                  onClick={() => {
                    setHBadge('بوابة التسعير والمقارنة الفورية للوزن الحجمي');
                    setHTitle('شحن ذكي وسهل عبر بوابة ShipGate');
                    setHDesc('حاسبة أسعار شحن عالمية تتيح مقارنة الأسعار والخصومات لحظياً للشركات العملاقة Aramex و FedEx و DHL. احسب الوزن الحجمي بدقة لتفادي فروقات الرسوم المباغتة مع بوابة شوب قيت الرقمية.');
                    setHImage('');
                    setHFeature1('أوزان حجمية ذكية');
                    setHFeature2('تسعير أرامكس / فيدكس / DHL');
                    setHFeature3('تحديث فوري ومباشر للأسعار');
                    setHStat1Number('12');
                    setHStat1Label('وجهات ودول تخديمية');
                    setHStat2Number('3');
                    setHStat2Label('شركات لوجستية رائدة');
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800 underline transition cursor-pointer text-right shrink-0"
                >
                  استعادة النصوص والصورة الافتراضية للهيرو 💫
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-indigo-650 hover:bg-indigo-700 text-white font-extrabold px-6 py-2.5 text-xs transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer shrink-0"
                >
                  <Save className="h-4 w-4" />
                  <span>حفظ وتطبيق تعديلات غلاف الهيرو 💾</span>
                </button>
              </div>
            </form>
          </div>

          {/* 2. Promotional Banner customizer card */}
          <div id="admin-payments-promo-banner-card-new" className="rounded-2xl border border-rose-100 bg-white p-5 space-y-4 text-right shadow-sm">
            <div className="border-b border-rose-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <div>
                <h4 className="text-xs font-black text-rose-950 flex items-center gap-1.5 leading-none justify-start">
                  <span className="p-1.5 rounded-lg bg-rose-600 text-white"><Megaphone className="h-3.5 w-3.5" /></span>
                  <span>📢 إدارة بروشور وصورة الإعلانات الترويجية للمتجر</span>
                </h4>
                <p className="text-[10px] text-slate-500 mt-1.5 leading-normal font-sans">
                  تحكم بشكل كامل في البانر الترويجي المعروض في أعلى شاشة العملاء. البانر عبارة عن صورة/بروشور يتم رفعه من صفحة الإدارة فقط، ويظهر فورياً للجميع.
                </p>
              </div>

              {/* Status Toggler */}
              <button
                type="button"
                onClick={() => setPromoBannerActive(!promoBannerActive)}
                className={`rounded-full px-3 py-1 text-[10px] font-extrabold transition-all cursor-pointer inline-block shrink-0 ${
                  promoBannerActive 
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                    : 'bg-slate-200 text-slate-600 border border-slate-350'
                }`}
              >
                {promoBannerActive ? '● نشط للمشاهدة' : '○ متوقف ومخفي'}
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                    رابط انتقال العميل عند النقر على الصورة (اختياري - وتساب أو صفحة مخصصة):
                  </label>
                  <input
                    type="text"
                    value={promoBannerLink}
                    onChange={(e) => setPromoBannerLink(e.target.value)}
                    placeholder="مثال: https://wa.me/966XXXXXXXX"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-rose-500 text-left font-mono"
                    dir="ltr"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5 font-sans">
                    تحميل ورفع صورة البروشور الترويجي للمتجر:
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      id="promo-banner-file-uploader-display"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            if (event.target?.result) {
                              setPromoBannerImage(event.target.result as string);
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => document.getElementById('promo-banner-file-uploader-display')?.click()}
                      className="flex-1 rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-700 hover:bg-slate-50 transition font-bold text-center flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Upload className="h-4 w-4 text-rose-650" />
                      <span>{promoBannerImage ? 'تغيير صورة البروشور المرفوع 📸' : 'تحميل صورة بروشور ترويجي 🌄'}</span>
                    </button>

                    {promoBannerImage && (
                      <button
                        type="button"
                        onClick={() => setPromoBannerImage('')}
                        className="rounded-xl border border-red-200 bg-red-50 text-red-650 hover:bg-red-100 px-3 py-2 text-xs font-bold shrink-0 transition cursor-pointer"
                        title="حذف الصورة"
                      >
                        حذف الصورة
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Live Preview Inside Display Settings */}
              <div className="p-4 rounded-xl border border-rose-100 bg-white/70 space-y-2 select-none">
                <span className="block text-[10px] font-bold text-rose-500 uppercase">💻 معاينة حية لشكل البروشور في صفحة العملاء:</span>
                
                {promoBannerActive ? (
                  <div className="relative overflow-hidden rounded-xl border border-rose-200/60 bg-gradient-to-r from-amber-50 to-rose-50/50 p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                    {promoBannerImage ? (
                      <div className="w-full">
                        <img 
                          src={promoBannerImage} 
                          alt="بروشور ترويجي" 
                          className="w-full h-auto max-h-36 object-cover rounded-lg border border-slate-100 shadow-sm"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    ) : (
                      <div className="w-full text-center py-4 text-xs text-slate-400 font-bold font-sans">
                        لم يتم رفع صورة بروشور ترويجي حالياً. يرجى رفع صورة لعرضها.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-400 font-bold font-sans">
                    البانر معطل حالياً ومخفي عن صفحة العملاء. قم بالنقر على "نشط للمشاهدة" أعلاه لتفعيله ليعود للظهور.
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row justify-between sm:items-center pt-2 gap-2 font-sans">
                <button
                  type="button"
                  onClick={() => {
                    setPromoBannerActive(true);
                    setPromoBannerImage('https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=1200&h=300');
                    setPromoBannerLink('');
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800 underline transition cursor-pointer text-right shrink-0"
                >
                  إعادة تعيين للبانر الافتراضي الأصلي 💫
                </button>

                <div className="bg-emerald-50 text-emerald-800 border border-emerald-100 px-3 py-1.5 rounded-lg text-[10px] font-bold text-center">
                  ✓ التحديث ينعكس لحظياً على أعلى الصفحة الرئيسية للعملاء تلقائياً!
                </div>
              </div>
            </div>
          </div>

          {/* 3. Footer text sections contents card */}
          <div id="admin-payments-footer-text-card-new" className="rounded-2xl border border-blue-105 bg-white p-5 space-y-4 text-right shadow-sm">
            <div className="border-b border-blue-100 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 font-sans">
              <div>
                <h4 className="text-xs font-black text-blue-950 flex items-center gap-1.5 leading-none justify-start">
                  <span className="p-1.5 rounded-lg bg-blue-600 text-white"><Sparkles className="h-3.5 w-3.5" /></span>
                  <span>📝 إدارة وتعديل نصوص ومعلومات أسفل الصفحة (الفوتر)</span>
                </h4>
                <p className="text-[10px] text-slate-500 mt-1.5 leading-normal">
                  تحكم بشكل كامل في نصوص وكلمات الأقسام المختلفة أسفل الصفحة الرئيسية (الفوتر). تخلص من النصوص الافتراضية واكتب عبارات تسويقية حصرية.
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveFooterSettings} className="space-y-5">
              {/* Column 1 */}
              <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3 font-sans">
                <span className="text-[11px] font-black text-slate-400 block border-b border-slate-100 pb-1">العامود الأول: نبذة عن البوابة 🌐</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                      عنوان العامود الأول الرئيسي:
                    </label>
                    <input
                      type="text"
                      value={f1Title}
                      onChange={(e) => setF1Title(e.target.value)}
                      placeholder="مثال: شوب قيت | بوابة الشحن الذكية..."
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                      الوصف التعريفي للعامود الأول:
                    </label>
                    <textarea
                      value={f1Desc}
                      onChange={(e) => setF1Desc(e.target.value)}
                      placeholder="اكتب وصف مختصر ومحفز للعميل..."
                      rows={2}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Column 2 */}
              <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3 font-sans">
                <span className="text-[11px] font-black text-slate-400 block border-b border-slate-100 pb-1">العامود الثاني: الشركات والمزايا المدمجة 🚀</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                      عنوان العامود الثاني الرئيسي:
                    </label>
                    <input
                      type="text"
                      value={f2Title}
                      onChange={(e) => setF2Title(e.target.value)}
                      placeholder="مثال: المزايا والشركات اللوجستية..."
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      عناصر قائمة المزايا (النقاط الثلاث):
                    </label>
                    <input
                      type="text"
                      value={f2B1}
                      onChange={(e) => setF2B1(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                      required
                    />
                    <input
                      type="text"
                      value={f2B2}
                      onChange={(e) => setF2B2(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                      required
                    />
                    <input
                      type="text"
                      value={f2B3}
                      onChange={(e) => setF2B3(e.target.value)}
                      className="w-full rounded-xl border border-slate-205 bg-white py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Column 3 */}
              <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3 font-sans">
                <span className="text-[11px] font-black text-slate-400 block border-b border-slate-100 pb-1">العامود الثالث: أسعار وعروض المتاجر والشركات 🔥</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                      عنوان العامود الثالث الرئيسي:
                    </label>
                    <input
                      type="text"
                      value={f3Title}
                      onChange={(e) => setF3Title(e.target.value)}
                      placeholder="مثال: أسعار خاصة للمتاجر..."
                      className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                      required
                    />
                  </div>
                  <div className="md:col-span-2 space-y-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                        العرض والبارغراف الترويجي للشركات:
                      </label>
                      <textarea
                        value={f3Desc}
                        onChange={(e) => setF3Desc(e.target.value)}
                        placeholder="اكتب تفاصيل عقود الشحن الحصرية للمتاجر..."
                        rows={2}
                        className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                        بريد التواصل اللوجستي الرسمي:
                      </label>
                      <input
                        type="text"
                        value={f3Contact}
                        onChange={(e) => setF3Contact(e.target.value)}
                        placeholder="مثال: للتواصل اللوجستي: info@shipgate.com..."
                        className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono text-left font-bold"
                        dir="ltr"
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Column 4 Copyright */}
              <div className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 space-y-3 font-sans">
                <span className="text-[11px] font-black text-slate-400 block border-b border-slate-100 pb-1">حقوق الملكية والنسخ المكتوبة في الأسفل ⚖️</span>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1.5">
                    نص حقوق الملكية وحماية العلامات التجارية بالكامل:
                  </label>
                  <input
                    type="text"
                    value={fCopyright}
                    onChange={(e) => setFCopyright(e.target.value)}
                    placeholder="بوابة شوب قيت لخدمات الشحن. جميع الحقوق محفوظة..."
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 px-3 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 font-sans font-bold"
                    required
                  />
                </div>
              </div>

              {/* Toast message inside the footer card */}
              {footerSaveMsg && (
                <div className={`p-3.5 rounded-xl border text-xs font-bold flex items-center gap-2 animate-pulse font-sans ${
                  footerSaveMsg.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-150'
                    : 'bg-red-50 text-red-800 border-red-155'
                }`}>
                  {footerSaveMsg.type === 'success' ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="h-4 w-4 text-red-600 shrink-0" />
                  )}
                  <span>{footerSaveMsg.text}</span>
                </div>
              )}

              {/* Form Controls */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pt-2 font-sans">
                <button
                  type="button"
                  onClick={() => {
                    setF1Title('شوب قيت | بوابة الشحن الذكية الفورية (ShipGate)');
                    setF1Desc('موقع شحن ومقارنة أسعار ديناميكي يدعم أوزان الطرود الفعلية والحجمية. فحص مباشر وتحديث فوري للوحة التحكم وإدارة أسعار إكسل.');
                    setF2Title('المزايا والشركات اللوجستية المدمجة');
                    setF2B1('• أرامكس للشحن الداخلي والخليجي الاقتصادي السلس');
                    setF2B2('• فيدكس للشحن الدولي السريع والمؤمن');
                    setF2B3('• دي اتش ال إكسبريس للشحن الجوي فائق السرعة');
                    setF3Title('🔥 أسعار خاصة للمتاجر والشركات');
                    setF3Desc('هل تملك متجراً إلكترونياً أو أعمالاً شاحنة؟ انضم إلينا اليوم لتحصل على تسعيرات شحن مخفضة وحصرية وعقود لوجستية مخصصة للربط الفوري. شحن طرودك وتواصلك المباشر مع أرامكس، دي اتش ال، وفيدكس بأقل تكلفة تشغيلية لتزيد من هوامش أرباحك وتكسب رضاء عملائك!');
                    setF3Contact('التواصل اللوجستي الحصري: Shipgate2020@gmail.com');
                    setFCopyright('بوابة شوب قيت (ShipGate) لخدمات الشحن واللوجستيات الرقمية. جميع الحقوق محفوظة لشركات أرامكس، فيدكس، ودي اتش ال لعلاماتها التجارية.');
                  }}
                  className="text-xs text-slate-500 hover:text-slate-800 underline transition cursor-pointer text-right shrink-0"
                >
                  استعادة النصوص الافتراضية للفوتر 🔄
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-blue-650 hover:bg-blue-700 text-white font-extrabold px-6 py-2.5 text-xs transition flex items-center justify-center gap-1.5 shadow-md cursor-pointer shrink-0"
                >
                  <Save className="h-4 w-4" />
                  <span>حفظ وتطبيق نصوص الفوتر الجديدة 💾</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'oto-settings' && (
        <div className="space-y-6 animate-fadeIn text-right" dir="rtl">
          {/* Header section with OTO Brand Logo & Description */}
          <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50/40 via-white to-white p-6 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-2xl bg-rose-600 text-white flex items-center justify-center font-black text-lg shadow-md shadow-rose-500/25 shrink-0 select-none">
                  OTO
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800">إعدادات الشحن الداخلي والربط مع بوابة OTO</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    منصة OTO هي أكبر بوابة شحن في الشرق الأوسط تتيح لك شحن طرودك مع أكثر من 200 شركة شحن محلية وعالمية (مثل سبل، سمسا، أرامكس، دي إتش إل) باستخدام حساب موحد ومخزن لوجستي ذكي وبوليصات شحن تنافسية.
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-1 border border-slate-100 shrink-0 self-end md:self-auto">
                <span className="text-[10px] font-bold text-slate-500 px-2">حالة التكامل:</span>
                <button
                  type="button"
                  onClick={() => setOtoEnabled(!otoEnabled)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                    otoEnabled
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-rose-100 text-rose-800 hover:bg-rose-150'
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  <span>{otoEnabled ? 'تكامل مفعّل ونشط ⚡' : 'التكامل معطّل حالياً ❌'}</span>
                </button>
              </div>
            </div>

            {/* Note alert if disabled */}
            {!otoEnabled && (
              <div className="rounded-xl bg-yellow-50 border border-yellow-200/60 p-4 text-xs font-bold text-slate-700 flex items-start gap-2.5">
                <ShieldAlert className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <span>بوابة OTO معطلة الآن على مستوى المنصة!</span>
                  <p className="text-[11px] text-slate-500 leading-normal font-sans">
                    لن يظهر خيار التسعير اللوجستي الديناميكي عبر شراكة OTO لعملائك في صفحة حاسبة الشحن الخارجية. قم بتنشيط الخيار أعلاه لفتح العروض فوراً.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Configuration Card */}
            <div className="lg:col-span-2 space-y-6">
              {/* API Token Input block */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-indigo-50/10 pb-3">
                  <h4 className="text-xs font-black text-slate-800 flex items-center gap-2">
                    <Key className="h-4.5 w-4.5 text-[#163A6E]" />
                    <span>رموز الدخول ومفاتيح الإنتاج (Production Credentials)</span>
                  </h4>
                  <span className="text-[9px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-black border border-indigo-100/30">اتصال مشفر</span>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <label className="text-slate-750">مفتاح واجهة برمجة التطبيقات الخاص بـ OTO (API Token キー):</label>
                      <a 
                        href="https://tryoto.com" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-blue-600 hover:underline flex items-center gap-0.5"
                      >
                        <span>الحصول على المفتاح من لوحة OTO</span>
                        <Globe className="h-3 w-3" />
                      </a>
                    </div>
                    
                    <div className="flex items-center border border-slate-205 rounded-xl p-2.5 bg-slate-50 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition duration-200">
                      <input
                        type={showOtoKey ? "text" : "password"}
                        value={otoApiKey}
                        onChange={(e) => setOtoApiKey(e.target.value)}
                        className="w-full font-mono text-xs font-bold bg-transparent focus:outline-none text-right px-1"
                        placeholder="أدخل مفتاح الاستدعاء والمصادقة الخاص بالإنتاج (JWT Token)..."
                      />
                      <button
                        type="button"
                        onClick={() => setShowOtoKey(!showOtoKey)}
                        className="text-slate-400 hover:text-slate-600 px-2 transition shrink-0 cursor-pointer"
                      >
                        {showOtoKey ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                      يتم تخزين الرمز بأمان كلي في مخازن البيانات الخاصة بنا واستدعائه داخلياً فقط في خوادمنا لتفادي تسريبه للمتصفحات.
                    </p>
                  </div>

                  {/* Saudi National Address API (SPL) Configuration Section */}
                  <div className="border-t border-slate-100 pt-5 mt-5 space-y-1.5">
                    <div className="flex justify-between items-center text-[10px] font-bold">
                      <label className="text-slate-750 flex items-center gap-1.5">
                        <Database className="h-4 w-4 text-[#163A6E] shrink-0" />
                        <span>مفتاح الربط مع العنوان الوطني السعودي - البريد السعودي سبل (SPL API Key):</span>
                      </label>
                      <a 
                        href="https://nationaladdressapis.developer.azure-api.net/apis" 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-blue-600 hover:underline flex items-center gap-0.5"
                      >
                        <span>موقع مطوري العناوين الوطنية SPL</span>
                        <Globe className="h-3 w-3" />
                      </a>
                    </div>
                    
                    <div className="flex items-center border border-slate-205 rounded-xl p-2.5 bg-slate-50 focus-within:bg-white focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500 transition duration-200">
                      <input
                        type="text"
                        value={splNationalAddressApiKey}
                        onChange={(e) => setSplNationalAddressApiKey(e.target.value)}
                        className="w-full font-mono text-xs font-bold bg-transparent focus:outline-none text-right px-1"
                        placeholder="أدخل مفتاح اشتراك سبل (Ocp-Apim-Subscription-Key)..."
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed font-sans">
                      أدخل الـ **API Key** (Ocp-Apim-Subscription-Key) المستخرج من منصة مطوري العناوين الوطنية التابعة للبريد السعودي (SPL). عند إدخاله، سيقوم النظام بالاستعلام المباشر من سبل للرموز المكونة من 8 خانات (مثال: YASM2931). وفي حال تركه فارغاً أو حدوث خلل في الشبكة، سيقوم النظام بالتحليل والتقدير المحلي والمشفر فوراً وبسلاسة تامة.
                    </p>
                  </div>

                  {/* Immediate Test Connection block */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={async () => {
                        if (!otoApiKey || !otoApiKey.trim()) {
                          alert('الرجاء إدخال مفتاح الـ API أولاً لغرض الفحص والتحقق.');
                          return;
                        }
                        try {
                          const testBtn = document.getElementById('test-oto-btn');
                          if (testBtn) testBtn.innerText = 'جاري التحقق وفحص استعلام التسعير من سرفر OTO الآن... ⏳';
                          
                          const response = await fetch('/api/oto/rates', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                            },
                            body: JSON.stringify({
                              apiKey: otoApiKey.trim(),
                              sender_city: 'Riyadh',
                              delivery_city: 'Jeddah',
                              weight: 1.5,
                              length: 12,
                              width: 12,
                              height: 12,
                            }),
                          });
                          
                          if (testBtn) testBtn.innerText = 'فحص واختبار الاتصال الفوري بالنظام 📡';
                          
                          if (response.ok) {
                            const data = await response.json();
                            if (data && Array.isArray(data)) {
                              alert(`✓ تم فحص الاتصال بنجاح بالإنتاج لشركة OTO!\nتم جلب عدد (${data.length}) عروض أسعار تجريبية سارية ومفعلة للعملاء من مخازن OTO.`);
                            } else {
                              alert(`✓ تم الاتصال بمخدم الاستجابة بنجاح.\nرسالة: لا تتوفر تسعيرات شحن نشطة في حسابك بالنظام حالياً، لكن المفتاح المرفق والربط سليم وتعمل بنجاح.`);
                            }
                          } else {
                            const errText = await response.text();
                            alert(`❌ فشل التحقق من المفتاح المرفق.\nالسبب: رمز API المرفق غير صالح أو منتهي الصلاحية لدى OTO.\nتأكد من نسخه بالكامل من لوحة التحكم.`);
                          }
                        } catch (err: any) {
                          const testBtn = document.getElementById('test-oto-btn');
                          if (testBtn) testBtn.innerText = 'فحص واختبار الاتصال الفوري بالنظام 📡';
                          alert(`⚠️ حدث خطأ فني أثناء الإرسال الخارجي:\n${err.message || err}`);
                        }
                      }}
                      id="test-oto-btn"
                      className="w-full py-2.5 bg-slate-900 text-[#fda4af] hover:bg-slate-800 rounded-xl text-xs font-black border border-slate-700 transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>فحص واختبار الاتصال الفوري بالنظام 📡</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Markup / Profit Settings block */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                  <div className="h-9 w-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 shrink-0">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-800">تعديل هامش ومقدار الربح الإضافي لعمليات OTO</h4>
                    <p className="text-[10px] text-slate-400">تراكم قيمة مضافة على عروض شركات OTO الحقيقية لتغطية رسوم بوابتك</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 text-right">
                    <label className="text-[11px] font-bold text-slate-500">طبيعة هامش الربح:</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setOtoMarkupType('percentage')}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold text-center transition cursor-pointer ${
                          otoMarkupType === 'percentage'
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-sm font-black'
                            : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                        }`}
                      >
                        نسبة مئوية (%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setOtoMarkupType('fixed')}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold text-center transition cursor-pointer ${
                          otoMarkupType === 'fixed'
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-800 shadow-sm font-black'
                            : 'bg-white border-slate-200 text-slate-650 hover:bg-slate-50'
                        }`}
                      >
                        قيمة ثابتة (ر.س)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-right">
                    <label className="text-[11px] font-bold text-slate-500">قيمة الهامش المضاف لفائدة شوب قيت:</label>
                    <div className="flex items-center border border-slate-202 rounded-xl p-2 bg-slate-50/50">
                      <input
                        type="number"
                        min={0}
                        value={otoMarkupValue}
                        onChange={(e) => setOtoMarkupValue(Math.max(0, parseFloat(e.target.value) || 0))}
                        className="w-full font-mono text-xs font-bold bg-transparent focus:outline-none text-right px-1"
                        placeholder="0.00"
                      />
                      <span className="text-xs font-extrabold text-slate-400 shrink-0 font-sans mr-2 text-left">
                        {otoMarkupType === 'percentage' ? '%' : 'ر.س'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Custom Overweight settings block for OTO */}
              {(() => {
                const otoCarrier = carriers?.find(c => c.id === 'oto');
                if (!otoCarrier) return null;

                return (
                  <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4 text-right">
                    <div className="flex items-center gap-3 border-b border-slate-50 pb-3">
                      <div className="h-9 w-9 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-605 shrink-0">
                        <Scale className="h-5 w-5 text-amber-600" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800">⚖️ إعداد رسوم الوزن الزائد (Overweight Markup)</h4>
                        <p className="text-[10px] text-slate-400">إضافة رسوم تلقائية إضافية عندما تتجاوز الشحنة وزناً أساسياً محدداً في بوابة OTO</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center justify-between bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                        <div className="text-right">
                          <span className="block text-xs font-black text-slate-850 font-sans">تفعيل احتساب رسوم الوزن الزائد</span>
                          <span className="block text-[10px] text-slate-500 font-sans">سيقوم النظام باحتساب وإضافة عمولة تلقائياً على كل كيلو أو وحدة وزن زائدة</span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={!!otoCarrier.otoHeavyWeightActive}
                            onChange={(e) => updateCarrierDetails(otoCarrier.id, { otoHeavyWeightActive: e.target.checked })}
                            className="sr-only peer"
                          />
                          <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                      </div>

                      {otoCarrier.otoHeavyWeightActive && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-amber-50/20 border border-amber-100/60 p-4 rounded-xl">
                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-amber-900 block font-sans">الوزن الأساسي الأقصى (كجم):</label>
                            <input
                              type="number"
                              min="0"
                              value={otoCarrier.otoHeavyWeightThreshold !== undefined ? otoCarrier.otoHeavyWeightThreshold : 15}
                              onChange={(e) => updateCarrierDetails(otoCarrier.id, { otoHeavyWeightThreshold: parseFloat(e.target.value) || 0 })}
                              className="w-full rounded-xl border border-amber-250 bg-white px-3 py-2 text-xs font-mono font-bold focus:outline-none text-center"
                            />
                            <span className="text-[9px] text-slate-400 block font-sans">الوزن الذي يشمله السعر الأساسي</span>
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-amber-900 block font-sans">لكل وحدة وزن إضافية (كجم):</label>
                            <input
                              type="number"
                              min="1"
                              value={otoCarrier.otoHeavyWeightUnit !== undefined ? otoCarrier.otoHeavyWeightUnit : 5}
                              onChange={(e) => updateCarrierDetails(otoCarrier.id, { otoHeavyWeightUnit: parseFloat(e.target.value) || 1 })}
                              className="w-full rounded-xl border border-amber-250 bg-white px-3 py-2 text-xs font-mono font-bold focus:outline-none text-center"
                            />
                            <span className="text-[9px] text-slate-400 block font-sans">كل كم كيلوجرام زائد تُحسب الرسوم له</span>
                          </div>

                          <div className="space-y-1 text-right">
                            <label className="text-[11px] font-bold text-amber-900 block font-sans">الرسوم الإضافية الواحدة (ر.س):</label>
                            <input
                              type="number"
                              min="0"
                              value={otoCarrier.otoHeavyWeightFee !== undefined ? otoCarrier.otoHeavyWeightFee : 5}
                              onChange={(e) => updateCarrierDetails(otoCarrier.id, { otoHeavyWeightFee: parseFloat(e.target.value) || 0 })}
                              className="w-full rounded-xl border border-amber-250 bg-white px-3 py-2 text-xs font-mono font-bold focus:outline-none text-center"
                            />
                            <span className="text-[9px] text-slate-400 block font-sans">قيمة الرسوم المضافة لكل كجم أو وحدة زيادة</span>
                          </div>

                          <div className="sm:col-span-3 text-[10.5px] text-amber-850 bg-amber-50/70 border border-amber-200/50 px-3.5 py-2 rounded-xl font-bold leading-relaxed font-sans mt-1">
                            💡 <strong>صيغة الحساب الحالية:</strong> الشحنات التي تزن حتى <span className="text-amber-950 font-black">{otoCarrier.otoHeavyWeightThreshold !== undefined ? otoCarrier.otoHeavyWeightThreshold : 15} كجم</span> لن يضاف عليها أي رسوم للوزن، وفوق ذلك، ستضاف <span className="text-amber-950 font-black">{otoCarrier.otoHeavyWeightFee !== undefined ? otoCarrier.otoHeavyWeightFee : 5} ريالات</span> تلقائياً عن كل <span className="text-amber-950 font-black">{otoCarrier.otoHeavyWeightUnit !== undefined ? otoCarrier.otoHeavyWeightUnit : 5} كجم</span> إضافية (أو جزء منها).
                          </div>
                        </div>
                      )}

                      <div className="bg-sky-50/50 border border-sky-150 p-4 rounded-xl text-[11px] text-sky-850 leading-relaxed font-sans shadow-inner">
                        <span className="font-black text-sky-950 block mb-1">📦 دقة احتساب الأوزان والمعادلة الحجمية (Volumetric Weight):</span>
                        عند طلب أسعار شركات الشحن من بوابة OTO، يقوم النظام تلقائياً باحتساب الوزن الحجمي عبر المعادلة الدولية:
                        <br />
                        <span className="block my-2 py-1.5 px-3 bg-white/70 rounded-lg border border-sky-250 text-center font-mono font-black text-sky-950 text-xs">
                          الوزن الحجمي (كجم) = (الطول × العرض × الارتفاع) ÷ 5000
                        </span>
                        ثم يتم مقارنته ووزن الطرد الفعلي، ويتم اعتماد <strong>الوزن الأعلى</strong> منهما كوزن نهائي وتطبيق رسوم الوزن الزائد فوقه لضمان توافق تسعيرة المتجر مع بوليصات شركات الشحن الحقيقية.
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* OTO Sub-Carriers Configuration inside OTO tab */}
              {(() => {
                const otoCarrier = carriers?.find(c => c.id === 'oto');
                if (!otoCarrier) return null;

                return (
                  <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
                    <div className="flex items-center gap-3 border-b border-slate-55 pb-3">
                      <div className="h-9 w-9 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-650 shrink-0">
                        <Truck className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-black text-slate-800">إدارة عمولات وتسعير شركات التوصيل الفردية لبوابة OTO</h4>
                        <p className="text-[10px] text-slate-400">تفعيل أو تعطيل شركات الشحن التابعة لـ OTO وضبط تسعيرها الإضافي أو عمولة الربح الخاصة بكل شركة (تشمل فاستلو وموقع سبل وأرامكس وسائر القنوات)</p>
                      </div>
                    </div>

                    <div className="space-y-4 font-sans text-right">
                      {[
                        { id: 'aramex', name: 'أرامكس (Aramex)', defaultMarkup: 10, localOnly: false },
                        { id: 'dhl', name: 'دي اتش ال (DHL Express)', defaultMarkup: 15, localOnly: false },
                        { id: 'smsa', name: 'سمسا إكسبريس (SMSA)', defaultMarkup: 10, localOnly: false },
                        { id: 'spl', name: 'سبل - البريد السعودي (SPL)', defaultMarkup: 8, localOnly: false },
                        { id: 'fedex', name: 'فيدكس (FedEx)', defaultMarkup: 12, localOnly: false },
                        { id: 'fastlo', name: 'فاستلو (Fastlo)', defaultMarkup: 10, localOnly: true },
                      ].map((subC) => {
                        const currentConfigList: OtoSubCarrierConfig[] = otoCarrier.otoSubCarriersConfig || [
                          { id: 'aramex', name: 'أرامكس (Aramex)', isEnabled: true, markupType: 'fixed', markupValue: 10, volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
                          { id: 'dhl', name: 'دي اتش ال (DHL Express)', isEnabled: true, markupType: 'fixed', markupValue: 15, volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
                          { id: 'smsa', name: 'سمسا إكسبريس (SMSA)', isEnabled: true, markupType: 'fixed', markupValue: 10, volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
                          { id: 'spl', name: 'سبل - البريد السعودي (SPL)', isEnabled: true, markupType: 'fixed', markupValue: 8, volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
                          { id: 'fedex', name: 'فيدكس (FedEx)', isEnabled: true, markupType: 'fixed', markupValue: 12, volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
                          { id: 'fastlo', name: 'فاستلو (Fastlo)', isEnabled: true, markupType: 'fixed', markupValue: 10, volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
                        ];

                        let subConfig: OtoSubCarrierConfig = currentConfigList.find(sc => sc.id === subC.id) || {
                          id: subC.id,
                          name: subC.name,
                          isEnabled: (otoCarrier.otoEnabledCarriers || ['aramex', 'dhl', 'smsa', 'spl', 'fedex', 'fastlo']).includes(subC.id),
                          markupType: 'fixed' as const,
                          markupValue: subC.defaultMarkup,
                          volumetricDivisor: 5000,
                          useVolumetricWeight: true,
                          heavyWeightActive: false,
                          heavyWeightThreshold: 15,
                          heavyWeightUnit: 5,
                          heavyWeightFee: 5
                        };

                        const matchingCarrierRecord = carriers.find(c => c.id.toLowerCase() === subC.id.toLowerCase());
                        const effectiveLogoUrl = subConfig.logoUrl || matchingCarrierRecord?.logoUrl || '';

                        const updateSubConfig = (fields: Partial<OtoSubCarrierConfig>) => {
                          const updatedConfigList = currentConfigList.map(item => {
                            if (item.id === subC.id) {
                              return { ...item, ...fields };
                            }
                            return item;
                          });
                          if (!updatedConfigList.some(i => i.id === subC.id)) {
                            updatedConfigList.push({
                              id: subC.id,
                              name: subC.name,
                              isEnabled: subConfig.isEnabled,
                              markupType: subConfig.markupType,
                              markupValue: subConfig.markupValue,
                              volumetricDivisor: subConfig.volumetricDivisor ?? 5000,
                              useVolumetricWeight: subConfig.useVolumetricWeight ?? true,
                              heavyWeightActive: subConfig.heavyWeightActive ?? false,
                              heavyWeightThreshold: subConfig.heavyWeightThreshold ?? 15,
                              heavyWeightUnit: subConfig.heavyWeightUnit ?? 5,
                              heavyWeightFee: subConfig.heavyWeightFee ?? 5,
                              logoUrl: subConfig.logoUrl,
                              ...fields
                            });
                          }

                          if ('logoUrl' in fields) {
                            setCarriers((prev) =>
                              prev.map((c) => {
                                if (c.id === otoCarrier.id) {
                                  return { ...c, otoSubCarriersConfig: updatedConfigList };
                                }
                                if (c.id.toLowerCase() === subC.id.toLowerCase()) {
                                  return { ...c, logoUrl: fields.logoUrl };
                                }
                                return c;
                              })
                            );
                          } else {
                            updateCarrierDetails(otoCarrier.id, { otoSubCarriersConfig: updatedConfigList });
                          }
                        };

                        const isExpanded = expandedOtoSub === subC.id;

                        return (
                          <div key={`oto-config-item-${subC.id}`} className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/20 shadow-xs">
                            {/* Header row */}
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 p-3 bg-white">
                              {/* Left side: Checkbox, Logo, Name, Description */}
                              <div className="flex items-center gap-2.5 text-right">
                                <input
                                  type="checkbox"
                                  checked={subConfig.isEnabled}
                                  id={`tab-oto-sub-${subC.id}`}
                                  className="rounded border-slate-300 text-rose-600 focus:ring-rose-500 h-4 w-4 cursor-pointer shrink-0"
                                  onChange={(e) => {
                                    const isChecked = e.target.checked;
                                    const legacyEnabledList = isChecked 
                                      ? [...(otoCarrier.otoEnabledCarriers || ['aramex', 'dhl', 'smsa', 'spl', 'fedex', 'fastlo']), subC.id].filter((v, i, a) => a.indexOf(v) === i)
                                      : (otoCarrier.otoEnabledCarriers || ['aramex', 'dhl', 'smsa', 'spl', 'fedex', 'fastlo']).filter(item => item !== subC.id);
                                    
                                    updateSubConfig({ isEnabled: isChecked });
                                    updateCarrierDetails(otoCarrier.id, { otoEnabledCarriers: legacyEnabledList });
                                  }}
                                />
                                <div
                                  className={`h-8 w-8 rounded-lg flex items-center justify-center font-extrabold text-xs shrink-0 overflow-hidden ${
                                    effectiveLogoUrl
                                      ? 'bg-white border border-slate-200'
                                      : 'bg-slate-800 text-white'
                                  }`}
                                  style={!effectiveLogoUrl && matchingCarrierRecord?.color?.startsWith('#') ? { backgroundColor: matchingCarrierRecord.color } : {}}
                                >
                                  {effectiveLogoUrl ? (
                                    <img src={effectiveLogoUrl} alt={subC.name} className="h-full w-full object-contain p-0.5" referrerPolicy="no-referrer" />
                                  ) : (
                                    matchingCarrierRecord?.logoChar || subC.id[0].toUpperCase()
                                  )}
                                </div>
                                <div className="flex flex-col">
                                  <label htmlFor={`tab-oto-sub-${subC.id}`} className="font-sans font-black text-slate-805 text-xs cursor-pointer select-none flex items-center gap-1.5 flex-wrap">
                                    <span>{subC.name}</span>
                                    {subC.localOnly && (
                                      <span className="bg-emerald-100 text-emerald-800 font-sans text-[9px] font-black px-1.5 py-0.5 rounded-full select-none">
                                        🇸🇦 شركة شحن محلية فقط داخل المملكة
                                      </span>
                                    )}
                                  </label>
                                  <span className="text-[10px] text-slate-400 mt-0.5 leading-normal">
                                    {subC.localOnly ? 'توصيل محلي سريع ومرن مع دعم الدفع عند الاستلام داخل مدن المملكة.' : 'شراء بوليصات شحن وتوصيل الطرود الدولية والمحلية لـ OTO.'}
                                  </span>
                                </div>
                              </div>

                              {/* Right side: Markup settings and Details toggle */}
                              <div className="flex flex-wrap items-center gap-3 font-sans mr-6 lg:mr-0 shrink-0 self-start lg:self-auto">
                                <span className="text-[10px] text-slate-500 font-extrabold pb-0.5">عمولة زيادة السعر:</span>
                                
                                <div className="flex rounded-lg border border-slate-200 p-0.5 bg-white text-[10px] font-bold">
                                  <button
                                    type="button"
                                    onClick={() => updateSubConfig({ markupType: 'percentage' as const })}
                                    className={`px-1.5 py-0.5 rounded transition cursor-pointer ${subConfig.markupType === 'percentage' ? 'bg-rose-700 text-white shadow-xs font-black' : 'text-slate-500 hover:text-slate-800 font-bold'}`}
                                  >
                                    % نسبة
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => updateSubConfig({ markupType: 'fixed' as const })}
                                    className={`px-1.5 py-0.5 rounded transition cursor-pointer ${subConfig.markupType === 'fixed' ? 'bg-rose-700 text-white shadow-xs font-black' : 'text-slate-500 hover:text-slate-800 font-bold'}`}
                                  >
                                    ثابت ر.س
                                  </button>
                                </div>

                                <div className="relative flex items-center w-16">
                                  <input
                                    type="number"
                                    min={0}
                                    className="w-full rounded-md border border-slate-200 px-1.5 py-0.5 text-center text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-rose-500 font-mono"
                                    value={subConfig.markupValue}
                                    onChange={(e) => updateSubConfig({ markupValue: Math.max(0, parseFloat(e.target.value) || 0) })}
                                  />
                                </div>

                                {/* Custom weights details button */}
                                <button
                                  type="button"
                                  onClick={() => setExpandedOtoSub(isExpanded ? null : subC.id)}
                                  className={`px-2 py-0.5 rounded-lg border text-[10px] font-black cursor-pointer transition flex items-center gap-1 shrink-0 ${
                                    isExpanded
                                      ? 'bg-rose-50 border-rose-300 text-rose-850 shadow-inner'
                                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-105'
                                  }`}
                                >
                                  <span>⚙️ الشعار والأوزان</span>
                                  {isExpanded ? '▲' : '▼'}
                                </button>
                              </div>
                            </div>

                            {/* Expandable settings panel */}
                            {isExpanded && (
                              <div className="p-4 bg-slate-50/50 border-t border-slate-100/80 space-y-4 text-right animate-fadeIn">
                                {/* Logo customization block for sub-carrier */}
                                <div className="bg-white border border-slate-200 rounded-xl p-3 space-y-2.5">
                                  <span className="text-[11px] font-black text-slate-800 block">🖼️ تغيير شعار شركة {subC.name}</span>
                                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                                    <div
                                      className={`h-12 w-12 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0 overflow-hidden ${
                                        effectiveLogoUrl ? 'bg-white border border-slate-200' : 'bg-slate-800 text-white'
                                      }`}
                                      style={!effectiveLogoUrl && matchingCarrierRecord?.color?.startsWith('#') ? { backgroundColor: matchingCarrierRecord.color } : {}}
                                    >
                                      {effectiveLogoUrl ? (
                                        <img src={effectiveLogoUrl} alt={subC.name} className="h-full w-full object-contain p-1" referrerPolicy="no-referrer" />
                                      ) : (
                                        matchingCarrierRecord?.logoChar || subC.id[0].toUpperCase()
                                      )}
                                    </div>
                                    <div className="flex-1 space-y-2">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <label className="cursor-pointer rounded-lg bg-[#163A6E] hover:bg-blue-900 text-white px-3 py-1.5 text-[10px] font-bold transition">
                                          <span>رفع صورة الشعار</span>
                                          <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={async (e) => {
                                              const file = e.target.files?.[0];
                                              if (file) {
                                                const compressed = await compressLogoImage(file);
                                                if (compressed) updateSubConfig({ logoUrl: compressed });
                                              }
                                              e.target.value = '';
                                            }}
                                          />
                                        </label>
                                        {effectiveLogoUrl && (
                                          <button
                                            type="button"
                                            onClick={() => updateSubConfig({ logoUrl: undefined })}
                                            className="rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1.5 text-[10px] font-bold transition cursor-pointer"
                                          >
                                            استعادة الشعار الافتراضي
                                          </button>
                                        )}
                                      </div>
                                      <input
                                        type="text"
                                        placeholder="أو الصق رابط صورة الشعار (URL)..."
                                        value={effectiveLogoUrl.startsWith('data:') ? '' : effectiveLogoUrl}
                                        onChange={(e) => updateSubConfig({ logoUrl: e.target.value.trim() || undefined })}
                                        className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-2.5 py-1.5 text-[10px] font-mono text-left focus:outline-none focus:ring-1 focus:ring-blue-400"
                                        dir="ltr"
                                      />
                                    </div>
                                  </div>
                                </div>

                                {/* Section description banner */}
                                <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                                  <span className="text-xs">⚖️</span>
                                  <span className="text-xs font-extrabold text-slate-700">تعديل معادلة الأوزان والوزن الزائد لشركة {subC.name}</span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  {/* Part 1: Volumetric calculations */}
                                  <div className="bg-sky-50/30 border border-sky-100/50 p-3 rounded-lg space-y-2.5">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[11px] font-black text-sky-955 flex items-center gap-1">
                                        <span>📦</span>
                                        <span>المعادلة والوزن الحجمي (Volumetric)</span>
                                      </span>
                                      <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={subConfig.useVolumetricWeight !== false}
                                          onChange={(e) => updateSubConfig({ useVolumetricWeight: e.target.checked })}
                                          className="sr-only peer"
                                        />
                                        <div className="w-8 h-4 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-sky-600"></div>
                                      </label>
                                    </div>

                                    {subConfig.useVolumetricWeight !== false && (
                                      <div className="space-y-1.5 bg-white p-2.5 rounded-md border border-sky-100/70">
                                        <label className="text-[10px] font-bold text-slate-500 block">معامل تقسيم الوزن الحجمي الخاص بالشركة:</label>
                                        <input
                                          type="number"
                                          min={1}
                                          value={subConfig.volumetricDivisor !== undefined ? subConfig.volumetricDivisor : 5000}
                                          onChange={(e) => updateSubConfig({ volumetricDivisor: Math.max(1, parseInt(e.target.value) || 5000) })}
                                          className="w-full rounded border border-slate-200 px-2 py-1 text-center font-mono font-bold text-xs bg-slate-50 focus:outline-none"
                                        />
                                        <span className="text-[9px] text-slate-400 block leading-tight mt-1 animate-pulse">
                                          مستعمل لمقارنة (الطول × العرض × الارتفاع) ÷ {subConfig.volumetricDivisor ?? 5000} بالوزن الفعلي واحتساب السعر للأعلى.
                                        </span>
                                      </div>
                                    )}
                                  </div>

                                  {/* Part 2: Overweight markup */}
                                  <div className="bg-amber-50/30 border border-amber-100/50 p-3 rounded-lg space-y-2.5">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[11px] font-black text-amber-955 flex items-center gap-1">
                                        <span>⚖️</span>
                                        <span>رسوم الوزن الزائد (Overweight Markup)</span>
                                      </span>
                                      <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                          type="checkbox"
                                          checked={!!subConfig.heavyWeightActive}
                                          onChange={(e) => updateSubConfig({ heavyWeightActive: e.target.checked })}
                                          className="sr-only peer"
                                        />
                                        <div className="w-8 h-4 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-600"></div>
                                      </label>
                                    </div>

                                    {subConfig.heavyWeightActive && (
                                      <div className="grid grid-cols-3 gap-2 bg-white p-2.5 rounded-md border border-amber-100/70 text-right">
                                        <div className="space-y-1">
                                          <label className="text-[9px] font-bold text-slate-400 block">الحد الأقصى (كجم):</label>
                                          <input
                                            type="number"
                                            min={0}
                                            value={subConfig.heavyWeightThreshold !== undefined ? subConfig.heavyWeightThreshold : 15}
                                            onChange={(e) => updateSubConfig({ heavyWeightThreshold: Math.max(0, parseFloat(e.target.value) || 0) })}
                                            className="w-full rounded border border-slate-200 px-1 py-0.5 text-center font-mono font-bold text-xs bg-slate-50 focus:outline-none"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="text-[9px] font-bold text-slate-400 block">لكل كجم زائد:</label>
                                          <input
                                            type="number"
                                            min={1}
                                            value={subConfig.heavyWeightUnit !== undefined ? subConfig.heavyWeightUnit : 5}
                                            onChange={(e) => updateSubConfig({ heavyWeightUnit: Math.max(1, parseFloat(e.target.value) || 1) })}
                                            className="w-full rounded border border-slate-200 px-1 py-0.5 text-center font-mono font-bold text-xs bg-slate-50 focus:outline-none"
                                          />
                                        </div>
                                        <div className="space-y-1">
                                          <label className="text-[9px] font-bold text-slate-400 block">الرسوم (ر.س):</label>
                                          <input
                                            type="number"
                                            min={0}
                                            value={subConfig.heavyWeightFee !== undefined ? subConfig.heavyWeightFee : 5}
                                            onChange={(e) => updateSubConfig({ heavyWeightFee: Math.max(0, parseFloat(e.target.value) || 0) })}
                                            className="w-full rounded border border-slate-200 px-1 py-0.5 text-center font-mono font-bold text-xs bg-slate-50 focus:outline-none"
                                          />
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Live Interactive Pricing Simulation Box */}
            <div className="space-y-6">
              {(() => {
                const exampleBasePrice = 45;
                const calculatedExample = exampleBasePrice + (otoMarkupType === 'percentage' ? (exampleBasePrice * (otoMarkupValue / 100)) : otoMarkupValue);
                return (
                  <div className="bg-[#121824] rounded-2xl p-6 text-white shadow-lg space-y-4 relative overflow-hidden text-right">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-[#fda4af]/5 rounded-full blur-xl"></div>
                    <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
                      <h4 className="text-xs font-black text-slate-400 flex items-center gap-1.5">
                        <Sparkles className="h-4 w-4 text-[#fda4af]" />
                        <span>مثال حي تفاعلي للتسعير 💸</span>
                      </h4>
                      <span className="text-[9px] bg-rose-800/80 text-rose-100 font-extrabold px-1.5 py-0.5 rounded-md">محاكاة فورية</span>
                    </div>

                    <div className="space-y-3 pt-2">
                      <div className="flex justify-between items-center text-xs text-slate-400 font-sans">
                        <span>سعر شركة الشحن الفعلي لدى OTO:</span>
                        <span className="font-mono text-slate-200 font-bold">{exampleBasePrice.toFixed(2)} ريال</span>
                      </div>

                      <div className="flex justify-between items-center text-xs text-emerald-450 font-bold font-sans">
                        <span>مقدار الفائدة المضافة ({otoMarkupType === 'percentage' ? `${otoMarkupValue}%` : 'مبلغ مقطوع'}):</span>
                        <span className="font-mono">
                          +{ (otoMarkupType === 'percentage' ? (exampleBasePrice * (otoMarkupValue / 100)) : otoMarkupValue).toFixed(2) } ريال
                        </span>
                      </div>

                      <div className="pt-3 border-t border-slate-850 flex justify-between items-end">
                        <span className="text-xs text-slate-300 font-black">سعر العرض للزبون في شوب قيت:</span>
                        <div className="text-left font-sans">
                          <span className="text-2xl font-extrabold text-[#fda4af] tracking-tight font-mono">{calculatedExample.toFixed(2)}</span>
                          <span className="text-[10px] text-slate-400 font-bold mr-1">ريال</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800/60 text-[10px] text-slate-400 leading-relaxed font-medium">
                      تقوم حاسبة الأسعار بالوظائف الآتية:
                      <ol className="list-decimal list-inside mt-1.5 space-y-1 font-sans">
                        <li>الاتصال الفوري بخادم OTO والتحقق من التكلفة.</li>
                        <li>زيادة الهامش الذي أدخلته (نسبياً أو ثابتاً).</li>
                        <li>عرض الأسعار للعملاء مفصلة لشركات النقل المدعومة (أرامكس، سمسا، سبل، دي إتش إل).</li>
                      </ol>
                    </div>
                  </div>
                );
              })()}

              {/* Helpful Tips Card */}
              <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-3 shadow-sm text-right">
                <h5 className="text-xs font-black text-slate-800 flex items-center gap-1.5">
                  <Info className="h-4.5 w-4.5 text-blue-600" />
                  <span>خطوات إعداد الرباط والتكامل:</span>
                </h5>
                <ul className="text-[10px] text-slate-500 space-y-2 leading-relaxed list-disc list-inside">
                  <li>قم بفتح حساب تجاري على منصة <a href="https://tryoto.com" target="_blank" rel="noreferrer" className="text-blue-500 underline font-black">tryoto.com</a>.</li>
                  <li>اذهب إلى إعدادات الحساب ← التكامل وانسخ <strong>Secret Key API Token</strong> الخاص بحسابك.</li>
                  <li>ألصق الرمز في حقل رمز الدخول أعلاه وفعّل خيار التكامل.</li>
                  <li>حدد فائدة بوابة شحناتك من خيار الهامش الإضافي، ثم اضغط على اختبار الاتصال للتأكد من ربط الحساب.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

        </main>
      </div>


      {/* ================= MODAL OVERLAYS AND POPUPS ================= */}

      {/* 0. Editing User Modal overlay */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative max-w-lg w-full rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 my-8" dir="rtl">
            <button
              id="close-edit-user-modal"
              type="button"
              onClick={() => setEditingUser(null)}
              className="absolute left-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition"
            >
              <X className="h-5 w-5" />
            </button>

            <form onSubmit={handleSaveUserEdit} className="space-y-4">
              <div className="text-right">
                <h3 className="text-xs font-black text-[#163A6E] uppercase tracking-widest leading-none">تعديل حساب العميل</h3>
                <p className="text-[10px] text-slate-400 mt-1">تحديث الاسم والجوال والملاحظات الإدارية وتغيير حالة الحساب للعميل {editingUser.email}</p>
              </div>

              <div className="space-y-3.5 pt-2 text-right">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">اسم المستلم بالكامل</label>
                  <input
                    type="text"
                    required
                    value={editUserFullName}
                    onChange={(e) => setEditUserFullName(e.target.value)}
                    className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">رقم الجوال</label>
                  <input
                    type="text"
                    value={editUserPhone}
                    onChange={(e) => setEditUserPhone(e.target.value)}
                    className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-mono font-bold text-slate-800 text-right"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">تعيين كلمة مرور جديدة للعميل (اختياري)</label>
                  <input
                    type="password"
                    value={editUserPassword}
                    onChange={(e) => setEditUserPassword(e.target.value)}
                    placeholder="اكتب كلمة المرور الجديدة (6 خانات فأكثر)... اتركها فارغة للإبقاء على الحالية"
                    className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-medium text-slate-800 text-right placeholder:text-[9px]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">حالة الحساب العامة</label>
                  <select
                    value={editUserStatus}
                    onChange={(e) => setEditUserStatus(e.target.value as any)}
                    className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-bold text-slate-850"
                  >
                    <option value="active">✅ حساب نشط ومكتمل التوثيق</option>
                    <option value="suspended">🚫 حساب معطل وموقوف (مؤقتاً)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">الملاحظات اللوجستية والخاصة للعميل</label>
                  <textarea
                    rows={3}
                    value={editUserNotes}
                    onChange={(e) => setEditUserNotes(e.target.value)}
                    className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-medium text-slate-850"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  id="save-edited-user-btn"
                  type="submit"
                  className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black py-2.5 text-xs transition flex items-center justify-center gap-1 cursor-pointer animate-pulse"
                >
                  <Save className="h-4 w-4" />
                  <span>حفظ ببيانات العميل المحدثة</span>
                </button>
                <button
                  id="cancel-edit-user-btn"
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 text-xs font-bold transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 0.5. Composite Invoice Preview dialog */}
      {generatedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md overflow-y-auto">
          <div className="relative max-w-3xl w-full rounded-2xl bg-white p-8 shadow-2xl border border-slate-150 my-10" dir="rtl" id="printable-invoice-panel">
            {/* Close button */}
            <button
              id="close-invoice-modal"
              type="button"
              onClick={() => setGeneratedInvoice(null)}
              className="absolute left-6 top-6 rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition print:hidden"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Print trigger banner */}
            <div className="mb-6 rounded-xl bg-yellow-50 border border-yellow-200/60 p-4 text-slate-800 text-xs font-bold flex justify-between items-center print:hidden">
              <span className="leading-relaxed">🧾 تم إصدار الفاتورة المجمعة بنجاح! يمكنك مراجعتها وطباعتها الآن أو تصديرها كملف PDF.</span>
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1 px-4 py-2 flex items-center shadow-lg shadow-emerald-700/10 transition cursor-pointer"
              >
                <span>طباعة الفاتورة الفورية</span>
              </button>
            </div>

            {/* Print Template Body */}
            <div className="space-y-6 text-right select-text font-serif">
              {/* Invoice Brand Header */}
              <div className="flex justify-between items-start border-b-2 border-[#163A6E] pb-4">
                <div>
                  <h1 className="text-xl font-extrabold text-[#163A6E] font-sans">بوابة شوب قيت للخدمات اللوجستية</h1>
                  <span className="text-[10px] text-slate-400 block font-sans tracking-wide mt-1">SHIPGATE PORTAL CO. FOR LOGISTIC SERVICES</span>
                  <p className="text-xs text-slate-500 font-sans mt-2">
                    فاتورة مجمعة مبسطة للخدمات اللوجستية
                  </p>
                </div>
                {/* QR Code Simulation & Invoice No */}
                <div className="text-left font-sans space-y-1">
                  <div className="bg-slate-100 p-2 rounded-xl inline-block border">
                    {/* Simulated vector QR layout */}
                    <div className="grid grid-cols-5 gap-0.5 w-12 h-12 bg-white">
                      {[...Array(25)].map((_, i) => (
                        <div key={i} className={`w-full h-full ${i % 3 === 0 || i % 7 === 0 || i < 5 || i > 20 ? 'bg-slate-900' : 'bg-transparent'}`} />
                      ))}
                    </div>
                  </div>
                  <span className="text-[9px] text-slate-400 block">رمز التحقق والمراجعة السريعة</span>
                </div>
              </div>

              {/* Client & Metadata Grid */}
              <div className="grid grid-cols-2 gap-6 bg-slate-50/50 rounded-xl p-4 border text-xs leading-loose font-sans">
                <div>
                  <h5 className="text-[10px] text-slate-400 font-extrabold mb-1 uppercase">بيانات العميل المستفيد / Client Details:</h5>
                  <p>
                    اسم العميل: <strong className="text-slate-850 text-xs">{generatedInvoice.clientName}</strong><br />
                    البريد المعتمد: <span className="font-mono">{generatedInvoice.clientEmail}</span><br />
                    الجوال: <span className="font-mono">{generatedInvoice.clientPhone}</span>
                  </p>
                </div>
                <div className="text-left">
                  <h5 className="text-[10px] text-slate-400 font-extrabold mb-1 uppercase text-left">تفاصيل السند الموحد / Metadata:</h5>
                  <p>
                    رقم الفاتورة الموحدة: <strong className="font-mono text-slate-850 text-sm">{generatedInvoice.invoiceNo}</strong><br />
                    تاريخ الإصدار: <span className="font-mono">{generatedInvoice.date}</span><br />
                    العملة المعتمدة: **ريال سعودي (ر.س)**
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <div className="space-y-2 font-sans text-xs">
                <span className="block font-black text-[#163A6E]">📦 الشحنات المصدرة في هذه الفاتورة:</span>
                <table className="w-full border-collapse border border-slate-200 text-right leading-relaxed text-[11px]">
                  <thead>
                    <tr className="bg-slate-100 text-slate-800 font-bold border-b border-slate-250">
                      <th className="p-2 border"># الطلب</th>
                      <th className="p-2 border">شركة الشحن</th>
                      <th className="p-2 border">المنشأ ⇄ الوجهة</th>
                      <th className="p-2 border">الوزن الخاضع</th>
                      <th className="p-2 border text-left">قيمة الشحن</th>
                    </tr>
                  </thead>
                  <tbody>
                    {generatedInvoice.items.map((item: any) => (
                      <tr key={item.id} className="hover:bg-slate-50/50">
                        <td className="p-2 border font-mono font-bold text-[#163A6E]">{item.id}</td>
                        <td className="p-2 border font-bold text-slate-700">{item.carrier.toUpperCase()}</td>
                        <td className="p-2 border">{getCountryName(item.from)} ⇄ {getCountryName(item.to)}</td>
                        <td className="p-2 border font-mono">{item.ratedWeight} كجم</td>
                        <td className="p-2 border font-mono text-left font-bold">{item.price} ر.س</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals Summary */}
              <div className="border-t border-slate-200 pt-4 flex flex-col items-end space-y-2 font-sans md:w-1/2 mr-auto text-xs font-semibold">
                <div className="flex justify-between w-full text-base font-black text-[#163A6E] bg-blue-50/40 p-2 rounded-lg">
                  <span>المجموع المستحق الكلي (Total Due):</span>
                  <span className="font-mono font-black">{generatedInvoice.total.toFixed(2)} ر.س</span>
                </div>
              </div>

              {/* Custom Footnotes */}
              <div className="pt-6 border-t-2 border-dashed border-slate-200 text-center text-[10px] text-slate-400 font-sans leading-relaxed">
                <span>تعتبر هذه الفاتورة الموحدة وثيقة معتمدة لشركة بوابة شوب قيت.</span><br />
                <span>عنوان الإدارة: المملكة العربية السعودية، الرياض، حي الياسمين، طريق الملك عبد العزيز فرعي.</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 1. Bank Receipt Lightbox overlay */}
      {lightboxImageUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm" onClick={() => setLightboxImageUrl(null)}>
          <div className="relative max-w-3xl w-full rounded-2xl overflow-hidden bg-white p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {(() => {
              const isGDrive = lightboxImageUrl.startsWith('http') && lightboxImageUrl.includes('drive.google.com');
              if (isGDrive) {
                const embedUrl = lightboxImageUrl.replace(/\/view\?usp=drivesdk|\/view/g, '/preview');
                return (
                  <div className="w-full h-[75vh] flex flex-col justify-between">
                    <iframe
                      src={embedUrl}
                      title="معاينة Google Drive"
                      className="w-full flex-1 rounded border border-slate-200"
                      allow="autoplay"
                    />
                    <div className="flex justify-center pt-3 gap-2">
                      <a
                        href={lightboxImageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl transition flex items-center gap-1.5"
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>فتح في Google Drive ↗</span>
                      </a>
                    </div>
                  </div>
                );
              } else if (lightboxImageUrl.startsWith('data:application/pdf')) {
                return (
                  <div className="w-full h-[75vh] flex flex-col justify-between">
                    <iframe
                      src={lightboxImageUrl}
                      title="معاينة ملف PDF"
                      className="w-full flex-1 rounded border border-slate-200"
                    />
                    <div className="flex justify-center pt-3 gap-2">
                      <a
                        href={lightboxImageUrl}
                        download="Shippment_Receipt_Or_Waybill.pdf"
                        className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-black rounded-xl transition flex items-center gap-1.5"
                      >
                        <FileText className="h-4 w-4" />
                        <span>تحميل ملف PDF المرفق</span>
                      </a>
                    </div>
                  </div>
                );
              } else {
                return (
                  <img
                    src={lightboxImageUrl}
                    alt="معاينة المستند"
                    referrerPolicy="no-referrer"
                    className="max-h-[80vh] w-full object-contain mx-auto rounded"
                  />
                );
              }
            })()}
            <button
              id="close-lightbox-btn"
              type="button"
              onClick={() => setLightboxImageUrl(null)}
              className="absolute top-4 left-4 h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-slate-800 transition shadow"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* 2. Confirm Order & Issue Waybill Modal */}
      {confirmingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative max-w-md w-full rounded-2xl bg-white p-6 shadow-2xl border border-slate-100" dir="rtl">
            <button
              id="close-confirm-modal"
              type="button"
              onClick={() => setConfirmingOrder(null)}
              className="absolute left-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-right space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              
              <div>
                <h3 className="text-md font-black text-slate-800">تأكيد تحصيل الحوالة وإرفاق البوليصة</h3>
                <p className="text-xs text-slate-400 leading-normal mt-1">
                  أنت بصدد قبول الطلب رقم <strong className="text-slate-800 font-mono">{confirmingOrder.id}</strong>. يرجى إدخال بوليصة الشحن الرسمية الصادرة من شركة {confirmingOrder.carrier.toUpperCase()} للعميل.
                </p>
              </div>

              <form onSubmit={handleConfirmOrderSubmit} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">رقم بوليصة الشحن (Waybill Number)</label>
                  <input
                    id="waybill-number-input"
                    type="text"
                    required
                    placeholder="مثال: ARAMEX_982310123"
                    value={waybillNumInput}
                    onChange={(e) => setWaybillNumInput(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-55/10 py-2 px-3 text-xs font-mono font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-300 focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">رفع ملف بوليصة الشحن (اختياري)</label>
                  
                  <div
                    onClick={() => waybillUploadRef.current?.click()}
                    className="border border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:bg-slate-50 transition"
                  >
                    <input
                      ref={waybillUploadRef}
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleWaybillDocUpload}
                      className="hidden"
                    />
                    
                    {waybillFileInputBase64 ? (
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-emerald-700 font-bold truncate max-w-[200px]" title={waybillFileName}>
                          ✓ {waybillFileName || 'تم رفع المرفق (صورة/PDF)'}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setWaybillFileInputBase64('');
                            setWaybillFileName('');
                          }}
                          className="text-[9px] text-red-500 font-bold hover:underline"
                        >
                          حذف
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <Upload className="h-4 w-4 text-slate-455 mx-auto" />
                        <div className="text-[10px] text-slate-550 font-bold">انقر لرفع ملف البوليصة (صورة الكود أو ملف PDF)</div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex gap-2.5 pt-3">
                  <button
                    id="submit-confirmation-btn"
                    type="submit"
                    disabled={isConfirmingOrderLoading}
                    className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 text-xs transition flex items-center justify-center gap-2 disabled:bg-emerald-400"
                  >
                    {isConfirmingOrderLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{isConfirmingOrderLoading ? 'جاري تأكيد الطلب وحفظ الإيصال سحابياً...' : 'تأكيد الطلب وإرسال البوليصة'}</span>
                  </button>
                  <button
                    id="cancel-payment-disclaim-btn"
                    type="button"
                    disabled={isConfirmingOrderLoading}
                    onClick={() => setConfirmingOrder(null)}
                    className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 text-xs font-semibold transition"
                  >
                    تراجع
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 3. Edit Order Fields Dynamic Modal (وتعديل عليها في حال يحتاج التعديل) */}
      {editingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative max-w-lg w-full rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 my-8" dir="rtl">
            <button
              id="close-edit-order-modal"
              type="button"
              onClick={() => setEditingOrder(null)}
              className="absolute left-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition"
            >
              <X className="h-5 w-5" />
            </button>

            <form onSubmit={handleSaveOrderEditing} className="space-y-4">
              <div>
                <h3 className="text-xs font-black text-blue-900 uppercase tracking-widest leading-none">تعديل معلومات الطلب الأساسية</h3>
                <p className="text-[10px] text-slate-400 mt-1">تعديل بيانات المرسل، قيمة الشحن، حالة الدفع، والبوليصة للطلب رقم {editingOrder.id}</p>
              </div>

              <div className="space-y-3.5 pt-2">
                <div className="bg-indigo-50/30 p-3 rounded-lg border border-indigo-100/60 space-y-2 mb-2 text-right">
                  <span className="text-[10px] font-black text-indigo-800 block">📦 معلومات المرسل والبيكاب</span>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5 font-bold">اسم المرسل</label>
                      <input
                        type="text"
                        required
                        value={editOrderSenderName}
                        onChange={(e) => setEditOrderSenderName(e.target.value)}
                        className="w-full rounded-lg border border-slate-205 bg-white p-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5 font-bold">بلد المرسل</label>
                      <select
                        value={editOrderFromCountry}
                        onChange={(e) => setEditOrderFromCountry(e.target.value)}
                        className="w-full rounded-lg border border-slate-205 bg-white p-1.5 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={`edit-sender-country-${c.code}`} value={c.code}>
                            {c.flag} {c.nameAr}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5 font-bold">رقم جوال المرسل</label>
                      <input
                        type="text"
                        required
                        value={editOrderSenderPhone}
                        onChange={(e) => setEditOrderSenderPhone(e.target.value)}
                        className="w-full rounded-lg border border-slate-205 bg-white p-1.5 text-xs font-mono font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-slate-500 mb-0.5 font-bold">عنوان مستودع المرسل</label>
                      <input
                        type="text"
                        required
                        value={editOrderSenderAddress}
                        onChange={(e) => setEditOrderSenderAddress(e.target.value)}
                        className="w-full rounded-lg border border-slate-205 bg-white p-1.5 text-xs font-bold text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-2 text-right grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">اسم المستلم بالكامل</label>
                    <input
                      type="text"
                      required
                      value={editOrderRecipient}
                      onChange={(e) => setEditOrderRecipient(e.target.value)}
                      className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">بلد المستلم</label>
                    <select
                      value={editOrderToCountry}
                      onChange={(e) => setEditOrderToCountry(e.target.value)}
                      className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-bold text-slate-800 cursor-pointer"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={`edit-recipient-country-${c.code}`} value={c.code}>
                          {c.flag} {c.nameAr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">رقم الجوال</label>
                    <input
                      type="text"
                      required
                      value={editOrderPhone}
                      onChange={(e) => setEditOrderPhone(e.target.value)}
                      className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-mono font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">قيمة الفاتورة (ر.س)</label>
                    <input
                      type="number"
                      required
                      value={editOrderPrice}
                      onChange={(e) => setEditOrderPrice(parseInt(e.target.value) || 0)}
                      className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-mono font-bold text-slate-800"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">العنوان التفصيلي</label>
                  <textarea
                    rows={2}
                    required
                    value={editOrderAddress}
                    onChange={(e) => setEditOrderAddress(e.target.value)}
                    className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-medium text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">محتويات الشحنة التفصيلية</label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: ملابس، عطور، قطع غيار"
                      value={editOrderShipmentContent}
                      onChange={(e) => setEditOrderShipmentContent(e.target.value)}
                      className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-bold text-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">القيمة الحقيقية للأغراض (ر.س)</label>
                    <input
                      type="number"
                      min="0"
                      required
                      placeholder="القيمة الفعلية بالريال"
                      value={editOrderItemsCost}
                      onChange={(e) => setEditOrderItemsCost(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-mono font-bold text-slate-850"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">حالة الطلب الإجمالية</label>
                    <select
                      value={editOrderStatus}
                      onChange={(e) => setEditOrderStatus(e.target.value as any)}
                      className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-bold text-slate-850"
                    >
                      <option value="pending">في انتظار التدقيق ومراجعة الحوالة</option>
                      <option value="confirmed">تم التأكيد وإصدار البوليصة</option>
                      <option value="cancelled">ملغي ومرفوض الحوالة</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">رقم بوليصة الشحن الصادرة</label>
                    <input
                      type="text"
                      placeholder="غير معيرة / فارغة"
                      value={editOrderWaybillNum}
                      onChange={(e) => setEditOrderWaybillNum(e.target.value)}
                      className="w-full rounded-lg border border-slate-205 bg-slate-50 p-2 text-xs font-mono font-bold text-slate-800"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  id="save-edited-order-btn"
                  type="submit"
                  className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black py-2.5 text-xs transition flex items-center justify-center gap-1"
                >
                  <Save className="h-4 w-4" />
                  <span>حفظ وتعديل التغييرات الأساسية</span>
                </button>
                <button
                  id="cancel-edit-order-btn"
                  type="button"
                  onClick={() => setEditingOrder(null)}
                  className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 text-xs font-bold transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 4. Edit Carrier Details Modal */}
      {editingCarrierId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative max-w-lg w-full rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 my-8" dir="rtl">
            <button
              id="close-edit-carrier-modal"
              type="button"
              onClick={() => setEditingCarrierId(null)}
              className="absolute left-4 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition"
            >
              <X className="h-5 w-5" />
            </button>

            <form onSubmit={handleSaveCarrierDetails} className="space-y-4 text-right">
              <div>
                <h3 className="text-sm font-black text-blue-900 uppercase tracking-widest leading-none">تعديل بيانات شركة الشحن</h3>
                <p className="text-[10px] text-slate-401 mt-1">تحديث الاسم والشعار والتسعير والمدة التقريبية لشركة {editCarrierName}</p>
              </div>

              <div className="space-y-3.5 pt-2">
                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">اسم الشركة المعتمد بالعربية*</label>
                  <input
                    type="text"
                    required
                    value={editCarrierName}
                    onChange={(e) => setEditCarrierName(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">الوصف التعريفي (البطاقة)</label>
                  <input
                    type="text"
                    value={editCarrierSubtitle}
                    onChange={(e) => setEditCarrierSubtitle(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 p-2 text-xs text-slate-650 focus:outline-none focus:ring-1 focus:ring-blue-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 font-sans">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">حرف شعار الشركة (1 حرف)*</label>
                    <input
                      type="text"
                      required
                      maxLength={1}
                      value={editCarrierLogoChar}
                      onChange={(e) => setEditCarrierLogoChar(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 py-2 text-center text-xs font-extrabold uppercase text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">لون الهوية البصرية</label>
                    <div className="flex gap-1">
                      <input
                        type="color"
                        value={editCarrierColor}
                        onChange={(e) => setEditCarrierColor(e.target.value)}
                        className="h-8 w-10 rounded border border-slate-200 cursor-pointer p-0.5"
                      />
                      <input
                        type="text"
                        value={editCarrierColor}
                        onChange={(e) => setEditCarrierColor(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 p-1 font-mono text-[10px] text-center text-slate-600 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Carrier Logo Image Upload / URL */}
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3 font-sans">
                  <label className="block text-[10px] text-slate-600 font-bold">شعار شركة الشحن (صورة أو رابط)</label>
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-12 w-12 rounded-xl flex items-center justify-center font-extrabold text-sm shrink-0 overflow-hidden ${
                        editCarrierLogoUrl ? 'bg-white border border-slate-200' : 'text-white'
                      }`}
                      style={!editCarrierLogoUrl ? { backgroundColor: editCarrierColor } : {}}
                    >
                      {editCarrierLogoUrl ? (
                        <img src={editCarrierLogoUrl} alt="معاينة الشعار" className="h-full w-full object-contain p-1" />
                      ) : (
                        (editCarrierLogoChar || '?').toUpperCase()
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer rounded-lg bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 text-[10px] font-bold transition">
                          <span>رفع صورة الشعار</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                const compressed = await compressLogoImage(file);
                                if (compressed) setEditCarrierLogoUrl(compressed);
                              }
                              e.target.value = '';
                            }}
                          />
                        </label>
                        {editCarrierLogoUrl && (
                          <button
                            type="button"
                            onClick={() => setEditCarrierLogoUrl('')}
                            className="rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 px-2.5 py-1.5 text-[10px] font-bold transition cursor-pointer"
                          >
                            إزالة الصورة
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="أو الصق رابط صورة الشعار (URL)..."
                        value={editCarrierLogoUrl.startsWith('data:') ? '' : editCarrierLogoUrl}
                        onChange={(e) => setEditCarrierLogoUrl(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-mono text-left focus:outline-none focus:ring-1 focus:ring-blue-400"
                        dir="ltr"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 font-sans">
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">السعر الأساسي (أول كجم)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editCarrierBasePrice}
                      onChange={(e) => setEditCarrierBasePrice(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-200 p-2 text-xs font-mono font-bold text-slate-800 text-center focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">كل كجم إضافي (ر.س)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={editCarrierPricePerKg}
                      onChange={(e) => setEditCarrierPricePerKg(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full rounded-lg border border-slate-200 p-2 text-xs font-mono font-bold text-slate-800 text-center focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-slate-500 mb-1 font-bold">المدة التقريبية</label>
                    <input
                      type="text"
                      required
                      value={editCarrierEstimatedDays}
                      onChange={(e) => setEditCarrierEstimatedDays(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 p-2 text-xs font-bold text-slate-805 text-center focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-slate-500 mb-1 font-bold">نوع ومكان ظهور الشركة للعميل (أين تظهر؟)</label>
                  <select
                    value={editCarrierVisibility}
                    onChange={(e) => setEditCarrierVisibility(e.target.value as any)}
                    className="w-full rounded-lg border border-slate-200 p-2 text-xs font-bold text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                  >
                    <option value="both">الشحن الداخلي والمحلي والدولي معاً (الكل)</option>
                    <option value="local">الشحن الداخلي فقط (داخل السعودية)</option>
                    <option value="international">الشحن الدولي فقط (خارجي)</option>
                  </select>
                </div>

                {/* Overweight Fee Configuration (رسوم الوزن الزائد) */}
                <div className="border-t border-slate-100/60 pt-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-700 font-bold flex items-center gap-1">
                      <span>⚖️</span>
                      <span>تفعيل رسوم الوزن الزائد للشركة</span>
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editCarrierHeavyWeightActive}
                        onChange={(e) => setEditCarrierHeavyWeightActive(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                    </label>
                  </div>

                  {editCarrierHeavyWeightActive && (
                    <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-150 animate-fadeIn font-sans">
                      <div>
                        <label className="block text-[8px] text-slate-500 mb-1 leading-none font-bold">حد الوزن (كجم)</label>
                        <input
                          type="number"
                          min={0}
                          value={editCarrierHeavyWeightThreshold}
                          onChange={(e) => setEditCarrierHeavyWeightThreshold(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full rounded-lg border border-slate-200 bg-white p-2 text-center font-mono text-[11px] font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-400"
                          placeholder="فوق 15 كجم"
                        />
                      </div>
                      <div>
                        <label className="block text-[8px] text-slate-500 mb-1 leading-none font-bold">كل وحدة زائدة (كجم)</label>
                        <input
                          type="number"
                          min={1}
                          value={editCarrierHeavyWeightUnit}
                          onChange={(e) => setEditCarrierHeavyWeightUnit(Math.max(1, parseFloat(e.target.value) || 1))}
                          className="w-full rounded-lg border border-slate-200 bg-white p-2 text-center font-mono text-[11px] font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-400"
                          placeholder="مثلا لكل 5 كجم"
                        />
                      </div>
                      <div>
                        <label className="block text-[8px] text-slate-500 mb-1 leading-none font-bold">رسوم الوحدة (ر.س)</label>
                        <input
                          type="number"
                          min={0}
                          value={editCarrierHeavyWeightFee}
                          onChange={(e) => setEditCarrierHeavyWeightFee(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full rounded-lg border border-slate-200 bg-white p-2 text-center font-mono text-[11px] font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-400"
                          placeholder="+5 ر.س"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-2.5 pt-4">
                <button
                  id="save-edited-carrier-btn"
                  type="submit"
                  className="flex-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black py-2.5 text-xs transition flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  <span>حفظ وتطبيق التغييرات 💾</span>
                </button>
                <button
                  id="cancel-edit-carrier-btn"
                  type="button"
                  onClick={() => setEditingCarrierId(null)}
                  className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 px-4 text-xs font-bold transition cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Non-blocking Alert Modal */}
      {customAlertMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative max-w-sm w-full rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 text-right" dir="rtl">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600 mb-4">
              <Info className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-black text-slate-800 mb-2">تنبيه النظام</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-5">{customAlertMessage}</p>
            <button
              type="button"
              onClick={() => setCustomAlertMessage(null)}
              className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 text-xs transition cursor-pointer"
            >
              موافق
            </button>
          </div>
        </div>
      )}

      {/* Custom Non-blocking Confirm Modal */}
      {customConfirmConfig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="relative max-w-sm w-full rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 text-right" dir="rtl">
            <div className={`flex h-12 w-12 items-center justify-center rounded-full mb-4 ${customConfirmConfig.isDestructive ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-black text-slate-800 mb-2">{customConfirmConfig.title}</h3>
            <p className="text-xs text-slate-500 leading-relaxed mb-5">{customConfirmConfig.message}</p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={customConfirmConfig.onConfirm}
                className={`flex-1 rounded-xl font-bold py-2 text-xs transition text-white cursor-pointer ${customConfirmConfig.isDestructive ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
              >
                {customConfirmConfig.confirmText || 'تأكيد'}
              </button>
              <button
                type="button"
                onClick={() => setCustomConfirmConfig(null)}
                className="flex-1 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-650 py-2 text-xs font-semibold transition cursor-pointer"
              >
                {customConfirmConfig.cancelText || 'تراجع'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
