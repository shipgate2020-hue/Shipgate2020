import React, { useState, useMemo } from 'react';
import { Calendar, Printer, Download, X, FileText, CheckCircle2, TrendingUp, DollarSign, Package } from 'lucide-react';
import { ShippingOrder } from '../types';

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

const YEARS = ['2026', '2025', '2024', '2027', '2028'];

export default function MonthlyInvoiceModal({ isOpen, onClose, orders, user }: MonthlyInvoiceModalProps) {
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

    const subTotal = totalValue / 1.15; // 15% VAT base calculation
    const vatAmount = totalValue - subTotal;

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
      alert('لا توجد شحنات في هذا الشهر لتصدير البيانات.');
      return;
    }
    
    let csvContent = 'data:text/csv;charset=utf-8,\uFEFF';
    csvContent += 'رقم الشحنة,التاريخ,شركة الشحن,رقم البوليصة,المستلم,الوجهة,محتوى الشحنة,قيمة الأغراض الحقيقية,الوزن,السعر شامل الضريبة\n';
    
    filteredOrders.forEach((o) => {
      csvContent += `"${o.id}","${new Date(o.createdAt).toLocaleDateString('ar-SA')}","${o.carrier}","${o.waybillNumber || 'غير مصدر بعد'}","${o.recipientName}","${o.toCountry}","${o.shipmentContent || 'بضائع لوجستية عامة'}","${o.itemsCost ? `${o.itemsCost} ر.س` : 'غير محدد'}","${o.weight} كجم","${o.price} ر.س"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `فاتورة_شهرية_${selectedYear}_${selectedMonth}_${user?.email}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const selectedMonthName = MONTHS_AR.find(m => m.value === selectedMonth)?.name || selectedMonth;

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
        className="relative max-w-4xl w-full rounded-3xl bg-white shadow-2xl border border-slate-200 p-6 md:p-8 space-y-6 text-right overflow-y-auto max-h-[90vh]" 
        dir="rtl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Controls Section (hidden during print) */}
        <div className="no-print border-b border-slate-100 pb-4 space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-[#163A6E]" />
              <h3 className="text-sm font-black text-slate-800 font-sans">إعداد وإصدار كشف الفاتورة الشهرية الموحدة</h3>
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
              <label className="block text-slate-500 font-bold mb-1">اختر السنة المالية:</label>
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
              <label className="block text-slate-500 font-bold mb-1">اختر الشهر:</label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 font-bold text-slate-800 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                {MONTHS_AR.map(m => (
                  <option key={m.value} value={m.value}>{m.name}</option>
                ))}
              </select>
            </div>

            {/* Status Selector */}
            <div>
              <label className="block text-slate-500 font-bold mb-1">فلترة حالة الشحنات:</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-white p-2 font-bold text-slate-800 focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="all">جميع الشحنات (مكتملة وتحت المراجعة)</option>
                <option value="confirmed">تم الشحن وإصدار البوليصة فقط (موصى به)</option>
                <option value="pending">تحت التدقيق والمراجعة فقط</option>
              </select>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2 justify-between items-center">
            <div className="text-slate-500 font-medium">
              تم العثور على <strong className="text-[#163A6E] font-black">{filteredOrders.length}</strong> شحنة مطابقة في هذا الشهر.
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                disabled={filteredOrders.length === 0}
                className="rounded-xl bg-[#163A6E] hover:bg-slate-800 text-white font-black px-4 py-2 text-xs shadow-md transition flex items-center gap-1.5 cursor-pointer font-sans disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>🖨️ طباعة التقرير والفاتورة الموحدة</span>
              </button>
              <button
                type="button"
                onClick={handleExportCSV}
                disabled={filteredOrders.length === 0}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-black px-3 py-2 text-xs transition flex items-center gap-1 cursor-pointer font-sans disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="h-3.5 w-3.5" />
                <span>📥 تصدير CSV (إكسل)</span>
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
                <span>شِب قيت لوجستيكس</span>
              </div>
              <p className="text-[10px] text-slate-400 font-bold">بوابة مقارنة الأسعار وحجز الشحنات الدولية والمحلية الموحدة</p>
              <p className="text-[10px] text-slate-400 font-mono">الرقم الضريبي م ر: 310129382900003</p>
            </div>

            {/* Tax Box */}
            <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-150">
              <div className="text-right space-y-0.5">
                <h4 className="text-[10px] font-black text-[#163A6E] font-sans">فاتورة ضريبية مجمعة شهرية</h4>
                <p className="text-[9px] text-slate-450 font-medium font-sans">مطابقة لهيئة الزكاة والضريبة والجمارك</p>
                <p className="text-[9px] font-mono text-slate-500 font-bold">العميل: {user?.email}</p>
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
              <span className="text-slate-400 font-bold block text-[10px]">العميل الفاتح للحساب:</span>
              <span className="font-bold text-slate-800 truncate block">{user?.email}</span>
            </div>
            <div>
              <span className="text-slate-400 font-bold block text-[10px]">الفترة المستهدفة:</span>
              <span className="font-bold text-slate-850 block">{selectedMonthName} - {selectedYear}</span>
            </div>
            <div>
              <span className="text-slate-400 font-bold block text-[10px]">تاريخ إصدار الكشف:</span>
              <span className="font-mono font-medium text-slate-850">
                {currentDate.toLocaleDateString('ar-SA')}
              </span>
            </div>
            <div>
              <span className="text-slate-400 font-bold block text-[10px]">حالة سداد كشف الفواتير:</span>
              <span className="bg-emerald-50 text-emerald-800 text-[9px] font-black px-1.5 py-0.5 rounded border border-emerald-200">مسدد بالكامل إلكترونياً ✓</span>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="text-center p-12 border border-dashed rounded-3xl bg-slate-50">
              <Package className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs text-slate-500 font-bold">لا توجد أي عمليات شحن مدفوعة للعميل خلال شهر {selectedMonthName} لعام {selectedYear}.</p>
            </div>
          ) : (
            <>
              {/* Detailed Orders table for the statement */}
              <div className="border rounded-2xl overflow-hidden font-sans">
                <table className="w-full text-right text-[11px] leading-relaxed">
                  <thead>
                    <tr className="bg-slate-50 text-slate-700 font-black border-b text-[10px]">
                      <th className="p-2.5">رقم الطلب</th>
                      <th className="p-2.5">التاريخ</th>
                      <th className="p-2.5">شركة النقل</th>
                      <th className="p-2.5">بوليصة التتبع</th>
                      <th className="p-2.5">المستلم والوجهة</th>
                      <th className="p-2.5">محتويات الشحنة</th>
                      <th className="p-2.5">قيمة الأغراض</th>
                      <th className="p-2.5">الوزن</th>
                      <th className="p-2.5 text-left">السعر الإجمالي</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-slate-650">
                    {filteredOrders.map((o) => (
                      <tr key={o.id} className="hover:bg-slate-50/50 transition">
                        <td className="p-2.5 font-mono text-slate-800 font-semibold">{o.id}</td>
                        <td className="p-2.5 font-mono text-slate-500">
                          {new Date(o.createdAt).toLocaleDateString('ar-SA', { day: 'numeric', month: 'numeric' })}
                        </td>
                        <td className="p-2.5 uppercase text-[#163A6E] font-black text-[10px]">{o.carrier}</td>
                        <td className="p-2.5 font-mono font-bold text-slate-600 truncate max-w-[120px]" title={o.waybillNumber}>
                          {o.waybillNumber || <span className="text-slate-300">غير مصدر</span>}
                        </td>
                        <td className="p-2.5">
                          <span className="font-semibold block text-slate-800">{o.recipientName}</span>
                          <span className="text-[9px] text-slate-400 block font-mono">{o.toCountry}</span>
                        </td>
                        <td className="p-2.5 font-medium text-slate-650 max-w-[150px] truncate" title={o.shipmentContent}>
                          {o.shipmentContent || 'بضائع لوجستية عامة'}
                        </td>
                        <td className="p-2.5 font-mono text-slate-500">
                          {o.itemsCost ? `${o.itemsCost} ر.س` : 'غير محدد'}
                        </td>
                        <td className="p-2.5 font-mono text-slate-500">{o.weight} كجم</td>
                        <td className="p-2.5 text-left font-mono font-bold text-slate-800">{o.price.toFixed(2)} ر.س</td>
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
                    <span>عدد الشحنات المفوترة:</span>
                    <strong className="text-slate-800 font-bold">{summary.count} طلب شحن</strong>
                  </div>
                  <div className="flex justify-between items-center text-slate-500">
                    <span>إجمالي الوزن الفعلي المشحون:</span>
                    <strong className="text-slate-800 font-bold">{summary.totalWeight.toFixed(2)} كجم</strong>
                  </div>
                  <div className="flex justify-between items-center text-slate-500">
                    <span>الرقم المرجعي الضريبي للعميل:</span>
                    <span className="text-slate-400 font-mono">SG-CUST-{user?.email?.split('@')[0].toUpperCase()}</span>
                  </div>
                </div>

                {/* Main accounting breakdown */}
                <div className="border rounded-3xl overflow-hidden font-sans">
                  <table className="w-full text-right text-xs">
                    <tbody className="divide-y text-slate-650">
                      <tr className="bg-slate-55/40 font-bold text-slate-800">
                        <td className="p-3">المجموع الفرعي الإجمالي (غير شامل الضريبة):</td>
                        <td className="p-3 text-left font-mono">{summary.subTotal.toFixed(2)} ر.س</td>
                      </tr>
                      <tr className="bg-slate-55/40 font-bold text-slate-600">
                        <td className="p-3">مجموع ضريبة القيمة المضافة الإجمالية (15%):</td>
                        <td className="p-3 text-left font-mono">{summary.vatAmount.toFixed(2)} ر.س</td>
                      </tr>
                      <tr className="bg-[#163A6E] text-white font-black text-sm">
                        <td className="p-3">الإجمالي النهائي المسدد شامل الضريبة:</td>
                        <td className="p-3 text-left font-mono">{summary.totalValue.toFixed(2)} ر.س</td>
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
              <span className="font-black text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg inline-block">كشف سداد معتمد ومطابق للهيئة</span>
              <p className="text-slate-450 leading-relaxed font-medium">كشف حساب شهري مجمع بالعمليات اللوجستية وتوزيعات الضرائب الصادرة آلياً عبر خوادم شب قيت للعميل الموضح أعلاه.</p>
            </div>
            <div className="relative w-14 h-14 rounded-full border border-emerald-600/30 flex items-center justify-center text-center p-0.5 select-none rotate-6">
              <span className="text-[7px] font-bold text-emerald-600/80 uppercase tracking-tighter leading-none">
                ShipGate<br />Verified<br />أصيل ومعتمد
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
