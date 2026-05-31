/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, MessageSquare, Mail, X, Check, ArrowLeft, Send, ChevronDown, ChevronUp, Bell, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ShippingOrder } from '../types';
import { COUNTRIES } from '../data';

interface OrderSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: ShippingOrder | null;
  adminWhatsApp: string;
  adminEmail: string;
}

export default function OrderSuccessModal({
  isOpen,
  onClose,
  order,
  adminWhatsApp,
  adminEmail,
}: OrderSuccessModalProps) {
  const [showEmailLogs, setShowEmailLogs] = useState(true);
  const [activeLogTab, setActiveLogTab] = useState<'customer' | 'admin'>('customer');

  if (!isOpen || !order) return null;

  const fromCountryName = COUNTRIES.find(c => c.code === order.fromCountry)?.nameAr || order.fromCountry;
  const toCountryName = COUNTRIES.find(c => c.code === order.toCountry)?.nameAr || order.toCountry;

  // Compose WhatsApp message text
  const whatsAppMessageText = `مرحباً إدارة شوب قيت (ShipGate)، لقد قمت بتسجيل طلب شحن جديد وتأكيد التحويل البنكي بالتالي:

📦 تفاصيل طلب الشحن:
- رقم الطلب: ${order.id}
- البريد الإلكتروني للعميل: ${order.userEmail}
- اسم المرسل: ${order.senderName || 'غير محدد'}
- هاتف المرسل: ${order.senderPhone || 'غير محدد'}
- عنوان الاستلام (المرسل): ${order.senderAddress || 'غير محدد'}
- بلد المنشأ: ${fromCountryName}
- بلد الوجهة: ${toCountryName}
- اسم المستلم: ${order.recipientName}
- هاتف المستلم: ${order.recipientPhone}
- عنوان التسليم (المستلم): ${order.recipientAddress}
- شركة الشحن: ${order.carrier.toUpperCase()}
- محتويات الشحنة: ${order.shipmentContent || 'غير محدد'}
- قيمة الأغراض: ${order.itemsCost ? `${order.itemsCost} ر.س` : 'غير محدد'}
- تكلفة الشحن الإجمالية: ${order.price} ر.س
- أبعاد وجرم الشحنة: ${order.weight} كجم (${order.length}×${order.width}×${order.height} ${order.unit})

الرجاء مراجعة التحويل البنكي المرفق في السجلات للطلب، وإمدادنا ببوليصة الشحن الرسمية للمتابعة فوراً. وشكراً لكم!`.trim();

  // Compose Email Mailto link
  const emailSubject = encodeURIComponent(`طلب شحن جديد بانتظار التأكيد: ${order.id} (ShipGate)`);
  const emailBody = encodeURIComponent(`مرحباً فريق إدارة شوب قيت اللوجستي،

لقد قمت بإصدار طلب شحن جديد وتأكيد التحويل البنكي المالي بالمواصفات المحددة أدناه:

البيانات الأساسية لطلب الشحن اللوجستي:
- رقم الطلب المرجعي: ${order.id}
- حساب البريد للمرسل: ${order.userEmail}
- اسم المرسل: ${order.senderName || 'غير محدد'}
- هاتف المرسل: ${order.senderPhone || 'غير محدد'}
- عنوان الاستلام (المرسل): ${order.senderAddress || 'غير محدد'}
- بلد المنشأ: ${fromCountryName}
- بلد الوجهة: ${toCountryName}
- اسم مستلم الشحنة: ${order.recipientName}
- جوال مستلم الشحنة: ${order.recipientPhone}
- عنوان التوصيل بالتفصيل: ${order.recipientAddress}
- الناقل اللوجستي المختار: ${order.carrier.toUpperCase()}
- محتويات الشحنة التفصيلية: ${order.shipmentContent || 'غير محدد'}
- القيمة المقدرة لتكلفة الأغراض: ${order.itemsCost ? `${order.itemsCost} ريال` : 'غير محدد'}
- الوزن المحسوب للتسعرة: ${order.ratedWeight} كجم (الوزن الفعلي: ${order.weight} كجم)
- القيمة المدفوعة والمحولة: ${order.price} ريال سعودي

الرجاء تدقيق إيصال الدفع البنكي المرفق في لوحة التحكم الإدارية بالاسم وتأكيد المعاملة لإصدار بوليصة الشحن.

شاكرين لكم حسن تعاونكم الدائم وموثوقيتكم العالية.`);

  const handleSendWhatsApp = () => {
    const formattedPhone = adminWhatsApp.replace(/[\s\+\-]/g, '');
    const url = `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(whatsAppMessageText)}`;
    window.open(url, '_blank', 'noreferrer,noopener');
  };

  const handleSendEmailStr = `mailto:${adminEmail}?subject=${emailSubject}&body=${emailBody}`;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
        />

        {/* Modal container card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white p-6 shadow-2xl border border-slate-100 my-8 flex flex-col"
          dir="rtl"
        >
          {/* Header check icon */}
          <div className="text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 shadow-inner animate-bounce">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            
            <div className="space-y-1">
              <h2 className="text-base font-black text-slate-800">تم حجز وتسجيل طلب الشحن بنجاح!</h2>
              <p className="text-xs text-slate-400 font-bold">
                رقم الطلب المرجعي للاستعلام هو: <span className="text-blue-700 font-mono text-[13px]">{order.id}</span>
              </p>
            </div>
          </div>

          {/* SIMULATED DIRECT SMTP EMAIL SYSTEM */}
          <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50/20 p-4 space-y-3">
            <button
              id="toggle-email-simulation-logs-btn"
              type="button"
              onClick={() => setShowEmailLogs(!showEmailLogs)}
              className="w-full flex items-center justify-between text-xs font-black text-[#163A6E] bg-blue-100/50 hover:bg-blue-100 p-2 rounded-lg transition"
            >
              <div className="flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span>📬 إشعار النظام الآلي (تأكيد البريد الإلكتروني الفوري)</span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-sans text-slate-550">(مرسل حالياً)</span>
                {showEmailLogs ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </button>

            {showEmailLogs && (
              <div className="space-y-3 bg-white border border-slate-100 p-3 rounded-xl shadow-inner text-right">
                {/* Tabs to toggle between Client email and admin email visual */}
                <div className="flex rounded-lg bg-slate-100 p-1 text-[10px] font-black font-sans">
                  <button
                    id="sim-email-tab-customer"
                    type="button"
                    onClick={() => setActiveLogTab('customer')}
                    className={`flex-1 rounded px-3 py-1.5 text-center transition ${
                      activeLogTab === 'customer'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    📧 إيميل العميل ({order.userEmail})
                  </button>
                  <button
                    id="sim-email-tab-admin"
                    type="button"
                    onClick={() => setActiveLogTab('admin')}
                    className={`flex-1 rounded px-3 py-1.5 text-center transition ${
                      activeLogTab === 'admin'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    📥 إيميل الإدارة ({adminEmail})
                  </button>
                </div>

                {/* Email visual wrapper */}
                <div className="rounded-lg border border-slate-150 p-2.5 bg-slate-50/50 font-sans text-[10px] text-slate-600 leading-relaxed space-y-1.5 max-h-44 overflow-y-auto">
                  {activeLogTab === 'customer' ? (
                    <>
                      <div>
                        <strong>المستلم:</strong> <span className="font-mono text-blue-700">{order.userEmail}</span>
                      </div>
                      <div>
                        <strong>عنوان الرسالة:</strong> 📥 تم استلام طلب الشحن الخاص بك بنجاح (طلب رقم: {order.id})
                      </div>
                      <hr className="my-1.5 border-slate-200" />
                      <div className="space-y-1 text-slate-800">
                        <p className="font-bold">عزيزنا العميل في شوب قيت،</p>
                        <p>يسعدنا إعلامك بأنه تم حجز طلب الشحن الخاص بك برقم <strong>{order.id}</strong> ومزامنته في خوادمنا.</p>
                        <p><strong>تفاصيل معاملتك:</strong></p>
                        <ul className="list-disc pr-4 space-y-1 font-sans text-slate-650">
                          <li>شركة النقل: {order.carrier.toUpperCase()}</li>
                          <li>محتويات الشحنة: {order.shipmentContent || 'غير محدد'}</li>
                          <li>قيمة الأغراض: {order.itemsCost ? `${order.itemsCost} ر.س` : 'غير محدد'}</li>
                          <li>مجموع الوزن المعتمد: {order.ratedWeight} كجم</li>
                          <li>بلد الوجهة لطلب الشحن: {toCountryName}</li>
                          <li>المرسل: {order.senderName || 'غير محدد'} ({order.senderPhone || ''})</li>
                          <li>اسم المستلم للبضاعة: {order.recipientName}</li>
                        </ul>
                        <p className="bg-emerald-50 text-emerald-800 font-bold p-1.5 rounded-lg border border-emerald-100 mt-2">
                          الحالة الحالية: بانتظار تدقيق الإيصال الحوالة المرفق. سنقوم بإضافة بوليصة الشحن الصالحة والباركود للطلب عبر لوحتك خلال لحظات عمل فور التأكيد.
                        </p>
                        <p className="text-[9px] text-slate-400 mt-2">نشكر ثقتك بنا،<br/>بوابة شوب قيت للتجارة والخدمات اللوجستية.</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <strong>المستلم (المدير):</strong> <span className="font-mono text-blue-700">{adminEmail}</span>
                      </div>
                      <div>
                        <strong>عنوان الرسالة:</strong> 🔔 إشعار طلب شحن وإيصال بانتظار المراجعة (رقم: {order.id})
                      </div>
                      <hr className="my-1.5 border-slate-200" />
                      <div className="space-y-1 text-slate-805">
                        <p className="font-bold text-red-700">تنبيه طلب وارد جديد!</p>
                        <p>قام العميل ذو الحساب <strong>{order.userEmail}</strong> بإصدار طلب شحن وإرفاق الحوالة.</p>
                        <p><strong>تفاصيل الفاتورة والمستلم:</strong></p>
                        <ul className="list-disc pr-4 space-y-0.5 text-slate-600">
                          <li>رقم الطلب المرجعي: {order.id}</li>
                          <li>اسم المرسل: {order.senderName || 'غير محدد'} ({order.senderPhone || ''})</li>
                          <li>عنوان الـمرسل: {order.senderAddress || 'غير محدد'}</li>
                          <li>اسم مستلم الطرد: {order.recipientName}</li>
                          <li>عنوان التوصيل: {order.recipientAddress}</li>
                          <li>شركة النقل المختارة: {order.carrier.toUpperCase()}</li>
                          <li>محتويات الشحنة: {order.shipmentContent || 'غير محدد'}</li>
                          <li>قيمة الأغراض المقدرة: {order.itemsCost ? `${order.itemsCost} ر.س` : 'غير محدد'}</li>
                          <li>القيمة المطلوب تحصيلها: {order.price} ر.س</li>
                        </ul>
                        <p className="bg-blue-50 text-blue-900 font-bold p-1 rounded-lg border border-blue-100">
                          يرجى مراجعة وتدقيق الإيداع البنكي المرفق في الإدارة العامة فوراً لتعديل الحالة إلى "مكتمل" وإقرار البوليصة وتوليد الباركود.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick Support Channels & Double Confirmation message */}
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4 text-right">
            <div className="p-1 space-y-3">
              <h4 className="text-xs font-black text-slate-750">تسرّيع إصدار البوليصات مع المسؤول:</h4>
              <p className="text-[11px] text-slate-500 leading-normal">
                بريد التأكيد يُرسل خلف الكواليس آلياً. ولتسريع حجز الشحنة مع المندوب فورياً وتجهيز الباركودات، ننصحك أيضاً بمشاركتها مع المدير مباشرة بنقرة واحدة:
              </p>

              {/* Action Channels list UI */}
              <div className="space-y-2">
                {/* Channel 1: WhatsApp button */}
                <button
                  id="success-send-wa-btn"
                  type="button"
                  onClick={handleSendWhatsApp}
                  className="w-full rounded-2xl bg-emerald-650 hover:bg-emerald-700 text-white font-bold p-3 text-xs flex items-center justify-between transition cursor-pointer font-sans shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    <span>تأكيد ومتابعة فورية مع الإدارة عبر WhatsApp</span>
                  </div>
                  <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
                </button>

                {/* Channel 2: Email manual backup */}
                <a
                  id="success-send-mail-btn"
                  href={handleSendEmailStr}
                  className="w-full rounded-2xl bg-indigo-650 hover:bg-indigo-700 text-white font-bold p-3 text-xs flex items-center justify-between transition cursor-pointer font-sans shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span>إرسال مسودة إيميل مخصصة تفصيلية للإدارة</span>
                  </div>
                  <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
                </a>
              </div>
            </div>
          </div>

          {/* Close button panel */}
          <div className="mt-5 flex gap-3 pt-2 border-t border-slate-100">
            <button
              id="success-close-modal-btn"
              type="button"
              onClick={onClose}
              className="w-full text-center rounded-xl bg-slate-100 hover:bg-slate-150 text-slate-705 py-2.5 text-xs font-bold transition cursor-pointer font-sans"
            >
              الذهاب لطلباتي ومتابعة المعاملة
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
