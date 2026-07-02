import React, { useState, useMemo } from 'react';
import { Calendar, Printer, Download, X, FileText, CheckCircle2, Package } from 'lucide-react';
import { ShippingOrder } from '../types';
import { useLanguage } from '../context/LanguageContext';

interface MonthlyInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  orders: ShippingOrder[];
  user: any;
}

const MONTHS_AR = [
  { value: '01', name: 'يناير (01)' },
  { value: '02', name: 'فبراير (02)' },
  { value: '03', name: 'مارس (03)' },
  { value: '04', name: 'أبريل (04)' },
  { value: '05', name: 'مايو (05)' },
  { value: '06', name: 'يونيو (06)' },
  { value: '07', name: 'يوليو (07)' },
  { value: '08', name: 'أغسطس (08)' },
  { value: '09', name: 'سبتمبر (09)' },
  { value: '10', name: 'أكتوبر (10)' },
  { value: '11', name: 'نوفمبر (11)' },
  { value: '12', name: 'ديسمبر (12)' },
];

const MONTHS_EN = [
  { value: '01', name: 'January (01)' },
  { value: '02', name: 'February (02)' },
  { value: '03', name: 'March (03)' },
  { value: '04', name: 'April (04)' },
  { value: '05', name: 'May (05)' },
  { value: '06', name: 'June (06)' },
  { value: '07', name: 'July (07)' },
  { value: '08', name: 'August (08)' },
  { value: '09', name: 'September (09)' },
  { value: '10', name: 'October (10)' },
  { value: '11', name: 'November (11)' },
  { value: '12', name: 'December (12)' },
];

const YEARS = ['2026', '2025', '2024', '2027', '2028'];

export default function MonthlyInvoiceModal({ isOpen, onClose, orders, user }: MonthlyInvoiceModalProps) {
  const { language, t, isAr, dir } = useLanguage();
  const currentDate = new Date();
  const currentMonthStr = String(currentDate.getMonth() + 1).padStart(2, '0');
  const currentYearStr = String(currentDate.getFullYear());

  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [selectedYear, setSelectedYear] = useState(currentYearStr);
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'pending'>('confirmed'); // Default to confirmed/completed shipments

  // Filter orders for the current user and selected month/year
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // Must belong to the logged-in client
      if (order.userEmail !== user?.email) return false;

      // Status filter
      if (statusFilter === 'confirmed' && order.status !== 'confirmed') return false;
      if (statusFilter === 'pending' && order.status !== 'pending') return false;

      // Extract year and month from order.createdAt
      try {
        const d = new Date(order.createdAt);
        if (isNaN(d.getTime())) return false;
        
        const orderYear = String(d.getFullYear());
        const orderMonth = String(d.getMonth() + 1).padStart(2, '0');

        return orderYear === selectedYear && orderMonth === selectedMonth;
      } catch (e) {
        return false;
      }
    });
  }, [orders, user, selectedMonth, selectedYear, statusFilter]);

  // Invoice calculations
  const summary = useMemo(() => {
    let totalValue = 0;
    let totalWeight = 0;
    
    filteredOrders.forEach((order) => {
      totalValue += order.price || 0;
      totalWeight += order.weight || 0;
    });

    const subTotal = totalValue;
    const vatAmount = 0;

    return {
      count: filteredOrders.length,
      totalWeight,
      subTotal,
      vatAmount,
      totalValue,
    };
  }, [filteredOrders]);

  if (!isOpen) return null;

  const handleExportCSV = () => {
    if (filteredOrders.length === 0) {
      alert(isAr ? 'لا توجد شحنات في هذا الشهر لتصدير البيانات.' : 'No shipments found for this month to export data.');
      return;
    }
    
    let csvContent = 'data:text/csv;charset=utf-8,\uFEFF';
    
    if (isAr) {
      csvContent += 'رقم الشحنة,التاريخ,شركة الشحن,رقم البوليصة,المستلم,الوجهة,محتوى الشحنة,قيمة الأغراض الحقيقية,الوزن,السعر الإجمالي\n';
      filteredOrders.forEach((o) => {
        csvContent += `"${o.id}","${new Date(o.createdAt).toLocaleDateString('ar-SA')}","${o.carrier}","${o.waybillNumber || 'غير مصدر بعد'}","${o.recipientName}","${o.toCountry}","${o.shipmentContent || 'بضائع لوجستية عامة'}","${o.itemsCost ? `${o.itemsCost} ر.س` : 'غير محدد'}","${o.weight} كجم","${o.price} ر.س"\n`;
      });
    } else {
      csvContent += 'Shipment ID,Date,Carrier,Waybill Number,Recipient,Destination,Content,Declared Value,Weight,Total Price\n';
      filteredOrders.forEach((o) => {
        csvContent += `"${o.id}","${new Date(o.createdAt).toLocaleDateString('en-US')}","${o.carrier}","${o.waybillNumber || 'Not Issued'}","${o.recipientName}","${o.toCountry}","${o.shipmentContent || 'General Freight'}","${o.itemsCost ? `${o.itemsCost} SAR` : 'Not Specified'}","${o.weight} kg","${o.price} SAR"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', isAr ? `فاتورة_شهرية_${selectedYear}_${selectedMonth}_${user?.email}.csv` : `Monthly_Invoice_${selectedYear}_${selectedMonth}_${user?.email}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const monthsList = isAr ? MONTHS_AR : MONTHS_EN;
  const selectedMonthName = monthsList.find(m => m.value === selectedMonth)?.name || selectedMonth;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm overflow-y-auto" onClick={onClose}>
      <style>{`
        @media print {
          body > *:not(#print-monthly-root) {
            display: none !important;
          }
          #print-monthly-root {
            position: fixed;
            inset: 0;
            background: white !important;
            z-index: 99999;
            overflow: visible !important;
            padding: 24px !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            border: none !important;
            box-shadow: none !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div 
        id="print-monthly-root"
        className={`relative max-w-4xl w-full rounded-3xl bg-white shadow-2xl border border-slate-200 p-6 md:p-8 space-y-6 overflow-y-auto max-h-[90vh] ${isAr ? 'text-right' : 'text-left'}`} 
        dir={dir}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Controls Section (hidden during print) */}
        <div className="no-print border-b border-slate-100 pb-4 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#163A6E]" />
              <h3 className="text-sm font-black text-slate-800 font-sans">
                {isAr ? 'إعداد وإصدار كشف الفاتورة الشهرية الموحدة' : 'Generate & Issue Unified Monthly Invoice Statement'}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 font-extrabold text-xs p-1.5 hover:bg-slate-50 rounded-lg cursor-pointer transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Filter Toolbar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs">
            {/* Year Selector */}
            <div>
              <label className="block text-slate-500 font-bold mb-1">
                {isAr ? 'اختر السنة المالية:' : 'Select Financial Year:'}
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 font-bold text-slate-800 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {YEARS.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            {/* Month Selector */}
            <div>
              <label className="block text-slate-500 font-bold mb-1">
                {isAr ? 'اختر الشهر:' : 'Select Month:'}
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 font-bold text-slate-800 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {monthsList.map(m => (
                  <option key={m.value} value={m.value}>{m.name}</option>
                ))}
              </select>
            </div>

            {/* Status Selector */}
            <div>
              <label className="block text-slate-500 font-bold mb-1">
                {isAr ? 'فلترة حالة الشحنات:' : 'Filter Shipment Status:'}
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 font-bold text-slate-800 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="all">
                  {isAr ? 'جميع الشحنات (مكتملة وتحت المراجعة)' : 'All Shipments (Confirmed & Pending)'}
                </option>
                <option value="confirmed">
                  {isAr ? 'تم الشحن وإصدار البوليصة فقط (موصى به)' : 'Confirmed & Waybill Issued Only (Recommended)'}
                </option>
                <option value="pending">
                  {isAr ? 'تحت التدقيق والمراجعة فقط' : 'Under Review & Pending Only'}
                </option>
              </select>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2 justify-between items-center">
            <div className="text-slate-500 font-medium">
              {isAr ? (
                <>تم العثور على <strong className="text-[#163A6E] font-black">{filteredOrders.length}</strong> شحنة مطابقة في هذا الشهر.</>
              ) : (
                <>Found <strong className="text-[#163A6E] font-black">{filteredOrders.length}</strong> matching shipments for this month.</>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                disabled={filteredOrders.length === 0}
                className="rounded-xl bg-[#163A6E] hover:bg-slate-800 text-white font-black px-4 py-2 text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer font-sans disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{isAr ? '🖨️ طباعة التقرير والفاتورة الموحدة' : '🖨️ Print Statement & Unified Invoice'}</span>
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                disabled={filteredOrders.length === 0}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black px-3 py-2 text-xs transition flex items-center gap-1 cursor-pointer font-sans disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isAr ? '📥 تصدير CSV (إكسل)' : '📥 Export CSV (Excel)'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Invoice PDF Layout */}
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-dashed pb-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2 bg-[#163A6E] text-white px-3 py-1.5 rounded-xl max-w-fit font-black font-sans text-sm">
                <span>⚓</span>
                <span>{isAr ? 'منصة شِب قيت للخدمات اللوجستية' : 'ShipGate Logistics Platform'}</span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold">{t('brand.subtitle')}</p>
            </div>

            {/* Document Box */}
            <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-150">
              <div className={`${isAr ? 'text-right' : 'text-left'} space-y-0.5`}>
                <h4 className="text-[10px] font-black text-[#163A6E] font-sans">
                  {isAr ? 'كشف حساب شهري مجمع للعميل' : 'Monthly Aggregated Customer Statement'}
                </h4>
                <p className="text-[9px] text-slate-450 font-medium font-sans">
                  {isAr ? 'فاتورة إلكترونية معتمدة للموثوقية' : 'Certified E-Invoice for Accounting'}
                </p>
                <p className="text-[9px] font-mono text-slate-500 font-bold">{isAr ? 'العميل' : 'Customer'}: {user?.email}</p>
              </div>
              <div className="w-12 h-12 bg-white p-1 border rounded-lg flex flex-col justify-between">
                <div className="grid grid-cols-4 gap-0.5 h-full w-full">
                  {[1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1].map((val, i) => (
                    <div key={i} className={`rounded-[1px] ${val ? 'bg-slate-900' : 'bg-transparent'}`} />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Metadata Ledger */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border text-xs font-sans">
            <div>
              <span className="text-slate-400 font-bold block text-[10px]">{isAr ? 'العميل الفاتح للحساب:' : 'Account Holder:'}</span>
              <span className="font-bold text-slate-800 truncate block">{user?.email}</span>
            </div>
            <div>
              <span className="text-slate-400 font-bold block text-[10px]">{isAr ? 'الفترة المستهدفة:' : 'Target Period:'}</span>
              <span className="font-bold text-slate-850 block">{selectedMonthName} - {selectedYear}</span>
            </div>
            <div>
              <span className="text-slate-400 font-bold block text-[10px]">{isAr ? 'تاريخ إصدار الكشف:' : 'Statement Date:'}</span>
              <span className="font-mono font-medium text-slate-850">
                {currentDate.toLocaleDateString(isAr ? 'ar-SA' : 'en-US')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 font-bold block text-[10px]">{isAr ? 'حالة سداد كشف الفواتير:' : 'Payment Status:'}</span>
              <span className="bg-emerald-50 text-emerald-800 text-[9px] font-black px-1.5 py-0.5 rounded border border-emerald-200">
                {isAr ? 'مسدد بالكامل ✓' : 'Fully Settled ✓'}
              </span>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="text-center p-12 border border-dashed rounded-3xl bg-slate-50">
              <Package className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-bold">
                {isAr 
                  ? `لا توجد أي عمليات شحن مدفوعة للعميل خلال شهر ${selectedMonthName} لعام ${selectedYear}.` 
                  : `No paid shipping transactions found for this customer during ${selectedMonthName} ${selectedYear}.`
                }
              </p>
            </div>
          ) : (
            <>
              {/* Detailed Orders table for the statement */}
              <div className="border rounded-2xl overflow-hidden font-sans">
                <table className={`w-full text-[11px] leading-relaxed ${isAr ? 'text-right' : 'text-left'}`}>
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-black border-b text-[10px]">
                      <th className="p-2.5">{isAr ? 'رقم الطلب' : 'Order ID'}</th>
                      <th className="p-2.5">{isAr ? 'التاريخ' : 'Date'}</th>
                      <th className="p-2.5">{isAr ? 'شركة النقل' : 'Carrier'}</th>
                      <th className="p-2.5">{isAr ? 'بوليصة التتبع' : 'Waybill/Tracking'}</th>
                      <th className="p-2.5">{isAr ? 'المستلم والوجهة' : 'Recipient & Dest'}</th>
                      <th className="p-2.5">{isAr ? 'محتويات الشحنة' : 'Shipment Content'}</th>
                      <th className="p-2.5">{isAr ? 'قيمة الأغراض' : 'Declared Value'}</th>
                      <th className="p-2.5">{isAr ? 'الوزن' : 'Weight'}</th>
                      <th className={`p-2.5 ${isAr ? 'text-left' : 'text-right'}`}>{isAr ? 'السعر الإجمالي' : 'Total Cost'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-slate-650">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50/50 transition">
                        <td className="p-2.5 font-mono text-slate-800 font-semibold">{o.id}</td>
                        <td className="p-2.5 font-mono text-slate-500">
                          {new Date(o.createdAt).toLocaleDateString(isAr ? 'ar-SA' : 'en-US', { day: 'numeric', month: 'numeric' })}
                        </td>
                        <td className="p-2.5 uppercase text-[#163A6E] font-black text-[10px]">{o.carrier}</td>
                        <td className="p-2.5 font-mono font-bold text-slate-600 truncate max-w-[120px]" title={o.waybillNumber}>
                          {o.waybillNumber || <span className="text-slate-300">{isAr ? 'غير مصدر' : 'Not Issued'}</span>}
                        </td>
                        <td className="p-2.5">
                          <span className="font-semibold block text-slate-800">{o.recipientName}</span>
                          <span className="text-[9px] text-slate-400 block font-mono">{o.toCountry}</span>
                        </td>
                        <td className="p-2.5 font-medium text-slate-650 max-w-[150px] truncate" title={o.shipmentContent}>
                          {o.shipmentContent || (isAr ? 'بضائع لوجستية عامة' : 'General Logistics Goods')}
                        </td>
                        <td className="p-2.5 font-mono text-slate-500">
                          {o.itemsCost ? `${o.itemsCost} ${t('results.currency')}` : (isAr ? 'غير محدد' : 'Unspecified')}
                        </td>
                        <td className="p-2.5 font-mono text-slate-500">{o.weight} {isAr ? 'كجم' : 'kg'}</td>
                        <td className={`p-2.5 font-mono font-bold text-slate-800 ${isAr ? 'text-left' : 'text-right'}`}>
                          {o.price.toFixed(2)} {t('results.currency')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Monthly totals calculations box */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Visual statistics */}
                <div className="border rounded-3xl p-4 bg-slate-50/50 flex flex-col justify-center space-y-2 text-xs">
                  <div className="flex justify-between items-center text-slate-500">
                    <span>{isAr ? 'عدد الشحنات المفوترة:' : 'Invoiced Shipments Count:'}</span>
                    <strong className="text-slate-800 font-bold">
                      {summary.count} {isAr ? 'طلب شحن' : 'freight orders'}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center text-slate-500">
                    <span>{isAr ? 'إجمالي الوزن الفعلي المشحون:' : 'Total Weight Shipped:'}</span>
                    <strong className="text-slate-800 font-bold">
                      {summary.totalWeight.toFixed(2)} {isAr ? 'كجم' : 'kg'}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center text-slate-500">
                    <span>{isAr ? 'الرقم المرجعي الضريبي للعميل:' : 'Customer Tax Reference:'}</span>
                    <span className="text-slate-400 font-mono">SG-CUST-{user?.email?.split('@')[0].toUpperCase()}</span>
                  </div>
                </div>

                {/* Main accounting breakdown */}
                <div className="border rounded-3xl overflow-hidden font-sans">
                  <table className="w-full text-xs">
                    <tbody>
                      <tr className="bg-[#163A6E] text-white font-black text-sm">
                        <td className="p-3">{isAr ? 'الإجمالي النهائي المسدد:' : 'Final Paid Amount:'}</td>
                        <td className={`p-3 font-mono ${isAr ? 'text-left' : 'text-right'}`}>
                          {summary.totalValue.toFixed(2)} {t('results.currency')}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* Footer stamp */}
          <div className="flex justify-between items-center bg-slate-50 p-4 rounded-3xl border border-slate-150 text-[10px]">
            <div className="space-y-1">
              <span className="font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg inline-block">
                {isAr ? 'كشف سداد معتمد وموثق' : 'Certified & Verified Statement'}
              </span>
              <p className="text-slate-450 leading-relaxed font-medium">
                {isAr 
                  ? 'كشف حساب شهري مجمع بالعمليات اللوجستية الصادرة آلياً عبر خوادم شب قيت للعميل الموضح أعلاه.'
                  : 'Automated monthly aggregated freight operations statement issued securely via ShipGate servers.'
                }
              </p>
            </div>
            <div className="relative w-14 h-14 rounded-full border border-emerald-600/30 flex items-center justify-center text-center p-0.5 select-none rotate-6">
              <span className="text-[7px] font-bold text-emerald-600/80 uppercase tracking-tighter leading-none">
                ShipGate<br />Verified<br />{isAr ? 'أصيل ومعتمد' : 'Approved'}
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
