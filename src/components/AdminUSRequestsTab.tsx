/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { USPurchaseRequest } from '../types';
import { getUSRequestStatusMeta } from './USPurchaseService';
import {
  ShoppingBag,
  Search,
  ExternalLink,
  Copy,
  Check,
  Edit3,
  Save,
  X,
  Trash2,
  MessageSquare,
  DollarSign,
  Truck,
  Package,
  Eye
} from 'lucide-react';

interface AdminUSRequestsTabProps {
  requests: USPurchaseRequest[];
  setRequests: React.Dispatch<React.SetStateAction<USPurchaseRequest[]>>;
}

export default function AdminUSRequestsTab({ requests, setRequests }: AdminUSRequestsTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [editingReqId, setEditingReqId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewReceiptUrl, setPreviewReceiptUrl] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);

  // Quote form state
  const [adminProductDetails, setAdminProductDetails] = useState('');
  const [usdPrice, setUsdPrice] = useState<string>('');
  const [exchangeRate, setExchangeRate] = useState<string>('3.75');
  const [productCost, setProductCost] = useState<string>('0');
  const [shippingCost, setShippingCost] = useState<string>('0');
  const [totalCostOverride, setTotalCostOverride] = useState<string>('');
  const [estimatedDelivery, setEstimatedDelivery] = useState('10-14 يوم عمل');
  const [adminNotes, setAdminNotes] = useState('');
  const [trackingNumber, setTrackingNumber] = useState('');
  const [quoteStatus, setQuoteStatus] = useState<USPurchaseRequest['status']>('quoted');

  const openEditor = (req: USPurchaseRequest) => {
    setEditingReqId(req.id);
    setAdminProductDetails(req.adminProductDetails || req.productTitle || '');
    setUsdPrice(req.usdPrice !== undefined ? String(req.usdPrice) : '');
    setExchangeRate(req.exchangeRate !== undefined ? String(req.exchangeRate) : '3.75');
    setProductCost(req.productCost !== undefined ? String(req.productCost) : '0');
    setShippingCost(req.shippingCost !== undefined ? String(req.shippingCost) : '0');
    setTotalCostOverride(req.totalCost !== undefined ? String(req.totalCost) : '');
    setEstimatedDelivery(req.estimatedDelivery || '10-14 يوم عمل');
    setAdminNotes(req.adminNotes || '');
    setTrackingNumber(req.trackingNumber || '');
    setQuoteStatus(req.status === 'pending_quote' ? 'quoted' : req.status);
  };

  const applyUsdConversion = (usdStr: string, rateStr: string) => {
    setUsdPrice(usdStr);
    const usd = parseFloat(usdStr);
    const rate = parseFloat(rateStr) || 3.75;
    if (!isNaN(usd) && usd >= 0) {
      const sar = (usd * rate).toFixed(2);
      setProductCost(sar);
      setTotalCostOverride('');
    }
  };

  const computedTotal = (() => {
    if (totalCostOverride.trim() !== '' && !isNaN(parseFloat(totalCostOverride))) {
      return parseFloat(totalCostOverride);
    }
    const p = parseFloat(productCost) || 0;
    const s = parseFloat(shippingCost) || 0;
    return parseFloat((p + s).toFixed(2));
  })();

  const handleSaveQuote = (e: React.FormEvent, reqId: string) => {
    e.preventDefault();
    const pCost = parseFloat(productCost) || 0;
    const sCost = parseFloat(shippingCost) || 0;
    const finalTotal = computedTotal;
    const parsedUsd = usdPrice.trim() !== '' ? parseFloat(usdPrice) : undefined;
    const parsedRate = exchangeRate.trim() !== '' ? parseFloat(exchangeRate) : undefined;

    setRequests((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? {
              ...r,
              adminProductDetails: adminProductDetails.trim(),
              usdPrice: parsedUsd,
              exchangeRate: parsedRate,
              productCost: pCost,
              shippingCost: sCost,
              totalCost: finalTotal,
              estimatedDelivery: estimatedDelivery.trim(),
              adminNotes: adminNotes.trim(),
              trackingNumber: trackingNumber.trim() || undefined,
              status: quoteStatus,
              quotedAt: r.quotedAt || new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            }
          : r
      )
    );

    setSaveBanner(`تم حفظ وإرسال تسعيرة الطلب ${reqId} بنجاح للعميل.`);
    setTimeout(() => setSaveBanner(null), 4000);
    setEditingReqId(null);
  };

  const handleDeleteRequest = (reqId: string) => {
    setRequests((prev) => prev.filter((r) => r.id !== reqId));
    setConfirmDeleteId(null);
    if (editingReqId === reqId) setEditingReqId(null);
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const filteredRequests = [...requests]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .filter((req) => {
      if (statusFilter !== 'all' && req.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          req.id.toLowerCase().includes(q) ||
          req.customerName.toLowerCase().includes(q) ||
          req.userEmail.toLowerCase().includes(q) ||
          req.customerPhone.toLowerCase().includes(q) ||
          req.productUrl.toLowerCase().includes(q) ||
          (req.productTitle || '').toLowerCase().includes(q) ||
          req.customerNotes.toLowerCase().includes(q)
        );
      }
      return true;
    });

  const pendingCount = requests.filter((r) => r.status === 'pending_quote').length;
  const quotedCount = requests.filter((r) => r.status === 'quoted').length;
  const approvedCount = requests.filter((r) => r.status === 'approved' || r.status === 'purchased' || r.status === 'shipped').length;

  return (
    <div className="space-y-6 text-right" dir="rtl">
      {/* Header & Summary KPIs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-[#163A6E]" />
            <span>إدارة طلبات الشراء من المواقع الأمريكية</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            استقبل روابط المنتجات وملاحظات العملاء، وزودهم بتكلفة المنتج وتكلفة الشحن والملاحظات ليتم اعتمادها مباشرة في حساباتهم.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 shrink-0">
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-center">
            <div className="text-[11px] font-semibold text-amber-800">بانتظار التسعير</div>
            <div className="text-lg font-bold font-mono tabular-nums text-amber-950">{pendingCount}</div>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-2.5 text-center">
            <div className="text-[11px] font-semibold text-[#163A6E]">تم التسعير</div>
            <div className="text-lg font-bold font-mono tabular-nums text-[#163A6E]">{quotedCount}</div>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-center">
            <div className="text-[11px] font-semibold text-emerald-800">قيد التنفيذ</div>
            <div className="text-lg font-bold font-mono tabular-nums text-emerald-950">{approvedCount}</div>
          </div>
        </div>
      </div>

      {saveBanner && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-900 flex items-center gap-2">
          <Check className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>{saveBanner}</span>
        </div>
      )}

      {/* Search & Status Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute right-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث برقم الطلب، اسم العميل، البريد، الجوال، أو الرابط..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-9 pl-3 text-xs text-slate-900 focus:border-[#163A6E] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#163A6E] focus:outline-none"
          >
            <option value="all">جميع الحالات ({requests.length})</option>
            <option value="pending_quote">بانتظار تسعير الإدارة ({pendingCount})</option>
            <option value="quoted">تم التسعير — بانتظار العميل ({quotedCount})</option>
            <option value="approved">وافق العميل / مدفوع</option>
            <option value="purchased">تم الشراء من المتجر</option>
            <option value="shipped">تم الشحن الدولي</option>
            <option value="completed">مكتمل</option>
            <option value="cancelled">ملغي</option>
          </select>
        </div>
      </div>

      {/* Requests List */}
      {filteredRequests.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 px-6 text-center space-y-2">
          <ShoppingBag className="h-9 w-9 mx-auto text-slate-300" />
          <div className="text-sm font-bold text-slate-700">لا توجد طلبات شراء مطابقة حالياً</div>
          <p className="text-xs text-slate-500">ستظهر طلبات العملاء من المواقع الأمريكية هنا فور إرسالها.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((req) => {
            const statusMeta = getUSRequestStatusMeta(req.status);
            const StatusIcon = statusMeta.Icon;
            const isEditing = editingReqId === req.id;
            const cleanPhone = req.customerPhone.replace(/[^0-9]/g, '');
            const waPhone = cleanPhone.startsWith('05') ? `966${cleanPhone.slice(1)}` : cleanPhone;

            return (
              <div
                key={req.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
              >
                {/* Top Row */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono tabular-nums text-xs font-bold text-white bg-[#163A6E] px-2.5 py-1 rounded-lg">
                      {req.id}
                    </span>
                    <span className="text-sm font-bold text-slate-900">{req.customerName}</span>
                    <span className="text-xs font-mono text-slate-500">{req.userEmail}</span>
                    <span className="text-xs font-mono text-slate-600" dir="ltr">
                      {req.customerPhone}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${statusMeta.className}`}
                    >
                      <StatusIcon className="h-3.5 w-3.5" />
                      <span>{statusMeta.label}</span>
                    </span>
                    <span className="text-[11px] font-mono text-slate-400">
                      {new Date(req.createdAt).toLocaleString('ar-SA', {
                        dateStyle: 'short',
                        timeStyle: 'short',
                      })}
                    </span>
                  </div>
                </div>

                {/* Links + Customer Notes */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-7 space-y-2">
                    <div className="text-xs font-semibold text-slate-700">
                      المنتج والروابط المطلوبة:
                    </div>
                    {req.productTitle && (
                      <div className="text-xs font-bold text-slate-900">{req.productTitle}</div>
                    )}
                    <div className="space-y-2">
                      {(req.items && req.items.length > 0
                        ? req.items
                        : [{ id: 'primary', productUrl: req.productUrl, productName: req.productTitle, quantity: req.quantity }]
                      ).map((it, idx) => (
                        <div
                          key={it.id || idx}
                          className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs"
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            {it.productName && (
                              <div className="font-semibold text-slate-800">{it.productName}</div>
                            )}
                            <div className="font-mono text-[11px] text-blue-700 truncate" dir="ltr">
                              {it.productUrl}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="font-mono text-xs font-bold bg-white border border-slate-200 px-2 py-1 rounded-md">
                              الكمية: {it.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(`${req.id}_${idx}`, it.productUrl)}
                              className="rounded-md border border-slate-300 bg-white hover:bg-slate-100 p-1.5 text-slate-600 cursor-pointer"
                              title="نسخ الرابط"
                            >
                              {copiedId === `${req.id}_${idx}` ? (
                                <Check className="h-3.5 w-3.5 text-emerald-600" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <a
                              href={it.productUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md bg-slate-900 hover:bg-[#163A6E] text-white px-2.5 py-1.5 text-[11px] font-semibold"
                            >
                              <span>فتح الرابط</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 space-y-2">
                    <div className="text-xs font-semibold text-slate-700">ملاحظات العميل:</div>
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 leading-relaxed min-h-[76px] whitespace-pre-line">
                      {req.customerNotes || 'لا توجد ملاحظات'}
                    </div>
                  </div>
                </div>

                {/* Current Quote Summary if already quoted and not editing */}
                {!isEditing && (req.totalCost !== undefined || req.adminNotes || req.adminProductDetails) && (
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#163A6E]">التسعيرة والرد المرسل للعميل:</span>
                      {req.estimatedDelivery && (
                        <span className="text-xs text-slate-600">مدة التوصيل: {req.estimatedDelivery}</span>
                      )}
                    </div>
                    {req.adminProductDetails && (
                      <div className="text-xs text-slate-900 bg-white border border-indigo-100 rounded-lg p-2.5 font-semibold">
                        المنتج: {req.adminProductDetails}
                      </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                        <span className="text-slate-500 block">تكلفة المنتج:</span>
                        <span className="font-mono tabular-nums font-bold text-sm text-slate-900">
                          {(req.productCost || 0).toFixed(2)} ر.س
                        </span>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-lg p-2.5">
                        <span className="text-slate-500 block">تكلفة الشحن:</span>
                        <span className="font-mono tabular-nums font-bold text-sm text-slate-900">
                          {(req.shippingCost || 0).toFixed(2)} ر.س
                        </span>
                      </div>
                      <div className="bg-[#163A6E] text-white rounded-lg p-2.5">
                        <span className="text-blue-100 block">الإجمالي النهائي:</span>
                        <span className="font-mono tabular-nums font-bold text-sm">
                          {(req.totalCost ?? (req.productCost || 0) + (req.shippingCost || 0)).toFixed(2)} ر.س
                        </span>
                      </div>
                    </div>
                    {req.adminNotes && (
                      <div className="text-xs text-slate-700 bg-white border border-indigo-100 rounded-lg p-2.5 whitespace-pre-line">
                        <strong className="text-slate-900">ملاحظات الإدارة: </strong>
                        {req.adminNotes}
                      </div>
                    )}
                  </div>
                )}

                {/* Receipt info if customer approved & uploaded */}
                {req.customerPaymentMethod && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <span className="font-bold text-emerald-900">وسيلة اعتماد العميل: </span>
                      <span className="text-emerald-800">
                        {req.customerPaymentMethod === 'bank'
                          ? 'تحويل بنكي (مرفق إيصال)'
                          : req.customerPaymentMethod === 'wallet'
                          ? 'تم الخصم من رصيد المحفظة'
                          : 'تنسيق مباشر عبر واتساب'}
                      </span>
                    </div>
                    {req.customerPaymentReceipt && (
                      <button
                        type="button"
                        onClick={() => setPreviewReceiptUrl(req.customerPaymentReceipt || null)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-emerald-300 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>معاينة إيصال التحويل</span>
                      </button>
                    )}
                  </div>
                )}

                {/* Inline Quote Editor */}
                {isEditing ? (
                  <form
                    onSubmit={(e) => handleSaveQuote(e, req.id)}
                    className="rounded-2xl border-2 border-[#163A6E]/25 bg-slate-50 p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
                      <h4 className="text-sm font-bold text-[#163A6E] flex items-center gap-2">
                        <Edit3 className="h-4 w-4" />
                        <span>إعداد وإرسال تسعيرة العميل ({req.id})</span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => setEditingReqId(null)}
                        className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Product confirmation */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        اسم وتفاصيل المنتج (المنتج)
                      </label>
                      <input
                        type="text"
                        required
                        value={adminProductDetails}
                        onChange={(e) => setAdminProductDetails(e.target.value)}
                        placeholder="أدخل اسم المنتج الدقيق ومواصفاته (مثال: جهاز Apple iPad Air 256GB - اللون الأزرق)"
                        className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:border-[#163A6E] focus:outline-none"
                      />
                    </div>

                    {/* USD to SAR optional helper */}
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                      <div className="text-[11px] font-semibold text-slate-600 flex items-center gap-1.5">
                        <DollarSign className="h-3.5 w-3.5 text-[#163A6E]" />
                        <span>مساعد التحويل السريع من الدولار الأمريكي للريال (اختياري):</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">السعر في الموقع ($ USD)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            dir="ltr"
                            value={usdPrice}
                            onChange={(e) => applyUsdConversion(e.target.value, exchangeRate)}
                            placeholder="0.00"
                            className="w-full rounded-lg border border-slate-300 p-2 text-xs font-mono text-left focus:border-[#163A6E] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] text-slate-500 mb-1">سعر الصرف (ر.س / $)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="1"
                            dir="ltr"
                            value={exchangeRate}
                            onChange={(e) => {
                              setExchangeRate(e.target.value);
                              if (usdPrice) applyUsdConversion(usdPrice, e.target.value);
                            }}
                            className="w-full rounded-lg border border-slate-300 p-2 text-xs font-mono text-left focus:border-[#163A6E] focus:outline-none"
                          />
                        </div>
                        <div className="text-xs text-slate-600 pt-3">
                          سعر المنتج المحوّل:{' '}
                          <strong className="font-mono text-[#163A6E]">{productCost || '0'} ر.س</strong>
                        </div>
                      </div>
                    </div>

                    {/* Cost Inputs */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          تكلفة المنتج (بالريال السعودي) <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          dir="ltr"
                          value={productCost}
                          onChange={(e) => {
                            setProductCost(e.target.value);
                            setTotalCostOverride('');
                          }}
                          className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-mono font-bold text-slate-900 focus:border-[#163A6E] focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          تكلفة الشحن والخدمة (بالريال) <span className="text-rose-600">*</span>
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          dir="ltr"
                          value={shippingCost}
                          onChange={(e) => {
                            setShippingCost(e.target.value);
                            setTotalCostOverride('');
                          }}
                          className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-mono font-bold text-slate-900 focus:border-[#163A6E] focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          التكلفة الإجمالية للعميل (ر.س)
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          dir="ltr"
                          value={totalCostOverride !== '' ? totalCostOverride : String(computedTotal)}
                          onChange={(e) => setTotalCostOverride(e.target.value)}
                          className="w-full rounded-xl border-2 border-[#163A6E] bg-blue-50/30 p-2.5 text-xs font-mono font-bold text-[#163A6E] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Delivery, Status, Tracking */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          مدة التوصيل المتوقعة
                        </label>
                        <input
                          type="text"
                          value={estimatedDelivery}
                          onChange={(e) => setEstimatedDelivery(e.target.value)}
                          placeholder="مثال: 10-14 يوم عمل"
                          className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 focus:border-[#163A6E] focus:outline-none"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">حالة الطلب</label>
                        <select
                          value={quoteStatus}
                          onChange={(e) => setQuoteStatus(e.target.value as USPurchaseRequest['status'])}
                          className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-semibold text-slate-900 focus:border-[#163A6E] focus:outline-none"
                        >
                          <option value="pending_quote">بانتظار التسعير</option>
                          <option value="quoted">تم التسعير (إرسال العرض للعميل)</option>
                          <option value="approved">تمت الموافقة والدفع</option>
                          <option value="purchased">تم شراء المنتج من أمريكا</option>
                          <option value="shipped">تم الشحن الدولي</option>
                          <option value="completed">مكتمل / تم التسليم</option>
                          <option value="cancelled">ملغي</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-slate-700">
                          رقم التتبع الدولي (اختياري)
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={trackingNumber}
                          onChange={(e) => setTrackingNumber(e.target.value)}
                          placeholder="1Z999..."
                          className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-mono text-slate-900 focus:border-[#163A6E] focus:outline-none"
                        />
                      </div>
                    </div>

                    {/* Admin Notes */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-700">
                        ملاحظات الإدارة للعميل (الضرائب، الضمان، تفاصيل الشحن أو أي تنبيهات)
                      </label>
                      <textarea
                        rows={3}
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="اكتب ملاحظاتك للعميل هنا (مثال: السعر شامل الضريبة الأمريكية والشحن الدولي حتى باب المنزل...)"
                        className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-900 focus:border-[#163A6E] focus:outline-none leading-relaxed"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setEditingReqId(null)}
                        className="rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 px-4 py-2 text-xs font-semibold cursor-pointer"
                      >
                        إلغاء
                      </button>
                      <button
                        type="submit"
                        className="rounded-xl bg-[#163A6E] hover:bg-[#0f2a52] text-white px-5 py-2.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="h-4 w-4" />
                        <span>حفظ وإرسال التسعيرة للعميل</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Action Bar */
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditor(req)}
                        className="rounded-xl bg-[#163A6E] hover:bg-[#0f2a52] text-white px-4 py-2 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        <span>{req.status === 'pending_quote' ? 'تسعير الطلب والرد على العميل' : 'تعديل التسعيرة والحالة'}</span>
                      </button>

                      {waPhone && (
                        <a
                          href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                            req.totalCost !== undefined
                              ? `مرحباً ${req.customerName}، تم تسعير طلبك رقم ${req.id} من المواقع الأمريكية في ShipGate:\nالمنتج: ${req.adminProductDetails || req.productTitle || req.productUrl}\nتكلفة المنتج: ${req.productCost || 0} ر.س\nتكلفة الشحن: ${req.shippingCost || 0} ر.س\nالإجمالي: ${req.totalCost} ر.س\nملاحظات الإدارة: ${req.adminNotes || '-'}`
                              : `مرحباً ${req.customerName}، بخصوص طلبك رقم ${req.id} من المواقع الأمريكية في ShipGate...`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-3.5 py-2 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          <span>مراسلة العميل واتساب</span>
                        </a>
                      )}
                    </div>

                    {confirmDeleteId === req.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteRequest(req.id)}
                          className="rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                        >
                          تأكيد الحذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 cursor-pointer"
                        >
                          تراجع
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(req.id)}
                        className="rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 p-2 transition-colors cursor-pointer"
                        title="حذف الطلب"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Receipt Preview Lightbox */}
      {previewReceiptUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/75 backdrop-blur-sm"
          onClick={() => setPreviewReceiptUrl(null)}
        >
          <div className="relative max-w-2xl w-full bg-white rounded-2xl p-4 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewReceiptUrl(null)}
              className="absolute left-3 top-3 rounded-lg bg-slate-100 hover:bg-slate-200 p-1.5 text-slate-700 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img src={previewReceiptUrl} alt="إيصال التحويل" className="max-h-[75vh] mx-auto rounded-xl object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
