/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { USPurchaseRequest, USPurchaseItem, User, SavedUserRecord } from '../types';
import {
  ShoppingBag,
  Link2,
  Plus,
  Trash2,
  Send,
  CheckCircle2,
  Clock,
  ExternalLink,
  MessageSquare,
  Package,
  Truck,
  XCircle,
  AlertCircle,
  Upload,
  CreditCard,
  Copy,
  Check,
  Receipt
} from 'lucide-react';
import { motion } from 'motion/react';

interface USPurchaseServiceProps {
  user: User | null;
  userAccounts: SavedUserRecord[];
  requests: USPurchaseRequest[];
  onSubmitRequest: (req: USPurchaseRequest) => void;
  onUpdateRequest: (reqId: string, updates: Partial<USPurchaseRequest>) => void;
  onOpenAuth: () => void;
  adminWhatsApp: string;
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankIban: string;
  isBankTransferEnabled?: boolean;
  isWalletPaymentEnabled?: boolean;
  onDeductWallet?: (email: string, amount: number) => void;
  showForm?: boolean;
  titleOverride?: string;
}

const POPULAR_US_STORES = [
  { name: 'Amazon US', url: 'https://www.amazon.com' },
  { name: 'eBay', url: 'https://www.ebay.com' },
  { name: 'Walmart', url: 'https://www.walmart.com' },
  { name: 'Apple US', url: 'https://www.apple.com' },
  { name: 'Best Buy', url: 'https://www.bestbuy.com' },
  { name: 'Sephora', url: 'https://www.sephora.com' },
  { name: 'Nike US', url: 'https://www.nike.com' },
  { name: 'Target', url: 'https://www.target.com' },
];

export function getUSRequestStatusMeta(status: USPurchaseRequest['status']) {
  switch (status) {
    case 'pending_quote':
      return {
        label: 'بانتظار تسعير الإدارة',
        className: 'bg-amber-50 text-amber-800 border-amber-200',
        Icon: Clock,
      };
    case 'quoted':
      return {
        label: 'تم التسعير — بانتظار موافقتك',
        className: 'bg-blue-50 text-[#163A6E] border-blue-200',
        Icon: Receipt,
      };
    case 'approved':
      return {
        label: 'تمت الموافقة — قيد المراجعة والشراء',
        className: 'bg-indigo-50 text-indigo-800 border-indigo-200',
        Icon: CheckCircle2,
      };
    case 'purchased':
      return {
        label: 'تم شراء المنتج من المتجر الأمريكي',
        className: 'bg-sky-50 text-sky-800 border-sky-200',
        Icon: ShoppingBag,
      };
    case 'shipped':
      return {
        label: 'تم الشحن الدولي نحو عنوانك',
        className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        Icon: Truck,
      };
    case 'completed':
      return {
        label: 'مكتمل — تم التسليم',
        className: 'bg-emerald-100 text-emerald-900 border-emerald-300',
        Icon: CheckCircle2,
      };
    case 'cancelled':
      return {
        label: 'ملغي',
        className: 'bg-slate-100 text-slate-600 border-slate-200',
        Icon: XCircle,
      };
  }
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export default function USPurchaseService({
  user,
  userAccounts,
  requests,
  onSubmitRequest,
  onUpdateRequest,
  onOpenAuth,
  adminWhatsApp,
  bankName,
  bankAccountName,
  bankAccountNumber,
  bankIban,
  isBankTransferEnabled = true,
  isWalletPaymentEnabled = true,
  onDeductWallet,
  showForm = true,
  titleOverride,
}: USPurchaseServiceProps) {
  const matchedProfile = user
    ? userAccounts.find((a) => a.email.toLowerCase() === user.email.toLowerCase())
    : undefined;

  const [productUrl, setProductUrl] = useState('');
  const [productTitle, setProductTitle] = useState('');
  const [quantity, setQuantity] = useState<number>(1);
  const [customerNotes, setCustomerNotes] = useState('');
  const [extraItems, setExtraItems] = useState<USPurchaseItem[]>([]);

  const [customerName, setCustomerName] = useState(user?.fullName || matchedProfile?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || matchedProfile?.phone || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');

  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] = useState<USPurchaseRequest | null>(null);
  const [recentSessionIds, setRecentSessionIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('shipgate_session_us_req_ids');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Approval / payment modal state
  const [approvingReq, setApprovingReq] = useState<USPurchaseRequest | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'bank' | 'wallet' | 'whatsapp'>('bank');
  const [receiptBase64, setReceiptBase64] = useState<string>('');
  const [receiptFileName, setReceiptFileName] = useState<string>('');
  const [approvalError, setApprovalError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusFeedback, setStatusFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setGuestEmail(user.email);
      if (user.fullName || matchedProfile?.fullName) {
        setCustomerName((prev) => prev || user.fullName || matchedProfile?.fullName || '');
      }
      if (user.phone || matchedProfile?.phone) {
        setCustomerPhone((prev) => prev || user.phone || matchedProfile?.phone || '');
      }
    }
  }, [user, matchedProfile]);

  const handleAddExtraItem = () => {
    setExtraItems((prev) => [
      ...prev,
      {
        id: `item_${Date.now()}_${prev.length + 1}`,
        productUrl: '',
        productName: '',
        quantity: 1,
        notes: '',
      },
    ]);
  };

  const handleUpdateExtraItem = (id: string, field: keyof USPurchaseItem, value: any) => {
    setExtraItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  };

  const handleRemoveExtraItem = (id: string) => {
    setExtraItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const normalizedMainUrl = normalizeUrl(productUrl);
    if (!normalizedMainUrl || !normalizedMainUrl.includes('.')) {
      setFormError('يرجى إدخال رابط منتج صحيح من الموقع الأمريكي (مثال: https://www.amazon.com/...).');
      return;
    }

    const emailToUse = (user?.email || guestEmail).trim().toLowerCase();
    if (!emailToUse || !emailToUse.includes('@')) {
      setFormError('يرجى إدخال بريد إلكتروني صحيح لنتمكن من إرسال تسعيرة الإدارة إلى حسابك.');
      return;
    }

    if (!customerName.trim()) {
      setFormError('يرجى كتابة اسم العميل للتواصل.');
      return;
    }

    if (!customerPhone.trim()) {
      setFormError('يرجى إدخال رقم الجوال للتواصل عند جاهزية التسعيرة.');
      return;
    }

    const validExtraItems = extraItems
      .filter((it) => it.productUrl.trim().length > 0)
      .map((it) => ({
        ...it,
        productUrl: normalizeUrl(it.productUrl),
      }));

    const allItems: USPurchaseItem[] = [
      {
        id: 'item_primary',
        productUrl: normalizedMainUrl,
        productName: productTitle.trim() || undefined,
        quantity: Math.max(1, Number(quantity) || 1),
        notes: customerNotes.trim() || undefined,
      },
      ...validExtraItems,
    ];

    const newId = `SG-US-${1000 + requests.length + 1}`;
    const newReq: USPurchaseRequest = {
      id: newId,
      userEmail: emailToUse,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      productUrl: normalizedMainUrl,
      productTitle: productTitle.trim() || undefined,
      quantity: Math.max(1, Number(quantity) || 1),
      customerNotes: customerNotes.trim() || 'لا توجد ملاحظات إضافية',
      items: allItems,
      status: 'pending_quote',
      createdAt: new Date().toISOString(),
    };

    onSubmitRequest(newReq);
    setSubmittedRequest(newReq);

    const updatedSessionIds = [newId, ...recentSessionIds].slice(0, 20);
    setRecentSessionIds(updatedSessionIds);
    try {
      localStorage.setItem('shipgate_session_us_req_ids', JSON.stringify(updatedSessionIds));
    } catch {
      // Ignore storage quota issues
    }

    // Reset product fields for next entry
    setProductUrl('');
    setProductTitle('');
    setQuantity(1);
    setCustomerNotes('');
    setExtraItems([]);
  };

  const handleReceiptUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setApprovalError('حجم ملف الإيصال يجب ألا يتجاوز 4 ميجابايت.');
      return;
    }
    setApprovalError(null);
    setReceiptFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReceiptBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmApproval = (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvingReq) return;
    setApprovalError(null);

    const total = approvingReq.totalCost ?? ((approvingReq.productCost || 0) + (approvingReq.shippingCost || 0));

    if (paymentMethod === 'bank' && isBankTransferEnabled && !receiptBase64) {
      setApprovalError('يرجى إرفاق صورة إيصال التحويل البنكي لإتمام اعتماد الطلب، أو اختيار تأكيد عبر الواتساب.');
      return;
    }

    if (paymentMethod === 'wallet') {
      if (!user) {
        setApprovalError('يجب تسجيل الدخول لاستخدام رصيد المحفظة.');
        return;
      }
      if ((user.walletBalance || 0) < total) {
        setApprovalError(`رصيد المحفظة الحالي (${(user.walletBalance || 0).toFixed(2)} ر.س) غير كافٍ لسداد الإجمالي (${total.toFixed(2)} ر.س).`);
        return;
      }
      if (onDeductWallet) {
        onDeductWallet(user.email, total);
      }
    }

    onUpdateRequest(approvingReq.id, {
      status: 'approved',
      customerPaymentMethod: paymentMethod,
      customerPaymentReceipt: paymentMethod === 'bank' ? receiptBase64 : undefined,
      updatedAt: new Date().toISOString(),
    });

    setStatusFeedback(`تم اعتماد والموافقة على عرض السعر للطلب ${approvingReq.id} وإشعار الإدارة بنجاح.`);
    setTimeout(() => setStatusFeedback(null), 5000);
    setApprovingReq(null);
    setReceiptBase64('');
    setReceiptFileName('');
  };

  const handleCopyText = (key: string, val: string) => {
    navigator.clipboard?.writeText(val);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const visibleRequests = requests
    .filter((r) => {
      if (user && r.userEmail.toLowerCase() === user.email.toLowerCase()) return true;
      if (recentSessionIds.includes(r.id)) return true;
      if (!user && guestEmail.trim() && r.userEmail.toLowerCase() === guestEmail.trim().toLowerCase()) return true;
      return false;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const cleanWhatsApp = adminWhatsApp.replace(/[^0-9]/g, '');

  return (
    <div className="space-y-8 text-right" dir="rtl">
      {/* Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#163A6E]">
              <ShoppingBag className="h-4 w-4" />
              <span>خدمة التسوق الشخصي من المتاجر الأمريكية</span>
            </div>
            <h2 className="text-2xl font-bold text-slate-900 leading-snug">
              {titleOverride || 'اطلب أي منتج من المواقع الأمريكية بسهولة'}
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              ضع رابط المنتج من أي متجر أمريكي واكتب ملاحظاتك (اللون، المقاس، الكمية أو أي تفاصيل). يصل طلبك فوراً إلى الإدارة لتزويدك بتفاصيل المنتج، تكلفة الشراء، تكلفة الشحن، والملاحظات داخل حسابك.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-100">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
              <div className="text-xs font-bold text-[#163A6E]">1. ضع الرابط</div>
              <div className="text-[11px] text-slate-500 mt-1">مع الملاحظات</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
              <div className="text-xs font-bold text-[#163A6E]">2. تسعير الإدارة</div>
              <div className="text-[11px] text-slate-500 mt-1">المنتج + الشحن</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-center">
              <div className="text-xs font-bold text-[#163A6E]">3. موافقة وشحن</div>
              <div className="text-[11px] text-slate-500 mt-1">توصيل لبابك</div>
            </div>
          </div>
        </div>

        {/* Popular US Stores */}
        <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-500 font-semibold ml-1">متاجر أمريكية مدعومة:</span>
          {POPULAR_US_STORES.map((store) => (
            <a
              key={store.name}
              href={store.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-slate-700 font-medium transition-colors"
            >
              <span>{store.name}</span>
              <ExternalLink className="h-3 w-3 text-slate-400" />
            </a>
          ))}
        </div>
      </div>

      {/* Submission Form */}
      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900">تقديم طلب شراء جديد من موقع أمريكي</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                أدخل رابط المنتج وملاحظاتك وسنقوم بمراجعته وإرسال التسعيرة الكاملة لك.
              </p>
            </div>
            {!user && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
              >
                تسجيل الدخول لحفظ الطلب في حسابك
              </button>
            )}
          </div>

          {submittedRequest && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 space-y-3"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="space-y-1 flex-1">
                  <div className="text-sm font-bold text-emerald-950">
                    تم إرسال طلبك بنجاح إلى الإدارة — رقم الطلب:{' '}
                    <span className="font-mono tabular-nums">{submittedRequest.id}</span>
                  </div>
                  <p className="text-xs text-emerald-800 leading-relaxed">
                    ستقوم الإدارة بمراجعة رابط المنتج وتزويدك بتكلفة المنتج وتكلفة الشحن والملاحظات قريباً. يمكنك متابعة الرد في القائمة بالأسفل أو عبر بوابة حسابك.
                  </p>
                </div>
              </div>
              {cleanWhatsApp && (
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={`https://wa.me/${cleanWhatsApp}?text=${encodeURIComponent(
                      `مرحباً إدارة ShipGate، قمت بإرسال طلب شراء من موقع أمريكي.\nرقم الطلب: ${submittedRequest.id}\nالعميل: ${submittedRequest.customerName}\nالبريد: ${submittedRequest.userEmail}\nالرابط: ${submittedRequest.productUrl}\nالملاحظات: ${submittedRequest.customerNotes}`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 text-xs font-semibold transition-colors"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>إرسال تنبيه سريع للإدارة عبر واتساب</span>
                  </a>
                </div>
              )}
            </motion.div>
          )}

          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-800 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Primary Link + Title + Qty */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-6 space-y-1.5">
                <label htmlFor="us-product-url" className="block text-xs font-semibold text-slate-700">
                  رابط المنتج من الموقع الأمريكي <span className="text-rose-600">*</span>
                </label>
                <div className="relative flex items-center">
                  <Link2 className="h-4 w-4 text-slate-400 absolute right-3 pointer-events-none" />
                  <input
                    id="us-product-url"
                    type="text"
                    required
                    dir="ltr"
                    value={productUrl}
                    onChange={(e) => setProductUrl(e.target.value)}
                    placeholder="https://www.amazon.com/dp/..."
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-9 pl-3 text-xs font-mono text-slate-900 placeholder:text-slate-400 focus:border-[#163A6E] focus:outline-none focus:ring-1 focus:ring-[#163A6E] text-left"
                  />
                </div>
              </div>

              <div className="lg:col-span-4 space-y-1.5">
                <label htmlFor="us-product-title" className="block text-xs font-semibold text-slate-700">
                  اسم المنتج أو المواصفة المختصرة (اختياري)
                </label>
                <input
                  id="us-product-title"
                  type="text"
                  value={productTitle}
                  onChange={(e) => setProductTitle(e.target.value)}
                  placeholder="مثال: سماعة سوني اللون الأسود / حذاء مقاس 42"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#163A6E] focus:outline-none focus:ring-1 focus:ring-[#163A6E]"
                />
              </div>

              <div className="lg:col-span-2 space-y-1.5">
                <label htmlFor="us-product-qty" className="block text-xs font-semibold text-slate-700">
                  الكمية
                </label>
                <input
                  id="us-product-qty"
                  type="number"
                  min={1}
                  max={999}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-xs font-mono tabular-nums text-center font-semibold text-slate-900 focus:border-[#163A6E] focus:outline-none focus:ring-1 focus:ring-[#163A6E]"
                />
              </div>
            </div>

            {/* Optional Extra Product Links */}
            {extraItems.length > 0 && (
              <div className="space-y-3 border-t border-slate-100 pt-4">
                <div className="text-xs font-semibold text-slate-700">روابط منتجات إضافية في نفس الطلب:</div>
                {extraItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 lg:grid-cols-12 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 items-end"
                  >
                    <div className="lg:col-span-5 space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-600">
                        رابط المنتج #{idx + 2}
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={item.productUrl}
                        onChange={(e) => handleUpdateExtraItem(item.id, 'productUrl', e.target.value)}
                        placeholder="https://..."
                        className="w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-xs font-mono text-left focus:border-[#163A6E] focus:outline-none"
                      />
                    </div>
                    <div className="lg:col-span-4 space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-600">
                        ملاحظة / مواصفة (اختياري)
                      </label>
                      <input
                        type="text"
                        value={item.productName || ''}
                        onChange={(e) => handleUpdateExtraItem(item.id, 'productName', e.target.value)}
                        placeholder="اللون، المقاس..."
                        className="w-full rounded-lg border border-slate-300 bg-white py-2 px-3 text-xs focus:border-[#163A6E] focus:outline-none"
                      />
                    </div>
                    <div className="lg:col-span-2 space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-600">الكمية</label>
                      <input
                        type="number"
                        min={1}
                        value={item.quantity}
                        onChange={(e) =>
                          handleUpdateExtraItem(item.id, 'quantity', Math.max(1, parseInt(e.target.value, 10) || 1))
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white py-2 px-2 text-xs font-mono tabular-nums text-center focus:border-[#163A6E] focus:outline-none"
                      />
                    </div>
                    <div className="lg:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveExtraItem(item.id)}
                        className="rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 p-2 transition-colors cursor-pointer"
                        title="حذف الرابط"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div>
              <button
                type="button"
                onClick={handleAddExtraItem}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>إضافة رابط منتج آخر لنفس الطلب</span>
              </button>
            </div>

            {/* Customer Notes */}
            <div className="space-y-1.5">
              <label htmlFor="us-customer-notes" className="block text-xs font-semibold text-slate-700">
                ملاحظاتك وتفاصيل الطلب (المقاس، اللون، الإصدار، خيارات الشحن أو أي ملاحظات للإدارة)
              </label>
              <textarea
                id="us-customer-notes"
                rows={3}
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="اكتب هنا أي تفاصيل مهمة مثل: المقاس المطلوب (L)، اللون (Navy)، أرغب بالشحن السريع، أو طلب التغليف الإضافي..."
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#163A6E] focus:outline-none focus:ring-1 focus:ring-[#163A6E] leading-relaxed"
              />
            </div>

            {/* Customer Contact Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-100 pt-4">
              <div className="space-y-1.5">
                <label htmlFor="us-customer-name" className="block text-xs font-semibold text-slate-700">
                  اسم العميل <span className="text-rose-600">*</span>
                </label>
                <input
                  id="us-customer-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="الاسم الكامل"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-xs text-slate-900 focus:border-[#163A6E] focus:outline-none focus:ring-1 focus:ring-[#163A6E]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="us-customer-phone" className="block text-xs font-semibold text-slate-700">
                  رقم الجوال (واتساب) <span className="text-rose-600">*</span>
                </label>
                <input
                  id="us-customer-phone"
                  type="tel"
                  required
                  dir="ltr"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 bg-white py-2.5 px-3 text-xs font-mono text-slate-900 text-right focus:border-[#163A6E] focus:outline-none focus:ring-1 focus:ring-[#163A6E]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="us-customer-email" className="block text-xs font-semibold text-slate-700">
                  البريد الإلكتروني <span className="text-rose-600">*</span>
                </label>
                <input
                  id="us-customer-email"
                  type="email"
                  required
                  dir="ltr"
                  disabled={!!user}
                  value={user ? user.email : guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="name@example.com"
                  className={`w-full rounded-xl border border-slate-300 py-2.5 px-3 text-xs font-mono text-right focus:border-[#163A6E] focus:outline-none focus:ring-1 focus:ring-[#163A6E] ${
                    user ? 'bg-slate-50 text-slate-600 cursor-not-allowed' : 'bg-white text-slate-900'
                  }`}
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
              <p className="text-[11px] text-slate-500">
                سيظهر رد الإدارة شامل تكلفة المنتج وتكلفة الشحن والملاحظات فور تسعيره في جدول طلباتك أدناه.
              </p>
              <button
                id="submit-us-purchase-btn"
                type="submit"
                className="rounded-xl bg-[#163A6E] hover:bg-[#0f2a52] text-white font-semibold px-6 py-3 text-xs transition-colors flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Send className="h-4 w-4" />
                <span>إرسال الطلب للإدارة للتسعير</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Status feedback */}
      {statusFeedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>{statusFeedback}</span>
        </div>
      )}

      {/* Customer Requests & Admin Quotes List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">طلباتك من المواقع الأمريكية وعروض الإدارة</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              تابع حالة طلباتك واطّلع على تسعيرة الإدارة (سعر المنتج، الشحن، الإجمالي، والملاحظات).
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1 rounded-lg self-start sm:self-auto">
            إجمالي الطلبات: {visibleRequests.length}
          </span>
        </div>

        {visibleRequests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 py-10 px-6 text-center space-y-2">
            <ShoppingBag className="h-8 w-8 mx-auto text-slate-400" />
            <h4 className="text-sm font-bold text-slate-800">لا توجد طلبات شراء مسجلة حالياً</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              عند إرسال رابط أي منتج من المواقع الأمريكية بالأعلى، سيظهر طلبك هنا مباشرةً لمتابعة تسعيرة الإدارة والرد عليه.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleRequests.map((req) => {
              const statusMeta = getUSRequestStatusMeta(req.status);
              const StatusIcon = statusMeta.Icon;
              const hasQuote =
                req.productCost !== undefined ||
                req.shippingCost !== undefined ||
                req.totalCost !== undefined ||
                !!req.adminProductDetails ||
                !!req.adminNotes;
              const computedTotal =
                req.totalCost !== undefined
                  ? req.totalCost
                  : (req.productCost || 0) + (req.shippingCost || 0);

              return (
                <div
                  key={req.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-4 transition-shadow hover:shadow-sm"
                >
                  {/* Request Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono tabular-nums text-xs font-bold text-[#163A6E] bg-slate-100 px-2.5 py-1 rounded-lg">
                        {req.id}
                      </span>
                      <span className="text-xs text-slate-500 font-mono tabular-nums">
                        {new Date(req.createdAt).toLocaleDateString('ar-SA', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <span className="text-xs text-slate-500">· الكمية: {req.quantity}</span>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold self-start sm:self-auto ${statusMeta.className}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>{statusMeta.label}</span>
                    </div>
                  </div>

                  {/* Customer Submitted Details */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-7 space-y-2">
                      <div className="text-xs font-semibold text-slate-700">الرابط وتفاصيل طلبك:</div>
                      {req.productTitle && (
                        <div className="text-sm font-bold text-slate-900">{req.productTitle}</div>
                      )}
                      <div className="space-y-1.5">
                        {(req.items && req.items.length > 0
                          ? req.items
                          : [{ id: 'main', productUrl: req.productUrl, productName: req.productTitle, quantity: req.quantity }]
                        ).map((item, idx) => (
                          <div
                            key={item.id || idx}
                            className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              {item.productName && (
                                <div className="font-semibold text-slate-800 truncate">{item.productName}</div>
                              )}
                              <div className="font-mono text-[11px] text-slate-500 truncate" dir="ltr">
                                {item.productUrl}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="text-[11px] font-mono text-slate-600 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                                ×{item.quantity}
                              </span>
                              <a
                                href={item.productUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white hover:bg-slate-100 px-2 py-1 text-[11px] font-semibold text-[#163A6E]"
                              >
                                <span>فتح</span>
                                <ExternalLink className="h-3 w-3" />
                              </a>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-1.5">
                      <div className="text-xs font-semibold text-slate-700">ملاحظاتك المرسلة:</div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 leading-relaxed min-h-[68px]">
                        {req.customerNotes || 'لا توجد ملاحظات إضافية'}
                      </div>
                    </div>
                  </div>

                  {/* Admin Quote / Response Section */}
                  {hasQuote ? (
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-indigo-100 pb-2.5">
                        <div className="text-xs font-bold text-[#163A6E] flex items-center gap-1.5">
                          <Package className="h-4 w-4" />
                          <span>رد وتسعيرة الإدارة المعتمدة</span>
                        </div>
                        {req.estimatedDelivery && (
                          <span className="text-xs font-medium text-slate-700">
                            المدة المتوقعة للوصول: <strong className="text-slate-900">{req.estimatedDelivery}</strong>
                          </span>
                        )}
                      </div>

                      {req.adminProductDetails && (
                        <div className="space-y-1">
                          <div className="text-[11px] font-semibold text-slate-600">المنتج والمواصفات المعتمدة:</div>
                          <div className="text-xs font-bold text-slate-900 bg-white border border-indigo-100 rounded-lg p-2.5">
                            {req.adminProductDetails}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="rounded-lg border border-slate-200 bg-white p-3">
                          <div className="text-[11px] text-slate-500 font-medium">تكلفة المنتج</div>
                          <div className="text-base font-bold font-mono tabular-nums text-slate-900 mt-1">
                            {(req.productCost || 0).toFixed(2)} <span className="text-xs font-sans font-medium text-slate-500">ر.س</span>
                          </div>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white p-3">
                          <div className="text-[11px] text-slate-500 font-medium">تكلفة الشحن والخدمة</div>
                          <div className="text-base font-bold font-mono tabular-nums text-slate-900 mt-1">
                            {(req.shippingCost || 0).toFixed(2)} <span className="text-xs font-sans font-medium text-slate-500">ر.س</span>
                          </div>
                        </div>
                        <div className="rounded-lg border border-[#163A6E]/20 bg-[#163A6E] text-white p-3">
                          <div className="text-[11px] text-blue-100 font-medium">التكلفة الإجمالية النهائية</div>
                          <div className="text-lg font-bold font-mono tabular-nums mt-1">
                            {computedTotal.toFixed(2)} <span className="text-xs font-sans font-normal text-blue-100">ر.س</span>
                          </div>
                        </div>
                      </div>

                      {req.adminNotes && (
                        <div className="space-y-1">
                          <div className="text-[11px] font-semibold text-slate-600">ملاحظات الإدارة:</div>
                          <div className="rounded-lg border border-indigo-100 bg-white p-3 text-xs text-slate-800 leading-relaxed whitespace-pre-line">
                            {req.adminNotes}
                          </div>
                        </div>
                      )}

                      {req.trackingNumber && (
                        <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs">
                          <span className="font-semibold text-emerald-900">رقم تتبع الشحنة:</span>
                          <span className="font-mono font-bold text-emerald-950 select-all" dir="ltr">
                            {req.trackingNumber}
                          </span>
                        </div>
                      )}

                      {/* Customer actions when status is quoted */}
                      {req.status === 'quoted' && (
                        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-indigo-100">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateRequest(req.id, {
                                status: 'cancelled',
                                updatedAt: new Date().toISOString(),
                              })
                            }
                            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 px-4 py-2 text-xs font-semibold transition-colors cursor-pointer"
                          >
                            إلغاء الطلب
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setApprovingReq(req);
                              setPaymentMethod(isBankTransferEnabled ? 'bank' : isWalletPaymentEnabled ? 'wallet' : 'whatsapp');
                              setApprovalError(null);
                            }}
                            className="rounded-lg bg-[#163A6E] hover:bg-[#0f2a52] text-white px-5 py-2 text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            <span>الموافقة على التسعيرة واعتماد الشراء</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-amber-600 shrink-0" />
                        <span>طلبك قيد المراجعة لدى الإدارة، وسيتم إدراج تكلفة المنتج والشحن والملاحظات هنا فور جهوزيتها.</span>
                      </div>
                      {req.status === 'pending_quote' && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateRequest(req.id, {
                              status: 'cancelled',
                              updatedAt: new Date().toISOString(),
                            })
                          }
                          className="text-xs text-rose-600 hover:underline font-semibold shrink-0 cursor-pointer"
                        >
                          إلغاء
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Approval & Payment Modal */}
      {approvingReq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
          <div className="relative max-w-lg w-full rounded-2xl bg-white p-6 shadow-2xl border border-slate-200 my-8 text-right space-y-5" dir="rtl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">تأكيد الموافقة والدفع للطلب</h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">{approvingReq.id}</p>
              </div>
              <button
                type="button"
                onClick={() => setApprovingReq(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <XCircle className="h-5 w-5" />
              </button>
            </div>

            {/* Cost Summary */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">تكلفة المنتج:</span>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {(approvingReq.productCost || 0).toFixed(2)} ر.س
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">تكلفة الشحن والخدمة:</span>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {(approvingReq.shippingCost || 0).toFixed(2)} ر.س
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm">
                <span className="font-bold text-slate-900">الإجمالي المطلوب:</span>
                <span className="font-mono tabular-nums font-bold text-[#163A6E]">
                  {(
                    approvingReq.totalCost ??
                    (approvingReq.productCost || 0) + (approvingReq.shippingCost || 0)
                  ).toFixed(2)}{' '}
                  ر.س
                </span>
              </div>
            </div>

            {approvalError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-800 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{approvalError}</span>
              </div>
            )}

            <form onSubmit={handleConfirmApproval} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">اختر طريقة التأكيد والسداد:</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {isBankTransferEnabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('bank')}
                      className={`rounded-xl border p-3 text-xs font-semibold text-center transition-colors cursor-pointer ${
                        paymentMethod === 'bank'
                          ? 'border-[#163A6E] bg-blue-50 text-[#163A6E]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <CreditCard className="h-4 w-4 mx-auto mb-1" />
                      <span>تحويل بنكي</span>
                    </button>
                  )}
                  {isWalletPaymentEnabled && user && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('wallet')}
                      className={`rounded-xl border p-3 text-xs font-semibold text-center transition-colors cursor-pointer ${
                        paymentMethod === 'wallet'
                          ? 'border-[#163A6E] bg-blue-50 text-[#163A6E]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <Receipt className="h-4 w-4 mx-auto mb-1" />
                      <span>رصيد المحفظة ({(user.walletBalance || 0).toFixed(0)} ر.س)</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('whatsapp')}
                    className={`rounded-xl border p-3 text-xs font-semibold text-center transition-colors cursor-pointer ${
                      paymentMethod === 'whatsapp'
                        ? 'border-[#163A6E] bg-blue-50 text-[#163A6E]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <MessageSquare className="h-4 w-4 mx-auto mb-1" />
                    <span>تأكيد والتنسيق واتساب</span>
                  </button>
                </div>
              </div>

              {paymentMethod === 'bank' && (
                <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <div className="font-bold text-slate-800">{bankName}</div>
                  <div className="text-slate-600">{bankAccountName}</div>
                  <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-2">
                    <span className="text-slate-500">رقم الحساب:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">{bankAccountNumber}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText('acc', bankAccountNumber)}
                        className="text-slate-500 hover:text-[#163A6E] cursor-pointer"
                      >
                        {copiedId === 'acc' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg px-3 py-2">
                    <span className="text-slate-500">الآيبان (IBAN):</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900 text-[11px]">{bankIban}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyText('iban', bankIban)}
                        className="text-slate-500 hover:text-[#163A6E] cursor-pointer"
                      >
                        {copiedId === 'iban' ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <label className="block font-semibold text-slate-700">
                      إرفاق صورة إيصال التحويل <span className="text-rose-600">*</span>
                    </label>
                    <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white hover:bg-slate-50 p-3 cursor-pointer transition-colors">
                      <Upload className="h-4 w-4 text-[#163A6E]" />
                      <span className="text-xs font-medium text-slate-700">
                        {receiptFileName ? `تم اختيار: ${receiptFileName}` : 'اختر صورة إيصال الحوالة البنكية'}
                      </span>
                      <input type="file" accept="image/*" onChange={handleReceiptUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#163A6E] hover:bg-[#0f2a52] text-white font-semibold py-2.5 text-xs transition-colors cursor-pointer"
                >
                  تأكيد الموافقة وإرسال للإدارة
                </button>
                <button
                  type="button"
                  onClick={() => setApprovingReq(null)}
                  className="rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 px-4 text-xs font-semibold cursor-pointer"
                >
                  تراجع
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
