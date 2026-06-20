/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Database, 
  RefreshCw, 
  UploadCloud, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  X, 
  HelpCircle, 
  Server, 
  Network,
  Users,
  DollarSign,
  Smartphone,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SyncDiagnosticsModalProps {
  isOpen: boolean;
  onClose: () => void;
  isDbConnected: boolean;
  onForcePull: () => Promise<boolean>;
  onForcePush: () => Promise<boolean>;
  userAccounts: any[];
  rates: any[];
  orders: any[];
  isFirestoreQuotaExceeded?: boolean;
}

export default function SyncDiagnosticsModal({
  isOpen,
  onClose,
  isDbConnected,
  onForcePull,
  onForcePush,
  userAccounts,
  rates,
  orders,
  isFirestoreQuotaExceeded = false
}: SyncDiagnosticsModalProps) {
  const [isPulling, setIsPulling] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  if (!isOpen) return null;

  const handlePullClick = async () => {
    setIsPulling(true);
    setStatusMsg(null);
    try {
      const success = await onForcePull();
      if (success) {
        setStatusMsg({
          type: 'success',
          text: 'تم فرض جلب وتحديث كامل البيانات والأسعار وكلمات المرور من خادم السحاب بنجاح!'
        });
      } else {
        setStatusMsg({
          type: 'error',
          text: 'فشل فرض التحديث السحابي. يرجى التأكد من اتصال الإنترنت وحالة الشبكة.'
        });
      }
    } catch (err) {
      console.error(err);
      setStatusMsg({
        type: 'error',
        text: 'حدث خطأ غير متوقع أثناء الاتصال بخوادم قوقل للخدمات السحابية.'
      });
    } finally {
      setIsPulling(false);
    }
  };

  const handlePushClick = async () => {
    setIsPushing(true);
    setStatusMsg(null);
    try {
      const success = await onForcePush();
      if (success) {
        setStatusMsg({
          type: 'success',
          text: 'تم رفع كافة البيانات المحلية ودمجها مع الخادم السحابي بنجاح! الآن ستنعكس تعديلاتك فوراً على جميع الأجهزة الأخرى.'
        });
      } else {
        setStatusMsg({
          type: 'error',
          text: 'حدث خطأ أثناء رفع ومزامنة البيانات.'
        });
      }
    } catch (err) {
      console.error(err);
      setStatusMsg({
        type: 'error',
        text: 'فشلت المزامنة. يرجى التحقق من الشبكة وإعادة المحاولة.'
      });
    } finally {
      setIsPushing(false);
    }
  };

  const handleClearCache = () => {
    if (confirm('تنبيه: سيؤدي هذا لتنظيف الذاكرة المؤقتة التالفة في المتصفح وإعادة تحميل الموقع بالكامل لاستعادة المزامنة. هل ترغب بالاستمرار؟')) {
      // Clear key parts of localStorage to let them fresh seed
      const keysToClear = [
        'shipgate_custom_rates',
        'shipgate_user_accounts',
        'shipgate_global_saved_addresses',
        'shipgate_discount_coupons',
        'shipgate_saved_variants',
        '_firestore_offline_client_id',
        'shipgate_orders'
      ];
      keysToClear.forEach(k => localStorage.removeItem(k));
      setStatusMsg({
        type: 'info',
        text: 'جاري تنظيف الذاكرة المؤقتة بالكامل وإعادة تحديث المتصفح فورا...'
      });
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" dir="rtl">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />

      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl border border-slate-100 text-right space-y-6">
          
          {/* Close button */}
          <button 
            onClick={onClose}
            className="absolute left-4 top-4 rounded-xl p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition duration-150"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Header */}
          <div className="space-y-1">
            <h3 className="text-lg font-black text-[#163A6E] flex items-center gap-2">
              <Database className="h-5 w-5 text-indigo-600" />
              <span>مركز المزامنة والتشخيص اللحظي لكافة الأجهزة</span>
            </h3>
            <p className="text-xs text-slate-400">
              حل سريع لمزامنة أسعار الشحن وتغييرات كلمات المرور بين اللابتوب والهواتف المحمولة فورياً.
            </p>
          </div>

          {/* Connection Status Section */}
          {isFirestoreQuotaExceeded ? (
            <div className="p-4 rounded-2xl border bg-[#FAF5FF] border-purple-200 text-purple-950 flex flex-col gap-3 text-right">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-purple-100 mt-0.5 shrink-0">
                  <AlertTriangle className="h-5 w-5 text-purple-700 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-sm text-purple-950">نظام المزامنة والحفظ المدمج للحد الأقصى (Firestore Quota Full):</span>
                    <span className="inline-flex items-center gap-1 rounded bg-purple-200 px-1.5 py-0.5 text-[10px] font-black text-purple-900">
                      حفظ محلي واحتياطي ذكي نَشِط
                    </span>
                  </div>
                  <p className="text-xs text-purple-800 leading-relaxed font-sans mt-1">
                    لقد استنفد هذا الحساب الحصة المجانية لكتابة البيانات على قاعدة بيانات قوقل لليوم. 
                    <strong className="block mt-1 text-purple-950">لا خطورة ولا قلق على الإطلاق:</strong>
                    النظام فَعّل تلقائياً وضع التخزين والتحميل الاحتياطي المباشر من الخادم بـ <span className="font-bold">ثبات وحفظ محلي آمن 100% (Express local storage)</span>. بوليصاتك، أسعارك، وإعدادات لوحة التحكم محفوظة حالياً وسليمة بالكامل!
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${
              isDbConnected 
                ? 'bg-emerald-50/40 border-emerald-100 text-emerald-800' 
                : 'bg-amber-50/40 border-amber-100 text-amber-800'
            }`}>
              <div className="flex items-start gap-3">
                <div className={`p-2 rounded-xl mt-0.5 ${isDbConnected ? 'bg-emerald-100' : 'bg-amber-100'}`}>
                  <Network className={`h-5 w-5 ${isDbConnected ? 'text-emerald-700' : 'text-amber-700'}`} />
                </div>
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm">حالة الربط السحابي:</span>
                    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                      isDbConnected ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {isDbConnected ? 'متصل ومزامن (Firebase Firestore)' : 'نسخة احتياطية محلية آمنة'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 max-w-sm">
                    {isDbConnected 
                      ? 'الأنظمة متصلة بقاعدة البيانات وجاهزة لإرسال وتلقي التحديثات في الوقت الحقيقي.' 
                      : 'لم نتمكن من الوصول لخدمات Firebase المباشرة. قد يكون المتصفح يحظر تخزين كوكيز الطرف الثالث أو الشبكة تواجه بطء.'}
                  </p>
                </div>
              </div>

              <span className="text-[10px] text-slate-400 font-mono tracking-wider font-semibold">
                Project: alien-volt-jrr5c
              </span>
            </div>
          )}

          {/* Diagnostic Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-center space-y-1">
              <Users className="h-4 w-4 text-indigo-500 mx-auto" />
              <div className="text-xs text-slate-400 font-medium">الحسابات المسجلة</div>
              <div className="text-lg font-black text-slate-800 font-mono">{userAccounts.length}</div>
            </div>
            
            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-center space-y-1">
              <DollarSign className="h-4 w-4 text-emerald-500 mx-auto" />
              <div className="text-xs text-slate-400 font-medium">خطوط الأسعار الحالية</div>
              <div className="text-lg font-black text-slate-800 font-mono">{rates.length}</div>
            </div>

            <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-center col-span-2 sm:col-span-1 space-y-1">
              <Server className="h-4 w-4 text-blue-500 mx-auto" />
              <div className="text-xs text-slate-400 font-medium">الطلبات والبوليصات</div>
              <div className="text-lg font-black text-slate-800 font-mono">{orders.length}</div>
            </div>
          </div>

          {/* Core Controls */}
          <div className="bg-slate-50 border border-indigo-100/40 p-4 rounded-3xl space-y-3.5">
            <h4 className="text-xs font-black text-slate-700">خيارات المزامنة اليدوية الذكية:</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Force Pull */}
              <button 
                onClick={handlePullClick}
                disabled={isPulling}
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#163A6E] text-white font-sans py-3.5 px-4 text-xs font-bold transition duration-200 hover:bg-[#102a50] disabled:opacity-60 cursor-pointer shadow-sm"
              >
                <RefreshCw className={`h-4 w-4 ${isPulling ? 'animate-spin' : ''}`} />
                <span>فرض سحب البيانات السحابية فورا</span>
              </button>

              {/* Force Push */}
              <button 
                onClick={handlePushClick}
                disabled={isPushing}
                className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-white font-sans py-3.5 px-4 text-xs font-bold transition duration-200 hover:bg-emerald-700 disabled:opacity-60 cursor-pointer shadow-sm"
              >
                <UploadCloud className={`h-4 w-4 ${isPushing ? 'animate-pulse' : ''}`} />
                <span>رفع ودمج التغييرات الحالية للسحاب</span>
              </button>
            </div>

            {/* Clear and Reset */}
            <div className="pt-2 border-t border-slate-150 flex flex-wrap justify-between items-center gap-3">
              <span className="text-[10px] text-slate-400 leading-normal max-w-sm">
                في حال وجود تعليق أو بقاء البيانات القديمة من المتصفحات السابقة، يمكنك النقر على زر تفريغ الكاش لإعادة بناء الذاكرة.
              </span>
              <button
                onClick={handleClearCache}
                className="text-red-500 hover:text-red-700 font-bold text-xs flex items-center gap-1 cursor-pointer py-1.5 px-3 rounded-lg hover:bg-red-50 transition border border-transparent hover:border-red-150"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>تفريغ الذاكرة المؤقتة وإعادة التشغيل</span>
              </button>
            </div>
          </div>

          {/* Status Alert Area */}
          <AnimatePresence>
            {statusMsg && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`p-3.5 rounded-2xl text-xs font-bold flex items-start gap-2.5 ${
                  statusMsg.type === 'success' 
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80' 
                    : statusMsg.type === 'error'
                      ? 'bg-red-50 text-red-800 border border-red-200/80'
                      : 'bg-indigo-50 text-indigo-800 border border-indigo-200/80'
                }`}
              >
                {statusMsg.type === 'success' ? (
                  <CheckCircle className="h-4 w-4 mt-0.5 text-emerald-600 shrink-0" />
                ) : (
                  <AlertTriangle className="h-4 w-4 mt-0.5 text-red-500 shrink-0" />
                )}
                <span>{statusMsg.text}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Educational / Troubleshooting Panel */}
          <div className="bg-slate-50 border border-slate-100 p-4 rounded-3xl space-y-3">
            <h4 className="text-xs font-black text-slate-700 flex items-center gap-1.5">
              <HelpCircle className="h-4 w-4 text-slate-500" />
              <span>لماذا تختلف الأسعار أو كلمات المرور أحياناً بين الأجهزة؟</span>
            </h4>
            <ul className="text-xs text-slate-500 space-y-2 list-disc list-inside leading-relaxed mr-2">
              <li>
                <strong>ميزة التصفح الخاص (Incognito):</strong> تمنع متصفحات الجوال (مثل Safari على الآيفون) من تذكر جلسة الاتصال بالإنترنت السحابية أحياناً مما يجعلها تنفصل وتعود لوضع حفظ محلي مؤقت.
              </li>
              <li>
                <strong>تجميد التبويبات بالخلفية (Background Freeze):</strong> تقوم أنظمة تشغيل الهواتف كـ iOS و Android بإيقاف تشغيل تبويبات المتصفح بالخلفية لتوفير البطارية، مما قد يتسبب بإنهاء اشتراك المزامنة الفورية حتى يكتمل تحديث الصفحة بالكامل.
              </li>
              <li>
                <strong>الكاش القوي للشبكات والـ CDN:</strong> قد تحتفظ أنظمة Cloudflare أو خوادم GitHub بنسخة قديمة وثابتة من كود الواجهة لجوالك حتى تقوم بإعادة تحميل الصفحة بشكل قسري أو النقر على "فرض سحب البيانات السحابية" أعلاه.
              </li>
            </ul>
          </div>

        </div>
      </div>
    </div>
  );
}
