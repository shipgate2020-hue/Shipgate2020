/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc, onSnapshot, getDocFromServer, terminate } from 'firebase/firestore';
import { getAuth, onAuthStateChanged, signOut } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';
import Header from './components/Header';
import ShippingForm from './components/ShippingForm';
import RateCalculator from './components/RateCalculator';
import AdminPanel from './components/AdminPanel';
import AuthModal from './components/AuthModal';
import CheckoutModal from './components/CheckoutModal';
import OrderSuccessModal from './components/OrderSuccessModal';
import RouteMap from './components/RouteMap';
import SyncDiagnosticsModal from './components/SyncDiagnosticsModal';
import LocalShippingCalculator from './components/LocalShippingCalculator';
import MonthlyInvoiceModal from './components/MonthlyInvoiceModal';
import { ShippingRate, User, ShipmentEstimate, ShippingOrder, Carrier, CountryZone, ZoneRate, SavedUserRecord, SavedAddress, DiscountCoupon } from './types';
import { DEFAULT_SHIPPING_RATES, COUNTRIES, DEFAULT_COUNTRY_ZONES, DEFAULT_ZONE_RATES } from './data';
import {
  Globe,
  Compass,
  ShieldCheck,
  Check,
  Users,
  Terminal,
  HelpCircle,
  TrendingUp,
  History,
  Clock,
  CheckCircle2,
  XCircle,
  X,
  Package,
  MessageSquare,
  PhoneCall,
  Send,
  FileText,
  Info,
  MapPin,
  Plus,
  Trash2,
  Edit2,
  Copy,
  ExternalLink,
  ChevronRight,
  Clipboard,
  Calendar,
  AlertCircle,
  Truck,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const DEFAULT_CARRIERS: Carrier[] = [
  {
    id: 'oto',
    name: 'شحن داخلي (بوابة أوتو OTO / TOT)',
    subtitle: 'بوابة الشحن الموحدة لتفعيل وحساب تسعيرة شركات النقل المتعددة لحظياً (أوتو OTO / TOT)',
    color: '#163A6E',
    logoChar: 'O',
    isActive: true,
    defaultBasePrice: 25,
    defaultPricePerKg: 5,
    defaultEstimatedDays: '2-4 أيام عمل',
    apiActive: false,
    apiKey: '',
    otoEnabledCarriers: ['aramex', 'dhl', 'smsa', 'spl', 'fedex', 'fastlo'],
    otoSubCarriersConfig: [
      { id: 'aramex', name: 'أرامكس (Aramex)', isEnabled: true, markupType: 'fixed', markupValue: 10, estimatedDays: '2-5 أيام', volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
      { id: 'dhl', name: 'دي اتش ال (DHL Express)', isEnabled: true, markupType: 'fixed', markupValue: 15, estimatedDays: '1-3 أيام', volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
      { id: 'smsa', name: 'سمسا إكسبريس (SMSA)', isEnabled: true, markupType: 'fixed', markupValue: 10, estimatedDays: '2-4 أيام', volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
      { id: 'spl', name: 'سبل - البريد السعودي (SPL)', isEnabled: true, markupType: 'fixed', markupValue: 8, estimatedDays: '3-6 أيام', volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
      { id: 'fedex', name: 'فيدكس (FedEx)', isEnabled: true, markupType: 'fixed', markupValue: 12, estimatedDays: '2-4 أيام', volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
      { id: 'fastlo', name: 'فاستلو (Fastlo)', isEnabled: true, markupType: 'fixed', markupValue: 10, estimatedDays: '1-3 أيام', volumetricDivisor: 5000, useVolumetricWeight: true, heavyWeightActive: false, heavyWeightThreshold: 15, heavyWeightUnit: 5, heavyWeightFee: 5 },
    ],
    otoHeavyWeightActive: false,
    otoHeavyWeightThreshold: 15,
    otoHeavyWeightUnit: 5,
    otoHeavyWeightFee: 5,
    visibility: 'local',
  },
  {
    id: 'fastlo',
    name: 'فاستلو (Fastlo)',
    subtitle: 'الشحن الداخلي السريع والدفع عند الاستلام الأفضل في المملكة',
    color: '#ea580c',
    logoChar: 'FL',
    isActive: true,
    defaultBasePrice: 35,
    defaultPricePerKg: 5,
    defaultEstimatedDays: '1-3 أيام',
    visibility: 'local',
  },
  {
    id: 'aramex',
    name: 'أرامكس (Aramex)',
    subtitle: 'خيار الشحن الاقتصادي الأفضل والأكثر انتشاراً',
    color: '#eb1c24',
    logoChar: 'A',
    isActive: true,
    defaultBasePrice: 280,
    defaultPricePerKg: 65,
    defaultEstimatedDays: '6-9 أيام',
    visibility: 'international',
  },
  {
    id: 'fedex',
    name: 'فيدكس (FedEx)',
    subtitle: 'السرعة والاعتمادية شحن متوازن لجميع السلع',
    color: '#4d148c',
    logoChar: 'F',
    isActive: true,
    defaultBasePrice: 380,
    defaultPricePerKg: 85,
    defaultEstimatedDays: '4-6 أيام',
    visibility: 'international',
  },
  {
    id: 'dhl',
    name: 'دي اتش ال (DHL Express)',
    subtitle: 'الشحن السريع الفائق ذو الكفاءة والموثوقية المطلقة',
    color: '#ffcc00',
    logoChar: 'D',
    isActive: true,
    defaultBasePrice: 480,
    defaultPricePerKg: 105,
    defaultEstimatedDays: '3-5 أيام',
    visibility: 'international',
  },
  {
    id: 'smsa',
    name: 'سمسا إكسبريس (SMSA Express)',
    subtitle: 'شحن اقتصادي وسريع لجميع مناطق ومحافظات المملكة العربية السعودية لربط الحسابات المباشرة',
    color: '#002855',
    logoChar: 'S',
    isActive: true,
    defaultBasePrice: 28,
    defaultPricePerKg: 5,
    defaultEstimatedDays: '2-3 أيام',
    visibility: 'local',
  },
  {
    id: 'spl',
    name: 'سبل - البريد السعودي (SPL)',
    subtitle: 'المشغل الوطني المعتمد بالمملكة لتقديم حلول الخدمات البريدية واللوجستية المتقدمة',
    color: '#1A9F5C',
    logoChar: 'P',
    isActive: true,
    defaultBasePrice: 25,
    defaultPricePerKg: 4,
    defaultEstimatedDays: '3-4 أيام',
    visibility: 'local',
  },
];

export default function App() {
  // Notification configuration variables for Mazen/Administration
  const [adminWhatsApp, setAdminWhatsApp] = useState<string>(() => {
    const saved = localStorage.getItem('shipgate_admin_whatsapp');
    if (!saved || saved === '966508381153') {
      return '966578808983';
    }
    return saved;
  });

  const [adminEmail, setAdminEmail] = useState<string>(() => {
    return localStorage.getItem('shipgate_admin_email') || 'shipgate2020@gmail.com';
  });

  const [bankName, setBankName] = useState<string>(() => {
    const saved = localStorage.getItem('shipgate_bank_name');
    if (!saved || saved === 'مصرف الراجحي (Al Rajhi Bank)') {
      return 'البنك العربي (Arab National Bank)';
    }
    return saved;
  });

  const [bankAccountName, setBankAccountName] = useState<string>(() => {
    return localStorage.getItem('shipgate_bank_acc_name') || 'مؤسسة بوابة شِب قيت للشحن اللوجستي (ShipGate)';
  });

  const [bankAccountNumber, setBankAccountNumber] = useState<string>(() => {
    const saved = localStorage.getItem('shipgate_bank_acc_num');
    if (!saved || saved === '4820000100060801053421') {
      return '991106337230832';
    }
    return saved;
  });

  const [bankIban, setBankIban] = useState<string>(() => {
    const saved = localStorage.getItem('shipgate_bank_iban');
    if (!saved || saved === 'SA824000004820000100060801053421') {
      return 'SA9430100991106337230832';
    }
    return saved;
  });

  const [isDbConnected, setIsDbConnected] = useState(false);
  const [isFirestoreQuotaExceeded, setIsFirestoreQuotaExceeded] = useState(() => {
    return localStorage.getItem('shipgate_firestore_quota_exceeded') === 'true';
  });
  const [isSyncDiagnosticsOpen, setIsSyncDiagnosticsOpen] = useState(false);

  // Initialize direct client-side Firestore for direct cross-device real-time sync (e.g. on GitHub Pages)
  const clientDbRef = useRef<any>(null);
  if (!clientDbRef.current) {
    try {
      const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
      const configAny = firebaseConfig as any;
      const dbId = configAny.firestoreDatabaseId;
      if (dbId && dbId !== "(default)") {
        clientDbRef.current = getFirestore(app, dbId);
      } else {
        clientDbRef.current = getFirestore(app);
      }
      console.log("Client-side direct Firestore client connected successfully.");
    } catch (e) {
      console.error("Client-side direct Firestore initialization skipped/failed:", e);
    }
  }

  // Define clean applyServerData at component level so it is reusable anywhere (e.g. on snapshot updates or manual pull)
  const applyServerData = (data: any) => {
    if (data && Object.keys(data).length > 0) {
      // Keep a deep cloned reference of all fields initially loaded from the server to prevent reference-sharing mutations
      serverDataRef.current = JSON.parse(JSON.stringify(data));

      // Wrap storage updates in the sync state to block feedback writes
      isSyncingFromServerRef.current = true;
      try {
        const canUpdate = (key: string) => {
          const lastLocalUpdate = locallyModifiedKeysRef.current[key] || 0;
          return (Date.now() - lastLocalUpdate) > 5000; // Lock for 5 seconds after a local edit
        };

        // Put inside local storage with safety try/catch
        Object.keys(data).forEach((key) => {
          try {
            if (key.startsWith('shipgate_saved_addresses') || key.startsWith('alkoon_saved_addresses')) {
              return;
            }
            if (!canUpdate(key)) {
              return;
            }
            const val = data[key];
            const strVal = typeof val === 'object' ? JSON.stringify(val) : String(val);
            localStorage.setItem(key, strVal);
          } catch (storageErr) {
            console.error(`[Storage Sync Error] Failed to write key ${key} to local storage:`, storageErr);
          }
        });

        // Sync into state with isolated try/catch safety boundaries
        try {
          if (data.shipgate_admin_whatsapp && canUpdate('shipgate_admin_whatsapp')) setAdminWhatsApp(data.shipgate_admin_whatsapp);
        } catch (e) { console.error('Sync error for admin_whatsapp:', e); }

        try {
          if (data.shipgate_admin_email && canUpdate('shipgate_admin_email')) setAdminEmail(data.shipgate_admin_email);
        } catch (e) { console.error('Sync error for admin_email:', e); }

        try {
          if (data.shipgate_google_analytics_id && canUpdate('shipgate_google_analytics_id')) setGoogleAnalyticsId(data.shipgate_google_analytics_id);
        } catch (e) { console.error('Sync error for google_analytics_id:', e); }

        try {
          if (data.shipgate_bank_name && canUpdate('shipgate_bank_name')) setBankName(data.shipgate_bank_name);
        } catch (e) { console.error('Sync error for bank_name:', e); }

        try {
          if (data.shipgate_bank_acc_name && canUpdate('shipgate_bank_acc_name')) setBankAccountName(data.shipgate_bank_acc_name);
        } catch (e) { console.error('Sync error for bank_acc_name:', e); }

        try {
          if (data.shipgate_bank_acc_num && canUpdate('shipgate_bank_acc_num')) setBankAccountNumber(data.shipgate_bank_acc_num);
        } catch (e) { console.error('Sync error for bank_acc_num:', e); }

        try {
          if (data.shipgate_bank_iban && canUpdate('shipgate_bank_iban')) setBankIban(data.shipgate_bank_iban);
        } catch (e) { console.error('Sync error for bank_iban:', e); }

        try {
          if (data.shipgate_profit_margin !== undefined && canUpdate('shipgate_profit_margin')) {
            setProfitMargin(Number(data.shipgate_profit_margin));
          }
        } catch (e) { console.error('Sync error for profit_margin:', e); }

        try {
          if (data.shipgate_bank_transfer_enabled !== undefined && canUpdate('shipgate_bank_transfer_enabled')) {
            setIsBankTransferEnabled(data.shipgate_bank_transfer_enabled === 'true' || data.shipgate_bank_transfer_enabled === true);
          }
        } catch (e) { console.error('Sync error for bank_transfer_enabled:', e); }

        try {
          if (data.shipgate_card_payment_enabled !== undefined && canUpdate('shipgate_card_payment_enabled')) {
            setIsCardPaymentEnabled?.(data.shipgate_card_payment_enabled === 'true' || data.shipgate_card_payment_enabled === true);
          }
        } catch (e) { console.error('Sync error for card_payment_enabled:', e); }

        try {
          if (data.shipgate_wallet_payment_enabled !== undefined && canUpdate('shipgate_wallet_payment_enabled')) {
            setIsWalletPaymentEnabled(data.shipgate_wallet_payment_enabled === 'true' || data.shipgate_wallet_payment_enabled === true);
          }
        } catch (e) { console.error('Sync error for wallet_payment_enabled:', e); }

        try {
          if (data.shipgate_maintenance_mode_enabled !== undefined && canUpdate('shipgate_maintenance_mode_enabled')) {
            setIsMaintenanceModeEnabled(data.shipgate_maintenance_mode_enabled === 'true' || data.shipgate_maintenance_mode_enabled === true);
          }
        } catch (e) { console.error('Sync error for maintenance_mode_enabled:', e); }

        try {
          if (data.shipgate_oto_api_key !== undefined && canUpdate('shipgate_oto_api_key')) {
            setOtoApiKey(data.shipgate_oto_api_key);
          }
        } catch (e) { console.error('Sync error for oto_api_key:', e); }

        try {
          if (data.shipgate_spl_national_address_api_key !== undefined && canUpdate('shipgate_spl_national_address_api_key')) {
            setSplNationalAddressApiKey(data.shipgate_spl_national_address_api_key);
          }
        } catch (e) { console.error('Sync error for spl_national_address_api_key:', e); }

        try {
          if (data.shipgate_oto_enabled !== undefined && canUpdate('shipgate_oto_enabled')) {
            setOtoEnabled(data.shipgate_oto_enabled === 'true' || data.shipgate_oto_enabled === true);
          }
        } catch (e) { console.error('Sync error for oto_enabled:', e); }

        try {
          if (data.shipgate_oto_markup_type !== undefined && canUpdate('shipgate_oto_markup_type')) {
            setOtoMarkupType(data.shipgate_oto_markup_type as any);
          }
        } catch (e) { console.error('Sync error for oto_markup_type:', e); }

        try {
          if (data.shipgate_oto_markup_value !== undefined && canUpdate('shipgate_oto_markup_value')) {
            setOtoMarkupValue(Number(data.shipgate_oto_markup_value));
          }
        } catch (e) { console.error('Sync error for oto_markup_value:', e); }

        try {
          if (data.shipgate_promo_banner_active !== undefined && canUpdate('shipgate_promo_banner_active')) {
            setPromoBannerActive(data.shipgate_promo_banner_active === 'true' || data.shipgate_promo_banner_active === true);
          }
        } catch (e) { console.error('Sync error for promo_banner_active:', e); }

        try {
          if (data.shipgate_promo_banner_image && canUpdate('shipgate_promo_banner_image')) setPromoBannerImage(data.shipgate_promo_banner_image);
        } catch (e) { console.error('Sync error for promo_banner_image:', e); }

        try {
          if (data.shipgate_promo_banner_link && canUpdate('shipgate_promo_banner_link')) setPromoBannerLink(data.shipgate_promo_banner_link);
        } catch (e) { console.error('Sync error for promo_banner_link:', e); }

        try {
          if (data.shipgate_promo_banner_title && canUpdate('shipgate_promo_banner_title')) setPromoBannerTitle(data.shipgate_promo_banner_title);
        } catch (e) { console.error('Sync error for promo_banner_title:', e); }

        try {
          if (data.shipgate_promo_banner_subtitle && canUpdate('shipgate_promo_banner_subtitle')) setPromoBannerSubtitle(data.shipgate_promo_banner_subtitle);
        } catch (e) { console.error('Sync error for promo_banner_subtitle:', e); }

        try {
          if (data.shipgate_hero_badge_text && canUpdate('shipgate_hero_badge_text')) setHeroBadgeText(data.shipgate_hero_badge_text);
        } catch (e) { console.error('Sync error for hero_badge_text:', e); }

        try {
          if (data.shipgate_hero_title && canUpdate('shipgate_hero_title')) setHeroTitle(data.shipgate_hero_title);
        } catch (e) { console.error('Sync error for hero_title:', e); }

        try {
          if (data.shipgate_hero_desc && canUpdate('shipgate_hero_desc')) setHeroDesc(data.shipgate_hero_desc);
        } catch (e) { console.error('Sync error for hero_desc:', e); }

        try {
          if (data.shipgate_hero_image && canUpdate('shipgate_hero_image')) setHeroImage(data.shipgate_hero_image);
        } catch (e) { console.error('Sync error for hero_image:', e); }

        try {
          if (data.shipgate_hero_feature_1 && canUpdate('shipgate_hero_feature_1')) setHeroFeature1(data.shipgate_hero_feature_1);
        } catch (e) { console.error('Sync error for hero_feature_1:', e); }

        try {
          if (data.shipgate_hero_feature_2 && canUpdate('shipgate_hero_feature_2')) setHeroFeature2(data.shipgate_hero_feature_2);
        } catch (e) { console.error('Sync error for hero_feature_2:', e); }

        try {
          if (data.shipgate_hero_feature_3 && canUpdate('shipgate_hero_feature_3')) setHeroFeature3(data.shipgate_hero_feature_3);
        } catch (e) { console.error('Sync error for hero_feature_3:', e); }

        try {
          if (data.shipgate_hero_stat_1_number && canUpdate('shipgate_hero_stat_1_number')) setHeroStat1Number(data.shipgate_hero_stat_1_number);
        } catch (e) { console.error('Sync error for hero_stat_1_number:', e); }

        try {
          if (data.shipgate_hero_stat_1_label && canUpdate('shipgate_hero_stat_1_label')) setHeroStat1Label(data.shipgate_hero_stat_1_label);
        } catch (e) { console.error('Sync error for hero_stat_1_label:', e); }

        try {
          if (data.shipgate_hero_stat_2_number && canUpdate('shipgate_hero_stat_2_number')) setHeroStat2Number(data.shipgate_hero_stat_2_number);
        } catch (e) { console.error('Sync error for hero_stat_2_number:', e); }

        try {
          if (data.shipgate_hero_stat_2_label && canUpdate('shipgate_hero_stat_2_label')) setHeroStat2Label(data.shipgate_hero_stat_2_label);
        } catch (e) { console.error('Sync error for hero_stat_2_label:', e); }

        try {
          if (data.shipgate_footer_col1_title && canUpdate('shipgate_footer_col1_title')) setFooterCol1Title(data.shipgate_footer_col1_title);
        } catch (e) { console.error('Sync error for footer_col1_title:', e); }

        try {
          if (data.shipgate_footer_col1_desc && canUpdate('shipgate_footer_col1_desc')) setFooterCol1Desc(data.shipgate_footer_col1_desc);
        } catch (e) { console.error('Sync error for footer_col1_desc:', e); }

        try {
          if (data.shipgate_footer_col2_title && canUpdate('shipgate_footer_col2_title')) setFooterCol2Title(data.shipgate_footer_col2_title);
        } catch (e) { console.error('Sync error for footer_col2_title:', e); }

        try {
          if (data.shipgate_footer_col2_b1 && canUpdate('shipgate_footer_col2_b1')) setFooterCol2Bullet1(data.shipgate_footer_col2_b1);
        } catch (e) { console.error('Sync error for footer_col2_b1:', e); }

        try {
          if (data.shipgate_footer_col2_b2 && canUpdate('shipgate_footer_col2_b2')) setFooterCol2Bullet2(data.shipgate_footer_col2_b2);
        } catch (e) { console.error('Sync error for footer_col2_b2:', e); }

        try {
          if (data.shipgate_footer_col2_b3 && canUpdate('shipgate_footer_col2_b3')) setFooterCol2Bullet3(data.shipgate_footer_col2_b3);
        } catch (e) { console.error('Sync error for footer_col2_b3:', e); }

        try {
          if (data.shipgate_footer_col3_title && canUpdate('shipgate_footer_col3_title')) setFooterCol3Title(data.shipgate_footer_col3_title);
        } catch (e) { console.error('Sync error for footer_col3_title:', e); }

        try {
          if (data.shipgate_footer_col3_desc && canUpdate('shipgate_footer_col3_desc')) setFooterCol3Desc(data.shipgate_footer_col3_desc);
        } catch (e) { console.error('Sync error for footer_col3_desc:', e); }

        try {
          if (data.shipgate_footer_col3_contact && canUpdate('shipgate_footer_col3_contact')) setFooterCol3Contact(data.shipgate_footer_col3_contact);
        } catch (e) { console.error('Sync error for footer_col3_contact:', e); }

        try {
          if (data.shipgate_footer_copyright && canUpdate('shipgate_footer_copyright')) setFooterCopyright(data.shipgate_footer_copyright);
        } catch (e) { console.error('Sync error for footer_copyright:', e); }

        // Objects or arrays with parsed safety boundaries
        try {
          if (data.shipgate_custom_rates && canUpdate('shipgate_custom_rates')) {
            const parsed = typeof data.shipgate_custom_rates === 'string' ? JSON.parse(data.shipgate_custom_rates) : data.shipgate_custom_rates;
            setRates(parsed);
          }
        } catch (e) { console.error('Sync error for custom_rates:', e); }

        try {
          if (data.shipgate_saved_carriers && canUpdate('shipgate_saved_carriers')) {
            const parsed = typeof data.shipgate_saved_carriers === 'string' ? JSON.parse(data.shipgate_saved_carriers) : data.shipgate_saved_carriers;
            const updated = [...(parsed || [])];
            
            // Merge OTO if missing in database
            const defaultOto = DEFAULT_CARRIERS.find(c => c.id === 'oto');
            if (defaultOto && !updated.some((c: any) => c.id === 'oto')) {
              updated.push(defaultOto);
            }

            const mapped = updated.map((c: any) => {
              if (c.id === 'oto') {
                return {
                  ...c,
                  name: 'شحن داخلي (بوابة أوتو OTO / TOT)',
                  subtitle: 'بوابة الشحن الموحدة لتفعيل وحساب تسعيرة شركات النقل المتعددة لحظياً (أوتو OTO / TOT)',
                  logoChar: 'O'
                };
              }
              return c;
            });
            
            // Sort to put 'oto' first
            mapped.sort((a: any, b: any) => {
              if (a.id === 'oto') return -1;
              if (b.id === 'oto') return 1;
              return 0;
            });
            setCarriers(mapped);
          }
        } catch (e) { console.error('Sync error for saved_carriers:', e); }

        try {
          if (data.shipgate_saved_shipments && canUpdate('shipgate_saved_shipments')) {
            const parsed = typeof data.shipgate_saved_shipments === 'string' ? JSON.parse(data.shipgate_saved_shipments) : data.shipgate_saved_shipments;
            setSavedShipments(parsed);
          }
        } catch (e) { console.error('Sync error for saved_shipments:', e); }

        try {
          if (data.shipgate_country_zones && canUpdate('shipgate_country_zones')) {
            const parsed = typeof data.shipgate_country_zones === 'string' ? JSON.parse(data.shipgate_country_zones) : data.shipgate_country_zones;
            setCountryZones(parsed);
          }
        } catch (e) { console.error('Sync error for country_zones:', e); }

        try {
          if (data.shipgate_zone_rates && canUpdate('shipgate_zone_rates')) {
            const parsed = typeof data.shipgate_zone_rates === 'string' ? JSON.parse(data.shipgate_zone_rates) : data.shipgate_zone_rates;
            setZoneRates(parsed);
          }
        } catch (e) { console.error('Sync error for zone_rates:', e); }

        try {
          if (data.shipgate_orders && canUpdate('shipgate_orders')) {
            const parsed = typeof data.shipgate_orders === 'string' ? JSON.parse(data.shipgate_orders) : data.shipgate_orders;
            if (Array.isArray(parsed)) {
              setOrders(parsed);
            } else {
              setOrders(parsed);
            }
          }
        } catch (e) { console.error('Sync error for orders:', e); }

        try {
          if (data.shipgate_user_accounts && canUpdate('shipgate_user_accounts')) {
            const parsed = typeof data.shipgate_user_accounts === 'string' ? JSON.parse(data.shipgate_user_accounts) : data.shipgate_user_accounts;
            if (Array.isArray(parsed)) {
              const adminIdx = parsed.findIndex(a => a.email.toLowerCase() === 'shipgate2020@gmail.com');
              if (adminIdx === -1) {
                parsed.push({
                  email: 'shipgate2020@gmail.com',
                  password: '5637c169e7010f068ef2d42f80a79db4482c6689d6e1ca34f86b93b25260039e',
                  fullName: 'المدير العام الرئيسي',
                  phone: '0500000000',
                  registeredAt: new Date().toISOString(),
                  status: 'active',
                  notes: 'حساب المدير العام المالي واللوجسيتي المدمج تلقائياً.'
                });
              } else if (!parsed[adminIdx].password) {
                parsed[adminIdx].password = '5637c169e7010f068ef2d42f80a79db4482c6689d6e1ca34f86b93b25260039e';
              }

              const mazenIdx = parsed.findIndex(a => a.email.toLowerCase() === 'mazenphone@gmail.com');
              if (mazenIdx === -1) {
                parsed.push({
                  email: 'mazenphone@gmail.com',
                  password: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92',
                  fullName: 'مازن الشريفي (صاحب الحساب)',
                  phone: '0508381155',
                  registeredAt: new Date().toISOString(),
                  status: 'active',
                  notes: 'عميل مميز للشركة ومؤسس البوابة - يرجى تسريع تسليم بوليصاته باستمرار.'
                });
              } else if (!parsed[mazenIdx].password) {
                parsed[mazenIdx].password = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92';
              }

              setUserAccounts(parsed);
            }
          }
        } catch (e) { console.error('Sync error for user_accounts:', e); }

        try {
          if (data.shipgate_global_saved_addresses && canUpdate('shipgate_global_saved_addresses')) {
            const parsed = typeof data.shipgate_global_saved_addresses === 'string' ? JSON.parse(data.shipgate_global_saved_addresses) : data.shipgate_global_saved_addresses;
            setGlobalSavedAddresses(parsed);
          }
        } catch (e) { console.error('Sync error for global_saved_addresses:', e); }

        try {
          if (data.shipgate_discount_coupons && canUpdate('shipgate_discount_coupons')) {
            const parsed = typeof data.shipgate_discount_coupons === 'string' ? JSON.parse(data.shipgate_discount_coupons) : data.shipgate_discount_coupons;
            setCouponsList(parsed);
          }
        } catch (e) { console.error('Sync error for discount_coupons:', e); }
      } catch (err) {
        console.error('[Critical Sync Failure] applyServerData crashed:', err);
      } finally {
        isSyncingFromServerRef.current = false;
      }
    }
  };

  const handleForcePull = async (): Promise<boolean> => {
    if (clientDbRef.current) {
      try {
        const clientDb = clientDbRef.current;
        console.log("Force pulling fresh data bypassing offline firestore cache...");
        const docRef = doc(clientDb, 'config', 'sharedStore');
        const snap = await getDocFromServer(docRef);
        if (snap.exists()) {
          const data = snap.data();
          applyServerData(data);
          return true;
        }
        return false;
      } catch (e) {
        console.error("Force pull failed:", e);
        return false;
      }
    }
    return false;
  };

  const handleForcePush = async (): Promise<boolean> => {
    if (clientDbRef.current) {
      try {
        const clientDb = clientDbRef.current;
        const payload = {
          shipgate_admin_whatsapp: adminWhatsApp,
          shipgate_admin_email: adminEmail,
          shipgate_google_analytics_id: googleAnalyticsId,
          shipgate_bank_name: bankName,
          shipgate_bank_acc_name: bankAccountName,
          shipgate_bank_acc_num: bankAccountNumber,
          shipgate_bank_iban: bankIban,
          shipgate_profit_margin: profitMargin,
          shipgate_bank_transfer_enabled: isBankTransferEnabled,
          shipgate_card_payment_enabled: isCardPaymentEnabled,
          shipgate_wallet_payment_enabled: isWalletPaymentEnabled,
          shipgate_maintenance_mode_enabled: isMaintenanceModeEnabled,
          shipgate_oto_api_key: otoApiKey,
          shipgate_spl_national_address_api_key: splNationalAddressApiKey,
          shipgate_oto_enabled: otoEnabled,
          shipgate_oto_markup_type: otoMarkupType,
          shipgate_oto_markup_value: otoMarkupValue,
          shipgate_custom_rates: rates,
          shipgate_saved_carriers: carriers,
          shipgate_saved_shipments: savedShipments,
          shipgate_country_zones: countryZones,
          shipgate_zone_rates: zoneRates,
          shipgate_orders: orders,
          shipgate_user_accounts: userAccounts,
          shipgate_global_saved_addresses: globalSavedAddresses,
          shipgate_discount_coupons: couponsList
        };
        await setDoc(doc(clientDb, "config", "sharedStore"), payload, { merge: true });
        return true;
      } catch (e) {
        console.error("Force push failed:", e);
        return false;
      }
    }
    return false;
  };

  // Operation Type enum for standardized Error Handlers
  const OperationType = {
    CREATE: 'create',
    UPDATE: 'update',
    DELETE: 'delete',
    LIST: 'list',
    GET: 'get',
    WRITE: 'write',
  } as const;

  function handleFirestoreError(error: unknown, operationType: string, path: string | null) {
    const errInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {},
      operationType,
      path
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  }

  const [serverDataLoaded, setServerDataLoaded] = useState(false);
  const serverDataRef = useRef<Record<string, any>>({});
  const locallyModifiedKeysRef = useRef<Record<string, number>>({});
  const isSyncingFromServerRef = useRef(false);
  const isReadyForUploadRef = useRef(false);

  useEffect(() => {
    if (serverDataLoaded && !isReadyForUploadRef.current) {
      const timer = setTimeout(() => {
        isReadyForUploadRef.current = true;
        console.log("App state and local storage stabilized. Client is ready to synchronize user edits back to database server.");
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [serverDataLoaded]);

  // Buffer and queue of pending updates to write to database server in a single batch
  const pendingUpdatesRef = useRef<Record<string, any>>({});
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Helper to save settings to server (safely debounced and batched)
  const saveKeyToServer = (key: string, value: any) => {
    if (!serverDataLoaded) return;
    
    // Check if the new value is identical to the last value loaded from or stored on the server
    const lastServerVal = serverDataRef.current[key];
    const isSame = JSON.stringify(lastServerVal) === JSON.stringify(value);
    if (isSame) {
      // Do not send redundant save requests
      return;
    }

    if (!isReadyForUploadRef.current) {
      // Still in stabilization phase, don't write back to server
      return;
    }

    // Mark key as locally modified right now
    locallyModifiedKeysRef.current[key] = Date.now();

    // Buffer this update
    pendingUpdatesRef.current[key] = value;
    
    // Clear any pending triggers
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    // Queue execution
    saveTimeoutRef.current = setTimeout(async () => {
      const payload = { ...pendingUpdatesRef.current };
      pendingUpdatesRef.current = {}; // Clear buffer
      saveTimeoutRef.current = null;

      const keysCount = Object.keys(payload).length;
      if (keysCount === 0) return;

      let firestoreSuccess = true;
      let expressSuccess = true;

      // 1. Dual-sync to Firestore for real-time client-to-client snapshot propagation
      if (clientDbRef.current && !isFirestoreQuotaExceeded) {
        const clientDb = clientDbRef.current;
        try {
          await setDoc(doc(clientDb, 'config', 'sharedStore'), payload, { merge: true });
          console.log(`[Firestore Sync] Successfully bulk-synced ${keysCount} properties to sharedStore:`, Object.keys(payload));
        } catch (err: any) {
          console.error(`[Firestore Save Error] Bulk write failed to sharedStore:`, err);
          firestoreSuccess = false;
        }
      }

      // 2. Dual-sync to Express server API to immediately persist changes in data-store.json (crucial for multi-device/fresh mounts)
      try {
        const res = await fetch('/api/data', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error(`HTTP error ${res.status}`);
        }
        const result = await res.json();
        console.log(`[Express Sync] Successfully persisted ${keysCount} properties on Express server:`, result);
      } catch (err: any) {
        console.warn(`[Express Sync Error] Failed to persist properties to Express backend:`, err);
        expressSuccess = false;
      }

      // Update the reference cache with deep copied values ONLY if at least one dual-sync succeeded to prevent future in-place reference mutations
      if (firestoreSuccess || expressSuccess) {
        Object.keys(payload).forEach((k) => {
          serverDataRef.current[k] = payload[k] !== undefined && payload[k] !== null ? JSON.parse(JSON.stringify(payload[k])) : payload[k];
        });
      }
    }, 350); // 350ms buffer time
  };

  // Override localStorage methods to auto-sync ANY client-side localStorage writes
  useEffect(() => {
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function(key: string, value: string) {
      originalSetItem.apply(this, [key, value]);
      if (isSyncingFromServerRef.current) return;
      if (key.startsWith('shipgate_') || key.startsWith('alkoon_')) {
        if (key !== 'shipgate_user' && key !== 'alkoon_user' && !key.startsWith('shipgate_saved_addresses') && !key.startsWith('alkoon_saved_addresses')) {
          // Parse value if it is valid JSON, so we store it clean as object/array on server
          let parsedVal: any = value;
          try {
            if ((value.startsWith('{') && value.endsWith('}')) || (value.startsWith('[') && value.endsWith(']'))) {
              parsedVal = JSON.parse(value);
            }
          } catch (e) {
            // Keep as string if parsing fails
          }
          saveKeyToServer(key, parsedVal);
        }
      }
    };

    const originalRemoveItem = localStorage.removeItem;
    localStorage.removeItem = function(key: string) {
      originalRemoveItem.apply(this, [key]);
      if (isSyncingFromServerRef.current) return;
      if (key.startsWith('shipgate_') || key.startsWith('alkoon_')) {
        if (key !== 'shipgate_user' && key !== 'alkoon_user' && !key.startsWith('shipgate_saved_addresses') && !key.startsWith('alkoon_saved_addresses')) {
          saveKeyToServer(key, null);
        }
      }
    };

    return () => {
      localStorage.setItem = originalSetItem;
      localStorage.removeItem = originalRemoveItem;
    };
  }, [serverDataLoaded]);

  // Mount effect to load and listen in real-time to the latest data from direct client-side Firestore
  useEffect(() => {
    let unsubscribeGlobal = () => {};

    // Prioritize fetching initial configuration from Express API as a robust, high-performance, same-origin fallback/primary load.
    // This ensures customers immediately receive maintenance mode and other admin configurations without depending solely on client-side direct Firestore.
    fetch('/api/data')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);
        return res.json();
      })
      .then((data) => {
        console.log("Successfully fetched initial config from Express server /api/data:", data);
        if (data && Object.keys(data).length > 0) {
          applyServerData(data);
        }
      })
      .catch((err) => {
        console.warn("Could not fetch initial config from /api/data on mount:", err);
      });

    const clientDb = clientDbRef.current;
    if (!clientDb) {
      console.log("No client-side direct Firestore client connected. Operating in offline/local mode.");
      setServerDataLoaded(true);
      return;
    }

    if (isFirestoreQuotaExceeded) {
      console.log("[ShipGate Secure] Firestore Quota Exceeded flag is active. Operating in fallback static mockup mode.");
      setIsDbConnected(false);
      setServerDataLoaded(true);
      return;
    }

    console.log("Setting up real-time listener on Google Cloud Firestore (config/sharedStore)...");
    
    // 1. Listen globally to config/sharedStore for public parameters (rates, margins, banner config, available carriers, zones...)
    unsubscribeGlobal = onSnapshot(doc(clientDb, 'config', 'sharedStore'), (snap) => {
      setIsDbConnected(true);
      if (snap.exists()) {
        const data = snap.data();
        
        applyServerData(data);
      } else {
        console.log("Firestore real-time config listener connected, but document config/sharedStore is empty.");
      }
      setServerDataLoaded(true);
    }, (error: any) => {
      console.error("Real-time onSnapshot for config/sharedStore failed:", error);
      setIsDbConnected(false);
      const errStr = String(error).toLowerCase();
      if (errStr.includes("resource_exhausted") || errStr.includes("quota") || errStr.includes("limit") || error?.code === "resource-exhausted" || error?.code === 8) {
        console.warn("Firestore snapshot listener failed due to quota limit.");
        setIsFirestoreQuotaExceeded(true);
        localStorage.setItem('shipgate_firestore_quota_exceeded', 'true');
        terminate(clientDb).catch(e => console.error("Error terminating clientDb:", e));
      }
      setServerDataLoaded(true);
    });

    // 2. Set up dynamic Auth listener
    const auth = getAuth();
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        const uid = firebaseUser.uid;
        console.log(`[Firebase Auth State] Successfully detected active user session: ${firebaseUser.email} (${uid})`);

        // Maintain React user session state
        const adminEmailLocal = localStorage.getItem('shipgate_admin_email') || 'shipgate2020@gmail.com';
        const assistantsStr = localStorage.getItem('shipgate_assistant_admins') || '[]';
        let assistants: string[] = [];
        try {
          assistants = JSON.parse(assistantsStr);
        } catch (e) {}

        const emailLower = (firebaseUser.email || '').trim().toLowerCase();
        const isUserAdmin = emailLower === 'shipgate2020@gmail.com' || 
                            emailLower === 'mazenphone@gmail.com' ||
                            emailLower === adminEmailLocal.trim().toLowerCase() ||
                            assistants.map((a: string) => a.trim().toLowerCase()).includes(emailLower);

        setUser({
          uid: uid,
          email: firebaseUser.email || '',
          isAdmin: isUserAdmin,
          registeredAt: firebaseUser.metadata.creationTime || new Date().toISOString()
        });

      } else {
        console.log("[Firebase Auth State] No active Firebase Auth session detected.");
        // Only clear if the current session was a Firebase Auth session (i.e. not local credentials session)
        const saved = localStorage.getItem('shipgate_user') || localStorage.getItem('alkoon_user');
        if (saved) {
          try {
            const u = JSON.parse(saved) as User;
            if (u && u.uid && !u.uid.startsWith('local_')) {
              console.log("[Firebase Auth State] Clearing active Firebase session.");
              setUser(null);
              localStorage.removeItem('shipgate_user');
              localStorage.removeItem('alkoon_user');
            }
          } catch (e) {}
        }
      }
    });

    return () => {
      unsubscribeGlobal();
      unsubscribeAuth();
    };
  }, [isFirestoreQuotaExceeded]);

  // Persists notification options
  useEffect(() => {
    localStorage.setItem('shipgate_admin_whatsapp', adminWhatsApp);
    if (serverDataLoaded) saveKeyToServer('shipgate_admin_whatsapp', adminWhatsApp);
  }, [adminWhatsApp, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_admin_email', adminEmail);
    if (serverDataLoaded) saveKeyToServer('shipgate_admin_email', adminEmail);
  }, [adminEmail, serverDataLoaded]);

  // Persists bank info
  useEffect(() => {
    localStorage.setItem('shipgate_bank_name', bankName);
    if (serverDataLoaded) saveKeyToServer('shipgate_bank_name', bankName);
  }, [bankName, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_bank_acc_name', bankAccountName);
    if (serverDataLoaded) saveKeyToServer('shipgate_bank_acc_name', bankAccountName);
  }, [bankAccountName, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_bank_acc_num', bankAccountNumber);
    if (serverDataLoaded) saveKeyToServer('shipgate_bank_acc_num', bankAccountNumber);
  }, [bankAccountNumber, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_bank_iban', bankIban);
    if (serverDataLoaded) saveKeyToServer('shipgate_bank_iban', bankIban);
  }, [bankIban, serverDataLoaded]);

  // 新規 OTO integration state variables
  const [otoApiKey, setOtoApiKey] = useState<string>(() => {
    return localStorage.getItem('shipgate_oto_api_key') || '';
  });

  const [splNationalAddressApiKey, setSplNationalAddressApiKey] = useState<string>(() => {
    return localStorage.getItem('shipgate_spl_national_address_api_key') || '';
  });

  const [otoEnabled, setOtoEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('shipgate_oto_enabled');
    return saved !== null ? saved === 'true' : false;
  });

  const [otoMarkupType, setOtoMarkupType] = useState<'percentage' | 'fixed'>(() => {
    return (localStorage.getItem('shipgate_oto_markup_type') as 'percentage' | 'fixed') || 'percentage';
  });

  const [otoMarkupValue, setOtoMarkupValue] = useState<number>(() => {
    const saved = localStorage.getItem('shipgate_oto_markup_value');
    return saved !== null ? Number(saved) : 0;
  });

  useEffect(() => {
    localStorage.setItem('shipgate_oto_api_key', otoApiKey);
    if (serverDataLoaded) saveKeyToServer('shipgate_oto_api_key', otoApiKey);
  }, [otoApiKey, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_spl_national_address_api_key', splNationalAddressApiKey);
    if (serverDataLoaded) saveKeyToServer('shipgate_spl_national_address_api_key', splNationalAddressApiKey);
  }, [splNationalAddressApiKey, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_oto_enabled', String(otoEnabled));
    if (serverDataLoaded) saveKeyToServer('shipgate_oto_enabled', otoEnabled);
  }, [otoEnabled, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_oto_markup_type', otoMarkupType);
    if (serverDataLoaded) saveKeyToServer('shipgate_oto_markup_type', otoMarkupType);
  }, [otoMarkupType, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_oto_markup_value', String(otoMarkupValue));
    if (serverDataLoaded) saveKeyToServer('shipgate_oto_markup_value', otoMarkupValue);
  }, [otoMarkupValue, serverDataLoaded]);

  // City helper translation
  const translateCityToEnglish = (city: string): string => {
    if (!city) return '';
    const cleanCity = city.trim().toLowerCase();
    
    const translations: { [key: string]: string } = {
      'الرياض': 'Riyadh',
      'جدة': 'Jeddah',
      'الدمام': 'Dammam',
      'مكة': 'Makkah',
      'مكة المكرمة': 'Makkah',
      'المدينة': 'Madinah',
      'المدينة المنورة': 'Madinah',
      'الخبر': 'Khobar',
      'الجبيل': 'Jubail',
      'الاحساء': 'Ahsa',
      'الأحساء': 'Ahsa',
      'الهفوف': 'Hofuf',
      'تبوك': 'Tabuk',
      'ابها': 'Abha',
      'أبها': 'Abha',
      'خميس مشيط': 'Khamis Mushait',
      'جيزان': 'Al Jizah',
      'نجران': 'Najran',
      'الباحة': 'Al Bahah',
      'حائل': 'Hail',
      'عرعر': 'Arar',
      'سكاكا': 'Sakaka',
      'الطائف': 'Taif',
      'ينبع': 'Yanbu',
      'القصيم': 'Al Qassim',
      'بريدة': 'Buraydah',
      'عنيزة': 'Unaizah',
      'الرس': 'Al Rass',
      'الخفي': 'Khafji',
      'الخفجي': 'Khafji',
      'riyadh': 'Riyadh',
      'jeddah': 'Jeddah',
      'dammam': 'Dammam',
    };

    return translations[cleanCity] || translations[city.trim()] || city.trim();
  };

  // Dedicated fetchOTORates function
  const fetchOTORates = async (params: {
    sender_city: string;
    delivery_city: string;
    weight: number;
    length: number;
    width: number;
    height: number;
    sender_country?: string;
    delivery_country?: string;
    actualWeight?: number;
  }): Promise<any[]> => {
    const englishOrigin = translateCityToEnglish(params.sender_city);
    const englishDestination = translateCityToEnglish(params.delivery_city);

    const processSubCarrierRates = (rawRates: any[]) => {
      const otoCarrierObject = carriers.find(c => c.id === 'oto');
      const subConfigs = otoCarrierObject?.otoSubCarriersConfig || [
        { id: 'aramex', name: 'أرامكس (Aramex)', isEnabled: true, markupType: 'fixed', markupValue: 10 },
        { id: 'dhl', name: 'دي اتش ال (DHL Express)', isEnabled: true, markupType: 'fixed', markupValue: 15 },
        { id: 'smsa', name: 'سمسا إكسبريس (SMSA)', isEnabled: true, markupType: 'fixed', markupValue: 10 },
        { id: 'spl', name: 'سبل - البريد السعودي (SPL)', isEnabled: true, markupType: 'fixed', markupValue: 8 },
        { id: 'fedex', name: 'فيدكس (FedEx)', isEnabled: true, markupType: 'fixed', markupValue: 12 },
        { id: 'fastlo', name: 'فاستلو (Fastlo)', isEnabled: true, markupType: 'fixed', markupValue: 10 },
      ];

      const processed: any[] = [];
      for (const item of rawRates) {
        const carrierCode = (item.carrierCode || 
                             item.carrier_code || 
                             (item.carrier && item.carrier.code) || 
                             "carrier").toLowerCase().trim();

        // Find config matching this OTO sub-carrier code (e.g. aramex, dhl, etc.)
        let subConfig = subConfigs.find(sc => sc.id.toLowerCase() === carrierCode);

        // If not found, look at legacy `otoEnabledCarriers` list (to preserve existing data if any)
        const legacyEnabledList = otoCarrierObject?.otoEnabledCarriers || ['aramex', 'dhl', 'smsa', 'spl', 'fedex', 'fastlo'];
        const isEnabled = subConfig ? subConfig.isEnabled : legacyEnabledList.includes(carrierCode);

        // Filter out if not enabled
        if (!isEnabled) {
          continue;
        }

        // Markup configurations
        const mType = subConfig ? subConfig.markupType : (otoMarkupType || 'percentage');
        const mValue = subConfig ? subConfig.markupValue : (otoMarkupValue !== undefined ? otoMarkupValue : 10);

        const originalPrice = typeof item.delivery_fee !== "undefined" ? Number(item.delivery_fee) : 
                              typeof item.price !== "undefined" ? Number(item.price) : 25;

        // Custom individual volumetric divisor weight recalculation (if applicable)
        const subDivisor = subConfig?.volumetricDivisor !== undefined ? subConfig.volumetricDivisor : 5000;
        const subUseVol = subConfig?.useVolumetricWeight !== false;
        
        let subVolWeight = 0;
        if (subUseVol && params.length > 0 && params.width > 0 && params.height > 0) {
          subVolWeight = parseFloat(((params.length * params.width * params.height) / subDivisor).toFixed(2));
        }

        const baseActualWeight = Number(params.actualWeight !== undefined ? params.actualWeight : params.weight || 1);
        const ratedWeightForThisCarrier = parseFloat(Math.max(baseActualWeight, subVolWeight).toFixed(2));

        // Apply OTO Heavy Weight Surcharge (individual sub-carrier config OR backend global config)
        let heavyWeightSurcharge = 0;
        const isHeavyActive = subConfig?.heavyWeightActive !== undefined 
          ? subConfig.heavyWeightActive 
          : (otoCarrierObject?.otoHeavyWeightActive || false);

        if (isHeavyActive) {
          const threshold = subConfig?.heavyWeightThreshold !== undefined 
            ? subConfig.heavyWeightThreshold 
            : (otoCarrierObject?.otoHeavyWeightThreshold !== undefined ? otoCarrierObject.otoHeavyWeightThreshold : 15);
          const unit = subConfig?.heavyWeightUnit !== undefined 
            ? subConfig.heavyWeightUnit 
            : (otoCarrierObject?.otoHeavyWeightUnit !== undefined ? otoCarrierObject.otoHeavyWeightUnit : 5);
          const fee = subConfig?.heavyWeightFee !== undefined 
            ? subConfig.heavyWeightFee 
            : (otoCarrierObject?.otoHeavyWeightFee !== undefined ? otoCarrierObject.otoHeavyWeightFee : 5);

          if (ratedWeightForThisCarrier > threshold && unit > 0) {
            const extraWeight = ratedWeightForThisCarrier - threshold;
            const blocks = Math.ceil(extraWeight / unit);
            heavyWeightSurcharge = blocks * fee;
          }
        }

        // Apply markup and heavy weight surcharge
        const markup = mType === 'percentage' ? (originalPrice * (mValue / 100)) : mValue;
        const priceWithMarkup = Math.round((originalPrice + markup + heavyWeightSurcharge) * 100) / 100;

        const carrierName = item.carrierName || 
                            item.carrier_name || 
                            (item.carrier && item.carrier.name) || 
                            subConfig?.name || 
                            carrierCode.toUpperCase();

        const logoUrl = item.logo || 
                        (item.carrier && item.carrier.logo) || 
                        `https://www.tryoto.com/wp-content/uploads/2021/04/${carrierCode.toLowerCase()}.png`;

        const customDeliveryDays = subConfig?.estimatedDays;
        const deliveryDaysText = customDeliveryDays || item.expected_delivery_date || item.expected_delivery || "2-4 أيام عمل";

        processed.push({
          ...item,
          id: `oto-${carrierCode}`,
          carrier_code: carrierCode,
          carrier_name: carrierName,
          name: carrierName,
          price: priceWithMarkup,
          delivery_fee: priceWithMarkup,
          currency: item.currency || "SAR",
          expected_delivery: deliveryDaysText,
          days: deliveryDaysText,
          logo: logoUrl,
          originalPrice: originalPrice,
          markupAmount: markup,
          heavyWeightSurcharge: heavyWeightSurcharge,
          profitType: mType,
          profitValue: mValue
        });
      }

      return processed;
    };

    try {
      console.log("Calling secure Cloudflare Pages Function for OTO rates.");
      const responseList = await fetch('/api/oto/rates', {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          originCity: params.sender_city,
          destinationCity: params.delivery_city,
          weight: Number(params.weight || 1),
          length: Number(params.length || 10),
          width: Number(params.width || 10),
          height: Number(params.height || 10)
        })
      });

      if (responseList.ok) {
        const proxyData = await responseList.json();
        if (proxyData.success && Array.isArray(proxyData.results)) {
          return processSubCarrierRates(proxyData.results);
        }
      }
    } catch (proxyErr) {
      console.error("Cloudflare Pages OTO rates query failed:", proxyErr);
    }
    return [];
  };

  // 7. Store Promo Banner & Interactive Brochure configuration states
  const [promoBannerActive, setPromoBannerActive] = useState<boolean>(() => {
    const saved = localStorage.getItem('shipgate_promo_banner_active');
    return saved !== null ? saved === 'true' : true;
  });

  const [promoBannerImage, setPromoBannerImage] = useState<string>(() => {
    return localStorage.getItem('shipgate_promo_banner_image') || 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=1200&h=300';
  });

  const [promoBannerLink, setPromoBannerLink] = useState<string>(() => {
    return localStorage.getItem('shipgate_promo_banner_link') || '';
  });

  const [promoBannerTitle, setPromoBannerTitle] = useState<string>(() => {
    return localStorage.getItem('shipgate_promo_banner_title') || 'مهرجان الهدايا الكبرى وعروض خصومات الأعياد من شِب قيت 🎉';
  });

  const [promoBannerSubtitle, setPromoBannerSubtitle] = useState<string>(() => {
    return localStorage.getItem('shipgate_promo_banner_subtitle') || 'احصل على خصم فوري يصل إلى 25% على شحنات الوزن الحجمي لجميع دول الخليج والعالم العربي 🇸🇦🇰🇼🇦🇪!';
  });

  useEffect(() => {
    localStorage.setItem('shipgate_promo_banner_active', String(promoBannerActive));
    if (serverDataLoaded) saveKeyToServer('shipgate_promo_banner_active', promoBannerActive);
  }, [promoBannerActive, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_promo_banner_image', promoBannerImage);
    if (serverDataLoaded) saveKeyToServer('shipgate_promo_banner_image', promoBannerImage);
  }, [promoBannerImage, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_promo_banner_link', promoBannerLink);
    if (serverDataLoaded) saveKeyToServer('shipgate_promo_banner_link', promoBannerLink);
  }, [promoBannerLink, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_promo_banner_title', promoBannerTitle);
    if (serverDataLoaded) saveKeyToServer('shipgate_promo_banner_title', promoBannerTitle);
  }, [promoBannerTitle, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_promo_banner_subtitle', promoBannerSubtitle);
    if (serverDataLoaded) saveKeyToServer('shipgate_promo_banner_subtitle', promoBannerSubtitle);
  }, [promoBannerSubtitle, serverDataLoaded]);

  const [profitMargin, setProfitMargin] = useState<number>(() => {
    const saved = localStorage.getItem('shipgate_profit_margin');
    return saved !== null ? Number(saved) : 15;
  });

  useEffect(() => {
    localStorage.setItem('shipgate_profit_margin', String(profitMargin));
    if (serverDataLoaded) saveKeyToServer('shipgate_profit_margin', profitMargin);
  }, [profitMargin, serverDataLoaded]);

  const [isBankTransferEnabled, setIsBankTransferEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('shipgate_bank_transfer_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  const [isCardPaymentEnabled, setIsCardPaymentEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('shipgate_card_payment_enabled');
    return saved !== null ? saved === 'true' : false;
  });

  const [isWalletPaymentEnabled, setIsWalletPaymentEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('shipgate_wallet_payment_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  const [isMaintenanceModeEnabled, setIsMaintenanceModeEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('shipgate_maintenance_mode_enabled');
    return saved !== null ? saved === 'true' : false;
  });

  // Footer interactive configuration states
  const [footerCol1Title, setFooterCol1Title] = useState<string>(() => {
    return localStorage.getItem('shipgate_footer_col1_title') || 'شِب قيت | بوابة الشحن الذكية الفورية (ShipGate)';
  });
  const [footerCol1Desc, setFooterCol1Desc] = useState<string>(() => {
    return localStorage.getItem('shipgate_footer_col1_desc') || 'موقع شحن ومقارنة أسعار ديناميكي يدعم أوزان الطرود الفعلية والحجمية. فحص مباشر وتحديث فوري للوحة التحكم وإدارة أسعار إكسل.';
  });
  const [footerCol2Title, setFooterCol2Title] = useState<string>(() => {
    return localStorage.getItem('shipgate_footer_col2_title') || 'المزايا والشركات اللوجستية المدمجة';
  });
  const [footerCol2Bullet1, setFooterCol2Bullet1] = useState<string>(() => {
    return localStorage.getItem('shipgate_footer_col2_b1') || '• أرامكس للشحن الداخلي والخليجي الاقتصادي السلس';
  });
  const [footerCol2Bullet2, setFooterCol2Bullet2] = useState<string>(() => {
    return localStorage.getItem('shipgate_footer_col2_b2') || '• فيدكس للشحن الدولي السريع والمؤمن';
  });
  const [footerCol2Bullet3, setFooterCol2Bullet3] = useState<string>(() => {
    return localStorage.getItem('shipgate_footer_col2_b3') || '• دي اتش ال إكسبريس للشحن الجوي فائق السرعة';
  });
  const [footerCol3Title, setFooterCol3Title] = useState<string>(() => {
    return localStorage.getItem('shipgate_footer_col3_title') || '🔥 أسعار خاصة للمتاجر والشركات';
  });
  const [footerCol3Desc, setFooterCol3Desc] = useState<string>(() => {
    return localStorage.getItem('shipgate_footer_col3_desc') || 'هل تملك متجراً إلكترونياً أو أعمالاً شاحنة؟ انضم إلينا اليوم لتحصل على تسعيرات شحن مخفضة وحصرية وعقود لوجستية مخصصة للربط الفوري. شحن طرودك وتواصلك المباشر مع أرامكس، دي اتش ال، وفيدكس بأقل تكلفة تشغيلية لتزيد من هوامش أرباحك وتكسب رضاء عملائك!';
  });
  const [footerCol3Contact, setFooterCol3Contact] = useState<string>(() => {
    return localStorage.getItem('shipgate_footer_col3_contact') || 'التواصل اللوجستي الحصري: Shipgate2020@gmail.com';
  });
  const [footerCopyright, setFooterCopyright] = useState<string>(() => {
    return localStorage.getItem('shipgate_footer_copyright') || 'بوابة شِب قيت (ShipGate) لخدمات الشحن واللوجستيات الرقمية. جميع الحقوق محفوظة لشركات أرامكس، فيدكس، ودي اتش ال لعلاماتها التجارية.';
  });

  useEffect(() => {
    localStorage.setItem('shipgate_footer_col1_title', footerCol1Title);
    if (serverDataLoaded) saveKeyToServer('shipgate_footer_col1_title', footerCol1Title);
  }, [footerCol1Title, serverDataLoaded]);
  useEffect(() => {
    localStorage.setItem('shipgate_footer_col1_desc', footerCol1Desc);
    if (serverDataLoaded) saveKeyToServer('shipgate_footer_col1_desc', footerCol1Desc);
  }, [footerCol1Desc, serverDataLoaded]);
  useEffect(() => {
    localStorage.setItem('shipgate_footer_col2_title', footerCol2Title);
    if (serverDataLoaded) saveKeyToServer('shipgate_footer_col2_title', footerCol2Title);
  }, [footerCol2Title, serverDataLoaded]);
  useEffect(() => {
    localStorage.setItem('shipgate_footer_col2_b1', footerCol2Bullet1);
    if (serverDataLoaded) saveKeyToServer('shipgate_footer_col2_b1', footerCol2Bullet1);
  }, [footerCol2Bullet1, serverDataLoaded]);
  useEffect(() => {
    localStorage.setItem('shipgate_footer_col2_b2', footerCol2Bullet2);
    if (serverDataLoaded) saveKeyToServer('shipgate_footer_col2_b2', footerCol2Bullet2);
  }, [footerCol2Bullet2, serverDataLoaded]);
  useEffect(() => {
    localStorage.setItem('shipgate_footer_col2_b3', footerCol2Bullet3);
    if (serverDataLoaded) saveKeyToServer('shipgate_footer_col2_b3', footerCol2Bullet3);
  }, [footerCol2Bullet3, serverDataLoaded]);
  useEffect(() => {
    localStorage.setItem('shipgate_footer_col3_title', footerCol3Title);
    if (serverDataLoaded) saveKeyToServer('shipgate_footer_col3_title', footerCol3Title);
  }, [footerCol3Title, serverDataLoaded]);
  useEffect(() => {
    localStorage.setItem('shipgate_footer_col3_desc', footerCol3Desc);
    if (serverDataLoaded) saveKeyToServer('shipgate_footer_col3_desc', footerCol3Desc);
  }, [footerCol3Desc, serverDataLoaded]);
  useEffect(() => {
    localStorage.setItem('shipgate_footer_col3_contact', footerCol3Contact);
    if (serverDataLoaded) saveKeyToServer('shipgate_footer_col3_contact', footerCol3Contact);
  }, [footerCol3Contact, serverDataLoaded]);
  useEffect(() => {
    localStorage.setItem('shipgate_footer_copyright', footerCopyright);
    if (serverDataLoaded) saveKeyToServer('shipgate_footer_copyright', footerCopyright);
  }, [footerCopyright, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_bank_transfer_enabled', String(isBankTransferEnabled));
    if (serverDataLoaded) saveKeyToServer('shipgate_bank_transfer_enabled', isBankTransferEnabled);
  }, [isBankTransferEnabled, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_card_payment_enabled', String(isCardPaymentEnabled));
    if (serverDataLoaded) saveKeyToServer('shipgate_card_payment_enabled', isCardPaymentEnabled);
  }, [isCardPaymentEnabled, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_wallet_payment_enabled', String(isWalletPaymentEnabled));
    if (serverDataLoaded) saveKeyToServer('shipgate_wallet_payment_enabled', isWalletPaymentEnabled);
  }, [isWalletPaymentEnabled, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_maintenance_mode_enabled', String(isMaintenanceModeEnabled));
    if (serverDataLoaded) saveKeyToServer('shipgate_maintenance_mode_enabled', isMaintenanceModeEnabled);
  }, [isMaintenanceModeEnabled, serverDataLoaded]);

  // States to make the Hero section content fully editable
  const [heroBadgeText, setHeroBadgeText] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_badge_text') || 'بوابة التسعير والمقارنة الفورية للوزن الحجمي';
  });

  const [heroTitle, setHeroTitle] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_title') || 'شحن ذكي وسهل عبر بوابة ShipGate';
  });

  const [heroDesc, setHeroDesc] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_desc') || 'حاسبة أسعار شحن عالمية تتيح مقارنة الأسعار والخصومات لحظياً للشركات العملاقة Aramex و FedEx و DHL. احسب الوزن الحجمي بدقة لتفادي فروقات الرسوم المباغتة مع بوابة شِب قيت الرقمية.';
  });

  const [heroImage, setHeroImage] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_image') || '';
  });

  const [heroFeature1, setHeroFeature1] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_feature_1') || 'أوزان حجمية ذكية';
  });

  const [heroFeature2, setHeroFeature2] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_feature_2') || 'تسعير أرامكس / فيدكس / DHL';
  });

  const [heroFeature3, setHeroFeature3] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_feature_3') || 'تحديث فوري ومباشر للأسعار';
  });

  const [heroStat1Number, setHeroStat1Number] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_stat_1_number') || '12';
  });

  const [heroStat1Label, setHeroStat1Label] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_stat_1_label') || 'وجهات ودول تخديمية';
  });

  const [heroStat2Number, setHeroStat2Number] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_stat_2_number') || '3';
  });

  const [heroStat2Label, setHeroStat2Label] = useState<string>(() => {
    return localStorage.getItem('shipgate_hero_stat_2_label') || 'شركات لوجستية رائدة';
  });

  useEffect(() => {
    localStorage.setItem('shipgate_hero_badge_text', heroBadgeText);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_badge_text', heroBadgeText);
  }, [heroBadgeText, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_hero_title', heroTitle);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_title', heroTitle);
  }, [heroTitle, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_hero_desc', heroDesc);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_desc', heroDesc);
  }, [heroDesc, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_hero_image', heroImage);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_image', heroImage);
  }, [heroImage, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_hero_feature_1', heroFeature1);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_feature_1', heroFeature1);
  }, [heroFeature1, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_hero_feature_2', heroFeature2);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_feature_2', heroFeature2);
  }, [heroFeature2, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_hero_feature_3', heroFeature3);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_feature_3', heroFeature3);
  }, [heroFeature3, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_hero_stat_1_number', heroStat1Number);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_stat_1_number', heroStat1Number);
  }, [heroStat1Number, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_hero_stat_1_label', heroStat1Label);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_stat_1_label', heroStat1Label);
  }, [heroStat1Label, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_hero_stat_2_number', heroStat2Number);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_stat_2_number', heroStat2Number);
  }, [heroStat2Number, serverDataLoaded]);

  useEffect(() => {
    localStorage.setItem('shipgate_hero_stat_2_label', heroStat2Label);
    if (serverDataLoaded) saveKeyToServer('shipgate_hero_stat_2_label', heroStat2Label);
  }, [heroStat2Label, serverDataLoaded]);

  // Newly booked order reference for displaying success details and routing to WhatsApp
  const [lastCreatedOrder, setLastCreatedOrder] = useState<ShippingOrder | null>(null);

  // Client Portal specific states
  const [portalSubTab, setPortalSubTab] = useState<'orders' | 'addresses' | 'track'>('orders');
  const [portalOrderSearch, setPortalOrderSearch] = useState<string>('');
  const [portalOrderFilter, setPortalOrderFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('all');
  
  // Calendar-based order selector
  const [calendarYear, setCalendarYear] = useState<number>(() => new Date().getFullYear());
  const [calendarMonth, setCalendarMonth] = useState<number>(() => new Date().getMonth()); // 0-11
  const [calendarSelectedDate, setCalendarSelectedDate] = useState<string | null>(null); // YYYY-MM-DD
  
  // Custom Live Tracking States
  const [manualCarrier, setManualCarrier] = useState<string>('aramex');
  const [manualWaybill, setManualWaybill] = useState<string>('');
  const [manualTrackingData, setManualTrackingData] = useState<any | null>(null);
  const [manualTrackingLoading, setManualTrackingLoading] = useState<boolean>(false);
  const [manualTrackingError, setManualTrackingError] = useState<string>('');
  
  // Auto-Tracking Store for individual Orders
  const [ordersLiveTracking, setOrdersLiveTracking] = useState<Record<string, { loading: boolean; error: string; data: any | null }>>({});
  
  // Save Address form states
  const [showAddAddressForm, setShowAddAddressForm] = useState<boolean>(false);
  const [editingAddressId, setEditingAddressId] = useState<string | null>(null);
  const [addrFormLabel, setAddrFormLabel] = useState<string>('');
  const [addrFormName, setAddrFormName] = useState<string>('');
  const [addrFormPhone, setAddrFormPhone] = useState<string>('');
  const [addrFormAddress, setAddrFormAddress] = useState<string>('');
  const [addrFormShort, setAddrFormShort] = useState<string>('');
  const [addressSearch, setAddressSearch] = useState<string>('');
  const [invoiceOrder, setInvoiceOrder] = useState<ShippingOrder | null>(null);
  const [monthlyInvoiceModalOpen, setMonthlyInvoiceModalOpen] = useState<boolean>(false);

  // Google Analytics Measurement ID State & Navigation tab selection state
  const [googleAnalyticsId, setGoogleAnalyticsId] = useState<string>(() => {
    return localStorage.getItem('shipgate_google_analytics_id') || '';
  });

  const handleManualTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualWaybill.trim()) {
      setManualTrackingError('الرجاء إدخال رقم البوليصة الاستعلامي أولاً');
      return;
    }
    setManualTrackingError('');
    setManualTrackingLoading(true);
    setManualTrackingData(null);
    try {
      const res = await fetch(`/api/track-carrier?carrier=${manualCarrier}&waybill=${encodeURIComponent(manualWaybill.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'تعذر التواصل مع الموزع اللوجستي حالياً');
      }
      setManualTrackingData(data);
    } catch (err: any) {
      setManualTrackingError(err.message || 'حدث خطأ غير متوقع أثناء تتبع الطرد');
    } finally {
      setManualTrackingLoading(false);
    }
  };

  // Centralized Track Orders View States
  const [centralWaybill, setCentralWaybill] = useState<string>('');
  const [centralTrackingResults, setCentralTrackingResults] = useState<Record<string, { loading: boolean; error: string; data: any | null }>>({
    aramex: { loading: false, error: '', data: null },
    fedex: { loading: false, error: '', data: null },
    dhl: { loading: false, error: '', data: null }
  });
  const [centralActiveCarrierTab, setCentralActiveCarrierTab] = useState<'aramex' | 'fedex' | 'dhl'>('aramex');
  const [centralHasSearched, setCentralHasSearched] = useState<boolean>(false);

  const handleCentralTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanWaybill = centralWaybill.trim();
    if (!cleanWaybill) {
      return;
    }
    setCentralHasSearched(true);
    
    // Set loading for all 3 carriers
    setCentralTrackingResults({
      aramex: { loading: true, error: '', data: null },
      fedex: { loading: true, error: '', data: null },
      dhl: { loading: true, error: '', data: null }
    });

    const carriers = ['aramex', 'fedex', 'dhl'] as const;
    
    await Promise.all(
      carriers.map(async (carrier) => {
        try {
          const res = await fetch(`/api/track-carrier?carrier=${carrier}&waybill=${encodeURIComponent(cleanWaybill)}`);
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || 'تعذر التواصل مع الخادم');
          }
          setCentralTrackingResults(prev => ({
            ...prev,
            [carrier]: { loading: false, error: '', data: data }
          }));
        } catch (err: any) {
          setCentralTrackingResults(prev => ({
            ...prev,
            [carrier]: { loading: false, error: err.message || 'فشل التتبع من سرفرات التوجيه', data: null }
          }));
        }
      })
    );
  };

  const fetchOrderLiveTracking = async (orderId: string, carrier: string, waybill: string) => {
    setOrdersLiveTracking(prev => ({
      ...prev,
      [orderId]: { loading: true, error: '', data: null }
    }));
    try {
      const res = await fetch(`/api/track-carrier?carrier=${encodeURIComponent(carrier)}&waybill=${encodeURIComponent(waybill)}`);
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'تعذر جلب التحديث المباشر للبوليصة');
      }
      setOrdersLiveTracking(prev => ({
        ...prev,
        [orderId]: { loading: false, error: '', data: data }
      }));
    } catch (err: any) {
      setOrdersLiveTracking(prev => ({
        ...prev,
        [orderId]: { loading: false, error: err.message || 'فشل التتبع المباشر', data: null }
      }));
    }
  };

  const [currentTab, setCurrentTab] = useState<'calculator' | 'local-shipping' | 'how-it-works' | 'about' | 'faq' | 'contact' | 'my-portal'>('calculator');
  const [activeAdSlide, setActiveAdSlide] = useState<number>(0);

  // Synchronize currentTab state with URL pathname/hash/query parameter on mount
  useEffect(() => {
    const parseUrlRoute = () => {
      const path = window.location.pathname.replace(/^\/|\/$/g, '').toLowerCase();
      const hash = window.location.hash.replace(/^#\/?|^#\/\?/g, '').toLowerCase();
      const params = new URLSearchParams(window.location.search);
      const queryTab = params.get('tab')?.toLowerCase();

      const validTabs = ['calculator', 'local-shipping', 'how-it-works', 'about', 'faq', 'contact', 'my-portal'];
      
      if (validTabs.includes(path)) return path as any;
      if (validTabs.includes(hash)) return hash as any;
      if (queryTab && validTabs.includes(queryTab)) return queryTab as any;

      return null;
    };

    const targetTab = parseUrlRoute();
    if (targetTab && targetTab !== currentTab) {
      setCurrentTab(targetTab);
    }
  }, []);

  // Update hash when currentTab changes to allow deep-linking & SEO discovery
  useEffect(() => {
    const currentHash = window.location.hash.replace(/^#\/?|^#\/\?/g, '').toLowerCase();
    if (currentTab !== 'calculator' && currentHash !== currentTab) {
      window.history.replaceState(null, '', `#/${currentTab}`);
    } else if (currentTab === 'calculator' && currentHash !== '') {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
  }, [currentTab]);

  useEffect(() => {
    localStorage.setItem('shipgate_google_analytics_id', googleAnalyticsId);
    if (serverDataLoaded) saveKeyToServer('shipgate_google_analytics_id', googleAnalyticsId);
  }, [googleAnalyticsId, serverDataLoaded]);

  // Automated load check for Google Analytics integration
  useEffect(() => {
    if (!googleAnalyticsId || googleAnalyticsId.trim() === '') return;
    
    const scriptId = 'google-analytics-script';
    let script = document.getElementById(scriptId) as HTMLScriptElement;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId.trim()}`;
      document.head.appendChild(script);

      const initScript = document.createElement('script');
      initScript.id = 'google-analytics-init';
      initScript.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${googleAnalyticsId.trim()}');
      `;
      document.head.appendChild(initScript);
    }
  }, [googleAnalyticsId]);

  // Floating Help Support Chat Widget States
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [customSupportMsg, setCustomSupportMsg] = useState('');

  // Auto-rotating timer for active ad brochures
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveAdSlide((prev) => (prev + 1) % 3);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // 1. Core pricing structure data - loaded from localStorage if custom, else defaults
  const [rates, setRates] = useState<ShippingRate[]>(() => {
    const saved = localStorage.getItem('shipgate_custom_rates') || localStorage.getItem('alkoon_custom_rates');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved rates', e);
      }
    }
    return DEFAULT_SHIPPING_RATES;
  });

  // Track state changes to sync prices in real time (CMS)
  useEffect(() => {
    localStorage.setItem('shipgate_custom_rates', JSON.stringify(rates));
    if (serverDataLoaded) saveKeyToServer('shipgate_custom_rates', rates);
  }, [rates, serverDataLoaded]);

  // 1.5. Dynamic carriers (shipping companies) state
  const [carriers, setCarriers] = useState<Carrier[]>(() => {
    const saved = localStorage.getItem('shipgate_saved_carriers');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Carrier[];
        const merged = parsed.map(c => {
          if (c.id === 'oto') {
            return {
              ...c,
              name: 'شحن داخلي (بوابة أوتو OTO / TOT)',
              subtitle: 'بوابة الشحن الموحدة لتفعيل وحساب تسعيرة شركات النقل المتعددة لحظياً (أوتو OTO / TOT)',
              logoChar: 'O'
            };
          }
          return c;
        });
        DEFAULT_CARRIERS.forEach(def => {
          if (!merged.some(c => c.id === def.id)) {
            merged.push(def);
          }
        });
        // Sort to make sure 'oto' is at position 0
        merged.sort((a, b) => {
          if (a.id === 'oto') return -1;
          if (b.id === 'oto') return 1;
          return 0;
        });
        return merged;
      } catch (e) {
        console.error('Failed to parse saved carriers', e);
      }
    }
    // Deep copy default carriers and make sure 'oto' is first
    const defSorted = [...DEFAULT_CARRIERS].sort((a, b) => {
      if (a.id === 'oto') return -1;
      if (b.id === 'oto') return 1;
      return 0;
    });
    return defSorted;
  });

  useEffect(() => {
    localStorage.setItem('shipgate_saved_carriers', JSON.stringify(carriers));
    if (serverDataLoaded) saveKeyToServer('shipgate_saved_carriers', carriers);
  }, [carriers, serverDataLoaded]);

  // 2. Saved estimate logs (Shipment quotes saved by customer)
  const [savedShipments, setSavedShipments] = useState<ShipmentEstimate[]>(() => {
    const saved = localStorage.getItem('shipgate_saved_shipments') || localStorage.getItem('alkoon_saved_shipments');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('shipgate_saved_shipments', JSON.stringify(savedShipments));
    if (serverDataLoaded) saveKeyToServer('shipgate_saved_shipments', savedShipments);
  }, [savedShipments, serverDataLoaded]);

  // 2.5 Country Zones database
  const [countryZones, setCountryZones] = useState<CountryZone[]>(() => {
    const saved = localStorage.getItem('shipgate_country_zones');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved country zones', e);
      }
    }
    return DEFAULT_COUNTRY_ZONES;
  });

  useEffect(() => {
    localStorage.setItem('shipgate_country_zones', JSON.stringify(countryZones));
    if (serverDataLoaded) saveKeyToServer('shipgate_country_zones', countryZones);
  }, [countryZones, serverDataLoaded]);

  // 2.6 Zone-to-Zone Weight rates
  const [zoneRates, setZoneRates] = useState<ZoneRate[]>(() => {
    const saved = localStorage.getItem('shipgate_zone_rates');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved zone rates', e);
      }
    }
    return DEFAULT_ZONE_RATES;
  });

  useEffect(() => {
    localStorage.setItem('shipgate_zone_rates', JSON.stringify(zoneRates));
    if (serverDataLoaded) saveKeyToServer('shipgate_zone_rates', zoneRates);
  }, [zoneRates, serverDataLoaded]);

  // 3. Authenticated user profile state
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('shipgate_user') || localStorage.getItem('alkoon_user');
    if (saved) {
      try {
        const u = JSON.parse(saved) as User;
        const assistantsStr = localStorage.getItem('shipgate_assistant_admins') || '[]';
        let assistants: string[] = [];
        try {
          assistants = JSON.parse(assistantsStr);
        } catch (e) {}
        const adminEmail = localStorage.getItem('shipgate_admin_email') || 'shipgate2020@gmail.com';
        
        const emailLower = u.email.trim().toLowerCase();
        u.isAdmin = emailLower === 'shipgate2020@gmail.com' || 
                    emailLower === 'mazenphone@gmail.com' ||
                    emailLower === adminEmail.trim().toLowerCase() ||
                    assistants.map((a: string) => a.trim().toLowerCase()).includes(emailLower);
        return u;
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const handleLogin = (newUser: User) => {
    const assistantsStr = localStorage.getItem('shipgate_assistant_admins') || '[]';
    let assistants: string[] = [];
    try {
      assistants = JSON.parse(assistantsStr);
    } catch (e) {}
    const adminEmail = localStorage.getItem('shipgate_admin_email') || 'shipgate2020@gmail.com';

    const freshUser = {
      ...newUser,
      isAdmin: newUser.email.trim().toLowerCase() === 'shipgate2020@gmail.com' ||
               newUser.email.trim().toLowerCase() === 'mazenphone@gmail.com' ||
               newUser.email.trim().toLowerCase() === adminEmail.trim().toLowerCase() ||
               assistants.map((a: string) => a.trim().toLowerCase()).includes(newUser.email.trim().toLowerCase())
    };
    setUser(freshUser);
    localStorage.setItem('shipgate_user', JSON.stringify(freshUser));
    // If logging in as an admin, automatically switch to admin CMS view to showcase feature
    if (freshUser.isAdmin) {
      setShowAdminPanel(true);
    }
  };

  const handleLogout = () => {
    try {
      const auth = getAuth();
      signOut(auth).then(() => {
        console.log("[Firebase Auth] Signed out successfully.");
      });
    } catch (e) {
      console.error("SignOut error:", e);
    }
    setUser(null);
    setShowAdminPanel(false);
    localStorage.removeItem('shipgate_user');
    localStorage.removeItem('alkoon_user');
  };

  // 4. Modals and Navigation Toggles
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // 5. Shared interactive estimation state
  const [estimate, setEstimate] = useState<{
    fromCountry: string;
    toCountry: string;
    weight: number;
    length: number;
    width: number;
    height: number;
    volumetricWeight: number;
    ratedWeight: number;
    unit?: 'cm' | 'inch';
  }>({
    fromCountry: 'SA',
    toCountry: 'EG',
    weight: 0,
    length: 0,
    width: 0,
    height: 0,
    volumetricWeight: 0,
    ratedWeight: 0,
    unit: 'cm',
  });

  const handleSaveEstimate = (resData: {
    fromCountry: string;
    toCountry: string;
    weight: number;
    length: number;
    width: number;
    height: number;
    volumetricWeight: number;
    ratedWeight: number;
    unit?: 'cm' | 'inch';
    results: { carrier: string; price: number; days: string }[];
  }) => {
    const newRecord: ShipmentEstimate = {
      ...resData,
      id: `shipment_${Date.now()}`,
      userEmail: user?.email,
      createdAt: new Date().toISOString(),
    };

    setSavedShipments((prev) => [newRecord, ...prev]);
  };

  // 6. Registered and active bank deposit orders
  const [orders, setOrders] = useState<ShippingOrder[]>(() => {
    const saved = localStorage.getItem('shipgate_orders');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('shipgate_orders', JSON.stringify(orders));
    if (serverDataLoaded) saveKeyToServer('shipgate_orders', orders);
  }, [orders, serverDataLoaded]);

  /**
   * Utility placeholder function to integrate with an automated email dispatch backend service.
   * Dispatches an eye-friendly, dynamic confirmation email to the client whenever their order
   * or shipment status changes.
   */
  const sendAutomatedStatusEmail = async (
    order: ShippingOrder,
    newStatus: 'pending' | 'confirmed' | 'cancelled',
    previousStatus?: 'pending' | 'confirmed' | 'cancelled'
  ): Promise<{ success: boolean; message: string }> => {
    console.log(`[Email Dispatcher Placeholder] Attempting to send email to ${order.userEmail}...`);
    console.log(`[Email Details] Order ID: ${order.id}, Status Transition: ${previousStatus || 'N/A'} -> ${newStatus}`);
    
    // Format the status values into readable Arabic labels for the email template
    const statusLabels: Record<string, string> = {
      pending: 'قيد المراجعة والتدقيق المالي ⏳',
      confirmed: 'تم التأكيد وإصدار بوليصة الشحن بنجاح 🎉',
      cancelled: 'تم إلغاء الطلب وتجميده ❌'
    };

    const statusLabel = statusLabels[newStatus] || newStatus;

    // Simulate server-side API communication delay
    await new Promise(resolve => setTimeout(resolve, 800));

    try {
      // In production, this can be integrated with Mailgun, SendGrid, Resend, Amazon SES, or
      // a serverless function endpoint (e.g. /api/send-email)
      const payload = {
        to: order.userEmail,
        subject: `بوابة شيب جيت | تحديث حالة شحنتك رقم ${order.id}`,
        templateData: {
          orderId: order.id,
          status: statusLabel,
          recipientName: order.recipientName,
          carrierName: order.carrier,
          waybillNumber: order.waybillNumber || 'جاري التوليد',
          price: order.price,
          date: new Date().toLocaleDateString('ar-SA'),
          trackingLink: order.waybillNumber 
            ? `${window.location.origin}/my-portal#track?id=${order.id}`
            : `${window.location.origin}/my-portal`
        }
      };

      console.log('[Email Dispatcher Placeholder] Configured Payload:', JSON.stringify(payload, null, 2));

      // Simulated API call (e.g., fetch('/api/notify-customer', { method: 'POST', body: JSON.stringify(payload) }))
      const mockSuccess = true; 
      
      if (mockSuccess) {
        return {
          success: true,
          message: `Placeholder: Email successfully routed to ${order.userEmail} for status update to ${newStatus}.`
        };
      } else {
        throw new Error('Backend mail queue rejected payload');
      }
    } catch (error: any) {
      console.error('[Email Dispatcher Placeholder] Local simulation failed:', error);
      return {
        success: false,
        message: error?.message || 'Unknown notification dispatch error'
      };
    }
  };

  // Keep track of the last processed statuses of all orders to detect transitions
  const lastCapturedStatusesRef = useRef<Record<string, 'pending' | 'confirmed' | 'cancelled'>>({});

  // Monitor order status updates reactive hook
  useEffect(() => {
    orders.forEach((order) => {
      const prevStatus = lastCapturedStatusesRef.current[order.id];
      const currStatus = order.status;

      // If we detect a transition, or if this is a newly created order and has no cached status
      if (currStatus !== prevStatus) {
        // On initial mount, we populate the baseline statuses without triggering emails
        const isBaselineSetup = prevStatus === undefined && Object.keys(lastCapturedStatusesRef.current).length === 0;
        
        if (!isBaselineSetup && prevStatus !== undefined && prevStatus !== currStatus) {
          // Trigger the automated placeholder email confirmation
          sendAutomatedStatusEmail(order, currStatus, prevStatus).then((response) => {
            console.log(`[Auto-Trigger Email notification]:`, response.message);
          });
        }
        
        // Cache the updated status
        lastCapturedStatusesRef.current[order.id] = currStatus;
      }
    });
  }, [orders]);

  // 7. Registered user/admin accounts with passwords - centralized and synchronized safely
  const [userAccounts, setUserAccounts] = useState<SavedUserRecord[]>(() => {
    const saved = localStorage.getItem('shipgate_user_accounts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as SavedUserRecord[];
        let modified = false;

        // Seed shipgate2020@gmail.com
        const adminIdx = parsed.findIndex(a => a.email.toLowerCase() === 'shipgate2020@gmail.com');
        if (adminIdx !== -1) {
          if (!parsed[adminIdx].password) {
            parsed[adminIdx].password = '5637c169e7010f068ef2d42f80a79db4482c6689d6e1ca34f86b93b25260039e'; // SHA-256 of A8232m
            modified = true;
          }
        } else {
          parsed.push({
            email: 'shipgate2020@gmail.com',
            password: '5637c169e7010f068ef2d42f80a79db4482c6689d6e1ca34f86b93b25260039e', // SHA-256 of A8232m
            fullName: 'المدير العام الرئيسي',
            phone: '0500000000',
            registeredAt: new Date().toISOString(),
            status: 'active',
            notes: 'حساب المدير العام المالي واللوجسيتي المدمج تلقائياً.'
          });
          modified = true;
        }

        // Seed mazenphone@gmail.com
        const mazenIdx = parsed.findIndex(a => a.email.toLowerCase() === 'mazenphone@gmail.com');
        if (mazenIdx !== -1) {
          if (!parsed[mazenIdx].password) {
            parsed[mazenIdx].password = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92'; // SHA-256 of 123456
            modified = true;
          }
        } else {
          parsed.push({
            email: 'mazenphone@gmail.com',
            password: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', // SHA-256 hash of '123456'
            fullName: 'مازن الشريفي (صاحب الحساب)',
            phone: '0508381155',
            registeredAt: new Date().toISOString(),
            status: 'active',
            notes: 'عميل مميز للشركة ومؤسس البوابة - يرجى تسريع تسليم بوليصاته باستمرار.'
          });
          modified = true;
        }

        if (modified) {
          localStorage.setItem('shipgate_user_accounts', JSON.stringify(parsed));
        }
        return parsed;
      } catch (e) {}
    }
    // Pre-seed default admin and customer accounts with SHA-256 secure password hashes
    return [
      {
        email: 'shipgate2020@gmail.com',
        password: '5637c169e7010f068ef2d42f80a79db4482c6689d6e1ca34f86b93b25260039e', // SHA-256 hash of 'A8232m'
        fullName: 'المدير العام الرئيسي',
        phone: '0500000000',
        registeredAt: new Date().toISOString(),
        status: 'active',
        notes: 'حساب المدير العام المالي واللوجسيتي المدمج تلقائياً.'
      },
      {
        email: 'mazenphone@gmail.com',
        password: '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', // SHA-256 hash of '123456'
        fullName: 'مازن الشريفي (صاحب الحساب)',
        phone: '0508381155',
        registeredAt: new Date().toISOString(),
        status: 'active',
        notes: 'عميل مميز للشركة ومؤسس البوابة - يرجى تسريع تسليم بوليصاته باستمرار.'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('shipgate_user_accounts', JSON.stringify(userAccounts));
    if (serverDataLoaded) saveKeyToServer('shipgate_user_accounts', userAccounts);
  }, [userAccounts, serverDataLoaded]);

  // Keep the logged-in user's properties, wallet balance, and isAdmin permissions in sync with userAccounts, adminEmail and assistants list
  useEffect(() => {
    if (user) {
      const emailLower = user.email.trim().toLowerCase();
      const match = userAccounts.find(u => u.email.trim().toLowerCase() === emailLower);
      
      const assistantsStr = localStorage.getItem('shipgate_assistant_admins') || '[]';
      let assistants: string[] = [];
      try {
        assistants = JSON.parse(assistantsStr);
      } catch (e) {}
      
      const actualAdminEmail = adminEmail || localStorage.getItem('shipgate_admin_email') || 'shipgate2020@gmail.com';
      
      const shouldBeAdmin = emailLower === 'shipgate2020@gmail.com' ||
                            emailLower === 'mazenphone@gmail.com' ||
                            emailLower === actualAdminEmail.trim().toLowerCase() ||
                            assistants.map((a: string) => a.trim().toLowerCase()).includes(emailLower);
      
      let needsUpdate = false;
      const updatedUser = { ...user };
      
      if (user.isAdmin !== shouldBeAdmin) {
        updatedUser.isAdmin = shouldBeAdmin;
        needsUpdate = true;
      }
      
      if (match) {
        const currentBalance = match.walletBalance || 0;
        if (user.walletBalance !== currentBalance) {
          updatedUser.walletBalance = currentBalance;
          needsUpdate = true;
        }
        if (match.fullName && user.fullName !== match.fullName) {
          updatedUser.fullName = match.fullName;
          needsUpdate = true;
        }
        if (match.phone && user.phone !== match.phone) {
          updatedUser.phone = match.phone;
          needsUpdate = true;
        }
      }
      
      if (needsUpdate) {
        console.log(`[Admin Audit] Reactively syncing logged-in user admin/properties state:`, updatedUser);
        setUser(updatedUser);
        localStorage.setItem('shipgate_user', JSON.stringify(updatedUser));
      }
    }
  }, [userAccounts, user?.email, adminEmail]);

  // Track dismissed simulation notifications for OTP key recoveries
  const [dismissedRecoveries, setDismissedRecoveries] = useState<string[]>([]);

  // 8. Centralized and cloud-saved address book mapped by email key
  const [globalSavedAddresses, setGlobalSavedAddresses] = useState<{ [emailKey: string]: SavedAddress[] }>(() => {
    const saved = localStorage.getItem('shipgate_global_saved_addresses');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem('shipgate_global_saved_addresses', JSON.stringify(globalSavedAddresses));
    if (serverDataLoaded) saveKeyToServer('shipgate_global_saved_addresses', globalSavedAddresses);
  }, [globalSavedAddresses, serverDataLoaded]);

  // 9. Centralized and cloud-saved discount coupons
  const [couponsList, setCouponsList] = useState<DiscountCoupon[]>(() => {
    const saved = localStorage.getItem('shipgate_discount_coupons');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return [
      { code: 'SHIPGATE10', type: 'percentage', value: 10, isActive: true, usageCount: 0, minOrderValue: 40 },
      { code: 'WELCOMESAR', type: 'fixed', value: 30, isActive: true, usageCount: 0, minOrderValue: 80 }
    ];
  });

  useEffect(() => {
    localStorage.setItem('shipgate_discount_coupons', JSON.stringify(couponsList));
    if (serverDataLoaded) saveKeyToServer('shipgate_discount_coupons', couponsList);
  }, [couponsList, serverDataLoaded]);

  // Portal Address Book Handlers
  const handlePortalDeleteAddress = (addressId: string) => {
    if (!user) return;
    const emailKey = (user.email).toLowerCase().replace(/[^a-z0-9]/g, '_');
    const existingAddresses = globalSavedAddresses[emailKey] || [];
    const updated = existingAddresses.filter(addr => addr.id !== addressId);
    setGlobalSavedAddresses(prev => ({
      ...prev,
      [emailKey]: updated
    }));
  };

  const handlePortalSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!addrFormName.trim() || !addrFormPhone.trim() || !addrFormAddress.trim()) {
      alert("الرجاء تعبئة الحقول الأساسية: الاسم، الهاتف، والعنوان بالكامل.");
      return;
    }

    const emailKey = (user.email).toLowerCase().replace(/[^a-z0-9]/g, '_');
    const existingAddresses = globalSavedAddresses[emailKey] || [];

    if (editingAddressId) {
      const updated = existingAddresses.map(addr => {
        if (addr.id === editingAddressId) {
          return {
            ...addr,
            label: addrFormLabel.trim() || 'عنوان شخصي',
            name: addrFormName.trim(),
            phone: addrFormPhone.trim(),
            address: addrFormAddress.trim(),
            shortAddress: addrFormShort.trim() || undefined,
          };
        }
        return addr;
      });
      setGlobalSavedAddresses(prev => ({
        ...prev,
        [emailKey]: updated
      }));
      setEditingAddressId(null);
    } else {
      const newAddr: SavedAddress = {
        id: `addr_u_${Date.now()}`,
        label: addrFormLabel.trim() || 'عنوان شخصي',
        name: addrFormName.trim(),
        phone: addrFormPhone.trim(),
        address: addrFormAddress.trim(),
        shortAddress: addrFormShort.trim() || undefined,
      };
      setGlobalSavedAddresses(prev => ({
        ...prev,
        [emailKey]: [...existingAddresses, newAddr]
      }));
    }

    setAddrFormLabel('');
    setAddrFormName('');
    setAddrFormPhone('');
    setAddrFormAddress('');
    setAddrFormShort('');
    setShowAddAddressForm(false);
  };

  const handlePortalTriggerEdit = (addr: SavedAddress) => {
    setEditingAddressId(addr.id);
    setAddrFormLabel(addr.label || '');
    setAddrFormName(addr.name || '');
    setAddrFormPhone(addr.phone || '');
    setAddrFormAddress(addr.address || '');
    setAddrFormShort(addr.shortAddress || '');
    setShowAddAddressForm(true);
  };

  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedCheckoutCarrier, setSelectedCheckoutCarrier] = useState<string>('aramex');
  const [selectedCheckoutPrice, setSelectedCheckoutPrice] = useState<number>(0);
  const [lightboxImgUrl, setLightboxImgUrl] = useState<string | null>(null);

  const handleCheckoutInitiated = (carrier: string, price: number) => {
    setSelectedCheckoutCarrier(carrier);
    setSelectedCheckoutPrice(price);
    setIsCheckoutOpen(true);
  };

  const handleCheckoutSubmit = (orderData: {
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
    receiptImage: string;
    bankAccount: string;
    shipmentContent?: string;
    itemsCost?: number;
    couponCode?: string;
    discountAmount?: number;
    paymentMethod?: 'bank' | 'card' | 'wallet';
    senderCountry?: string;
    recipientCountry?: string;
  }) => {
    if (!user) return;

    const finalPriceToCharge = Math.max(0, selectedCheckoutPrice - (orderData.discountAmount || 0));

    // Deduct balance from userAccounts if pay-by-wallet was completed
    if (orderData.paymentMethod === 'wallet') {
      setUserAccounts((prev) =>
        prev.map((acc) => {
          if (acc.email.toLowerCase() === user.email.toLowerCase()) {
            const currentBal = acc.walletBalance || 0;
            const newBal = parseFloat((currentBal - finalPriceToCharge).toFixed(2));
            return {
              ...acc,
              walletBalance: newBal,
            };
          }
          return acc;
        })
      );
    }

    const newOrder: ShippingOrder = {
      id: `SG-ORD-${1000 + orders.length + 1}`,
      userEmail: user.email,
      fromCountry: orderData.senderCountry || estimate.fromCountry,
      toCountry: orderData.recipientCountry || estimate.toCountry,
      recipientName: orderData.recipientName,
      recipientPhone: orderData.recipientPhone,
      recipientAddress: orderData.recipientAddress,
      recipientShortAddress: orderData.recipientShortAddress,
      senderShortAddress: orderData.senderShortAddress,
      senderName: orderData.senderName,
      senderPhone: orderData.senderPhone,
      senderAddress: orderData.senderAddress,
      pickupDate: orderData.pickupDate,
      pickupTime: orderData.pickupTime,
      packages: estimate.packages, // Save all cartons!
      shipmentContent: orderData.shipmentContent,
      itemsCost: orderData.itemsCost,
      carrier: selectedCheckoutCarrier,
      price: finalPriceToCharge,
      couponCode: orderData.couponCode,
      discountAmount: orderData.discountAmount,
      weight: estimate.weight,
      length: estimate.length,
      width: estimate.width,
      height: estimate.height,
      volumetricWeight: estimate.volumetricWeight,
      ratedWeight: estimate.ratedWeight,
      unit: estimate.unit || 'cm',
      receiptImage: orderData.receiptImage,
      bankAccount: orderData.bankAccount,
      paymentMethod: orderData.paymentMethod,
      status: orderData.paymentMethod === 'wallet' ? 'confirmed' : 'pending',
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setIsCheckoutOpen(false);
    setLastCreatedOrder(newOrder);
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 font-sans text-slate-800 antialiased selection:bg-blue-150 selection:text-blue-800">
      {/* Universal header navigation */}
      <Header
        user={user}
        onLogout={handleLogout}
        onOpenAuth={() => setIsAuthOpen(true)}
        showAdminPanel={showAdminPanel}
        setShowAdminPanel={setShowAdminPanel}
        isDbConnected={isDbConnected}
        onOpenSyncDiagnostics={() => setIsSyncDiagnosticsOpen(true)}
        isFirestoreQuotaExceeded={isFirestoreQuotaExceeded}
      />

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {showAdminPanel && user?.isAdmin ? (
            /* ================= ADMIN CMS DASHBOARD MODE ================= */
            <motion.div
              key="admin-cms-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Back to Calculator banner hint */}
              <div className="flex items-center justify-between rounded-xl bg-indigo-50 p-4 border border-indigo-100" dir="rtl">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm font-sans font-bold">
                    i
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-indigo-900">أنت تتصفح لوحة التحكم والأسعار حالياً</h4>
                    <p className="text-[11px] text-indigo-700 leading-normal mt-0.5">
                      تعديلاتك هنا على أرامكس، فيدكس، أو دي إتش إل تنعكس فورياً ولحظياً على محرك الحساب ومقارنة الأوزان.
                    </p>
                  </div>
                </div>

                <button
                  id="header-back-calculator-btn"
                  onClick={() => setShowAdminPanel(false)}
                  className="rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 font-sans px-4 py-2 text-xs font-bold transition duration-200"
                >
                  العودة لحاسبة الأسعار
                </button>
              </div>

              {/* Admin Panel content */}
              <AdminPanel
                userAccounts={userAccounts}
                setUserAccounts={setUserAccounts}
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
                googleAnalyticsId={googleAnalyticsId}
                setGoogleAnalyticsId={setGoogleAnalyticsId}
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
                isWalletPaymentEnabled={isWalletPaymentEnabled}
                setIsWalletPaymentEnabled={setIsWalletPaymentEnabled}
                isMaintenanceModeEnabled={isMaintenanceModeEnabled}
                setIsMaintenanceModeEnabled={setIsMaintenanceModeEnabled}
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
                heroFeature1={heroFeature1}
                setHeroFeature1={setHeroFeature1}
                heroFeature2={heroFeature2}
                setHeroFeature2={setHeroFeature2}
                heroFeature3={heroFeature3}
                setHeroFeature3={setHeroFeature3}
                heroStat1Number={heroStat1Number}
                setHeroStat1Number={setHeroStat1Number}
                heroStat1Label={heroStat1Label}
                setHeroStat1Label={setHeroStat1Label}
                heroStat2Number={heroStat2Number}
                setHeroStat2Number={setHeroStat2Number}
                heroStat2Label={heroStat2Label}
                setHeroStat2Label={setHeroStat2Label}
                couponsList={couponsList}
                setCouponsList={setCouponsList}
                fetchOTORates={fetchOTORates}
                otoApiKey={otoApiKey}
                setOtoApiKey={setOtoApiKey}
                splNationalAddressApiKey={splNationalAddressApiKey}
                setSplNationalAddressApiKey={setSplNationalAddressApiKey}
                otoEnabled={otoEnabled}
                setOtoEnabled={setOtoEnabled}
                otoMarkupType={otoMarkupType}
                setOtoMarkupType={setOtoMarkupType}
                otoMarkupValue={otoMarkupValue}
                setOtoMarkupValue={setOtoMarkupValue}
              />
            </motion.div>
          ) : isMaintenanceModeEnabled && !user?.isAdmin ? (
            /* ================= MAINTENANCE MODE VIEW FOR GUESTS ================= */
            <motion.div
              key="maintenance-mode-panel"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="mx-auto max-w-2xl px-4 pt-10 pb-20 text-center"
              dir="rtl"
            >
              <div className="rounded-3xl border border-red-100 bg-white p-8 md:p-12 shadow-xl space-y-6">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-red-600 shadow-inner">
                  <AlertCircle className="h-10 w-10 animate-pulse" />
                </div>

                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                    ⚠️ عذرًا، المنصة تخضع للصيانة حاليًا
                  </span>
                  <h2 className="text-2xl font-black text-slate-900 leading-tight">بوابة شيب جيت (ShipGate) تحت الصيانة المؤقتة</h2>
                  <p className="text-sm text-slate-500 leading-relaxed max-w-md mx-auto">
                    نعمل حالياً على ترقية أنظمتنا، وتحسين خوادم الربط اللحظي لتوفير أفضل تجربة حساب للشحنات ومقارنة الأسعار. سنعود لاستقبال طرودكم قريباً جداً!
                  </p>
                </div>

                {/* Custom Interactive Progress Visualizer */}
                <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-2">
                    <span>جاهزية الأنظمة وترقية السيرفرات</span>
                    <span className="font-mono text-indigo-600">85% Completed</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                    <motion.div
                      initial={{ width: "0%" }}
                      animate={{ width: "85%" }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="h-full bg-indigo-600 rounded-full"
                    />
                  </div>
                </div>

                {/* Support Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      const cleanPhone = adminWhatsApp.replace(/[\s\+\-]/g, '');
                      const defaultMsg = 'مرحباً، أود الاستعلام بخصوص خدمة الشحن عبر بوابة شيب جيت';
                      window.open(`https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(defaultMsg)}`, '_blank', 'noreferrer,noopener');
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-6 py-3 text-xs transition shadow-sm cursor-pointer"
                  >
                    <PhoneCall className="h-4 w-4" />
                    <span>التواصل الفوري مع الدعم الفني</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsAuthOpen(true)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-extrabold px-6 py-3 text-xs transition shadow-sm cursor-pointer"
                  >
                    <UserIcon className="h-4 w-4 text-slate-500" />
                    <span>تسجيل دخول الإدارة (تعديل الأوضاع)</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            /* ================= CUSTOMER PORTAL MODE ================= */
            <motion.div
              key="customer-calculator-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              {/* Promotional Brochures Carousel & Ad Banner Card at the very top of Customer View */}
              {promoBannerActive && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="w-full text-right"
                  dir="rtl"
                >
                  <div className="relative overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl hover:shadow-2xl transition-all duration-350 p-1">
                    {/* Carousel slides container */}
                    <div className="relative h-[250px] sm:h-[280px] md:h-[320px] w-full overflow-hidden rounded-2xl bg-slate-950">
                      {[
                        {
                          img: "/src/assets/images/shipgate_promo_banner_1781288890720.jpg",
                          title: "بوابة ShipGate لتبسيط واستقرار عمليات الشحن الفوري 🚀",
                          subtitle: "احسب وزنك الحجمي تلقائياً وقارن بين أسعار كبرى شركات الشحن (أرامكس، فيدكس، دي إتش إل) بجانب واحد وبأسعار الموزعين الممتازة المخفضة.",
                          badge: "حاسبة المقارنة الذكية",
                          badgeBg: "bg-blue-600",
                          link: "#shipgate-portal-tabs"
                        },
                        {
                          img: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=1200&h=400",
                          title: "سرعة، موثوقية وبوليصة جاهزة خلال ساعة زمن فقط! ⏱️",
                          subtitle: "عقود شحن لوجستية مرنة مع جدولة مجانية للمناديب لاستلام طرودك من مقر سكنك أو عملك مباشرة دون أي عناء لحماية وتوفير وقتك بالكامل.",
                          badge: "عروض الحجز السريعة",
                          badgeBg: "bg-emerald-600",
                          link: "#shipgate-portal-tabs"
                        },
                        {
                          img: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=1200&h=400",
                          title: "شركاء النجاح تحت سقف واحد: أرامكس، فيدكس، دي إتش إل، سمسا، وفاستلو 🌍",
                          subtitle: "حلول تخديم متكاملة محلياً ودولياً للمتاجر الإلكترونية والأفراد المبتدئين مع خدمات التحقق السريعة ودعم فني متواصل عبر الواتساب.",
                          badge: "شبكة الشركاء المعتمدين",
                          badgeBg: "bg-amber-600",
                          link: "#shipgate-portal-tabs"
                        }
                      ].map((slide, idx) => (
                        <div
                          key={idx}
                          className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                            activeAdSlide === idx 
                              ? 'opacity-100 z-10 scale-100 pointer-events-auto' 
                              : 'opacity-0 z-0 scale-95 pointer-events-none'
                          }`}
                        >
                          <img
                            src={slide.img}
                            alt={slide.title}
                            className="h-full w-full object-cover opacity-60 brightness-75 rounded-2xl"
                            referrerPolicy="no-referrer"
                          />
                          {/* Elegant semi-transparent bottom overlay for perfect visual contrast */}
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-900/70 to-transparent p-6 sm:p-8 flex flex-col justify-end space-y-2 select-none">
                            <div className="flex items-center gap-2">
                              <span className={`${slide.badgeBg} text-white text-[10px] sm:text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-sm`}>
                                {slide.badge}
                              </span>
                              <span className="text-[10px] sm:text-xs text-white/70 font-semibold">
                                عرض ترويجي نشط {idx + 1}/3
                              </span>
                            </div>
                            <h3 className="text-sm sm:text-lg md:text-xl font-bold text-white tracking-tight drop-shadow-sm font-sans">
                              {slide.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-slate-200/90 leading-relaxed max-w-3xl font-sans font-light drop-shadow-sm">
                              {slide.subtitle}
                            </p>
                          </div>
                        </div>
                      ))}

                      {/* Manual Carousel Next/Prev Controls */}
                      <button
                        type="button"
                        onClick={() => setActiveAdSlide((prev) => (prev === 0 ? 2 : prev - 1))}
                        className="absolute left-4 top-1/2 -translate-y-1/2 z-20 h-9 w-9 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center transition border border-white/15 cursor-pointer backdrop-blur-xs select-none"
                        aria-label="Previous Brochure"
                      >
                        🪶
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveAdSlide((prev) => (prev + 1) % 3)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 z-20 h-9 w-9 bg-black/40 hover:bg-black/60 text-white rounded-full flex items-center justify-center transition border border-white/15 cursor-pointer backdrop-blur-xs select-none"
                        aria-label="Next Brochure"
                      >
                        ⚡
                      </button>

                      {/* Carousel Indicator Dots */}
                      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 select-none">
                        {[0, 1, 2].map((i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setActiveAdSlide(i)}
                            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                              activeAdSlide === i ? 'w-5 bg-white' : 'w-2 bg-white/40'
                            }`}
                          />
                        ))}
                      </div>

                      {/* Admin edit badge helper */}
                      {user?.isAdmin && (
                        <button
                          type="button"
                          onClick={() => setShowAdminPanel(true)}
                          className="absolute top-3 left-3 bg-slate-900/90 hover:bg-slate-900 text-white rounded-full px-3 py-1.5 text-[10px] font-black border border-white/10 flex items-center gap-1 transition select-none cursor-pointer z-20"
                        >
                          <span>إدارة بوابات البروشور والأسعار ⚙️</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Trusted Shipping Carrier Marks (دي اتش ال، فيدكس، أرامكس، سمسا، فاستلو) */}
              <div dir="rtl" className="bg-slate-50 border border-slate-200/60 p-5 rounded-3xl space-y-3.5 shadow-sm text-right">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse"></span>
                  <h3 className="text-xs font-black text-slate-800 tracking-wide font-sans">
                    الناقلون المعتمدون وشبكة الربط اللوجستي الفوري:
                  </h3>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-3.5 select-none text-center">
                  {/* DHL Logo */}
                  <div className="bg-white border border-slate-200/90 hover:border-[#ffcc00] p-3 rounded-2xl flex flex-col items-center justify-center h-20 transition duration-300 shadow-3xs group cursor-pointer">
                    <div className="text-xs font-black text-[#ffcc00] tracking-wider font-mono scale-105 group-hover:scale-110 transition duration-300">
                      DHL
                    </div>
                    <span className="text-[10px] font-black font-sans text-slate-500 mt-1">دي اتش ال إكسبريس</span>
                  </div>

                  {/* FedEx Logo */}
                  <div className="bg-white border border-slate-200/90 hover:border-[#4d148c] p-3 rounded-2xl flex flex-col items-center justify-center h-20 transition duration-300 shadow-3xs group cursor-pointer">
                    <div className="flex font-mono text-xs font-black tracking-tighter scale-105 group-hover:scale-110 transition duration-300">
                      <span className="text-[#4d148c]">Fed</span>
                      <span className="text-[#ff6600]">Ex</span>
                    </div>
                    <span className="text-[10px] font-black font-sans text-slate-500 mt-1">فيدكس للشحن الدولي</span>
                  </div>

                  {/* Aramex Logo */}
                  <div className="bg-white border border-slate-200/90 hover:border-[#eb1c24] p-3 rounded-2xl flex flex-col items-center justify-center h-20 transition duration-300 shadow-3xs group cursor-pointer">
                    <div className="text-xs font-black text-[#eb1c24] tracking-wider font-mono scale-105 group-hover:scale-110 transition duration-300">
                      aramex
                    </div>
                    <span className="text-[10px] font-black font-sans text-slate-500 mt-1">أرامكس الاقتصادي السلس</span>
                  </div>

                  {/* SMSA Express Logo */}
                  <div className="bg-white border border-slate-200/90 hover:border-[#0056b3] p-3 rounded-2xl flex flex-col items-center justify-center h-20 transition duration-300 shadow-3xs group cursor-pointer">
                    <div className="flex items-center gap-1 scale-105 group-hover:scale-110 transition duration-300">
                      <span className="text-xs font-black text-[#0056b3] font-mono">SMSA</span>
                      <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                    </div>
                    <span className="text-[10px] font-black font-sans text-slate-500 mt-1">سمسا إكسبريس</span>
                  </div>

                  {/* Fastlo Logo */}
                  <div className="bg-white border border-slate-200/90 hover:border-orange-600 p-3 rounded-2xl flex flex-col items-center justify-center h-20 transition duration-300 shadow-3xs group cursor-pointer col-span-2 md:col-span-1">
                    <div className="text-xs font-black text-orange-600 tracking-widest font-mono scale-105 group-hover:scale-110 transition duration-300">
                      FASTLO
                    </div>
                    <span className="text-[10px] font-black font-sans text-slate-500 mt-1">فاستلو شحن محلي سريع</span>
                  </div>
                </div>
              </div>

              {/* Hero Banner Grid section */}
              <div id="customer-hero-banner-section" className="relative overflow-hidden rounded-3xl bg-slate-900 border border-slate-800 text-white shadow-2xl shadow-slate-950/20" dir="rtl">
                {/* Visual highlights */}
                <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl"></div>
                <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl"></div>

                <div className="relative grid grid-cols-1 gap-8 p-8 md:grid-cols-2 md:p-12 items-center">
                  <div className="space-y-5">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-xs font-bold text-blue-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse"></span>
                      {heroBadgeText}
                    </span>

                    <h2 className="text-3xl font-extrabold leading-tight text-white md:text-4xl tracking-tight whitespace-pre-wrap">
                      {heroTitle}
                    </h2>
                    
                    <p className="text-slate-350 text-sm leading-relaxed max-w-lg whitespace-pre-wrap">
                      {heroDesc}
                    </p>

                    {/* Simple features tag horizontal list */}
                    <div className="flex flex-wrap gap-2 pt-2">
                      <div className="flex items-center gap-1 bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg text-xs text-slate-300">
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{heroFeature1}</span>
                      </div>
                      <div className="flex items-center gap-1 bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg text-xs text-slate-300">
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{heroFeature2}</span>
                      </div>
                      <div className="flex items-center gap-1 bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg text-xs text-slate-300">
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>{heroFeature3}</span>
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Side Element: Left column displays uploaded custom image or stats sidebar */}
                  {heroImage ? (
                    <div className="relative w-full h-64 md:h-80 overflow-hidden rounded-2xl border border-white/10 shadow-lg group">
                      <img 
                        src={heroImage} 
                        alt="بنية بوابة ومقر الشحن" 
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        referrerPolicy="no-referrer"
                      />
                      {user?.isAdmin && (
                        <button
                          type="button"
                          onClick={() => setShowAdminPanel(true)}
                          className="absolute bottom-3 left-3 bg-slate-900/80 hover:bg-slate-900 text-white rounded-full px-3 py-1.5 text-[10px] font-black border border-white/10 flex items-center gap-1 transition cursor-pointer"
                        >
                          ⚙️ تخصيص البانر وصورته
                        </button>
                      )}
                    </div>
                  ) : (
                    /* Real-time stats sidebar component mockup if no custom image configured */
                    <div className="bg-slate-950/60 border border-white/5 rounded-2xl p-6 space-y-4">
                      <div className="flex items-center justify-between border-b border-white/5 pb-3">
                        <span className="text-xs text-slate-400">مؤشرات تشغيلية فوريّة</span>
                        <span className="text-[10px] text-blue-400 font-mono tracking-widest uppercase">SHIPGATE STATS</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-white/5 rounded-xl p-3 text-center border border-white/5">
                          <div className="text-2xl font-black font-mono text-white">{heroStat1Number}</div>
                          <div className="text-[10px] text-slate-400 mt-1">{heroStat1Label}</div>
                        </div>

                        <div className="bg-white/5 rounded-xl p-3 text-center border border-white/5">
                          <div className="text-2xl font-black font-mono text-white">{heroStat2Number}</div>
                          <div className="text-[10px] text-slate-400 mt-1">{heroStat2Label}</div>
                        </div>
                      </div>

                      <div className="rounded-xl bg-blue-500/5 border border-blue-500/10 p-3 flex items-start gap-2.5">
                        <Compass className="h-4.5 w-4.5 text-blue-400 shrink-0 mt-0.5" />
                        <div>
                          <div className="text-xs font-bold text-white">الوزن الأكبر لحجم الشحنة</div>
                          <div className="text-[10px] text-slate-400 leading-normal mt-0.5">
                            تُقاس البضائع بالثقة، شركات النقل تقيد السعر بالوزن الفعلي أو الحجمي للطرود أيهما أعلى سعة.
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Premium Interactive Portal Tabs Dashboard */}
              <div id="shipgate-portal-tabs" dir="rtl" className="w-full space-y-6 my-8">
                {/* LARGE HERO CARDS: International vs Domestic */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Option 1: International Shipping - Large Card */}
                  <button
                    type="button"
                    id="tab-calculator-nav-btn"
                    onClick={() => setCurrentTab('calculator')}
                    className={`relative overflow-hidden flex flex-col justify-between p-8 sm:p-10 min-h-[260px] rounded-[32px] text-right transition-all duration-300 select-none cursor-pointer border group transform hover:scale-[1.01] active:scale-98 ${
                      currentTab === 'calculator'
                        ? 'bg-gradient-to-br from-[#122b54] via-[#1a365d] to-[#0b0f19] text-white ring-4 ring-blue-500/30 border-transparent shadow-2xl shadow-blue-900/35'
                        : 'bg-white hover:bg-slate-50/90 text-slate-800 hover:text-slate-900 border-slate-100 hover:border-blue-300/80 shadow-md'
                    }`}
                  >
                    {/* Background glow styling */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl -mr-12 -mt-12 group-hover:scale-125 transition-transform duration-500" />
                    
                    <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6 w-full text-center sm:text-right">
                      {/* Enriched Icon Container */}
                      <div className={`p-5 rounded-3xl transition-all duration-300 flex items-center justify-center shrink-0 shadow-lg ${
                        currentTab === 'calculator' 
                          ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white ring-4 ring-blue-450/40 shadow-blue-500/30 font-bold' 
                          : 'bg-blue-50 text-blue-700 group-hover:bg-blue-100 group-hover:text-blue-800'
                      }`}>
                        <Globe className="h-10 w-10 md:h-12 md:w-12 animate-pulse" />
                      </div>
                      
                      <div className="flex flex-col">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <span className="text-xl md:text-2xl font-black tracking-tight leading-tight">
                            الشحن الدولي ومقارنة الأسعار
                          </span>
                          <span className={`text-[10px] sm:text-xs font-black px-2.5 py-0.5 rounded-full ${
                            currentTab === 'calculator' ? 'bg-blue-400/20 text-blue-200' : 'bg-blue-100 text-blue-800'
                          }`}>دولي 🌍</span>
                        </div>
                        <p className={`text-xs md:text-sm mt-3 leading-relaxed max-w-prose ${
                          currentTab === 'calculator' ? 'text-blue-100/90' : 'text-slate-400'
                        }`}>
                          حساب ومقارنة أسعار الشحن فوريّاً من مدن ومحافظات المملكة العربية السعودية إلى أكثر من 220 وجهة حول العالم. قارن فوريّا واحجز بأفضل العروض.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2 justify-center sm:justify-start">
                          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                            currentTab === 'calculator' ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>✓ Aramex</span>
                          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                            currentTab === 'calculator' ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>✓ DHL Express</span>
                          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                            currentTab === 'calculator' ? 'bg-white/10 text-white' : 'bg-slate-100 text-slate-600'
                          }`}>✓ SMSA Express</span>
                        </div>
                      </div>
                    </div>

                    <div className="w-full mt-6 flex justify-center sm:justify-end items-center relative z-10">
                      <div className={`text-xs sm:text-sm font-black px-5 py-2.5 rounded-2xl flex items-center gap-1.5 transition-all ${
                        currentTab === 'calculator' 
                          ? 'bg-white/15 text-white shadow-inner border border-white/10' 
                          : 'bg-slate-100 text-slate-700 group-hover:bg-blue-50 group-hover:text-blue-700 border border-transparent'
                      }`}>
                        <span>افتح حاسبة الشحن الدولي والأسعار</span>
                        <ChevronRight className="h-4 w-4 rotate-180" />
                      </div>
                    </div>
                  </button>

                  {/* Option 2: Domestic Shipping - Large Card */}
                  <button
                    type="button"
                    id="tab-local-shipping-nav-btn"
                    onClick={() => setCurrentTab('local-shipping')}
                    className={`relative overflow-hidden flex flex-col justify-between p-8 sm:p-10 min-h-[260px] rounded-[32px] text-right transition-all duration-300 select-none cursor-pointer border group transform hover:scale-[1.01] active:scale-98 ${
                      currentTab === 'local-shipping'
                        ? 'bg-gradient-to-br from-[#0b3c2e] via-[#054034] to-[#011e15] text-white ring-4 ring-emerald-500/30 border-transparent shadow-2xl shadow-emerald-950/35'
                        : 'bg-white hover:bg-slate-50/90 text-slate-800 hover:text-slate-900 border-slate-100 hover:border-emerald-300/80 shadow-md'
                    }`}
                  >
                    {/* Background glow styling */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl -mr-12 -mt-12 group-hover:scale-125 transition-transform duration-500" />
                    
                    <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-6 w-full text-center sm:text-right">
                      {/* Enriched Icon Container */}
                      <div className={`p-5 rounded-3xl transition-all duration-300 flex items-center justify-center shrink-0 shadow-lg relative ${
                        currentTab === 'local-shipping' 
                          ? 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white ring-4 ring-emerald-450/40 shadow-emerald-500/30' 
                          : 'bg-emerald-50 text-emerald-700 group-hover:bg-emerald-100 group-hover:text-emerald-800'
                      }`}>
                        <Truck className="h-10 w-10 md:h-12 md:w-12" />
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-500 animate-ping opacity-75"></span>
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-red-600 border border-white"></span>
                      </div>
                      
                      <div className="flex flex-col">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                          <span className="text-xl md:text-2xl font-black tracking-tight leading-tight">
                            الشحن الداخلي لمدن المملكة
                          </span>
                          <span className={`text-[10px] sm:text-xs font-black px-2.5 py-0.5 rounded-full ${
                            currentTab === 'local-shipping' ? 'bg-emerald-400/20 text-emerald-250' : 'bg-emerald-100 text-emerald-850'
                          }`}>شحن محلي مخصص 🇸🇦</span>
                        </div>
                        <p className={`text-xs md:text-sm mt-3 leading-relaxed max-w-prose ${
                          currentTab === 'local-shipping' ? 'text-emerald-100/90' : 'text-slate-400'
                        }`}>
                          أبسط الطرق لشحن أغراضك والبيع لعملائك في أي مكان بالمملكة العربية السعودية بأسعار مخفضة للغاية تدعم الدفع عند الاستلام واستلام من الباب للباب.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2 justify-center sm:justify-start">
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                            currentTab === 'local-shipping' ? 'bg-white/10 text-emerald-200' : 'bg-emerald-50 text-emerald-700'
                          }`}>أسعار تبدأ من 25 ريال شامل الضريبة 🪙</span>
                        </div>
                      </div>
                    </div>

                    <div className="w-full mt-6 flex justify-center sm:justify-end items-center relative z-10">
                      <div className={`text-xs sm:text-sm font-black px-5 py-2.5 rounded-2xl flex items-center gap-1.5 transition-all ${
                        currentTab === 'local-shipping' 
                          ? 'bg-white/15 text-white shadow-inner border border-white/10' 
                          : 'bg-slate-100 text-slate-700 group-hover:bg-emerald-50 group-hover:text-emerald-700 border border-transparent'
                      }`}>
                        <span>قم بحساب الشحن الداخلي والتوصيل</span>
                        <ChevronRight className="h-4 w-4 rotate-180" />
                      </div>
                    </div>
                  </button>
                </div>

                {/* ROW 2: MY PORTAL ("حسابي") UNDER THEM HORIZONTALLY (بشكل عرضي) */}
                <div className="w-full">
                  <button
                    type="button"
                    id="tab-my-portal-nav-btn"
                    onClick={() => setCurrentTab('my-portal')}
                    className={`w-full relative overflow-hidden flex flex-col md:flex-row items-center justify-between p-6 px-8 rounded-3xl text-right transition-all duration-300 select-none cursor-pointer border group transform hover:scale-[1.005] active:scale-[0.995] ${
                      currentTab === 'my-portal'
                        ? 'bg-gradient-to-r from-slate-900 via-indigo-950 to-indigo-900 text-white ring-4 ring-indigo-500/20 border-transparent shadow-xl'
                        : 'bg-white hover:bg-slate-50 text-[#163a6e] hover:text-blue-950 border-slate-100 hover:border-indigo-300 shadow-sm'
                    }`}
                  >
                    {/* Subtle indigo pattern background */}
                    <div className="absolute left-0 top-0 bottom-0 w-32 bg-indigo-500/5 rounded-r-3xl blur-2xl" />

                    <div className="flex flex-col md:flex-row items-center gap-5 relative z-10 w-full md:w-auto text-center md:text-right">
                      {/* Highlighted Account Icon badge */}
                      <div className={`p-4 rounded-2xl transition-all duration-300 flex items-center justify-center shrink-0 ${
                        currentTab === 'my-portal' 
                          ? 'bg-indigo-650/55 text-indigo-250 shadow-md' 
                          : 'bg-indigo-50 text-indigo-700 group-hover:bg-indigo-100'
                      }`}>
                        <UserIcon className="h-7 w-7" />
                      </div>
                      
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2 justify-center md:justify-start">
                          <span className="text-base sm:text-lg font-black tracking-tight font-sans">💼 لوحة تحكم حساب العميل</span>
                          {user ? (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-500 text-white animate-bounce">
                              متصل بالبوابة ⚡
                            </span>
                          ) : (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              بحاجة لتسجيل دخول
                            </span>
                          )}
                        </div>
                        
                        {user ? (
                          <p className={`text-xs sm:text-sm mt-1 leading-snug font-black ${
                            currentTab === 'my-portal' ? 'text-indigo-200' : 'text-slate-500'
                          }`}>
                            مرحباً بك، <span className="text-amber-500 font-bold">{user.fullName || user.email}</span> 👋 | يمكنك متابعة طلبياتك الجارية، استعراض كشف الحساب، ورصيدك الحالي: <span className="bg-emerald-550 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-bold text-xs">{user.walletBalance || 0} ريال</span>
                          </p>
                        ) : (
                          <p className={`text-xs mt-1 leading-snug ${
                            currentTab === 'my-portal' ? 'text-indigo-250' : 'text-slate-400'
                          }`}>
                            استعرض كشف طلبياتك، عروضك السابقة، إدارة عناوينه وشحناتك، وتابع تفاصيل المدفوعات والمسودات بمرونة تامة.
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="mt-4 md:mt-0 relative z-10 w-full md:w-auto">
                      <span className={`text-xs sm:text-sm font-black px-6 py-3 rounded-2xl flex items-center justify-center gap-1.5 transition-all ${
                        currentTab === 'my-portal' 
                          ? 'bg-white/10 text-white shadow-inner border border-white/5' 
                          : 'bg-[#163a6e] text-white hover:bg-[#0f2a52]'
                      }`}>
                        <span>{user ? 'اضغط لدخول حسابي' : 'تسجيل الدخول / فتح الحساب'}</span>
                        <ChevronRight className="h-4 w-4 rotate-180" />
                      </span>
                    </div>
                  </button>
                </div>

                {/* AUXILIARY INFORMATION SEGMENT (compact, beautifully padded, horizontal secondary bar) */}
                <div className="flex flex-wrap items-center justify-center gap-1.5 p-2 bg-slate-50 rounded-2xl border border-slate-100/90 text-right">
                  <button
                    type="button"
                    id="tab-how-it-works-nav-btn"
                    onClick={() => setCurrentTab('how-it-works')}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition-all duration-200 select-none cursor-pointer ${
                      currentTab === 'how-it-works'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-xs'
                    }`}
                  >
                    <Compass className="h-4 w-4" />
                    <span>كيف نعمل؟</span>
                  </button>

                  <div className="h-4 w-px bg-slate-200" />

                  <button
                    type="button"
                    id="tab-about-nav-btn"
                    onClick={() => setCurrentTab('about')}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition-all duration-200 select-none cursor-pointer ${
                      currentTab === 'about'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-xs'
                    }`}
                  >
                    <Info className="h-4 w-4" />
                    <span>شيب جيت ورؤيتها</span>
                  </button>

                  <div className="h-4 w-px bg-slate-200" />

                  <button
                    type="button"
                    id="tab-faq-nav-btn"
                    onClick={() => setCurrentTab('faq')}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition-all duration-200 select-none cursor-pointer ${
                      currentTab === 'faq'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-xs'
                    }`}
                  >
                    <HelpCircle className="h-4 w-4" />
                    <span>الأسئلة الشائعة</span>
                  </button>

                  <div className="h-4 w-px bg-slate-200" />

                  <button
                    type="button"
                    id="tab-contact-nav-btn"
                    onClick={() => setCurrentTab('contact')}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black transition-all duration-200 select-none cursor-pointer ${
                      currentTab === 'contact'
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900 hover:shadow-xs'
                    }`}
                  >
                    <MessageSquare className="h-4 w-4" />
                    <span>اتصل بنا</span>
                  </button>
                </div>
              </div>

              {currentTab === 'calculator' && (
                <motion.div
                  key="tab-calculator-view"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-8 w-full flex flex-col"
                >
                  {/* Customer Orders Tracking Section */}
              {user && orders.filter(o => o.userEmail === user.email).length > 0 && (
                <div className="rounded-3xl border border-slate-150 bg-white p-6 shadow-sm space-y-4" dir="rtl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-2">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                        <History className="h-4.5 w-4.5 animate-pulse" />
                      </div>
                      <div>
                        <h4 className="text-sm font-black text-slate-800">طلبات الشحن وبوليصات التأكيد لحسابك</h4>
                        <p className="text-[11px] text-slate-400 leading-none">تتبع حالة تأكيد الحوالات البنكية وتحميل البوليصات الجاهزة لطرودك.</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 bg-slate-50 border border-slate-150 px-2 py-1 rounded max-w-fit self-start sm:self-auto leading-none">
                      مجموع طلبات الحجز الفوري: {orders.filter(o => o.userEmail === user.email).length}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 font-sans">
                    {orders.filter(o => o.userEmail === user.email).map((order) => (
                      <div key={order.id} className="rounded-xl border border-slate-205 p-4 bg-slate-50/20 hover:bg-slate-50/50 transition">
                        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 mb-2 select-none">
                          <span className="font-mono text-xs font-bold text-blue-900">{order.id}</span>
                          <span className={`rounded-md px-2 py-0.5 text-[9px] font-black uppercase inline-block leading-none ${
                            order.carrier === 'aramex'
                              ? 'bg-red-50 text-red-700 border border-red-100'
                              : order.carrier === 'fedex'
                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-150'
                              : 'bg-amber-50 text-amber-750 border border-amber-200'
                          }`}>
                            {order.carrier}
                          </span>
                        </div>

                        <div className="space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-450 text-[11px]">المستلم:</span>
                            <span className="font-extrabold text-slate-700 truncate max-w-[130px]" title={order.recipientName}>{order.recipientName}</span>
                          </div>

                          {order.senderShortAddress && (
                            <div className="flex items-center justify-between">
                              <span className="text-slate-400 text-[11px]">مختصر المرسل (🇸🇦):</span>
                              <span className="font-mono font-bold text-indigo-800 bg-indigo-50 px-1 rounded border border-indigo-100">{order.senderShortAddress}</span>
                            </div>
                          )}

                          {order.recipientShortAddress && (
                            <div className="flex items-center justify-between">
                              <span className="text-slate-400 text-[11px]">مختصر المستلم (🇸🇦):</span>
                              <span className="font-mono font-bold text-sky-800 bg-sky-50 px-1 rounded border border-sky-100">{order.recipientShortAddress}</span>
                            </div>
                          )}

                          {order.pickupDate && (
                            <div className="flex items-center justify-between">
                              <span className="text-slate-400 text-[11px]">موعد البيكاب (🚚):</span>
                              <span className="font-bold text-indigo-800 bg-indigo-50/50 px-1 rounded">{order.pickupDate} {order.pickupTime && `(${order.pickupTime})`}</span>
                            </div>
                          )}
                          
                          <div className="flex items-center justify-between">
                            <span className="text-slate-450 text-[11px]">الوزن الدقيق:</span>
                            <span className="font-mono font-semibold text-slate-650 bg-white border border-slate-100 px-1 rounded">
                              {order.weight} كجم {order.packages && order.packages.length > 1 ? `(${order.packages.length} كرتون)` : `(${order.length}×${order.width}×${order.height} {order.unit})`}
                            </span>
                          </div>

                          {order.packages && order.packages.length > 1 && (
                            <div className="border-t border-slate-100/50 pt-1 mt-1 font-mono text-[9px] text-slate-500 space-y-0.5">
                              {order.packages.map((pkg, idx) => (
                                <div key={pkg.id} className="flex justify-between">
                                  <span>كرتون رقم {idx+1}:</span>
                                  <span>{pkg.weight} كجم ({pkg.length}×{pkg.width}×{pkg.height} {order.unit})</span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center justify-between">
                            <span className="text-slate-455 text-[11px]">قيمة الفاتورة:</span>
                            <span className="font-mono font-black text-[#163A6E] bg-blue-50/30 px-1 rounded">{order.price} ر.س</span>
                          </div>

                          {order.shipmentContent && (
                            <div className="flex items-center justify-between">
                              <span className="text-slate-450 text-[11px]">📋 محتوى الشحنة:</span>
                              <span className="font-bold text-slate-700 truncate max-w-[150px]" title={order.shipmentContent}>{order.shipmentContent}</span>
                            </div>
                          )}

                          {order.itemsCost !== undefined && order.itemsCost !== null && (
                            <div className="flex items-center justify-between">
                              <span className="text-slate-450 text-[11px]">💰 قيمة الأغراض:</span>
                              <span className="font-mono font-semibold text-slate-750 bg-slate-100 px-1 rounded">{order.itemsCost} ر.س</span>
                            </div>
                          )}

                          <div className="flex items-center justify-between border-t border-slate-100 pt-2 mt-2 leading-none">
                            <span className="text-slate-450 text-[11px]">حالة الطلب والحوالة:</span>
                            {order.status === 'confirmed' ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-emerald-700 border border-emerald-100 bg-emerald-50 rounded px-1.5 py-0.5">
                                <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                <span>تم التأكيد وإصدار البوليصة</span>
                              </span>
                            ) : order.status === 'cancelled' ? (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-red-700 border border-red-150 bg-red-50 rounded px-1.5 py-0.5">
                                <XCircle className="h-3 w-3 text-red-650" />
                                <span>الطلب ملغي ومرفوض</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-amber-700 border border-amber-100 bg-amber-50 rounded px-1.5 py-0.5 animate-pulse">
                                <Clock className="h-3 w-3 text-amber-600" />
                                <span>جاري التدقيق البنكي</span>
                              </span>
                            )}
                          </div>

                          {order.status === 'confirmed' && order.waybillNumber && (
                            <div className="mt-2.5 p-2 bg-slate-900 text-white rounded-lg border border-slate-850 space-y-1">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="text-slate-350 font-bold shrink-0 text-[10px]">رقم البوليصة:</span>
                                <span className="font-mono font-black text-emerald-400 select-all tracking-wide">{order.waybillNumber}</span>
                              </div>
                              {order.waybillFile && (
                                <button
                                  type="button"
                                  onClick={() => setLightboxImgUrl(order.waybillFile || null)}
                                  className="w-full text-center text-[10px] text-blue-300 hover:text-white transition hover:underline pt-1.5 border-t border-white/5 font-extrabold block"
                                >
                                  معاينة مستند البوليصة (أيقونة)
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Main Interactive Calculation Columns Grid */}
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-5 items-start">
                {/* Inputs area Left-side (3 columns width) */}
                <div className="col-span-1 lg:col-span-3 space-y-6">
                  {/* Dynamic Arabic Calculator Form inputs */}
                  <ShippingForm onCalculate={setEstimate} />

                  {/* Interactive Quick Advice / Help Box */}
                  <div className="rounded-2xl border border-blue-50 bg-blue-50/10 p-5 flex gap-4 items-start" dir="rtl">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 shrink-0">
                      <HelpCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800">كيف تؤثر أبعاد العلبة على الفاتورة النهائية؟</h4>
                      <p className="text-xs text-slate-500 leading-relaxed mt-1">
                        إذا قمت بشحن وسادة تزن 1 كجم ولكن في كرتونة حجمها <code className="bg-slate-100 px-1 py-0.5 rounded text-blue-600 font-mono">50x50x50</code> سم، فسيصبح وزنها الحجمي المحسوب <strong className="text-slate-800 font-mono">25 كجم</strong>! وبالتالي ستتم محاسبتك على سعر 25 كجم بدلاً من 1 كجم. احرص دائماً على تقليص الفراغات وحجم الطرود.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Outputs Live Calculation side (2 columns weight) */}
                <div className="col-span-1 lg:col-span-2 rounded-2xl border border-slate-100 bg-slate-50/50 p-1">
                  {/* Visual design representation of the box dimensions */}
                  <div id="shipgate-package-preview-wrapper" className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm mb-4" dir="rtl">
                    <div className="flex justify-between items-center mb-3">
                      <h4 id="shipgate-package-title" className="text-xs font-bold text-slate-700">مخطط أبعاد الطرد الحالي</h4>
                      <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-bold">
                        {estimate.unit === 'inch' ? 'بوصة' : 'سم'}
                      </span>
                    </div>
                    
                    {(() => {
                      const lVal = parseFloat(String(estimate.length)) || 10;
                      const wVal = parseFloat(String(estimate.width)) || 10;
                      const hVal = parseFloat(String(estimate.height)) || 10;
                      const unit = estimate.unit === 'inch' ? 'إنش' : 'سم';

                      // Dynamic visual scaling factors for a much bigger, grander, and gorgeous box representation
                      const scale = 3.2;
                      const L = Math.min(200, Math.max(90, lVal * scale));
                      const W = Math.min(200, Math.max(90, wVal * scale));
                      const H = Math.min(160, Math.max(70, hVal * scale));

                      // Isometric anchor center points in 560x380 Canvas Space to maximize screen usage
                      const cx = 280;
                      const cy = 200;

                      // Isometric points calculations
                      // Bottom points
                      const x0 = cx;
                      const y0 = cy + H/2; // Bottom front

                      const x1 = cx - L;
                      const y1 = cy + H/2 - L * 0.35; // Bottom left

                      const x2 = cx + W;
                      const y2 = cy + H/2 - W * 0.35; // Bottom right

                      const x_b_back = cx - L + W;
                      const y_b_back = cy + H/2 - L * 0.35 - W * 0.35; // Bottom back

                      // Top points
                      const x3 = cx;
                      const y3 = cy - H/2; // Top front

                      const x4 = cx - L;
                      const y4 = cy - H/2 - L * 0.35; // Top left

                      const x5 = cx + W;
                      const y5 = cy - H/2 - W * 0.35; // Top right

                      const x6 = cx - L + W;
                      const y6 = cy - H/2 - L * 0.35 - W * 0.35; // Top back

                      // Guidelines positions (offsets for labels readability)
                      const lenGuideYOffset = 30;
                      const widGuideYOffset = 30;
                      const hgtGuideXOffset = 30;

                      // Soft Ground Shadow scaling
                      const shadowWidth = Math.min(380, Math.max(160, (L + W) * 1.3));
                      const shadowHeight = Math.min(115, Math.max(50, (L + W) * 0.45));

                      return (
                        <div id="shipgate-cardboard-box-view" className="relative w-full bg-[#f8fafc] rounded-2xl border border-slate-200/80 p-5 flex flex-col items-center justify-center overflow-hidden transition-all duration-300">
                          {/* Main Dynamic Vector SVG - Professional Schematic Edition */}
                          <svg viewBox="0 0 560 380" className="w-full max-w-[530px] h-auto drop-shadow-sm select-none transition-all duration-300">
                            <defs>
                              {/* Arrow Markers for Measurement Guidelines */}
                              <marker id="arrow-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e40af" />
                              </marker>
                              <marker id="arrow-emerald" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                <path d="M 0 1 L 10 5 L 0 9 z" fill="#065f46" />
                              </marker>
                              <marker id="arrow-indigo" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                                <path d="M 0 1 L 10 5 L 0 9 z" fill="#3730a3" />
                              </marker>
                              
                              {/* Premium Carton Industrial Textures */}
                              <linearGradient id="lid-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#f59e0b" />
                                <stop offset="60%" stopColor="#d97706" />
                                <stop offset="100%" stopColor="#b45309" />
                              </linearGradient>
                              <linearGradient id="left-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                                <stop offset="0%" stopColor="#b45309" />
                                <stop offset="100%" stopColor="#78350f" />
                              </linearGradient>
                              <linearGradient id="right-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#d97706" />
                                <stop offset="100%" stopColor="#92400e" />
                              </linearGradient>
                              
                              {/* Soft Shadow for technical blueprint feel */}
                              <radialGradient id="shadow-grad" cx="50%" cy="50%" r="50%">
                                <stop offset="0%" stopColor="rgba(15,23,42,0.18)" />
                                <stop offset="100%" stopColor="rgba(15,23,42,0)" />
                              </radialGradient>
                            </defs>

                            {/* 1. Realistic Dynamic Ground radial shadow */}
                            <ellipse 
                              cx={cx} 
                              cy={cy + H/2 + 2} 
                              rx={shadowWidth / 2} 
                              ry={shadowHeight / 2} 
                              fill="url(#shadow-grad)" 
                            />

                            {/* Grid floor lines for architectural/engineering look */}
                            <g opacity="0.3" stroke="#cbd5e1" strokeWidth="1">
                              <line x1={cx - 150} y1={cy + H/2 + 10} x2={cx + 150} y2={cy + H/2 + 10} />
                              <line x1={cx - 120} y1={cy + H/2 + 20} x2={cx + 120} y2={cy + H/2 + 20} />
                              <line x1={cx - 180} y1={cy + H/2} x2={cx + 180} y2={cy + H/2} />
                            </g>

                            {/* 2. LEFT FACE (Length × Height) */}
                            <polygon 
                              points={`${x1},${y1} ${x0},${y0} ${x3},${y3} ${x4},${y4}`} 
                              fill="url(#left-grad)"
                              stroke="#5c2d0c"
                              strokeWidth="2"
                              strokeLinejoin="round"
                            />

                            {/* 3. RIGHT FACE (Width × Height) */}
                            <polygon 
                              points={`${x0},${y0} ${x2},${y2} ${x5},${y5} ${x3},${y3}`} 
                              fill="url(#right-grad)"
                              stroke="#5c2d0c"
                              strokeWidth="2"
                              strokeLinejoin="round"
                            />

                            {/* 4. TOP LID FACE (Length × Width) */}
                            <polygon 
                              points={`${x4},${y4} ${x3},${y3} ${x5},${y5} ${x6},${y6}`} 
                              fill="url(#lid-grad)"
                              stroke="#5c2d0c"
                              strokeWidth="2"
                              strokeLinejoin="round"
                            />

                            {/* Industrial Joint Seam Lines */}
                            <line x1={(x4+x3)/2} y1={(y4+y3)/2} x2={(x6+x5)/2} y2={(y6+y5)/2} stroke="#451a03" strokeWidth="1.5" />
                            <line x1={(x4+x6)/2} y1={(y4+y6)/2} x2={(x3+x5)/2} y2={(y3+y5)/2} stroke="#451a03" strokeWidth="1.5" />

                            {/* Industrial Packaging Sealing Tape (Heavy Duty Brown/Transparent effect) */}
                            <polygon 
                              points={`${(x4+x3)/2 - 12},${(y4+y3)/2 - 2} ${(x4+x3)/2 + 12},${(y4+y3)/2 + 2} ${(x6+x5)/2 + 12},${(y6+y5)/2 + 2} ${(x6+x5)/2 - 12},${(y6+y5)/2 - 2}`}
                              fill="#78350f" 
                              opacity="0.9"
                              stroke="#451a03"
                              strokeWidth="0.8"
                            />

                            {/* Official-looking Industrial Cargo shipping label on the right side */}
                            <g transform={`translate(${x0 + W * 0.25}, ${y3 + H * 0.35}) skewY(-16.5)`} className="font-sans">
                              {/* Label Paper white badge */}
                              <rect x="0" y="0" width="46" height="32" rx="2" fill="#ffffff" stroke="#78350f" strokeWidth="1" shadow="sm" opacity="0.95" />
                              
                              {/* Tiny QR Code / Barcode visualization inside label */}
                              <rect x="4" y="4" width="8" height="8" fill="#1e293b" />
                              <rect x="5" y="5" width="2" height="2" fill="#ffffff" />
                              <rect x="9" y="9" width="2" height="2" fill="#ffffff" />

                              {/* Tiny shipping text details mockups */}
                              <line x1="16" y1="5" x2="42" y2="5" stroke="#475569" strokeWidth="1.5" />
                              <line x1="16" y1="9" x2="36" y2="9" stroke="#475569" strokeWidth="1" />
                              <line x1="16" y1="13" x2="40" y2="13" stroke="#475569" strokeWidth="1" />

                              {/* Realistic barcode lines at the bottom of the label */}
                              <line x1="4" y1="18" x2="4" y2="28" stroke="#1e293b" strokeWidth="1.5" />
                              <line x1="7" y1="18" x2="7" y2="28" stroke="#1e293b" strokeWidth="0.5" />
                              <line x1="9" y1="18" x2="9" y2="28" stroke="#1e293b" strokeWidth="1.8" />
                              <line x1="12" y1="18" x2="12" y2="28" stroke="#1e293b" strokeWidth="0.5" />
                              <line x1="14" y1="18" x2="14" y2="28" stroke="#1e293b" strokeWidth="1.8" />
                              <line x1="17" y1="18" x2="17" y2="28" stroke="#1e293b" strokeWidth="0.8" />
                              <line x1="19" y1="18" x2="19" y2="28" stroke="#1e293b" strokeWidth="1.2" />
                              <line x1="22" y1="18" x2="22" y2="28" stroke="#1e293b" strokeWidth="0.5" />
                              <line x1="24" y1="18" x2="24" y2="28" stroke="#1e293b" strokeWidth="2.2" />
                              <line x1="28" y1="18" x2="28" y2="28" stroke="#1e293b" strokeWidth="0.8" />
                              <line x1="31" y1="18" x2="31" y2="28" stroke="#1e293b" strokeWidth="1.5" />
                              <line x1="34" y1="18" x2="34" y2="28" stroke="#1e293b" strokeWidth="0.5" />
                              <line x1="37" y1="18" x2="37" y2="28" stroke="#1e293b" strokeWidth="1" />
                              <line x1="40" y1="18" x2="40" y2="28" stroke="#1e293b" strokeWidth="1.5" />
                            </g>

                            {/* FRAGILE glass icon stamp on left side */}
                            <g transform={`translate(${x1 + L * 0.3}, ${y4 + H * 0.45}) skewY(18.5)`} opacity="0.75" fill="none" stroke="#78350f" strokeWidth="1.2">
                              {/* Fragile Glass Outline */}
                              <path d="M4,1 L12,1 L12,8 Q12,12 8,12 Q4,12 4,8 Z" />
                              <line x1="8" y1="12" x2="8" y2="15" strokeWidth="1.5" />
                              <line x1="5" y1="15" x2="11" y2="15" strokeWidth="1.5" />
                              {/* Crack line */}
                              <path d="M8,1 L6,5 L9,6 L7,9" />
                            </g>

                            {/* UPWARD direction arrows stamp on left side */}
                            <g transform={`translate(${x1 + L * 0.55}, ${y4 + H * 0.42}) skewY(18.5)`} opacity="0.7" fill="none" stroke="#78350f" strokeWidth="1">
                              <rect x="0" y="0" width="14" height="15" rx="1" />
                              <path d="M7,12 L7,4 M7,4 L4,7 M7,4 L10,7" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                              <line x1="3" y1="12" x2="11" y2="12" strokeWidth="1.3" />
                            </g>

                            {/* 5. MEASUREMENT GUIDE LINES & DIMENSIONS MAP with high precision */}
                            
                            {/* HEIGHT Guideline (الارتفاع) */}
                            <line 
                              x1={x2 + hgtGuideXOffset} 
                              y1={y2} 
                              x2={x5 + hgtGuideXOffset} 
                              y2={y5} 
                              stroke="#4338ca" 
                              strokeWidth="1.5" 
                              strokeDasharray="4 2.5"
                              markerStart="url(#arrow-indigo)"
                              markerEnd="url(#arrow-indigo)"
                            />

                            {/* LENGTH Guideline (الطول) */}
                            <line 
                              x1={x1 - lenGuideYOffset * 0.6} 
                              y1={y1 + lenGuideYOffset * 0.5} 
                              x2={x0 - lenGuideYOffset * 0.6} 
                              y2={y0 + lenGuideYOffset * 0.5} 
                              stroke="#1d40af" 
                              strokeWidth="1.5" 
                              strokeDasharray="4 2.5"
                              markerStart="url(#arrow-blue)"
                              markerEnd="url(#arrow-blue)"
                            />

                            {/* WIDTH Guideline (العرض) */}
                            <line 
                              x1={x0 + widGuideYOffset * 0.6} 
                              y1={y0 + widGuideYOffset * 0.5} 
                              x2={x2 + widGuideYOffset * 0.6} 
                              y2={y2 + widGuideYOffset * 0.5} 
                              stroke="#065f46" 
                              strokeWidth="1.5" 
                              strokeDasharray="4 2.5"
                              markerStart="url(#arrow-emerald)"
                              markerEnd="url(#arrow-emerald)"
                            />

                            {/* 6. VECTOR TEXT LABELS inside professional CSS-like boxes inside SVG */}
                            
                            {/* Length label box */}
                            <g>
                              <rect 
                                x={(x1 + x0)/2 - 36} 
                                y={(y1 + y0)/2 + lenGuideYOffset} 
                                width="72" 
                                height="17" 
                                rx="4.5" 
                                fill="#1e3a8a" 
                              />
                              <text 
                                x={(x1 + x0)/2} 
                                y={(y1 + y0)/2 + lenGuideYOffset + 11.5} 
                                fill="#ffffff" 
                                fontSize="9" 
                                fontWeight="800" 
                                textAnchor="middle"
                                fontFamily="system-ui, sans-serif"
                              >
                                الطول: {lVal} {unit}
                              </text>
                            </g>

                            {/* Width label box */}
                            <g>
                              <rect 
                                x={(x0 + x2)/2 - 36} 
                                y={(y0 + y2)/2 + widGuideYOffset} 
                                width="72" 
                                height="17" 
                                rx="4.5" 
                                fill="#064e3b" 
                              />
                              <text 
                                x={(x0 + x2)/2} 
                                y={(y0 + y2)/2 + widGuideYOffset + 11.5} 
                                fill="#ffffff" 
                                fontSize="9" 
                                fontWeight="800" 
                                textAnchor="middle"
                                fontFamily="system-ui, sans-serif"
                              >
                                العرض: {wVal} {unit}
                              </text>
                            </g>

                            {/* Height label box */}
                            <g>
                              <rect 
                                x={x2 + hgtGuideXOffset - 6} 
                                y={(y2 + y5)/2 - 8.5} 
                                width="78" 
                                height="17" 
                                rx="4.5" 
                                fill="#312e81" 
                              />
                              <text 
                                x={x2 + hgtGuideXOffset + 33} 
                                y={(y2 + y5)/2 + 3} 
                                fill="#ffffff" 
                                fontSize="9" 
                                fontWeight="800" 
                                textAnchor="middle"
                                fontFamily="system-ui, sans-serif"
                              >
                                الارتفاع: {hVal} {unit}
                              </text>
                            </g>
                          </svg>

                          {/* Quick summary stats sticker overlay */}
                          <div className="w-full flex justify-between items-center text-[10.5px] font-sans text-slate-500 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm mt-3 select-none">
                            <span className="flex items-center gap-1.5 font-black text-slate-800">
                              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse"></span>
                              الوزن الحجمي المعتمد: {estimate.volumetricWeight} كجم
                            </span>
                            <span className="text-[9.5px] text-slate-400 font-extrabold font-mono bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">
                              {estimate.unit === 'inch' ? 'W × L × H / 305' : 'W × L × H / 5000'}
                            </span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Dynamic Comparison Results Card (under the box preview) */}
                  <div className="mt-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <RateCalculator
                      fromCountry={estimate.fromCountry}
                      toCountry={estimate.toCountry}
                      weight={estimate.weight}
                      length={estimate.length}
                      width={estimate.width}
                      height={estimate.height}
                      volumetricWeight={estimate.volumetricWeight}
                      ratedWeight={estimate.ratedWeight}
                      rates={rates}
                      user={user}
                      onSaveEstimate={handleSaveEstimate}
                      onCheckoutInitiated={handleCheckoutInitiated}
                      carriers={user?.isAdmin ? carriers : carriers.filter(c => c.id !== 'oto')}
                      countryZones={countryZones}
                      zoneRates={zoneRates}
                      profitMargin={profitMargin}
                      packages={estimate.packages}
                      fetchOTORates={fetchOTORates}
                      otoApiKey={otoApiKey}
                      otoEnabled={user?.isAdmin ? otoEnabled : false}
                      otoMarkupType={otoMarkupType}
                      otoMarkupValue={otoMarkupValue}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Local Shipping Section / الشحن الداخلي والمحلي */}
          {currentTab === 'local-shipping' && (
            <motion.div
              key="tab-local-shipping-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8 w-full flex flex-col"
            >
              <LocalShippingCalculator
                carriers={user?.isAdmin ? carriers : carriers.filter(c => c.id !== 'oto')}
                profitMargin={profitMargin}
                otoApiKey={otoApiKey}
                otoEnabled={user?.isAdmin ? otoEnabled : false}
                otoMarkupType={otoMarkupType}
                otoMarkupValue={otoMarkupValue}
                fetchOTORates={fetchOTORates}
                onCheckoutInitiated={handleCheckoutInitiated}
                setEstimate={setEstimate}
                user={user}
              />
            </motion.div>
          )}

          {/* About Page / من نحن */}
          {currentTab === 'about' && (
            <motion.div
              key="tab-about-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8 text-right bg-white border border-slate-100 rounded-3xl p-6 sm:p-10 shadow-sm w-full"
              dir="rtl"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center w-full">
                <div className="lg:col-span-7 space-y-4">
                  <span className="bg-sky-50 text-sky-700 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-sky-100 inline-block font-sans">
                    منظومة الشحن الذكي الآمن
                  </span>
                  <h2 className="text-2xl font-black text-slate-800 font-sans leading-snug">بوابة ShipGate لتمكين المتاجر والأفراد من مقارنة واقتناص أفضل عروض الشحن</h2>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    نحن في <strong className="text-slate-800">شِب قيت (ShipGate)</strong> نؤمن بأن الخدمات اللوجستية وعمليات الشحن يجب أن تكون شفافة وعادلة وسهلة الوصول للجميع. انطلقنا برؤية واضحة تهدف إلى خلق بيئة مقارنة تفاعلية تتيح لعملائنا فرصة المنافسة الكاملة بين كبرى شركات الشحن العالمية والمحلية والوصول الفوري لأفضل الخصومات وأوفر الأسعار المناسبة لجميع أنواع الطرود.
                  </p>
                  <p className="text-xs text-slate-500 leading-relaxed font-sans">
                    سواء كنت تشحن هدية عائلية بسيطة، أو تدير سلة لوجستية لمتجر إلكتروني، فإن مهمتنا هي تسهيل مقارنة العروض المتوفرة تحت سقف واحد واحتساب الوزن الحجمي بدقة متناهية، لنضمن لك اقتناص العرض الأوفر وتفادي أي تكاليف مباغتة بمصداقية لامتناهية وشفافية كاملة.
                  </p>

                  <div className="grid grid-cols-2 gap-4 pt-4 select-none font-sans">
                    <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/35">
                      <span className="text-2xl font-black font-mono text-blue-600 block leading-none mb-1">100%</span>
                      <span className="text-[10px] font-bold text-slate-650 font-sans">شفافية بالتسعير والرسوم الصفرية ومقاومة الوزن الحجمي</span>
                    </div>
                    <div className="border border-slate-100 rounded-2xl p-4 bg-slate-50/35">
                      <span className="text-2xl font-black font-mono text-emerald-600 block leading-none mb-1">+٥٠,٠٠٠</span>
                      <span className="text-[10px] font-bold text-slate-650 font-sans">بوليصة شحن تم توليدها وتسليمها بأمان</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-4 bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden shadow-xl w-full">
                  <div className="absolute -top-12 -left-12 h-44 w-14 bg-white/5 rounded-full blur-xl pointer-events-none"></div>
                  <h3 className="text-sm font-black border-b border-white/15 pb-3 font-sans">ركائز ثقتنا وخدمتنا المستمرة:</h3>
                  <ul className="space-y-4 pt-1 text-xs font-sans">
                    <li className="flex gap-2 items-start">
                      <div className="h-5 w-5 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center shrink-0 mt-0.5">✓</div>
                      <div>
                        <strong className="text-white block font-bold">تسعير شفاف مسبق</strong>
                        <span className="text-white/70 text-[11px] leading-tight block">لا توجد رسوم مخفية مباغتة، احسب وقارن أسعار Aramex و FedEx و DHL فورياً.</span>
                      </div>
                    </li>
                    <li className="flex gap-2 items-start">
                      <div className="h-5 w-5 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center shrink-0 mt-0.5">✓</div>
                      <div>
                        <strong className="text-white block font-bold">نظام محمي وآمن</strong>
                        <span className="text-white/70 text-[11px] leading-tight block">جميع بيانات العملاء، طلبات الشحن وتأكيد الحوالات تجري بموثوقية وتدقيق دقيق.</span>
                      </div>
                    </li>
                    <li className="flex gap-2 items-start">
                      <div className="h-5 w-5 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center shrink-0 mt-0.5">✓</div>
                      <div>
                        <strong className="text-white block font-bold">دعم كفء على مدار الساعة</strong>
                        <span className="text-white/70 text-[11px] leading-tight block">فريق دعم شِب قيت متواجد دائماً لمساعدتك عبر الواتساب والبريد الإلكتروني للرد على أي طارئ.</span>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}

          {/* Contact Page / اتصل بنا */}
          {currentTab === 'contact' && (
            <motion.div
              key="tab-contact-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8 text-right bg-white border border-slate-100 rounded-3xl p-6 sm:p-10 shadow-sm w-full font-sans"
              dir="rtl"
            >
              <div className="max-w-2xl mx-auto text-center space-y-3 mb-6">
                <span className="bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-blue-100 inline-block font-sans">
                  قنوات الدعم والمساندة
                </span>
                <h2 className="text-2xl font-black text-slate-800 font-sans">نحن بجانبك دائماً لأي استفسار أو مساعدة</h2>
                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                  يسعدنا تواصلكم معنا عبر كافة القنوات الرسمية المعززة للحصول على الدعم الفني الفوري وتيسير عمليات تأكيد الدفع والبيكاب.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto items-stretch font-sans">
                {/* Whatsapp Card */}
                <div className="border border-slate-100 bg-emerald-50/15 rounded-3xl p-6 flex flex-col justify-between font-sans">
                  <div className="flex gap-4 items-start mb-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 shadow-sm">
                      <MessageSquare className="h-6 w-6" />
                    </div>
                    <div className="space-y-1.5 font-sans">
                      <h3 className="text-base font-black text-slate-900 font-sans">محادثة الدعم الفوري (WhatsApp)</h3>
                      <p className="text-xs text-slate-650 leading-relaxed font-sans font-sans">
                        للاستفسارات والخدمة الحية لتأكيد التحويلات وحجز موعد استلام المندوب للطرود بشكل مباشر وسريع.
                      </p>
                    </div>
                  </div>
                  <a
                    href="https://wa.me/966500000000"
                    target="_blank"
                    referrerPolicy="no-referrer"
                    rel="noopener noreferrer"
                    className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white py-3 font-extrabold transition text-xs flex items-center justify-center gap-2 cursor-pointer font-sans shadow-sm"
                  >
                    <span>تحدث معنا عبر الواتساب الفوري</span>
                  </a>
                </div>

                {/* Email Card */}
                <div className="border border-slate-100 bg-blue-50/10 rounded-3xl p-6 flex flex-col justify-between font-sans">
                  <div className="flex gap-4 items-start mb-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#163A6E] shadow-sm">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div className="space-y-1.5 font-sans">
                      <h3 className="text-base font-black text-slate-900 font-sans">مراسلة البريد الإلكتروني الرسمي (Email)</h3>
                      <p className="text-xs text-slate-650 leading-relaxed font-sans font-sans">
                        نستقبل مقترحات أعمال الربط اللوجستي المتكامل، وعقود المتاجر، وعروض الأسعار المخصصة والكميات على بريدنا المعتمد على مدار الساعة.
                      </p>
                    </div>
                  </div>
                  <a
                    href={`mailto:${adminEmail}`}
                    className="w-full rounded-2xl bg-[#163A6E] hover:bg-slate-800 text-white py-3 font-extrabold transition text-xs flex items-center justify-center gap-2 cursor-pointer font-sans shadow-sm"
                  >
                    <span>مراسلة البريد الإلكتروني: {adminEmail}</span>
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {/* FAQ Page / الأسئلة الشائعة */}
          {currentTab === 'faq' && (
            <motion.div
              key="tab-faq-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6 text-right bg-white border border-slate-100 rounded-3xl p-6 sm:p-10 shadow-sm w-full font-sans"
              dir="rtl"
            >
              <div className="max-w-2xl mx-auto text-center space-y-3 mb-6">
                <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-emerald-100 font-sans">
                  مستودع المعرفة والحلول
                </span>
                <h2 className="text-2xl font-black text-slate-800 font-sans">هل لديك استفسار؟ اطلع على الأجوبة الشائعة</h2>
                <p className="text-xs text-slate-500 leading-relaxed font-sans">
                  جمعنا لك قائمة بأدق الاستفسارات وأوجز الإجابات اللازمة لتنطلق في رحلة شحن آمنة وخالية من المتاعب.
                </p>
              </div>

              {/* Simple Client-side FAQ search box */}
              <div className="max-w-md mx-auto mb-8 w-full font-sans">
                <input
                  type="text"
                  placeholder="ابحث عن سؤالك هنا... (مثال: دفع، بوليصة، كرتون)"
                  onChange={(e) => {
                    const query = e.target.value.toLowerCase();
                    const items = document.querySelectorAll('.faq-item-card');
                    items.forEach((item) => {
                      const text = item.getAttribute('data-search-text') || '';
                      if (text.includes(query)) {
                        item.classList.remove('hidden');
                      } else {
                        item.classList.add('hidden');
                      }
                    });
                  }}
                  className="w-full rounded-2xl border border-slate-205 bg-slate-50 py-3 px-4 text-xs font-sans text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition"
                />
              </div>

              <div className="space-y-4 max-w-3xl mx-auto w-full font-sans">
                {[
                  {
                    q: "كم يستغرق إصدار بوليصة الشحن الخاصة بي؟",
                    a: "سيتم إصدار البوليصة وتظهر بحسابك على شِب قيت خلال ساعة زمن كحد أقصى بعد التحقق الإداري من الحوالة أو نجاح الدفع المباشر، يليها جدولة مناديب شركات الشحن لاستلام الطرود من باب موقعكم تلقائياً لتوفير وقتكم.",
                    key: "كم يستغرق اصدار بوليصة الشحن الخاصة بي دفع بوليصة تأكيد ساعة زمن"
                  },
                  {
                    q: "ما هي وسائل الدفع المدعومة في شِب قيت؟",
                    a: "في الوقت الحالي، نقبل الدفع عبر التحويل البنكي لحساباتنا المصرفية المعتمدة والمبينة عند إتمام الطلب، وقريباً جداً سيتم إتاحة وتفعيل الدفع الإلكتروني المباشر بالبطاقة الائتمانية ومدى لتسريع طلبات الحجز الفوري.",
                    key: "وسائل الدفع مدى فيزا كاش تحويل بنكي بنك"
                  },
                  {
                    q: "كيف يتم استلام الطرود من موقع المشحن؟",
                    a: "بمجرد اعتماد بوليصة الشحن وضبط الرسوم، يتم جدولة الشحنات مع الأنظمة اللوجستية للناقل المحدد (مثل أرامكس أو فيدكس)، حيث يقوم مندوب الاستلام بالزيارة لجمع الطرود من باب موقعكم المسجل مباشرة.",
                    key: "استلام الطرود مندوب باب الموقع كرتون شحن"
                  }
                ].map((item, idx) => (
                  <div
                    key={idx}
                    data-search-text={`${item.q.toLowerCase()} ${item.a.toLowerCase()} ${item.key}`}
                    className="faq-item-card border border-slate-100 rounded-2xl p-4 bg-slate-50/40 text-right space-y-2 hover:bg-slate-50 transition"
                  >
                    <h3 className="font-black text-slate-800 text-xs font-sans flex items-center gap-1.5 justify-start select-none">
                      <span className="text-blue-600 font-mono text-xs">Q.</span>
                      {item.q}
                    </h3>
                    <p className="text-xs text-slate-650 leading-relaxed font-sans">{item.a}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* My Portal Page / طلباتي وعناويني */}
          {currentTab === 'my-portal' && (
            <motion.div
              key="tab-my-portal-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-6xl mx-auto space-y-6 w-full"
              dir="rtl"
            >
              {/* Premium Customer Greeting Header */}
              <div className="bg-[#163A6E] text-white rounded-3xl p-6 sm:p-8 shadow-md border border-blue-900/10 space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-2 text-right">
                    <span className="bg-blue-500/20 text-blue-300 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-blue-500/20 inline-block font-sans">
                      بوابة العميل الرسمية الموثوقة
                    </span>
                    <h2 className="text-xl sm:text-2xl font-black font-sans leading-none">
                      يسعدنا خدمتك دائماً في شِب قيت {user ? `👋` : ''}
                    </h2>
                    {user ? (
                      <p className="text-xs text-slate-300 font-sans mt-1">
                        أهلاً بك، <span className="font-mono text-white font-extrabold">{user.email}</span>. يمكنك تصفية طلباتك السابقة وجدولة شحناتك الصادرات وجدولتها في تقويم شهري ذكي.
                      </p>
                    ) : (
                      <p className="text-xs text-slate-300 font-sans mt-1">
                        مرحباً بك عزيزنا الزائر في بوابة العميل. يرجى تسجيل الدخول أو إنشاء حساب للوصول لطلباتك السابقة، وإدارة دفتر عناوينك الخاص لسهولة وسرعة حجز الشحنات.
                      </p>
                    )}
                  </div>
                  {!user && (
                    <button
                      type="button"
                      onClick={() => setIsAuthOpen(true)}
                      className="rounded-2xl bg-white hover:bg-slate-50 text-[#163A6E] font-black px-6 py-3 text-xs shadow-md transition-all duration-200 cursor-pointer text-center whitespace-nowrap font-sans"
                    >
                      تسجيل الدخول / إنشاء حساب جديد
                    </button>
                  )}
                </div>
              </div>

              {user && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Card 1: Active orders */}
                  <div className="bg-white border border-slate-150 rounded-2xl p-4 shadow-3xs flex items-center justify-between transition-all duration-200 hover:shadow-md">
                    <div className="space-y-1 text-right">
                      <span className="text-[10px] text-slate-400 font-bold font-sans">شحنات جارية قيد التدقيق</span>
                      <h3 className="text-xl font-black font-mono text-amber-600">
                        {orders.filter(o => o.userEmail === user.email && o.status !== 'confirmed' && o.status !== 'cancelled').length}
                      </h3>
                      <p className="text-[9px] text-slate-450">بانتظار الموافقة المالية والناقل</p>
                    </div>
                    <div className="bg-amber-50 p-2.5 rounded-xl text-amber-600">
                      <Clock className="h-5 w-5 animate-pulse" />
                    </div>
                  </div>

                  {/* Card 2: Confirmed orders */}
                  <div className="bg-white border border-slate-150 rounded-2xl p-4 shadow-3xs flex items-center justify-between transition-all duration-200 hover:shadow-md">
                    <div className="space-y-1 text-right">
                      <span className="text-[10px] text-slate-400 font-bold font-sans">شحنات معتمدة تم إرسالها</span>
                      <h3 className="text-xl font-black font-mono text-emerald-600">
                        {orders.filter(o => o.userEmail === user.email && o.status === 'confirmed').length}
                      </h3>
                      <p className="text-[9px] text-slate-450">تحمل بوالص تتبع نشطة</p>
                    </div>
                    <div className="bg-emerald-50 p-2.5 rounded-xl text-emerald-700">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                  </div>

                  {/* Card 3: Wallet balance */}
                  <div className="bg-white border border-slate-150 rounded-2xl p-4 shadow-3xs flex items-center justify-between transition-all duration-200 hover:shadow-md">
                    <div className="space-y-1 text-right">
                      <span className="text-[10px] text-slate-400 font-bold font-sans">الرصيد الإلكتروني المالي</span>
                      <h3 className="text-xl font-black font-mono text-blue-900">
                        {user.walletBalance ? user.walletBalance.toFixed(2) : '0.00'} ر.س
                      </h3>
                      <p className="text-[9px] text-slate-450">متاح للاستخدام الفوري بالسداد</p>
                    </div>
                    <div className="bg-blue-50 p-2.5 rounded-xl text-blue-800">
                      <span className="text-lg font-black font-sans">💸</span>
                    </div>
                  </div>

                  {/* Card 4: Total loyalty spend */}
                  <div className="bg-white border border-slate-150 rounded-2xl p-4 shadow-3xs flex items-center justify-between transition-all duration-200 hover:shadow-md">
                    <div className="space-y-1 text-right">
                      <span className="text-[10px] text-slate-400 font-bold font-sans">مجموع المدفوعات المسجلة</span>
                      <h3 className="text-xl font-black font-mono text-indigo-900">
                        {orders
                          .filter(o => o.userEmail === user.email && o.status === 'confirmed')
                          .reduce((sum, o) => sum + (parseFloat(String(o.price).replace(/[^0-9\.]/g, '')) || 0), 0)
                          .toFixed(2)} ر.س
                      </h3>
                      <p className="text-[9px] text-slate-450">إجمالي ما تم شحنه بالبوابة</p>
                    </div>
                    <div className="bg-indigo-50 p-2.5 rounded-xl text-[#163A6E]">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              )}

              {user ? (
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                  
                  {/* Right Column / Quick Navigation Menu */}
                  <div className="bg-white border border-slate-150 rounded-3xl p-4 shadow-xs space-y-4 lg:col-span-1 text-right">
                    <div className="border-b border-slate-100 pb-3">
                      <h4 className="text-xs font-black text-slate-800 font-sans">خيارات لوحة العميل</h4>
                      <p className="text-[10px] text-slate-400 font-sans font-medium">انتقل بسهولة بين خدمات حسابك الشخصي</p>
                    </div>
 
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setPortalSubTab('orders')}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-black transition cursor-pointer font-sans ${
                          portalSubTab === 'orders'
                            ? 'bg-blue-50 text-[#163A6E] border-r-4 border-blue-600'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          <span>📋 طلباتي اليومية والشهرية</span>
                        </div>
                        <span className="text-[10px] font-mono bg-slate-150 text-slate-705 px-1.5 py-0.5 rounded-md font-bold">
                          {orders.filter(o => o.userEmail === user.email).length}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPortalSubTab('track')}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-black transition cursor-pointer font-sans ${
                          portalSubTab === 'track'
                            ? 'bg-blue-50 text-[#163A6E] border-r-4 border-blue-600'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          <span>📡 مركز تتبع الشحنات اللحظي</span>
                        </div>
                        <span className="text-[10px] font-sans bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded-md font-extrabold animate-pulse">
                          نشط
                        </span>
                      </button>
 
                      <button
                        type="button"
                        onClick={() => setPortalSubTab('addresses')}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-black transition cursor-pointer font-sans ${
                          portalSubTab === 'addresses'
                            ? 'bg-blue-50 text-[#163A6E] border-r-4 border-blue-600'
                            : 'text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          <span>📍 دفتر عناويني المحفوظة</span>
                        </div>
                        <span className="text-[10px] font-mono bg-slate-150 text-slate-755 px-1.5 py-0.5 rounded-md font-bold">
                          {(globalSavedAddresses[user.email.toLowerCase().replace(/[^a-z0-9]/g, '_')] || []).length}
                        </span>
                      </button>
                    </div>

                    <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 space-y-2 mt-4 text-xs font-sans">
                      <div className="text-[10px] font-bold text-[#163A6E] border-b pb-1">💡 مساعدة سريعة للتحكم</div>
                      <p className="text-[9.5px] text-slate-500 leading-relaxed font-sans">
                        استخدم علامات التبويب للتنقل. يمكنك الضغط على أي بوليصة لإصدار فاتورة ضريبية رسمية مبسطة قابلة للطباعة PDF أو الاستعلام المباشر عبر السلاسل اللوجستية للناقل.
                      </p>
                    </div>
                  </div>
 
                  {/* Left Column / Portal Tab Content (3 columns layout) */}
                  <div className="lg:col-span-3 space-y-6">
                    
                    {/* SUB-TAB 1: ORDERS & CALENDAR */}
                    {portalSubTab === 'orders' && (
                        <div className="space-y-6 text-right">
                          
                          {/* Search & Filter bar for orders */}
                          <div className="bg-white border border-slate-150 rounded-3xl p-4 shadow-xs space-y-3 text-right">
                            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                              <h3 className="text-xs font-black text-slate-850 font-sans">قائمة طلبات حجز الشحن وتحديث المسار</h3>
                              
                              {/* Filter Pills */}
                              <div className="flex flex-wrap gap-1">
                                {(['all', 'pending', 'confirmed', 'cancelled'] as const).map((filterVal) => {
                                  const label = filterVal === 'all' ? 'الكل' : filterVal === 'pending' ? 'قيد التدقيق' : filterVal === 'confirmed' ? 'تم الشحن' : 'ملغية';
                                  return (
                                    <button
                                      key={filterVal}
                                      type="button"
                                      onClick={() => setPortalOrderFilter(filterVal)}
                                      className={`px-3 py-1 rounded-lg text-[10px] font-bold transition font-sans cursor-pointer ${
                                        portalOrderFilter === filterVal
                                          ? 'bg-[#163A6E] text-white font-black'
                                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                      }`}
                                    >
                                      {label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Search Input & CSV Export Button */}
                            <div className="flex flex-col sm:flex-row gap-2.5">
                              <div className="relative flex-1">
                                <input
                                  type="text"
                                  value={portalOrderSearch}
                                  onChange={(e) => setPortalOrderSearch(e.target.value)}
                                  placeholder="البحث برقم الطلب، اسم المستلم، أو الناقل... (مثال: Aramex)"
                                  className="w-full rounded-2xl border border-slate-205 py-2.5 pr-10 pl-4 text-xs font-sans text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition text-right"
                                />
                                <div className="absolute top-3 right-3.5 text-slate-450 font-bold">
                                  🔍
                                </div>
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2">
                                <button
                                  type="button"
                                  onClick={() => setMonthlyInvoiceModalOpen(true)}
                                  className="bg-[#163A6E] hover:bg-slate-800 text-white font-extrabold text-xs px-4 py-2.5 rounded-2xl cursor-pointer transition flex items-center justify-center gap-1.5 shadow-3xs whitespace-nowrap font-sans"
                                >
                                  <span>🧾 طباعة فاتورة شهرية موحدة</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const userOrders = orders.filter(o => o.userEmail === user.email);
                                    if (userOrders.length === 0) {
                                      alert("لا توجد شحنات لوقتك الحالي لتصدير ملف البيانات.");
                                      return;
                                    }
                                    let csvContent = "data:text/csv;charset=utf-8,\uFEFF";
                                    csvContent += "رقم الطلب,التاريخ,الناقل,المستلم,من,إلى,الوزن,السعر,الحالة\n";
                                    userOrders.forEach(o => {
                                      csvContent += `"${o.id}","${o.createdAt}","${o.carrier}","${o.recipientName}","${o.fromCountry}","${o.toCountry}","${o.weight} كجم","${o.price} ر.س","${o.status}"\n`;
                                    });
                                    const encodedUri = encodeURI(csvContent);
                                    const link = document.createElement("a");
                                    link.setAttribute("href", encodedUri);
                                    link.setAttribute("download", `تقرير_شحنات_شِب_قيت_${user.email.replace(/[^a-zA-Z0-9]/g, '_')}.csv`);
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                  }}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-2.5 rounded-2xl cursor-pointer transition flex items-center justify-center gap-1.5 shadow-3xs whitespace-nowrap font-sans"
                                >
                                  <span>📥 تصدير جميع الطلبات لـ Excel (CSV)</span>
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* List of Orders */}
                        {(() => {
                          const userOrders = orders.filter(o => o.userEmail === user.email);
                          
                          // Filter list
                          const filteredOrders = userOrders.filter(order => {
                            // Filter by status
                            if (portalOrderFilter === 'pending' && (order.status === 'confirmed' || order.status === 'cancelled')) return false;
                            if (portalOrderFilter === 'confirmed' && order.status !== 'confirmed') return false;
                            if (portalOrderFilter === 'cancelled' && order.status !== 'cancelled') return false;

                            // Filter by calendar selection
                            if (calendarSelectedDate) {
                              try {
                                const d = new Date(order.createdAt);
                                const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                                if (dateStr !== calendarSelectedDate) {
                                  return false;
                                }
                              } catch (e) {
                                return false;
                              }
                            }
                            
                            // Filter by search
                            if (portalOrderSearch.trim()) {
                              const searchLower = portalOrderSearch.toLowerCase();
                              const matchesId = order.id.toLowerCase().includes(searchLower);
                              const matchesRecipient = order.recipientName.toLowerCase().includes(searchLower);
                              const matchesCarrier = order.carrier.toLowerCase().includes(searchLower);
                              const matchesWaybill = order.waybillNumber?.toLowerCase().includes(searchLower) || false;
                              return matchesId || matchesRecipient || matchesCarrier || matchesWaybill;
                            }
                            return true;
                          });

                          return (
                            <div className="space-y-5">
                              {/* Active calendar filtering banner feedback */}
                              {calendarSelectedDate && (
                                <div className="bg-blue-50 border border-blue-150 rounded-2xl p-3.5 flex items-center justify-between text-xs text-blue-900 font-sans">
                                  <div className="flex items-center gap-2">
                                    <span>🗓️</span>
                                    <span>جاري فرز وعرض شحنات تاريخ: <strong>{new Date(calendarSelectedDate).toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</strong></span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setCalendarSelectedDate(null)}
                                    className="text-red-500 hover:text-red-700 font-black cursor-pointer bg-white px-2.5 py-1 rounded-lg border transition shadow-3xs"
                                  >
                                    إلغاء التصفية ✕
                                  </button>
                                </div>
                              )}

                              {filteredOrders.length === 0 ? (
                                <div className="bg-white border border-slate-150 rounded-3xl p-10 text-center space-y-4">
                                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
                                    <Package className="h-8 w-8" />
                                  </div>
                                  <div className="space-y-1">
                                    <h4 className="text-sm font-black text-slate-800">لا توجد طلبات شحن صادرة مطابقة حالياً</h4>
                                    <p className="text-xs text-slate-450 leading-relaxed max-w-sm mx-auto font-sans">
                                      {calendarSelectedDate ? "لم تقم بتسجيل أي شحنات في هذا التاريخ المختار بالتقويم." : "تأكد من تعديل الفلاتر أو جرب كتابة رقم الطلب المرجعي بشكل دقيق. أو قم بحساب تسعيرة جديدة فوراً."}
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setCurrentTab('calculator')}
                                    className="mx-auto mt-2 rounded-2xl bg-[#163A6E] hover:bg-slate-800 text-white font-extrabold px-6 py-3 text-xs shadow-md transition cursor-pointer"
                                  >
                                    احسب وقارن أسعار الشحن الآن ⚡
                                  </button>
                                </div>
                              ) : (
                                filteredOrders.map((order) => {
                                  const fromCountryName = COUNTRIES.find(c => c.code === order.fromCountry)?.nameAr || order.fromCountry;
                                  const toCountryName = COUNTRIES.find(c => c.code === order.toCountry)?.nameAr || order.toCountry;
                                  return (
                                    <div key={order.id} className="bg-white border border-slate-200 hover:border-blue-200 rounded-3xl p-5 shadow-xs space-y-4 text-right transition">
                                      
                                      {/* Order header */}
                                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-3 border-b border-slate-100 gap-2">
                                        <div className="flex items-center gap-2">
                                          <span className="font-mono text-sm font-black text-blue-900 bg-blue-50 px-2.5 py-1 rounded-xl">
                                            {order.id}
                                          </span>
                                          <span className={`text-[10px] font-sans font-semibold rounded-lg px-2 py-0.5 uppercase ${
                                            order.carrier === 'aramex'
                                              ? 'bg-red-50 text-red-700 border border-red-100'
                                              : order.carrier === 'fedex'
                                              ? 'bg-indigo-50 text-indigo-700 border border-indigo-150'
                                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                                          }`}>
                                            {order.carrier}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <button
                                            type="button"
                                            onClick={() => setInvoiceOrder(order)}
                                            className="rounded-xl bg-slate-55/60 hover:bg-[#163A6E] text-slate-700 hover:text-white font-extrabold px-2.5 py-1 text-[10px] transition flex items-center gap-1 cursor-pointer font-sans border border-slate-150 shadow-3xs"
                                          >
                                            <span>🧾 طباعة الفاتورة</span>
                                          </button>
                                          <div className="text-[10px] text-slate-400 font-mono font-medium">
                                            تاريخ الطلب: {order.createdAt}
                                          </div>
                                        </div>
                                        <div className="hidden text-[10px] text-slate-400 font-mono font-medium">
                                          تاريخ الطلب: {order.createdAt}
                                        </div>
                                      </div>

                                      {/* Order Brief Info */}
                                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs leading-loose font-sans text-slate-600">
                                        <div>
                                          <strong>مسار الشحن:</strong> {fromCountryName} ⇄ {toCountryName}
                                        </div>
                                        <div>
                                          <strong>المستلم والجوال:</strong> {order.recipientName} ({order.recipientPhone})
                                        </div>
                                        <div>
                                          <strong>قيمة الفاتورة المعتمدة:</strong> <span className="font-mono font-black text-[#163A6E]">{order.price} ر.س</span>
                                        </div>
                                        <div className="sm:col-span-2">
                                          <strong>محتوى الشحنة وسعة الطرد:</strong> {order.shipmentContent || 'غير محدد'} ({order.weight} كجم، {order.length}x{order.width}x{order.height} {order.unit})
                                        </div>
                                      </div>

                                      {/* Status Section */}
                                      <div className="bg-slate-50/50 rounded-2xl p-3 border border-slate-100 space-y-2 select-none">
                                        <div className="flex items-center justify-between text-xs">
                                          <span className="font-bold text-slate-700">حالة التحقق والحوالة الحالية:</span>
                                          {order.status === 'confirmed' ? (
                                            <span className="inline-flex items-center gap-1 text-[10px] font-black text-emerald-800 border border-emerald-150 bg-emerald-50 rounded-lg px-2.5 py-1">
                                              <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                                              <span>مقبول ومكتمل - تم إصدار البوليصة</span>
                                            </span>
                                          ) : order.status === 'cancelled' ? (
                                            <span className="inline-flex items-center gap-1 text-[10px] font-black text-red-800 border border-red-150 bg-red-50 rounded-lg px-2.5 py-1">
                                              <XCircle className="h-3 w-3 text-red-600" />
                                              <span>ملغي ومرفوض من الإدارة</span>
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center gap-1 text-[10px] font-black text-amber-800 border border-amber-150 bg-amber-50 rounded-lg px-2.5 py-1 animate-pulse">
                                              <Clock className="h-3 w-3 text-amber-600" />
                                              <span>قيد المراجعة والتدقيق والفرز المالي</span>
                                            </span>
                                          )}
                                        </div>

                                        {/* Admin custom feedback or notes if present */}
                                        {order.adminNotes && (
                                          <div className="text-[11px] text-slate-500 border-t border-slate-200/50 pt-1.5 mt-1">
                                            <strong>💡 ملاحظات فريق التدقيق والفرز:</strong> {order.adminNotes}
                                          </div>
                                        )}
                                      </div>

                                      {/* DYNAMIC SHIPPED TRACKING MODULE */}
                                      {order.status === 'confirmed' ? (
                                        <div className="border border-emerald-100 rounded-2xl p-4 bg-emerald-50/10 space-y-3">
                                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-emerald-100/50 pb-2 gap-2 text-xs">
                                            <div className="flex items-center gap-2">
                                              <span className="font-bold text-slate-800 font-sans">بيانات التتبع اللوجستي المخصص:</span>
                                              <span className="font-mono font-black text-blue-900 bg-white border border-slate-200 px-2 py-0.5 rounded shadow-xs select-all">
                                                {order.waybillNumber || 'SG-WAY-NUMBER'}
                                              </span>
                                            </div>
                                            
                                            {/* Action Buttons for Shipped Package */}
                                            <div className="flex gap-1.25">
                                              {/* Copy Tracking code */}
                                              <button
                                                type="button"
                                                onClick={() => {
                                                  navigator.clipboard.writeText(order.waybillNumber || '');
                                                  alert(`تم نسخ رقم البوليصة بنجاح: ${order.waybillNumber}`);
                                                }}
                                                className="bg-white hover:bg-slate-50 border p-1 rounded text-slate-655 transition flex items-center gap-1 text-[10px] font-sans font-bold cursor-pointer px-2"
                                                title="نسخ رقم بوليصة الشحن الرسمية"
                                              >
                                                <Copy className="h-3 w-3" />
                                                <span>نسخ</span>
                                              </button>

                                              {/* Live API tracking on demand */}
                                              {order.waybillNumber && (
                                                <button
                                                  type="button"
                                                  onClick={() => fetchOrderLiveTracking(order.id, order.carrier, order.waybillNumber!)}
                                                  disabled={ordersLiveTracking[order.id]?.loading}
                                                  className="bg-emerald-600 hover:bg-emerald-700 text-white p-1 rounded transition flex items-center gap-1 text-[10px] font-sans font-extrabold shadow-sm px-2.5 cursor-pointer disabled:opacity-50"
                                                  title="الاستعلام الفوري المباشر عن حالة الطرد من شركة الشحن"
                                                >
                                                  {ordersLiveTracking[order.id]?.loading ? (
                                                    <>
                                                      <span className="animate-spin h-2.5 w-2.5 border-2 border-white border-t-transparent rounded-full inline-block"></span>
                                                      <span>تحديث...</span>
                                                    </>
                                                  ) : (
                                                    <>
                                                      <span>📡 تحديث حي للناقل</span>
                                                    </>
                                                  )}
                                                </button>
                                              )}

                                              {/* External Carrier Site Track */}
                                              {order.waybillNumber && (
                                                <a
                                                  href={(() => {
                                                    const carrierId = order.carrier.toLowerCase();
                                                    if (carrierId.includes('aramex') || carrierId.includes('أرامكس')) {
                                                      return `https://www.aramex.com/ae/ar/track/results?shipmentNumber=${order.waybillNumber}`;
                                                    } else if (carrierId.includes('fedex') || carrierId.includes('فيدكس')) {
                                                      return `https://www.fedex.com/apps/fedextrack/?tracknumbers=${order.waybillNumber}`;
                                                    } else if (carrierId.includes('dhl') || carrierId.includes('دي اتش ال')) {
                                                      return `https://www.dhl.com/global-en/home/tracking/tracking-express.html?submit=1&tracking-id=${order.waybillNumber}`;
                                                    } else if (carrierId.includes('smsa') || carrierId.includes('سمسا')) {
                                                      return `https://www.smsaexpress.com/ar/tracking?trackId=${order.waybillNumber}`;
                                                    } else if (carrierId.includes('spl') || carrierId.includes('سبل') || carrierId.includes('البريد')) {
                                                      return `https://www.splonline.com.sa/ar/tracking/?tracknumber=${order.waybillNumber}`;
                                                    } else if (carrierId.includes('fastlo') || carrierId.includes('فاستلو')) {
                                                      return `https://fastlo.com/tracking?trackNumber=${order.waybillNumber}`;
                                                    } else if (carrierId.includes('oto') || carrierId.includes('أوتو')) {
                                                      return `https://api.whatsapp.com/send?phone=${adminWhatsApp.replace(/[\s\+\-]/g, '')}&text=${encodeURIComponent(`مرحباً أود الاستعلام وتتبع شحنتي بوليصة رقم ${order.waybillNumber}`)}`;
                                                    }
                                                    // Default fallback
                                                    return `https://api.whatsapp.com/send?phone=${adminWhatsApp.replace(/[\s\+\-]/g, '')}&text=${encodeURIComponent(`مرحباً أود الاستعلام وتتبع شحنتي بوليصة رقم ${order.waybillNumber}`)}`;
                                                  })()}
                                                  target="_blank"
                                                  rel="noreferrer noopener"
                                                  className="bg-[#163A6E] hover:bg-blue-800 text-white p-1 rounded transition flex items-center gap-1 text-[10px] font-sans font-extrabold shadow-sm px-2.5"
                                                >
                                                  <ExternalLink className="h-3 w-3" />
                                                  <span>تتبع مباشر 🌐</span>
                                                </a>
                                              )}
                                            </div>
                                          </div>

                                          {/* Horizontal Timeline / Live Timeline container */}
                                          <div className="pt-2">
                                            {ordersLiveTracking[order.id]?.data ? (
                                              <div className="space-y-3 bg-white p-3.5 rounded-2xl border border-emerald-100/50">
                                                <div className="flex flex-col sm:flex-row justify-between sm:items-center text-[10px] md:text-[11px] border-b pb-2 gap-2">
                                                  <div className="text-slate-800 font-bold flex items-center gap-1 font-sans">
                                                    <span>📡 تتبع حي متكامل عبر الناقل:</span>
                                                    <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded font-black font-sans">
                                                      {ordersLiveTracking[order.id].data.statusAr}
                                                    </span>
                                                  </div>
                                                  <div className="text-[10px] font-sans font-extrabold text-slate-500 text-right">
                                                    موعد التوصيل المتوقع: <span className="text-[#163A6E] font-black">{ordersLiveTracking[order.id].data.estimatedDelivery}</span>
                                                  </div>
                                                </div>

                                                <div className="relative border-r border-slate-200 pr-5 mr-3 py-1 space-y-4">
                                                  {ordersLiveTracking[order.id].data.checkpoints?.map((cp: any, idx: number) => {
                                                    const isDelivered = cp.status === 'delivered';
                                                    const isOut = cp.status === 'out_for_delivery';
                                                    return (
                                                      <div key={idx} className="relative text-right">
                                                        <div className={`absolute -right-[23.5px] top-1.5 h-2.5 w-2.5 rounded-full border bg-white ${
                                                          isDelivered ? 'border-emerald-500 bg-emerald-500' : isOut ? 'border-blue-500 bg-blue-500' : 'border-slate-300'
                                                        }`} />
                                                        <div className="space-y-0.5">
                                                          <div className="flex flex-wrap items-center gap-2">
                                                            <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-50 border px-1 rounded">
                                                              {cp.date}
                                                            </span>
                                                            <span className="text-[10px] font-black text-[#163A6E] font-sans">
                                                              📍 {cp.location}
                                                            </span>
                                                          </div>
                                                          <p className="text-[11px] text-slate-600 font-medium font-sans">
                                                            {cp.description}
                                                          </p>
                                                        </div>
                                                      </div>
                                                    );
                                                  })}
                                                </div>
                                              </div>
                                            ) : (
                                              <>
                                                <div className="text-[10px] text-slate-800 block font-bold mb-3 font-sans">
                                                  📍 مسار تتبع الشحنة المباشر (انقر على "تحديث حي للناقل" للربط الفوري بالخوادم):
                                                </div>
                                                
                                                {/* Stepper pipeline visuals */}
                                                <div className="relative pl-2 font-sans text-xs flex flex-col md:flex-row md:items-start justify-between gap-4 md:gap-2">
                                                  
                                                  {/* Step 1: Received */}
                                                  <div className="flex md:flex-col items-center text-right md:text-center flex-1 gap-2.5">
                                                    <div className="h-6 w-6 rounded-full bg-emerald-500 text-white text-[10px] flex items-center justify-center font-bold">✓</div>
                                                    <div>
                                                      <div className="font-extrabold text-[#163A6E] text-[11px]">تم استلام ودفع الطلب</div>
                                                      <span className="text-[9px] text-slate-440 block font-mono">خطوتنا الأولى</span>
                                                    </div>
                                                  </div>

                                                  {/* Timeline separator line */}
                                                  <div className="hidden md:block h-0.5 bg-emerald-400 flex-1 mt-3"></div>

                                                  {/* Step 2: Waybill generated */}
                                                  <div className="flex md:flex-col items-center text-right md:text-center flex-1 gap-2.5">
                                                    <div className="h-6 w-6 rounded-full bg-emerald-500 text-white text-[10px] flex items-center justify-center font-bold">✓</div>
                                                    <div>
                                                      <div className="font-extrabold text-[#163A6E] text-[11px]">توليد البوليصة الرسمية</div>
                                                      <span className="text-[9px] text-slate-440 block font-mono">طقم التراسل جاهز</span>
                                                    </div>
                                                  </div>

                                                  {/* Timeline separator line */}
                                                  <div className="hidden md:block h-0.5 bg-blue-300 flex-1 mt-3"></div>

                                                  {/* Step 3: Handed over */}
                                                  <div className="flex md:flex-col items-center text-right md:text-center flex-1 gap-2.5">
                                                    <div className="h-6 w-6 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold animate-pulse">🚚</div>
                                                    <div>
                                                      <div className="font-extrabold text-[#163A6E] text-[11px]">قيد التسليم للناقل اللوجستي</div>
                                                      <span className="text-[9px] text-blue-600 font-bold block bg-blue-50 border border-blue-105 rounded px-1 max-w-fit mx-auto animate-pulse">جاري الاستدعاء ⏳</span>
                                                    </div>
                                                  </div>

                                                  {/* Timeline separator line */}
                                                  <div className="hidden md:block h-0.5 bg-slate-200 flex-1 mt-3"></div>

                                                  {/* Step 4: Transit */}
                                                  <div className="flex md:flex-col items-center text-right md:text-center flex-1 gap-2.5">
                                                    <div className="h-6 w-6 rounded-full bg-slate-200 text-slate-400 text-[10px] flex items-center justify-center font-bold">4</div>
                                                    <div>
                                                      <div className="font-semibold text-slate-450 text-[11px]">قيد الشحن والترانزيت</div>
                                                      <span className="text-[9px] text-slate-440 block font-mono">في الطريق للمستودع</span>
                                                    </div>
                                                  </div>

                                                  {/* Timeline separator line */}
                                                  <div className="hidden md:block h-0.5 bg-slate-200 flex-1 mt-3"></div>

                                                  {/* Step 5: Delivered */}
                                                  <div className="flex md:flex-col items-center text-right md:text-center flex-1 gap-2.5">
                                                    <div className="h-6 w-6 rounded-full bg-slate-200 text-slate-400 text-[10px] flex items-center justify-center font-bold">5</div>
                                                    <div>
                                                      <div className="font-semibold text-slate-450 text-[11px]">تم التوصيل للعميل</div>
                                                      <span className="text-[9px] text-slate-440 block font-mono">الانتهاء اللوجستي</span>
                                                    </div>
                                                  </div>

                                                </div>
                                              </>
                                            )}
                                          </div>

                                          {/* Download/Preview waybill file document in browser if uploaded */}
                                          {order.waybillFile && (
                                            <div className="border-t border-slate-200/50 pt-2.5 mt-2 flex justify-end">
                                              <button
                                                type="button"
                                                onClick={() => setLightboxImgUrl(order.waybillFile || null)}
                                                className="text-xs text-[#163A6E] hover:text-blue-900 font-black flex items-center gap-1.5 transition underline cursor-pointer"
                                              >
                                                📄 معاينة وتحميل مستند البوليصة بملفها المرفق (PDF/IMAGE)
                                              </button>
                                            </div>
                                          )}

                                        </div>
                                      ) : (
                                        <div className="bg-amber-50/30 border border-amber-150 rounded-2xl p-4 text-xs font-sans text-slate-600 flex items-center gap-2">
                                          <AlertCircle className="h-4 w-4 text-amber-600" />
                                          <span>بمجرد التدقيق والموافقة البنكية، سيقوم الإداري برفع بوليصة شحن طردك ونشر رقم التتبع المعتمد فوراً لتتبعه ثانية بثانية.</span>
                                        </div>
                                      )}

                                    </div>
                                  );
                                })
                              )}
                            </div>
                          );})()}
                        
                      </div>
                    )}

                    {/* SUB-TAB 2: ADDRESS BOOK MANAGER */}
                    {portalSubTab === 'addresses' && (
                      <div className="space-y-6 text-right">
                        
                        {/* Address book header card */}
                        <div className="bg-white border border-slate-150 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <h3 className="text-xs font-black text-slate-850">إدارة دفتر العناوين الشخصي المحفوظ</h3>
                            <p className="text-[11px] text-slate-500 mt-1">احفظ عناوين الاستلام أو التوصيل المتكررة لتسريع مقارنة الأسعار وصياغاتها فورياً لسهولة الطلب.</p>
                          </div>

                          {!showAddAddressForm && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingAddressId(null);
                                setAddrFormLabel('');
                                setAddrFormName('');
                                setAddrFormPhone('');
                                setAddrFormAddress('');
                                setAddrFormShort('');
                                setShowAddAddressForm(true);
                              }}
                              className="rounded-xl bg-[#163A6E] hover:bg-slate-800 text-white font-extrabold px-4 py-2.5 text-xs shadow-sm transition flex items-center justify-center gap-1.5 cursor-pointer font-sans"
                            >
                              <Plus className="h-4 w-4" />
                              <span>إضافة عنوان محفوظ جديد</span>
                            </button>
                          )}
                        </div>

                        {/* Inline Form Card to Add or Edit Address */}
                        {showAddAddressForm && (
                          <form onSubmit={handlePortalSaveAddress} className="bg-white border-2 border-blue-100 rounded-3xl p-5 shadow-sm space-y-4">
                            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                              <h4 className="text-xs font-black text-[#163A6E] flex items-center gap-1.5">
                                <span>{editingAddressId ? 'تعديل هذا العنوان المحفوظ' : 'إضافة وتخزين عنوان جديد'}</span>
                              </h4>
                              <button
                                type="button"
                                onClick={() => setShowAddAddressForm(false)}
                                className="text-slate-400 hover:text-slate-600 font-bold text-xs cursor-pointer"
                              >
                                إلغاء
                              </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {/* Label */}
                              <div>
                                <label className="block text-[11px] font-black text-slate-700 mb-1">الاسم التوضيحي للعنوان (مثال: مستودع الرياض، البيت):</label>
                                <input
                                  type="text"
                                  required
                                  value={addrFormLabel}
                                  onChange={(e) => setAddrFormLabel(e.target.value)}
                                  placeholder="مستودعي / المكتب / المنزل"
                                  className="w-full rounded-xl border border-slate-205 bg-slate-50 py-2.5 px-3.5 text-xs font-sans text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition text-right"
                                />
                              </div>

                              {/* Person Name */}
                              <div>
                                <label className="block text-[11px] font-black text-slate-700 mb-1">اسم الشخص أو المستفيد بالكامل:</label>
                                <input
                                  type="text"
                                  required
                                  value={addrFormName}
                                  onChange={(e) => setAddrFormName(e.target.value)}
                                  placeholder="اكتب الاسم الثنائي أو الثلاثي"
                                  className="w-full rounded-xl border border-slate-205 bg-slate-50 py-2.5 px-3.5 text-xs font-sans text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition text-right"
                                />
                              </div>

                              {/* Phone */}
                              <div>
                                <label className="block text-[11px] font-black text-slate-700 mb-1">رقم الجوال أو الوتساب للتوصيل:</label>
                                <input
                                  type="text"
                                  required
                                  value={addrFormPhone}
                                  onChange={(e) => setAddrFormPhone(e.target.value)}
                                  placeholder="9665xxxxxxxx أو 05xxxxxxxx"
                                  className="w-full rounded-xl border border-slate-205 bg-slate-50 py-2.5 px-3.5 text-xs font-sans text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition text-right"
                                />
                              </div>

                              {/* National Address / Short Address */}
                              <div>
                                <label className="block text-[11px] font-black text-slate-700 mb-1">العنوان الوطني أو الرمز القصير (🇸🇦 اختياري):</label>
                                <input
                                  type="text"
                                  value={addrFormShort}
                                  onChange={(e) => setAddrFormShort(e.target.value)}
                                  placeholder="مثال: AZ8262"
                                  className="w-full rounded-xl border border-slate-205 bg-slate-50 py-2.5 px-3.5 text-xs font-sans text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition text-right"
                                />
                              </div>

                              {/* Complete Physical address */}
                              <div className="sm:col-span-2">
                                <label className="block text-[11px] font-black text-slate-700 mb-1">تفاصيل العنوان الفعلى الشامل (الدولة، المدينة، الشارع والحي):</label>
                                <textarea
                                  required
                                  rows={2}
                                  value={addrFormAddress}
                                  onChange={(e) => setAddrFormAddress(e.target.value)}
                                  placeholder="الملكة العربية السعودية، الدمام، حي الفردوس، شارع عمر بن الخطاب، فيلا رقم 3..."
                                  className="w-full rounded-xl border border-slate-205 bg-slate-50 py-2.5 px-3.5 text-xs font-sans text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:bg-white transition text-right"
                                />
                              </div>
                            </div>

                            <div className="flex gap-2 justify-end pt-2 border-t">
                              <button
                                type="button"
                                onClick={() => setShowAddAddressForm(false)}
                                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-black text-slate-655 transition cursor-pointer"
                              >
                                تراجع وإلغاء
                              </button>
                              <button
                                type="submit"
                                className="px-5 py-2 bg-[#163A6E] hover:bg-blue-805 rounded-xl text-xs font-black text-white transition shadow-sm cursor-pointer"
                              >
                                {editingAddressId ? 'حفظ تعديلات العنوان' : 'إضافة العنوان للدفتر'}
                              </button>
                            </div>
                          </form>
                        )}

                        {/* List of saved addresses */}
                        {(() => {
                          const emailKey = (user.email).toLowerCase().replace(/[^a-z0-9]/g, '_');
                          const addressesList = globalSavedAddresses[emailKey] || [];

                          if (addressesList.length === 0) {
                            return (
                              <div className="bg-white border border-slate-150 rounded-3xl p-10 text-center space-y-4">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-50 text-blue-600">
                                  <MapPin className="h-8 w-8" />
                                </div>
                                <div className="space-y-1">
                                  <h4 className="text-sm font-black text-slate-800 font-sans">دفتر عناوينك المحفوظة خالٍ تماماً حالياً</h4>
                                  <p className="text-xs text-slate-400 leading-relaxed max-w-sm mx-auto font-sans">
                                    احفظ عناوين عملائك أو عنوان شحنك الموحد من هنا لتسريع مقارنة الأسعار وصياغتها بفرز المود بلمسة واحدة أثناء إتمام السداد.
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setShowAddAddressForm(true)}
                                  className="mx-auto mt-1 rounded-2xl bg-[#163A6E] hover:bg-slate-800 text-white font-extrabold px-6 py-3 text-xs shadow-md transition cursor-pointer"
                                >
                                  أضف عنواناً موحداً الآن 💡
                                </button>
                              </div>
                            );
                          }

                          return (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                              {addressesList.map((addr) => (
                                <div key={addr.id} className="bg-white border border-slate-200 hover:border-blue-300 transition duration-200 rounded-3xl p-4 shadow-xs flex flex-col justify-between gap-3 text-right">
                                  <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                      <span className="bg-blue-50 text-blue-800 text-[10px] font-black px-2.5 py-1 rounded-lg">
                                        📌 {addr.label || 'عنوان محفوظ'}
                                      </span>
                                      
                                      {addr.shortAddress && (
                                        <span className="bg-emerald-50 text-emerald-800 font-mono font-bold text-[9px] px-1.5 py-0.5 rounded border border-emerald-100">
                                          رمز وطني: {addr.shortAddress}
                                        </span>
                                      )}
                                    </div>

                                    <div className="space-y-1 leading-relaxed text-xs">
                                      <div className="text-slate-800 font-extrabold">الاسم: {addr.name}</div>
                                      <div className="text-slate-400 font-mono">الهاتف: {addr.phone}</div>
                                      <p className="text-slate-550 font-medium text-[11px] leading-relaxed bg-slate-50 p-2.5 rounded-xl mt-1 border border-slate-105 select-all font-sans">
                                        <strong>العنوان الكامل:</strong> {addr.address}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex gap-2 justify-end border-t border-slate-100 pt-2 mt-2">
                                    <button
                                      type="button"
                                      onClick={() => handlePortalTriggerEdit(addr)}
                                      className="text-[10px] text-blue-650 hover:bg-blue-50 px-2.5 py-1 rounded transition font-bold cursor-pointer"
                                    >
                                      تعديل
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        if (confirm("هل أنت متأكد من رغبتك في حذف هذا العنوان من دفتر عناوينك المحفوظة؟")) {
                                          handlePortalDeleteAddress(addr.id);
                                        }
                                      }}
                                      className="text-[10px] text-red-500 hover:bg-red-50 px-2.5 py-1 rounded transition font-bold cursor-pointer"
                                    >
                                      حذف
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                        
                      </div>
                    )}

                    {/* SUB-TAB 3: CENTRALIZED TRACK ORDERS VIEW */}
                    {portalSubTab === 'track' && (
                      <div className="space-y-6 text-right">
                        
                        {/* Header card with information */}
                        <div className="bg-white border border-slate-150 rounded-3xl p-5 shadow-xs">
                          <span className="bg-blue-600/10 text-blue-800 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-blue-500/15 inline-block font-sans mb-2">
                            📡 نظام التتبع اللوجستي الموحد
                          </span>
                          <h3 className="text-sm font-black text-slate-850 font-sans">الاستعلام المباشر وتتبع أي شحنة</h3>
                          <p className="text-xs text-slate-500 mt-1 max-w-2xl leading-relaxed font-sans">
                            أدخل رقم البوليصة الصادرة مرة واحدة فقط للاستعلام وتتبع حالة الطرد في محطات النقل والفرز اللحظية لشركات الشحن العالمية والمحلية في نفس الوقت (أرامكس، فيدكس، دي إتش إل).
                          </p>
                        </div>

                        {/* Interactive Waybill Input Card */}
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-150 rounded-3xl p-5 md:p-6 shadow-sm space-y-4">
                          <form onSubmit={handleCentralTrack} className="flex flex-col sm:flex-row gap-3 items-end">
                            {/* Waybill / Tracking Number Input */}
                            <div className="flex-1 space-y-1 w-full text-right">
                              <label className="block text-[11px] font-bold text-slate-700 font-sans">
                                أدخل رقم البوليصة الاستعلامي (Waybill Number):
                              </label>
                              <div className="relative">
                                <input
                                  type="text"
                                  value={centralWaybill}
                                  onChange={(e) => setCentralWaybill(e.target.value)}
                                  placeholder="مثال: ARM2026880 أو FDX3031021 أو DHL7741690"
                                  className="w-full rounded-2xl border border-slate-250 bg-white py-3 px-4 text-xs font-mono text-left focus:outline-none focus:ring-2 focus:ring-blue-600 transition pl-10"
                                  dir="ltr"
                                />
                                {centralWaybill && (
                                  <button
                                    type="button"
                                    onClick={() => setCentralWaybill('')}
                                    className="absolute left-3 top-3.5 text-slate-400 hover:text-slate-600 font-bold text-xs"
                                  >
                                    ✕
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Track Button */}
                            <div className="w-full sm:w-auto">
                              <button
                                type="submit"
                                disabled={Object.values(centralTrackingResults).some((r: any) => r.loading)}
                                className="w-full sm:w-auto rounded-2xl bg-[#163A6E] hover:bg-slate-800 text-white py-3 px-6 font-black transition text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
                              >
                                {Object.values(centralTrackingResults).some((r: any) => r.loading) ? (
                                  <>
                                    <span className="animate-spin h-3.5 w-3.5 border-2 border-white border-t-transparent rounded-full inline-block"></span>
                                    <span>جاري تتبع الأنظمة...</span>
                                  </>
                                ) : (
                                  <>
                                    <span>تتبع المسارات فورا ⚡</span>
                                  </>
                                )}
                              </button>
                            </div>
                          </form>

                          {/* Try Demo/Quick-Fill Buttons for testing */}
                          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-blue-105">
                            <span className="text-[10px] font-bold text-slate-500 font-sans">💡 بوالص تتبع تجريبية للتجربة المباشرة:</span>
                            <button
                              type="button"
                              onClick={() => {
                                setCentralWaybill('ARM2026880');
                                setTimeout(() => {
                                  setCentralTrackingResults({
                                    aramex: { loading: false, error: '', data: null },
                                    fedex: { loading: false, error: '', data: null },
                                    dhl: { loading: false, error: '', data: null }
                                  });
                                  setCentralHasSearched(false);
                                }, 10);
                              }}
                              className="text-[10px] bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg font-mono font-bold cursor-pointer transition shadow-xs"
                            >
                              ARM2026880 (Aramex)
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCentralWaybill('FDX3031021');
                                setTimeout(() => {
                                  setCentralTrackingResults({
                                    aramex: { loading: false, error: '', data: null },
                                    fedex: { loading: false, error: '', data: null },
                                    dhl: { loading: false, error: '', data: null }
                                  });
                                  setCentralHasSearched(false);
                                }, 10);
                              }}
                              className="text-[10px] bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg font-mono font-bold cursor-pointer transition shadow-xs"
                            >
                              FDX3031021 (FedEx)
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setCentralWaybill('DHL7741690');
                                setTimeout(() => {
                                  setCentralTrackingResults({
                                    aramex: { loading: false, error: '', data: null },
                                    fedex: { loading: false, error: '', data: null },
                                    dhl: { loading: false, error: '', data: null }
                                  });
                                  setCentralHasSearched(false);
                                }, 10);
                              }}
                              className="text-[10px] bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-lg font-mono font-bold cursor-pointer transition shadow-xs"
                            >
                              DHL7741690 (DHL)
                            </button>
                          </div>
                        </div>

                        {/* Multi-Carrier Results Section */}
                        {centralHasSearched && (
                          <div className="bg-white border border-slate-150 rounded-3xl p-5 shadow-xs space-y-4">
                            
                            {/* Tracking tabs for carriers */}
                            <div className="flex border-b border-slate-105 pb-1 gap-2 overflow-x-auto text-right">
                              {(['aramex', 'fedex', 'dhl'] as const).map((carrier) => {
                                const carrierStatus = centralTrackingResults[carrier];
                                const hasData = !!carrierStatus.data;
                                const hasError = !!carrierStatus.error;
                                return (
                                  <button
                                    key={carrier}
                                    type="button"
                                    onClick={() => setCentralActiveCarrierTab(carrier)}
                                    className={`px-4 py-2 text-xs font-black rounded-t-xl transition cursor-pointer shrink-0 border-b-2 font-sans ${
                                      centralActiveCarrierTab === carrier
                                        ? 'border-blue-600 text-blue-900 bg-blue-50/50'
                                        : 'border-transparent text-slate-500 hover:text-slate-800'
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 uppercase">
                                      <span>{carrier}</span>
                                      {carrierStatus.loading && (
                                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping inline-block"></span>
                                      )}
                                      {!carrierStatus.loading && hasData && (
                                        <span className="text-[9px] bg-emerald-500 text-white px-1.5 py-0.5 rounded font-bold font-sans">نشط</span>
                                      )}
                                      {!carrierStatus.loading && hasError && (
                                        <span className="text-[9px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded font-bold">غير مطابق</span>
                                      )}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>

                            {/* Active Tab Screen Details */}
                            <div>
                              {(() => {
                                const activeResult = centralTrackingResults[centralActiveCarrierTab];
                                
                                if (activeResult.loading) {
                                  return (
                                    <div className="text-center py-12 space-y-3 font-sans">
                                      <div className="animate-spin h-8 w-8 border-3 border-blue-600 border-t-transparent rounded-full mx-auto"></div>
                                      <p className="text-xs text-slate-500 font-bold">جاري الاستعلام المتزامن من خواديم التوجيه المباشرة للناقل...</p>
                                    </div>
                                  );
                                }

                                if (activeResult.error) {
                                  return (
                                    <div className="bg-slate-50 border rounded-2xl p-6 text-center space-y-2">
                                      <p className="text-xs text-slate-550 font-bold leading-relaxed font-sans">
                                        ⚠️ {activeResult.error}
                                      </p>
                                      <p className="text-[10px] text-slate-400 font-sans">
                                        قد لا يكون رقم البوليصة مسجلاً تحت هذا الناقل حالياً أو الطرد مخزن كمسودة.
                                      </p>
                                    </div>
                                  );
                                }

                                if (activeResult.data) {
                                  const payload = activeResult.data;
                                  return (
                                    <div className="space-y-5 text-right">
                                      
                                      {/* Horizontal Status Header */}
                                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 border rounded-2xl p-4 gap-3">
                                        <div className="space-y-1 text-right">
                                          <div className="flex items-center gap-2">
                                            <span className="font-mono text-xs font-black text-blue-900 bg-white border border-slate-200 px-2.5 py-1 rounded-xl shadow-xs select-all">
                                              {payload.waybillNumber}
                                            </span>
                                            <span className="text-[10px] font-sans font-black bg-[#163A6E] text-white px-2 py-0.5 rounded uppercase font-sans">
                                              {payload.carrier}
                                            </span>
                                          </div>
                                          <p className="text-[9px] text-slate-400 font-sans font-medium">
                                            مصدر الربط: <span className="font-sans font-bold text-slate-500">خادم الموزع المعتمد ({payload.source === 'AI_LIVE_API' ? 'Live API الذكي' : 'محاكي لوجستي'})</span>
                                          </p>
                                        </div>

                                        <div className="text-right space-y-1">
                                          <div className="text-[10px] text-slate-500 font-bold font-sans">الحالة الإجمالية:</div>
                                          <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-150 px-2.5 py-0.5 rounded-lg inline-block font-sans">
                                            {payload.statusAr}
                                          </span>
                                        </div>

                                        <div className="text-right space-y-1">
                                          <div className="text-[10px] text-slate-500 font-bold font-sans">التوصيل المتوقع:</div>
                                          <span className="text-xs font-black text-blue-700 bg-blue-50 border border-blue-150 px-2.5 py-0.5 rounded-lg inline-block font-sans">
                                            {payload.estimatedDelivery}
                                          </span>
                                        </div>
                                      </div>

                                      {/* Detailed Vertical Checkpoint Timeline */}
                                      <div className="space-y-4 pt-1">
                                        <h4 className="text-xs font-black text-slate-800 font-sans">📋 المحطات التفصيلية وسجل الحركة:</h4>
                                        <div className="relative border-r border-slate-200 pr-5 mr-3 py-1 space-y-5">
                                          {payload.checkpoints?.map((cp: any, idx: number) => {
                                            const isDelivered = cp.status === 'delivered';
                                            const isOut = cp.status === 'out_for_delivery';
                                            return (
                                              <div key={idx} className="relative text-right">
                                                <div className={`absolute -right-[23.5px] top-1.5 h-2.5 w-2.5 rounded-full border bg-white ${
                                                  isDelivered ? 'border-emerald-500 bg-emerald-500' : isOut ? 'border-blue-500 bg-blue-500' : 'border-slate-300'
                                                }`} />
                                                
                                                <div className="space-y-0.5 mt-0.5">
                                                  <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-[9px] font-mono font-bold text-slate-400 bg-slate-50 border px-1.5 py-0.5 rounded">
                                                      {cp.date}
                                                    </span>
                                                    <span className="text-[10px] font-black text-[#163A6E] font-sans">
                                                      📌 {cp.location}
                                                    </span>
                                                  </div>
                                                  <p className="text-[11px] text-slate-650 leading-relaxed font-sans font-medium">
                                                    {cp.description}
                                                  </p>
                                                </div>
                                              </div>
                                            );
                                          })}
                                        </div>
                                      </div>

                                    </div>
                                  );
                                }

                                return (
                                  <div className="text-center py-6 text-slate-400 text-xs font-sans">
                                    انقر على أحد التبويبات أعلاه لعرض مسار الناقل المقابل.
                                  </div>
                                );
                              })()}
                            </div>

                          </div>
                        )}

                        {/* Informational Helpful Box */}
                        <div className="bg-slate-50 border border-slate-150 rounded-3xl p-4 flex gap-3 text-right">
                          <span className="text-sm">💡</span>
                          <div className="space-y-0.5">
                            <h4 className="text-[11px] font-black text-slate-800 font-sans">كيف يعمل نظام الربط اللوجستي المتعدد؟</h4>
                            <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
                              تقوم بوابة شيب جيت (Shipgate) بإرسال استعلام موجه لحظي في نفس الوقت لخواديم كل ومزودي النقل المختارين ومقارنة مسارات الحزم للحصول على التفاصيل بدون الحاجة للتحديث اليدوي في كل موقع بمفرده.
                            </p>
                          </div>
                        </div>

                      </div>
                    )}

                  </div>

                </div>
              ) : (
                /* Unauthenticated Guest Portal View with Login incentive card */
                <div className="bg-white border border-slate-150 rounded-3xl p-8 sm:p-12 text-center max-w-xl mx-auto space-y-6 shadow-xs">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#163A6E] shadow-inner">
                    <History className="h-9 w-9 text-blue-700 animate-spin-slow" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-black text-slate-800 font-sans">تسجيل الدخول لتتبع طرودك وعناوينك</h3>
                    <p className="text-xs text-slate-455 leading-relaxed font-sans max-w-sm mx-auto">
                      جميع طلبات الشحن وبوليصات التأكيد لحساباتكم والرموز الوطنية وعناوين عملائكم يتم مزامنتها سحابياً بطرق مشفرة وآمنة بالكامل للوصول من أي مكان.
                    </p>
                  </div>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setIsAuthOpen(true)}
                      className="w-full text-center rounded-2xl bg-[#163A6E] hover:bg-slate-800 text-white font-extrabold py-3.5 text-xs shadow-md transition cursor-pointer font-sans"
                    >
                      متابعة تسجيل الدخول الآمن للحساب 🔒
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Checkout Booking bank transfer portal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        onSubmit={handleCheckoutSubmit}
        estimate={estimate}
        carrier={selectedCheckoutCarrier}
        price={selectedCheckoutPrice}
        carriers={carriers}
        bankName={bankName}
        bankAccountName={bankAccountName}
        bankAccountNumber={bankAccountNumber}
        bankIban={bankIban}
        isBankTransferEnabled={isBankTransferEnabled}
        isWalletPaymentEnabled={isWalletPaymentEnabled}
        user={user}
        globalSavedAddresses={globalSavedAddresses}
        setGlobalSavedAddresses={setGlobalSavedAddresses}
        globalCouponsList={couponsList}
        setGlobalCouponsList={setCouponsList}
      />

      {/* 🧾 Monthly Invoice / Statement Modal */}
      <MonthlyInvoiceModal
        isOpen={monthlyInvoiceModalOpen}
        onClose={() => setMonthlyInvoiceModalOpen(false)}
        orders={orders}
        user={user}
      />

      {/* 🧾 In-App Tax Invoice Modal */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-905/60 backdrop-blur-sm shadow-2xl overflow-y-auto" onClick={() => setInvoiceOrder(null)}>
          <style>{`
            @media print {
              body > *:not(#print-invoice-root) {
                display: none !important;
              }
              #print-invoice-root {
                position: fixed;
                inset: 0;
                background: white !important;
                z-index: 99999;
                overflow: visible !important;
                padding: 0 !important;
                margin: 0 !important;
              }
              .no-print {
                display: none !important;
              }
            }
          `}</style>
          <div 
            id="print-invoice-root"
            className="relative max-w-2xl w-full rounded-3xl overflow-hidden bg-white shadow-2xl border border-slate-200 p-6 md:p-8 space-y-6 text-right" 
            dir="rtl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Action buttons (no-print) */}
            <div className="no-print flex justify-between items-center border-b pb-4">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="rounded-xl bg-[#163A6E] hover:bg-slate-800 text-white font-black px-4 py-2 text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer font-sans"
                >
                  <span>🖨️ طباعة الفاتورة</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" 
                      + "رقم الطلب,التاريخ,الناقل,المستلم,من,إلى,السعر\n"
                      + `${invoiceOrder.id},${invoiceOrder.createdAt},${invoiceOrder.carrier},${invoiceOrder.recipientName},${invoiceOrder.fromCountry},${invoiceOrder.toCountry},${invoiceOrder.price}`;
                    const encodedUri = encodeURI(csvContent);
                    const link = document.createElement("a");
                    link.setAttribute("href", encodedUri);
                    link.setAttribute("download", `فاتورة_${invoiceOrder.id}.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-850 font-black px-3 py-2 text-xs transition flex items-center gap-1 cursor-pointer font-sans"
                >
                  <span>📥 تصدير CSV</span>
                </button>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceOrder(null)}
                className="text-slate-400 hover:text-slate-600 font-extrabold text-xs p-1 hover:bg-slate-50 rounded-lg cursor-pointer transition"
              >
                إغلاق ✕
              </button>
            </div>

            {/* Print Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-dashed pb-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2 bg-[#163A6E] text-white px-3 py-1.5 rounded-xl max-w-fit font-black font-sans text-sm">
                  <span>⚓</span>
                  <span>شِب قيت لوجستيكس</span>
                </div>
                <p className="text-[10px] text-slate-400 font-bold">بوابة مقارنة الأسعار وحجز الشحنات الدولية والمحلية</p>
                <p className="text-[10px] text-slate-400 font-mono">الرقم الضريبي م ر: 310129382900003</p>
              </div>

              {/* Simulated QR Code & Tax Label */}
              <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-150">
                <div className="text-right space-y-0.5">
                  <h4 className="text-[10px] font-black text-[#163A6E] font-sans">فاتورة ضريبية مبسطة</h4>
                  <p className="text-[9px] text-slate-450 font-medium font-sans">مطابقة لهيئة الزكاة والضريبة والجمارك</p>
                  <p className="text-[9px] font-mono text-slate-500 font-bold">الريد: {invoiceOrder.id}</p>
                </div>
                {/* Visual custom QR box */}
                <div className="w-14 h-14 bg-white p-1 border rounded-lg flex flex-col justify-between">
                  <div className="grid grid-cols-4 gap-0.5 h-full w-full">
                    {[1, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 1].map((val, i) => (
                      <div key={i} className={`rounded-[1px] ${val ? 'bg-slate-900' : 'bg-transparent'}`} />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Invoice Meta */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border text-xs text-right font-sans">
              <div>
                <span className="text-slate-400 font-bold block text-[10px]">رقم الفاتورة:</span>
                <span className="font-mono font-black text-slate-800">{invoiceOrder.id?.replace('SG-ORD-', 'INV-')}</span>
              </div>
              <div>
                <span className="text-slate-400 font-bold block text-[10px]">تاريخ الإصدار:</span>
                <span className="font-mono font-medium text-slate-850">
                  {invoiceOrder.createdAt ? new Date(invoiceOrder.createdAt).toLocaleDateString('ar-SA') : '-'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 font-bold block text-[10px]">حالة السداد:</span>
                <span className="bg-emerald-105 text-emerald-800 text-[9px] font-black px-1.5 py-0.5 rounded border border-emerald-200">مدفوع ✓</span>
              </div>
              <div>
                <span className="text-slate-400 font-bold block text-[10px]">شركة النقل:</span>
                <span className="uppercase text-blue-900 font-black">{invoiceOrder.carrier}</span>
              </div>
            </div>

            {/* Address Physical Ledger */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 leading-relaxed text-xs">
              <div className="border rounded-2xl p-4 bg-slate-50/30 space-y-2">
                <h4 className="font-black text-slate-800 border-b pb-1">👤 بيانات المستلم (To):</h4>
                <div className="space-y-1 font-sans">
                  <div><strong>الاسم:</strong> {invoiceOrder.recipientName}</div>
                  <div><strong>الجوال:</strong> {invoiceOrder.recipientPhone}</div>
                  <div><strong>الدولة:</strong> {invoiceOrder.toCountry}</div>
                  <p className="text-slate-500 font-medium bg-white p-2 rounded-lg border text-[11px] mt-1 pr-1.5 border-slate-100 leading-relaxed">
                    <strong>تفاصيل الوجهة:</strong> {invoiceOrder.recipientAddress}
                  </p>
                </div>
              </div>

              <div className="border rounded-2xl p-4 bg-slate-50/30 space-y-2">
                <h4 className="font-black text-slate-800 border-b pb-1">📦 تفاصيل الشحنة (Cargo):</h4>
                <div className="space-y-1 font-sans">
                  <div><strong>محتوى الطرد:</strong> {invoiceOrder.shipmentContent || 'بضائع لوجستية عامة'}</div>
                  <div><strong>الوزن الإجمالي:</strong> {invoiceOrder.weight} كجم</div>
                  <div><strong>مسار الشحن:</strong> {invoiceOrder.fromCountry} ⇄ {invoiceOrder.toCountry}</div>
                  <div><strong>رقم البوليصة:</strong> <span className="font-mono font-black text-blue-900 uppercase text-[11px] bg-blue-50 px-1 py-0.5 rounded">{invoiceOrder.waybillNumber || ' SG-WAYBILL'}</span></div>
                </div>
              </div>
            </div>

            {/* Tables Breakdown */}
            <div className="border rounded-3xl overflow-hidden font-sans">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-700 font-black border-b">
                    <th className="p-3">وصف العملية اللوجستية</th>
                    <th className="p-3 text-center">الكمية</th>
                    <th className="p-3 text-left">المبلغ</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-650">
                  <tr>
                    <td className="p-3">
                      <strong>رسوم الشحن الأساسية وتوليد البوليصة اللوجستية</strong>
                      <span className="block text-[10px] text-slate-400 mt-0.5">الناقل: {invoiceOrder.carrier.toUpperCase()} | الوزن المعتمد: {invoiceOrder.weight} كجم</span>
                    </td>
                    <td className="p-3 text-center font-mono">1</td>
                    <td className="p-3 text-left font-mono">{(invoiceOrder.price / 1.15).toFixed(2)} ر.س</td>
                  </tr>
                  <tr className="bg-slate-50/30 font-bold text-slate-800">
                    <td className="p-3" colSpan={2}>المجموع الفرعي (غير شامل الضريبة):</td>
                    <td className="p-3 text-left font-mono">{(invoiceOrder.price / 1.15).toFixed(2)} ر.س</td>
                  </tr>
                  <tr className="bg-slate-50/30 font-bold text-slate-600">
                    <td className="p-3" colSpan={2}>ضريبة القيمة المضافة (15%):</td>
                    <td className="p-3 text-left font-mono">{(invoiceOrder.price * 0.15 / 1.15).toFixed(2)} ر.س</td>
                  </tr>
                  <tr className="bg-[#163A6E] text-white font-black text-sm">
                    <td className="p-3" colSpan={2}>الإجمالي النهائي المستحق والمدفوع:</td>
                    <td className="p-3 text-left font-mono">{(invoiceOrder.price).toFixed(2)} ر.س</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Footer stamp */}
            <div className="flex justify-between items-center bg-slate-50 p-4 rounded-3xl border border-slate-150">
              <div className="space-y-1">
                <span className="text-[10px] font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg inline-block">حالة الدفع: مدفوع بالكامل إلكترونياً</span>
                <p className="text-[9px] text-slate-450 font-sans leading-none font-medium text-right">فاتورة معتمدة صادرة آلياً من منصة شِب قيت الموحدة لخدمات الشحن السريع بالشرق الأوسط.</p>
              </div>
              <div className="relative w-16 h-16 rounded-full border-2 border-emerald-600/40 flex items-center justify-center p-1 text-center select-none rotate-12">
                <span className="text-[7.5px] font-bold text-emerald-600/80 uppercase font-sans tracking-tighter">
                  SHIPGATE<br />PAID<br />مدفوع 
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Overlay */}
      {lightboxImgUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm shadow-2xl" onClick={() => setLightboxImgUrl(null)}>
          <div className="relative max-w-3xl w-full rounded-2xl overflow-hidden bg-white p-4" onClick={(e) => e.stopPropagation()}>
            {lightboxImgUrl.startsWith('data:application/pdf') ? (
              <div className="w-full h-[75vh] flex flex-col justify-between">
                <iframe
                  src={lightboxImgUrl}
                  title="معاينة ملف PDF"
                  className="w-full flex-1 rounded border border-slate-205"
                />
                <div className="flex justify-center pt-3 gap-2">
                  <a
                    href={lightboxImgUrl}
                    download="Shippment_Receipt_Or_Waybill.pdf"
                    className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-black rounded-xl transition flex items-center gap-1.5"
                  >
                    <FileText className="h-4 w-4" />
                    <span>تحميل ملف PDF المرفق</span>
                  </a>
                </div>
              </div>
            ) : (
              <img
                src={lightboxImgUrl}
                alt="معاينة مستند المسار"
                referrerPolicy="no-referrer"
                className="max-h-[80vh] w-full object-contain mx-auto rounded"
              />
            )}
            <button
              id="close-user-lightbox"
              type="button"
              onClick={() => setLightboxImgUrl(null)}
              className="absolute top-4 left-4 h-8 w-8 rounded-full bg-slate-900 text-white flex items-center justify-center hover:bg-slate-850 transition shadow"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Simulated Footer trust badges */}
      <footer className="mt-20 border-t border-slate-100 bg-white py-12 text-slate-600 font-sans" dir="rtl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-slate-900">{footerCol1Title}</h4>
              <p className="text-xs text-slate-400 leading-normal max-w-xs whitespace-pre-wrap">
                {footerCol1Desc}
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900">{footerCol2Title}</h4>
              <ul className="text-xs text-slate-500 space-y-2">
                <li className="whitespace-pre-wrap">{footerCol2Bullet1}</li>
                <li className="whitespace-pre-wrap">{footerCol2Bullet2}</li>
                <li className="whitespace-pre-wrap">{footerCol2Bullet3}</li>
                <li className="pt-2 border-t border-slate-100 flex flex-wrap gap-x-3 gap-y-1 font-black text-blue-600">
                  <button type="button" onClick={() => { setCurrentTab('calculator'); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="hover:underline cursor-pointer">الشحن الدولي</button>
                  <button type="button" onClick={() => { setCurrentTab('local-shipping'); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="hover:underline text-emerald-600 font-bold cursor-pointer">الشحن الداخلي 🇸🇦</button>
                  <button type="button" onClick={() => { setCurrentTab('how-it-works'); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="hover:underline cursor-pointer">كيف نعمل؟</button>
                  <button type="button" onClick={() => { setCurrentTab('about'); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="hover:underline cursor-pointer">من نحن</button>
                  <button type="button" onClick={() => { setCurrentTab('faq'); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="hover:underline cursor-pointer">الأسئلة الشائعة</button>
                  <button type="button" onClick={() => { setCurrentTab('contact'); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="hover:underline cursor-pointer font-sans">اتصل بنا</button>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-black text-indigo-700 flex items-center gap-1">
                <span>{footerCol3Title}</span>
              </h4>
              <p className="text-xs text-slate-550 leading-relaxed font-sans whitespace-pre-wrap">
                {footerCol3Desc}
              </p>
              <div className="text-[10px] text-slate-400 font-mono mt-2 whitespace-pre-wrap">
                {footerCol3Contact}
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-slate-100 pt-8 text-center text-xs text-slate-400">
            &copy; {new Date().getFullYear()} {footerCopyright}
          </div>
        </div>
      </footer>

      {/* Auth Register Login trigger */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLogin={handleLogin}
        userAccounts={userAccounts}
        setUserAccounts={setUserAccounts}
        clientDb={clientDbRef.current || undefined}
      />

      {/* Order Success Modal - triggers on checkout submission */}
      <OrderSuccessModal
        isOpen={lastCreatedOrder !== null}
        onClose={() => setLastCreatedOrder(null)}
        order={lastCreatedOrder}
        adminWhatsApp={adminWhatsApp}
        adminEmail={adminEmail}
      />

      {/* Floating Assistance WhatsApp Widget */}
      <div className="fixed bottom-6 left-6 z-50 flex flex-col items-end gap-3 font-sans" dir="rtl">
        <AnimatePresence>
          {isSupportOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              className="w-80 rounded-2xl border border-slate-100 bg-white shadow-2xl overflow-hidden text-right"
            >
              {/* Widget Header */}
              <div className="bg-[#128C7E] text-white p-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="relative w-9 h-9">
                    <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full bg-emerald-400 border border-white"></span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 select-none">
                      <span className="text-xs font-black">SG</span>
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white">الدعم المباشر | شِب قيت</h4>
                    <span className="text-[9px] text-emerald-100 font-bold block mt-0.5">متصل الآن • يجيب خلال دقيقة</span>
                  </div>
                </div>
                <button
                  id="close-support-bubble"
                  onClick={() => setIsSupportOpen(false)}
                  className="rounded-lg p-1 text-white hover:bg-white/10 transition"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Chat messages */}
              <div className="p-4 space-y-3.5 bg-slate-50 min-h-[140px] text-xs">
                <div className="bg-white rounded-2xl rounded-tr-none p-3 shadow-sm text-slate-700 leading-relaxed font-bold border border-slate-100 max-w-[90%]">
                  مرحباً بك في شِب قيت! 👋 
                  <br />
                  نهتم بمساعدتك في تفاصيل الشحن والوزن وحساب تكلفتك. اكتب استفسارك بالأسفل لبدء التحدث مباشرة معنا على الوتساب:
                </div>

                <div className="relative mt-2">
                  <textarea
                    id="support-textarea"
                    rows={2}
                    value={customSupportMsg}
                    onChange={(e) => setCustomSupportMsg(e.target.value)}
                    placeholder="اكتب رسالتك أو استفسارك هنا..."
                    className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 transition focus:border-[#128C7E] focus:outline-none focus:ring-1 focus:ring-[#128C7E]/40"
                  />
                </div>
              </div>

              {/* Chat action footer */}
              <div className="p-3 border-t border-slate-100 bg-white">
                <button
                  id="launch-support-wa"
                  onClick={() => {
                    const cleanPhone = adminWhatsApp.replace(/[\s\+\-]/g, '');
                    const defaultMsg = customSupportMsg.trim() || 'مرحباً شوب قيت، أرغب في الاستفسار عن خدمات ومقارنة أسعار الشحن المتاحة.';
                    window.open(`https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(defaultMsg)}`, '_blank', 'noreferrer,noopener');
                    setCustomSupportMsg('');
                    setIsSupportOpen(false);
                  }}
                  className="w-full rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white py-2.5 font-black transition text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-md shadow-emerald-500/10"
                >
                  <Send className="h-3.5 w-3.5 text-white" />
                  <span>بدء التحدث عبر الوتساب</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Support floating button */}
        <motion.button
          id="toggle-floating-support"
          onClick={() => setIsSupportOpen(!isSupportOpen)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex h-12 items-center gap-2 rounded-full bg-[#25D366] px-4 text-white shadow-xl hover:bg-[#20ba59] transition cursor-pointer select-none"
        >
          <div className="relative">
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500 animate-ping"></span>
            <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500"></span>
            <MessageSquare className="h-5 w-5 text-white" />
          </div>
          <span className="text-xs font-black tracking-wide text-white">مساعدة وتساب</span>
        </motion.button>
      </div>

      {/* Simulated Email Server Logs Toast (Simulation support for sandbox environment testing) */}
      {(() => {
        const visibleRecoveries = userAccounts.filter(u => 
          u.recoveryCode && 
          u.recoveryRequestedAt && 
          !dismissedRecoveries.includes(u.email + "_" + u.recoveryCode)
        );
        if (visibleRecoveries.length === 0) return null;
        return (
          <div className="fixed bottom-4 left-4 z-[9999] max-w-sm w-full space-y-2 pointer-events-auto">
            {visibleRecoveries.map(client => (
              <div 
                key={client.email}
                className="bg-slate-900 border border-slate-800 text-white rounded-2xl p-4 shadow-2xl flex flex-col gap-2 font-sans text-right relative overflow-hidden"
              >
                {/* Visual Accent */}
                <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 animate-pulse"></div>
                
                <div className="flex justify-between items-start gap-4 animate-in fade-in slide-in-from-bottom duration-200">
                  <span className="text-[10px] font-black tracking-widest text-amber-400 font-mono uppercase bg-amber-500/10 px-2 py-0.5 rounded-md leading-none">
                    📬 محاكي خادم البريد (sandbox-mock-smtp)
                  </span>
                  <button
                    onClick={() => setDismissedRecoveries(prev => [...prev, client.email + "_" + client.recoveryCode])}
                    className="text-slate-400 hover:text-white transition rounded-md p-0.5 leading-none cursor-pointer"
                  >
                    ×
                  </button>
                </div>
                
                <div className="space-y-1 mt-1 text-2xs text-slate-300">
                  <p>تم تسليم رسالة استعادة الرقم السري لعنوان العميل:</p>
                  <p className="font-mono text-xs font-bold text-slate-100">{client.email}</p>
                </div>
                
                <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center mt-1 font-sans">
                  <div className="text-right">
                    <span className="text-[9px] text-slate-400 block font-bold">كود التفعيل (أرسل للإيميل)</span>
                    <span className="font-mono text-sm font-black text-amber-400 tracking-widest mt-0.5 block">{client.recoveryCode}</span>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(client.recoveryCode || '');
                      alert('تم نسخ الكود بنجاح!');
                    }}
                    className="text-[10px] font-extrabold text-white bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 px-2.5 py-1 rounded-lg transition cursor-pointer"
                  >
                    نسخ الكود
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      })()}

      {/* Sync Diagnostics Modal */}
      <SyncDiagnosticsModal
        isOpen={isSyncDiagnosticsOpen}
        onClose={() => setIsSyncDiagnosticsOpen(false)}
        isDbConnected={isDbConnected}
        onForcePull={handleForcePull}
        onForcePush={handleForcePush}
        userAccounts={userAccounts}
        rates={rates}
        orders={orders}
        isFirestoreQuotaExceeded={isFirestoreQuotaExceeded}
      />
    </div>
  );
}
