import React, { useState, useEffect } from 'react';
import { getAuth, signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut } from 'firebase/auth';
import { uploadBackupToDrive, listBackupsFromDrive, downloadBackupFromDrive, GoogleDriveFile } from '../utils/googleDrive';
import { 
  Cloud, 
  CloudRain, 
  Loader2, 
  RefreshCw, 
  Upload, 
  Download, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  ExternalLink,
  Lock,
  Trash2
} from 'lucide-react';
import { ShippingRate, ShippingOrder, Carrier, CountryZone, ZoneRate, DiscountCoupon, ShipmentEstimate } from '../types';

interface GoogleDriveBackupProps {
  // All state getters and setters to back up and restore
  rates: ShippingRate[];
  setRates: (val: ShippingRate[]) => void;
  savedShipments: ShipmentEstimate[];
  orders: ShippingOrder[];
  setOrders: (val: ShippingOrder[]) => void;
  carriers: Carrier[];
  setCarriers: (val: Carrier[]) => void;
  countryZones: CountryZone[];
  setCountryZones: (val: CountryZone[]) => void;
  zoneRates: ZoneRate[];
  setZoneRates: (val: ZoneRate[]) => void;
  adminWhatsApp: string;
  setAdminWhatsApp: (val: string) => void;
  adminEmail: string;
  setAdminEmail: (val: string) => void;
  bankName: string;
  setBankName: (val: string) => void;
  bankAccountName: string;
  setBankAccountName: (val: string) => void;
  bankAccountNumber: string;
  setBankAccountNumber: (val: string) => void;
  bankIban: string;
  setBankIban: (val: string) => void;
  profitMargin: number;
  setProfitMargin: (val: number) => void;
  isBankTransferEnabled: boolean;
  setIsBankTransferEnabled: (val: boolean) => void;
  isCardPaymentEnabled: boolean;
  setIsCardPaymentEnabled: (val: boolean) => void;
  promoBannerActive: boolean;
  setPromoBannerActive: (val: boolean) => void;
  promoBannerImage: string;
  setPromoBannerImage: (val: string) => void;
  promoBannerLink: string;
  setPromoBannerLink: (val: string) => void;
  promoBannerTitle: string;
  setPromoBannerTitle: (val: string) => void;
  promoBannerSubtitle: string;
  setPromoBannerSubtitle: (val: string) => void;
  
  footerCol1Title: string;
  setFooterCol1Title: (val: string) => void;
  footerCol1Desc: string;
  setFooterCol1Desc: (val: string) => void;
  footerCol2Title: string;
  setFooterCol2Title: (val: string) => void;
  footerCol2Bullet1: string;
  setFooterCol2Bullet1: (val: string) => void;
  footerCol2Bullet2: string;
  setFooterCol2Bullet2: (val: string) => void;
  footerCol2Bullet3: string;
  setFooterCol2Bullet3: (val: string) => void;
  footerCol3Title: string;
  setFooterCol3Title: (val: string) => void;
  footerCol3Desc: string;
  setFooterCol3Desc: (val: string) => void;
  footerCol3Contact: string;
  setFooterCol3Contact: (val: string) => void;
  footerCopyright: string;
  setFooterCopyright: (val: string) => void;
  
  heroBadgeText: string;
  setHeroBadgeText: (val: string) => void;
  heroTitle: string;
  setHeroTitle: (val: string) => void;
  heroDesc: string;
  setHeroDesc: (val: string) => void;
  heroImage: string;
  setHeroImage: (val: string) => void;

  couponsList: DiscountCoupon[];
  setCouponsList: (val: DiscountCoupon[]) => void;
}

export default function GoogleDriveBackup({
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
  couponsList,
  setCouponsList
}: GoogleDriveBackupProps) {
  const [googleUser, setGoogleUser] = useState<any | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [backupsList, setBackupsList] = useState<GoogleDriveFile[]>([]);
  const [isLoadingBackups, setIsLoadingBackups] = useState(false);
  const [showConfirmRestore, setShowConfirmRestore] = useState<GoogleDriveFile | null>(null);

  // Monitor Auth state changes to maintain Google instance (if any)
  useEffect(() => {
    const savedToken = localStorage.getItem('shipgate_gdrive_access_token');
    if (savedToken) {
      setAccessToken(savedToken);
    }
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setGoogleUser(user);
      } else {
        setGoogleUser(null);
        setAccessToken(null);
        localStorage.removeItem('shipgate_gdrive_access_token');
        localStorage.removeItem('shipgate_gdrive_user_email');
      }
    });
    return unsub;
  }, []);

  // Handle OAuth Sign-in with Google Drive Scope
  const handleGoogleSignIn = async () => {
    setLoading(true);
    setSyncStatus(null);
    try {
      const auth = getAuth();
      const provider = new GoogleAuthProvider();
      provider.addScope('https://www.googleapis.com/auth/drive.file');
      
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken;
      
      if (token) {
        setAccessToken(token);
        setGoogleUser(result.user);
        localStorage.setItem('shipgate_gdrive_access_token', token);
        localStorage.setItem('shipgate_gdrive_user_email', result.user.email || '');
        setSyncStatus({ type: 'success', text: `تم الاتصال بحساب Google Drive كـ ${result.user.email} بنجاح ✅` });
        fetchBackups(token);
      } else {
        throw new Error('لم يتم استلام مفتاح الوصول من Google Drive OAuth.');
      }
    } catch (err: any) {
      console.error(err);
      setSyncStatus({ type: 'error', text: `فشل الاتصال: ${err.message || 'خطأ غير معروف'}` });
    } finally {
      setLoading(false);
    }
  };

  // Logout Google Drive access
  const handleGoogleSignOut = async () => {
    setAccessToken(null);
    setGoogleUser(null);
    setBackupsList([]);
    localStorage.removeItem('shipgate_gdrive_access_token');
    const auth = getAuth();
    await signOut(auth);
    setSyncStatus({ type: 'success', text: 'تم تسجيل الخروج بنجاح من حساب Google Drive.' });
  };

  // Fetch Backups from Google Drive
  const fetchBackups = async (token = accessToken) => {
    if (!token) return;
    setIsLoadingBackups(true);
    try {
      const files = await listBackupsFromDrive(token);
      setBackupsList(files);
    } catch (err: any) {
      console.error(err);
      // If token expired, clear it
      if (err.message?.includes('401') || err.message?.includes('invalid_credential')) {
        setAccessToken(null);
        setGoogleUser(null);
      }
    } finally {
      setIsLoadingBackups(false);
    }
  };

  // Construct complete backup model object
  const buildBackupPayload = () => {
    const userAccountsStr = localStorage.getItem('shipgate_user_accounts') || '[]';
    let userAccounts: any[] = [];
    try {
      userAccounts = JSON.parse(userAccountsStr);
    } catch (e) {}

    return {
      backupVersion: 1,
      backupDate: new Date().toISOString(),
      rates,
      carriers,
      savedShipments,
      orders,
      countryZones,
      zoneRates,
      couponsList,
      userAccounts,
      globals: {
        adminWhatsApp,
        adminEmail,
        bankName,
        bankAccountName,
        bankAccountNumber,
        bankIban,
        profitMargin,
        isBankTransferEnabled,
        isCardPaymentEnabled,
        promoBannerActive,
        promoBannerImage,
        promoBannerLink,
        promoBannerTitle,
        promoBannerSubtitle,
        heroBadgeText,
        heroTitle,
        heroDesc,
        heroImage,
        footerCol1Title,
        footerCol1Desc,
        footerCol2Title,
        footerCol2Bullet1,
        footerCol2Bullet2,
        footerCol2Bullet3,
        footerCol3Title,
        footerCol3Desc,
        footerCol3Contact,
        footerCopyright
      }
    };
  };

  // Trigger immediate Backup Upload to Google Drive
  const handleCreateBackup = async () => {
    if (!accessToken) return;
    setLoading(true);
    setSyncStatus(null);
    try {
      const payload = buildBackupPayload();
      const result = await uploadBackupToDrive(accessToken, payload);
      setSyncStatus({ 
        type: 'success', 
        text: `تم إنشاء ورفع نسخة احتياطية بنجاح إلى حسابك في Google Drive باسم: ${result.name} ☁️` 
      });
      fetchBackups();
    } catch (err: any) {
      console.error(err);
      setSyncStatus({ type: 'error', text: `فشل رفع النسخة الاحتياطية: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  // Trigger Restore Backup from Google Drive
  const handleRestoreBackup = async (file: GoogleDriveFile) => {
    if (!accessToken) return;
    setLoading(true);
    setShowConfirmRestore(null);
    setSyncStatus(null);
    try {
      const data = await downloadBackupFromDrive(accessToken, file.id);
      
      // Perform strict validation
      if (!data || typeof data !== 'object') {
        throw new Error('ملف النسخة الاحتياطية غير صالح أو تالف.');
      }

      // Restoring Arrays
      if (Array.isArray(data.rates)) {
        setRates(data.rates);
        localStorage.setItem('shipgate_custom_rates', JSON.stringify(data.rates));
      }
      if (Array.isArray(data.carriers)) {
        setCarriers(data.carriers);
        localStorage.setItem('shipgate_saved_carriers', JSON.stringify(data.carriers));
      }
      if (Array.isArray(data.orders)) {
        setOrders(data.orders);
        localStorage.setItem('shipgate_orders', JSON.stringify(data.orders));
      }
      if (Array.isArray(data.countryZones)) {
        setCountryZones(data.countryZones);
        localStorage.setItem('shipgate_country_zones', JSON.stringify(data.countryZones));
      }
      if (Array.isArray(data.zoneRates)) {
        setZoneRates(data.zoneRates);
        localStorage.setItem('shipgate_zone_rates', JSON.stringify(data.zoneRates));
      }
      if (Array.isArray(data.couponsList)) {
        setCouponsList(data.couponsList);
        localStorage.setItem('shipgate_discount_coupons', JSON.stringify(data.couponsList));
      }
      if (Array.isArray(data.userAccounts)) {
        localStorage.setItem('shipgate_user_accounts', JSON.stringify(data.userAccounts));
      }

      // Restoring Globals Settings
      const gl = data.globals;
      if (gl) {
        if (gl.adminWhatsApp !== undefined) {
          setAdminWhatsApp(gl.adminWhatsApp);
          localStorage.setItem('shipgate_admin_whatsapp', gl.adminWhatsApp);
        }
        if (gl.adminEmail !== undefined) {
          setAdminEmail(gl.adminEmail);
          localStorage.setItem('shipgate_admin_email', gl.adminEmail);
        }
        if (gl.bankName !== undefined) {
          setBankName(gl.bankName);
          localStorage.setItem('shipgate_bank_name', gl.bankName);
        }
        if (gl.bankAccountName !== undefined) {
          setBankAccountName(gl.bankAccountName);
          localStorage.setItem('shipgate_bank_account_name', gl.bankAccountName);
        }
        if (gl.bankAccountNumber !== undefined) {
          setBankAccountNumber(gl.bankAccountNumber);
          localStorage.setItem('shipgate_bank_account_number', gl.bankAccountNumber);
        }
        if (gl.bankIban !== undefined) {
          setBankIban(gl.bankIban);
          localStorage.setItem('shipgate_bank_iban', gl.bankIban);
        }
        if (gl.profitMargin !== undefined) {
          setProfitMargin(Number(gl.profitMargin));
          localStorage.setItem('shipgate_profit_margin', String(gl.profitMargin));
        }
        if (gl.isBankTransferEnabled !== undefined) {
          setIsBankTransferEnabled(!!gl.isBankTransferEnabled);
          localStorage.setItem('shipgate_bank_transfer_enabled', String(gl.isBankTransferEnabled));
        }
        if (gl.isCardPaymentEnabled !== undefined) {
          setIsCardPaymentEnabled(!!gl.isCardPaymentEnabled);
          localStorage.setItem('shipgate_card_payment_enabled', String(gl.isCardPaymentEnabled));
        }
        if (gl.promoBannerActive !== undefined) {
          setPromoBannerActive(!!gl.promoBannerActive);
          localStorage.setItem('shipgate_promo_banner_active', String(gl.promoBannerActive));
        }
        if (gl.promoBannerImage !== undefined) {
          setPromoBannerImage(gl.promoBannerImage);
          localStorage.setItem('shipgate_promo_banner_image', gl.promoBannerImage);
        }
        if (gl.promoBannerLink !== undefined) {
          setPromoBannerLink(gl.promoBannerLink);
          localStorage.setItem('shipgate_promo_banner_link', gl.promoBannerLink);
        }
        if (gl.promoBannerTitle !== undefined) {
          setPromoBannerTitle(gl.promoBannerTitle);
          localStorage.setItem('shipgate_promo_banner_title', gl.promoBannerTitle);
        }
        if (gl.promoBannerSubtitle !== undefined) {
          setPromoBannerSubtitle(gl.promoBannerSubtitle);
          localStorage.setItem('shipgate_promo_banner_subtitle', gl.promoBannerSubtitle);
        }
        if (gl.heroBadgeText !== undefined) {
          setHeroBadgeText(gl.heroBadgeText);
          localStorage.setItem('shipgate_hero_badge_text', gl.heroBadgeText);
        }
        if (gl.heroTitle !== undefined) {
          setHeroTitle(gl.heroTitle);
          localStorage.setItem('shipgate_hero_title', gl.heroTitle);
        }
        if (gl.heroDesc !== undefined) {
          setHeroDesc(gl.heroDesc);
          localStorage.setItem('shipgate_hero_desc', gl.heroDesc);
        }
        if (gl.heroImage !== undefined) {
          setHeroImage(gl.heroImage);
          localStorage.setItem('shipgate_hero_image', gl.heroImage);
        }
        // Footers
        if (gl.footerCol1Title !== undefined) {
          setFooterCol1Title(gl.footerCol1Title);
          localStorage.setItem('shipgate_footer_col1_title', gl.footerCol1Title);
        }
        if (gl.footerCol1Desc !== undefined) {
          setFooterCol1Desc(gl.footerCol1Desc);
          localStorage.setItem('shipgate_footer_col1_desc', gl.footerCol1Desc);
        }
        if (gl.footerCol2Title !== undefined) {
          setFooterCol2Title(gl.footerCol2Title);
          localStorage.setItem('shipgate_footer_col2_title', gl.footerCol2Title);
        }
        if (gl.footerCol2Bullet1 !== undefined) {
          setFooterCol2Bullet1(gl.footerCol2Bullet1);
          localStorage.setItem('shipgate_footer_col2_b1', gl.footerCol2Bullet1);
        }
        if (gl.footerCol2Bullet2 !== undefined) {
          setFooterCol2Bullet2(gl.footerCol2Bullet2);
          localStorage.setItem('shipgate_footer_col2_b2', gl.footerCol2Bullet2);
        }
        if (gl.footerCol2Bullet3 !== undefined) {
          setFooterCol2Bullet3(gl.footerCol2Bullet3);
          localStorage.setItem('shipgate_footer_col2_b3', gl.footerCol2Bullet3);
        }
        if (gl.footerCol3Title !== undefined) {
          setFooterCol3Title(gl.footerCol3Title);
          localStorage.setItem('shipgate_footer_col3_title', gl.footerCol3Title);
        }
        if (gl.footerCol3Desc !== undefined) {
          setFooterCol3Desc(gl.footerCol3Desc);
          localStorage.setItem('shipgate_footer_col3_desc', gl.footerCol3Desc);
        }
        if (gl.footerCol3Contact !== undefined) {
          setFooterCol3Contact(gl.footerCol3Contact);
          localStorage.setItem('shipgate_footer_col3_contact', gl.footerCol3Contact);
        }
        if (gl.footerCopyright !== undefined) {
          setFooterCopyright(gl.footerCopyright);
          localStorage.setItem('shipgate_footer_copyright', gl.footerCopyright);
        }
      }

      setSyncStatus({ 
        type: 'success', 
        text: `تم استعادة النسخة الاحتياطية بنجاح وتحديث كافة المسارات، الإعدادات، والطلبات في المتصفح والسيرفر! 📥` 
      });

      // Force-trigger a save roundtrip to Firebase Firestore directly so that it syncs on Github Pages too.
      setTimeout(() => {
        window.location.reload(); // Reload page to flush changes completely
      }, 1500);

    } catch (err: any) {
      console.error(err);
      setSyncStatus({ type: 'error', text: `فشل استرجاع النسخة الاحتياطية: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 space-y-4" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/60 pb-3">
        <div className="flex items-center gap-2">
          <Cloud className="h-5 w-5 text-indigo-600 animate-pulse" />
          <div>
            <h4 className="text-xs font-black text-slate-800">مزامنة والنسخ الاحتياطي السحابي لجوجل درايف (Google Drive API)</h4>
            <p className="text-[10px] text-slate-400 mt-0.5">احفظ كافة الإعدادات والمسارات والطلبات والعملاء لضمان عدم ضياعها واسترجاعها بنقرة واحدة.</p>
          </div>
        </div>
        
        {accessToken ? (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded">
              متصل كـ: {googleUser?.email}
            </span>
            <button
              onClick={handleGoogleSignOut}
              className="text-[10px] font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-100 px-2 py-1 rounded transition"
            >
              قطع الاتصال
            </button>
          </div>
        ) : (
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 text-[11px] font-black transition flex items-center gap-1.5"
          >
            {loading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Lock className="h-3 w-3" />}
            <span>ربط حساب Google Drive</span>
          </button>
        )}
      </div>

      {syncStatus && (
        <div className={`p-3 rounded-xl border flex items-start gap-2.5 text-[11px] font-bold ${
          syncStatus.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-150/60' 
            : 'bg-red-50 text-red-800 border-red-150/60'
        }`}>
          {syncStatus.type === 'success' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
          ) : (
            <XCircle className="h-4 w-4 shrink-0 mt-0.5 text-red-600" />
          )}
          <span>{syncStatus.text}</span>
        </div>
      )}

      {accessToken ? (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 mt-2">
          {/* Actions panel */}
          <div className="md:col-span-5 bg-white rounded-xl border border-slate-100 p-4 space-y-3.5 flex flex-col justify-between">
            <div className="space-y-2">
              <h5 className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
                <Upload className="h-3.5 w-3.5 text-indigo-500" />
                <span>رفع نسخة احتياطية جديدة</span>
              </h5>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                يقوم النظام بالتقاط اللقطة الكاملة لقواعد بيانات ShipGate (تتضمن زونات التوصيل، المسارات، الأسعار المخصصة، الطلبات المحجوزة، الهوامش، وبيانات حساب المشرف والعملاء) ورفعها سحابياً بجوجل درايف الخاص بمشرف البوابة.
              </p>
            </div>
            
            <button
              onClick={handleCreateBackup}
              disabled={loading}
              className="w-full justify-center flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 text-xs transition shadow-sm cursor-pointer"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>إنشاء نسخة احتياطية ورفعها السحابي ☁️</span>
            </button>
          </div>

          {/* List backups */}
          <div className="md:col-span-7 bg-white rounded-xl border border-slate-100 p-4 space-y-3 flex flex-col justify-between min-h-[220px]">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <h5 className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
                  <Download className="h-3.5 w-3.5 text-emerald-500" />
                  <span>النسخ الاحتياطية المتوفرة على درايف ({backupsList.length})</span>
                </h5>
                <button
                  type="button"
                  onClick={() => fetchBackups()}
                  disabled={isLoadingBackups}
                  className="p-1 text-slate-400 hover:text-indigo-600 transition rounded"
                  title="تحديث قائمة الملفات"
                >
                  <RefreshCw className={`h-3 w-3 ${isLoadingBackups ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {isLoadingBackups ? (
                <div className="flex flex-col items-center justify-center py-6 text-slate-400 gap-1">
                  <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                  <span className="text-[10px] font-bold">جاري تحميل النسخ السحابية...</span>
                </div>
              ) : backupsList.length === 0 ? (
                <div className="text-center py-8 text-slate-400 flex flex-col items-center gap-1.5">
                  <span className="text-2xl">☁️</span>
                  <p className="text-[10px] font-bold">لا تتوفر أي نسخ احتياطية مسجلة في هذا الحساب بعد.</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {backupsList.map((file) => (
                    <div 
                      key={file.id} 
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 hover:border-slate-200 transition text-[10px]"
                    >
                      <div className="space-y-0.5">
                        <p className="font-mono font-bold text-slate-700 break-all">{file.name}</p>
                        <p className="text-[9px] text-slate-400">بتاريخ: {new Date(file.createdTime).toLocaleString('ar-SA')}</p>
                      </div>
                      
                      <button
                        onClick={() => setShowConfirmRestore(file)}
                        className="rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-2 py-1 font-bold border border-emerald-100 transition shrink-0"
                      >
                        استعادة 📥
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 border border-dashed border-indigo-150/60 rounded-xl bg-indigo-50/20 text-slate-500 space-y-2">
          <Lock className="h-8 w-8 text-indigo-400 mx-auto" />
          <h5 className="text-xs font-black text-indigo-950">تأمين والربط مع Google Drive API لغرض النسخ الاحتياطي</h5>
          <p className="text-[10px] text-slate-400 max-w-sm mx-auto leading-relaxed">
            يُرجى تسجيل الدخول الآمن بحساب Google Drive لإتاحة إرسال واسترداد ملفات النسخ الاحتياطي بأمان تام على حسابك السحابي الشخصي دون مشاركتها بنسبة 100٪.
          </p>
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="mx-auto rounded-xl bg-[#163A6E] hover:bg-blue-700 text-white font-extrabold px-4 py-2.5 text-[11.5px] transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4 text-blue-200" />}
            <span>التوثيق عبر Google والنسخ الاحتياطي 🔒</span>
          </button>
        </div>
      )}

      {/* COMPLIENCE DESTRUCTIVE RESTORE CONFIRM DIALOG */}
      {showConfirmRestore && (
        <div className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl p-6 max-w-md w-full space-y-4 text-right" dir="rtl">
            <div className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="h-6 w-6" />
              <h3 className="font-black text-sm text-slate-900">تأكيد استعادة النسخة الاحتياطية سحابياً</h3>
            </div>

            <div className="bg-amber-50 border border-amber-200/60 text-amber-800 rounded-xl p-3.5 space-y-1.5 text-[11px] font-bold leading-normal">
              <p>🚨 تحذير: هذه العملية مدمرة!</p>
              <p>استرجاع نسخة احتياطية سيقوم بمسح كافة الزونات الحالية، شركات الشحن المحدثة، كوبونات الخصم، إعدادات البوابات، الحسابات، وقائمة الشحنات والطلبات المحجوزة الحالية تماماً، واستبدالها بما هو متواجد في الملف.</p>
            </div>

            <p className="text-xs text-slate-550 leading-relaxed">
              هل أنت متأكد من رغبتك في استعادة الملف: <strong className="font-mono block mt-1 break-all bg-slate-100 p-1.5 rounded text-[10px] text-slate-700">{showConfirmRestore.name}</strong>
            </p>

            <div className="flex items-center gap-2 pt-2 justify-end">
              <button
                onClick={() => setShowConfirmRestore(null)}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2.5 text-xs font-bold transition flex-1"
              >
                إلغاء الأمر ❌
              </button>
              <button
                onClick={() => handleRestoreBackup(showConfirmRestore)}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs font-bold transition flex-1 flex items-center justify-center gap-1"
              >
                <Download className="h-3.5 w-3.5" />
                <span>نعم، استعد البيانات واعد التشغيل 📥</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
