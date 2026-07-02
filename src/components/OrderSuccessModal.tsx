/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, MessageSquare, Mail, X, Check, ArrowLeft, Send, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ShippingOrder } from '../types';
import { COUNTRIES } from '../data';
import { useLanguage } from '../context/LanguageContext';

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
  const { language, t, isAr, dir } = useLanguage();

  if (!isOpen || !order) return null;

  const fromCountryName = COUNTRIES.find(c => c.code === order.fromCountry)?.nameAr || order.fromCountry;
  const toCountryName = COUNTRIES.find(c => c.code === order.toCountry)?.nameAr || order.toCountry;

  // Compose WhatsApp message text
  const whatsAppMessageText = isAr 
    ? `مرحباً إدارة شِب قيت (ShipGate)، لقد قمت بتسجيل طلب شحن جديد وتأكيد التحويل البنكي بالتالي:

📦 تفاصيل طلب الشحن:
- رقم الطلب: ${order.id}
- البريد الإلكتروني للعميل: ${order.userEmail}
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

الرجاء مراجعة التحويل البنكي المرفق في السجلات للطلب، وإمدادنا ببوليصة الشحن الرسمية للمتابعة فوراً. وشكراً لكم!`.trim()
    : `Hello ShipGate Management, I have registered a new shipping order and confirmed the bank transfer:

📦 Shipping Order Details:
- Order ID: ${order.id}
- Customer Email: ${order.userEmail}
- Origin Country: ${order.fromCountry}
- Destination Country: ${order.toCountry}
- Recipient Name: ${order.recipientName}
- Recipient Phone: ${order.recipientPhone}
- Recipient Address: ${order.recipientAddress}
- Logistics Carrier: ${order.carrier.toUpperCase()}
- Shipment Content: ${order.shipmentContent || 'General Freight'}
- Declared Value: ${order.itemsCost ? `${order.itemsCost} SAR` : 'Not specified'}
- Total Shipping Cost: ${order.price} SAR
- Weight & Dimensions: ${order.weight} kg (${order.length}x${order.width}x${order.height} ${order.unit})

Please review the attached bank wire transfer in the admin records and provide the official waybill. Thank you!`.trim();

  const handleSendWhatsApp = () => {
    const formattedPhone = adminWhatsApp.replace(/[\s\+\-]/g, '');
    const url = `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(whatsAppMessageText)}`;
    window.open(url, '_blank', 'noreferrer,noopener');
  };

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
          className={`relative w-full max-w-lg overflow-hidden rounded-3xl bg-white p-6 shadow-2xl border border-slate-100 my-8 flex flex-col ${isAr ? 'text-right' : 'text-left'}`}
          dir={dir}
        >
          {/* Header check icon */}
          <div className="text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 shadow-inner animate-bounce">
              <CheckCircle2 className="h-8 w-8 text-emerald-600" />
            </div>
            
            <div className="space-y-1">
              <h2 className="text-base font-black text-slate-800">
                {isAr ? 'تم حجز وتسجيل طلب الشحن بنجاح! 🎉' : 'Shipping Order Booked Successfully! 🎉'}
              </h2>
              <p className="text-xs text-slate-450 font-bold">
                {isAr ? 'رقم الطلب المرجعي للاستعلام هو:' : 'Your unique reference Order ID is:'}{' '}
                <span className="text-blue-700 font-mono text-[13px]">{order.id}</span>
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
                <span>
                  {isAr 
                    ? '📬 إشعار النظام الآلي (تأكيد البريد الإلكتروني الفوري)' 
                    : '📬 Automatic System Notification (Instant Confirmation)'}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-sans text-slate-550">({isAr ? 'مرسل حالياً' : 'Sending now'})</span>
                {showEmailLogs ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </div>
            </button>

            {showEmailLogs && (
              <div className={`space-y-3 bg-white border border-slate-100 p-3 rounded-xl shadow-inner ${isAr ? 'text-right' : 'text-left'}`}>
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
                    📧 {isAr ? `إيميل العميل` : `Customer Email`} ({order.userEmail})
                  </button>
                </div>

                {/* Email visual wrapper */}
                <div className="rounded-lg border border-slate-150 p-2.5 bg-slate-50/50 font-sans text-[10px] text-slate-600 leading-relaxed space-y-1.5 max-h-44 overflow-y-auto">
                  {activeLogTab === 'customer' ? (
                    <>
                      <div>
                        <strong>{isAr ? 'المستلم:' : 'Recipient:'}</strong> <span className="font-mono text-blue-700">{order.userEmail}</span>
                      </div>
                      <div>
                        <strong>{isAr ? 'عنوان الرسالة:' : 'Subject:'}</strong> {isAr ? `📥 تم استلام طلب الشحن الخاص بك بنجاح (طلب رقم: ${order.id})` : `📥 Your shipping order was received successfully (ID: ${order.id})`}
                      </div>
                      <hr className="my-1.5 border-slate-200" />
                      <div className="space-y-1 text-slate-800">
                        <p className="font-bold">{isAr ? 'عزيزنا العميل في شِب قيت،' : 'Dear ShipGate Customer,'}</p>
                        <p>
                          {isAr 
                            ? `يسعدنا إعلامك بأنه تم حجز طلب الشحن الخاص بك برقم ${order.id} ومزامنته في خوادمنا.` 
                            : `We are pleased to inform you that your shipping order ${order.id} has been registered and synced.`}
                        </p>
                        <p><strong>{isAr ? 'تفاصيل معاملتك:' : 'Transaction details:'}</strong></p>
                        <ul className={`list-disc space-y-1 font-sans text-slate-650 ${isAr ? 'pr-4' : 'pl-4'}`}>
                          <li>{isAr ? 'شركة النقل:' : 'Logistics Carrier:'} {order.carrier.toUpperCase()}</li>
                          <li>{isAr ? 'محتويات الشحنة:' : 'Contents:'} {order.shipmentContent || (isAr ? 'بضائع لوجستية عامة' : 'General Logistics Goods')}</li>
                          <li>{isAr ? 'قيمة الأغراض:' : 'Value:'} {order.itemsCost ? `${order.itemsCost} ${t('results.currency')}` : (isAr ? 'غير محدد' : 'Not specified')}</li>
                          <li>{isAr ? 'مجموع الوزن المعتمد:' : 'Billable Weight:'} {order.ratedWeight} {isAr ? 'كجم' : 'kg'}</li>
                          <li>{isAr ? 'بلد الوجهة لطلب الشحن:' : 'Destination:'} {order.toCountry}</li>
                          <li>{isAr ? 'المرسل:' : 'Sender:'} {order.senderName || '---'} ({order.senderPhone || ''})</li>
                          <li>{isAr ? 'مستلم الطرد:' : 'Receiver:'} {order.recipientName}</li>
                          <li>{isAr ? 'التكلفة الإجمالية:' : 'Total Cost:'} {order.price} {t('results.currency')}</li>
                        </ul>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <strong>Recipient:</strong> <span className="font-mono text-[#163A6E]">{adminEmail}</span>
                      </div>
                      <div>
                        <strong>Subject:</strong> 🚨 Alert: New shipment booking waiting for wire audit ({order.id})
                      </div>
                      <hr className="my-1.5 border-slate-200" />
                      <div className="space-y-1 text-slate-800">
                        <p className="font-bold">Logistic Admin Team,</p>
                        <p>New bank transfer order <strong>{order.id}</strong> has been filed by client.</p>
                        <p><strong>Bill Breakdown & Recipient:</strong></p>
                        <ul className="list-disc pl-4 space-y-0.5 text-slate-600 font-sans">
                          <li>Order ID: {order.id}</li>
                          <li>Sender Name: {order.senderName || '---'}</li>
                          <li>Receiver: {order.recipientName}</li>
                          <li>Destination Address: {order.recipientAddress}</li>
                          <li>Chosen Carrier: {order.carrier.toUpperCase()}</li>
                          <li>Outstanding Cost: {order.price} {t('results.currency')}</li>
                        </ul>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quick Support Channels & Double Confirmation message */}
          <div className="mt-4 space-y-4 border-t border-slate-100 pt-4">
            <div className="space-y-3">
              <h4 className="text-xs font-black text-slate-750">
                {isAr ? 'تسريع إصدار البوليصات مع المسؤول:' : 'Speed up waybill approval with admin:'}
              </h4>
              <p className="text-[11px] text-slate-500 leading-normal">
                {isAr 
                  ? 'بريد التأكيد يُرسل خلف الكواليس آلياً. ولتسريع حجز الشحنة مع المندوب فورياً وتجهيز الباركودات، ننصحك أيضاً بمشاركتها مع المدير مباشرة بنقرة واحدة:'
                  : 'Automated notification is sent in the background. To accelerate physical dispatch and carrier pick-up, we recommend sharing the details with our team:'
                }
              </p>

              {/* Action Channels list UI */}
              <div className="space-y-2">
                {/* Channel 1: WhatsApp button */}
                <button
                  id="success-send-wa-btn"
                  type="button"
                  onClick={handleSendWhatsApp}
                  className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold p-3 text-xs flex items-center justify-between transition cursor-pointer font-sans shadow-sm"
                >
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    <span>
                      {isAr 
                        ? 'تأكيد ومتابعة فورية مع الإدارة وتسريع البوليصة عبر WhatsApp ⚡' 
                        : 'Confirm & accelerate waybill process via WhatsApp ⚡'}
                    </span>
                  </div>
                  <ArrowLeft className={`h-3.5 w-3.5 ${isAr ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Close button panel */}
          <div className="mt-5 flex gap-3 pt-2 border-t border-slate-100">
            <button
              id="success-close-modal-btn"
              type="button"
              onClick={onClose}
              className="w-full text-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 text-xs font-bold transition cursor-pointer font-sans"
            >
              {isAr ? 'الذهاب لطلباتي ومتابعة المعاملة' : 'Go to My Shipments / Waybills'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
