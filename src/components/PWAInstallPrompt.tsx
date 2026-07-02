import React, { useState, useEffect } from 'react';
import { Download, X, Share, PlusSquare, ExternalLink, HelpCircle, Info, Chrome, Compass, Globe, Check, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PWAInstallPrompt() {
  const [showBanner, setShowBanner] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);
  
  // Browser detection state
  const [detectedBrowser, setDetectedBrowser] = useState<'chrome' | 'safari' | 'firefox' | 'other'>('chrome');
  const [activeGuideTab, setActiveGuideTab] = useState<'chrome' | 'safari' | 'general'>('chrome');

  useEffect(() => {
    const handleTriggerOpen = () => {
      setShowBanner(true);
    };
    window.addEventListener('open-pwa-prompt', handleTriggerOpen);
    return () => {
      window.removeEventListener('open-pwa-prompt', handleTriggerOpen);
    };
  }, []);

  useEffect(() => {
    // Check if running inside an iframe
    const inIframe = window.self !== window.top;
    setIsInIframe(inIframe);

    // Check if already in standalone/PWA mode
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches 
      || (window.navigator as any).standalone 
      || document.referrer.includes('android-app://');

    if (isStandalone) return;

    // Check if dismissed recently (within 3 days instead of 7 to let them retry easily)
    const dismissedTime = localStorage.getItem('pwa_prompt_dismissed');
    if (dismissedTime) {
      const parsedTime = parseInt(dismissedTime, 10);
      const now = Date.now();
      if (now - parsedTime < 3 * 24 * 60 * 60 * 1000) {
        return; // Don't show
      }
    }

    // Detect User Agent specifics
    const ua = navigator.userAgent.toLowerCase();
    const ios = /ipad|iphone|ipod/.test(ua) && !((window as any).MSStream);
    setIsIOS(ios);

    let browser: 'chrome' | 'safari' | 'firefox' | 'other' = 'other';
    if (/chrome|crios|crmo/.test(ua) && !/edge|edg|opr|opera|firefox|fxios/.test(ua)) {
      browser = 'chrome';
    } else if (/safari/.test(ua) && !/chrome|crios|crmo|android/.test(ua)) {
      browser = 'safari';
    } else if (/firefox|fxios/.test(ua)) {
      browser = 'firefox';
    }
    setDetectedBrowser(browser);

    // Match the active guide tab default to detected browser
    if (ios || browser === 'safari') {
      setActiveGuideTab('safari');
    } else if (browser === 'chrome' || browser === 'firefox') {
      setActiveGuideTab('chrome');
    } else {
      setActiveGuideTab('general');
    }

    if (ios || inIframe) {
      // For iOS or inside an iframe, show the banner after a short delay
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 4000);
      return () => clearTimeout(timer);
    }

    // Detect Android / Desktop Chrome support
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show the banner
      setTimeout(() => {
        setShowBanner(true);
      }, 2500);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Fallback timer to show instructions if prompt doesn't fire automatically
    const fallbackTimer = setTimeout(() => {
      setShowBanner(true);
    }, 6000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      clearTimeout(fallbackTimer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      // If no native prompt is available, we will switch to instructions
      if (activeGuideTab === 'chrome' && detectedBrowser !== 'chrome') {
        setActiveGuideTab('general');
      }
      return;
    }
    try {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log('[PWA] User response to install prompt:', outcome);
      setDeferredPrompt(null);
      setShowBanner(false);
    } catch (err) {
      console.error('[PWA] Error launching prompt:', err);
    }
  };

  const handleDismiss = () => {
    localStorage.setItem('pwa_prompt_dismissed', Date.now().toString());
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.95 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-md z-[9999] bg-[#163A6E] text-white p-5 rounded-3xl shadow-2xl border border-blue-500/30 text-right font-sans"
        dir="rtl"
        id="pwa-install-prompt"
      >
        <button
          onClick={handleDismiss}
          className="absolute top-3 left-3 text-white/60 hover:text-white hover:bg-white/10 rounded-full p-1.5 transition-all duration-200 cursor-pointer"
          aria-label="إغلاق"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex gap-4 items-start pl-4 mt-1">
          <div className="bg-white/10 p-2.5 rounded-2xl text-emerald-400 shrink-0 h-11 w-11 flex items-center justify-center">
            <Download className="h-6 w-6 animate-pulse" />
          </div>
          <div className="space-y-1 flex-1">
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              <span>تثبيت تطبيق شِب قيت (ShipGate)</span>
              <span className="text-[9px] bg-emerald-500 text-white font-extrabold px-1.5 py-0.5 rounded-full">سريع</span>
            </h3>
            <p className="text-xs text-slate-250 leading-relaxed font-medium">
              احصل على تجربة تصفح أسرع، بدون استهلاك للإنترنت ومتابعة أسعار الشحن والطلبيات بلمسة واحدة من شاشتك.
            </p>
          </div>
        </div>

        {/* Dynamic Browser Detection Badge */}
        <div className="mt-3.5 bg-white/5 border border-white/10 rounded-xl p-2.5 flex items-center justify-between text-xs">
          <span className="text-slate-300 font-bold">🔍 الكشف التلقائي عن متصفحك:</span>
          {detectedBrowser === 'chrome' && (
            <span className="flex items-center gap-1.5 bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-lg font-black text-[11px]">
              <Chrome className="h-3.5 w-3.5" />
              <span>جوجل كروم (Chrome)</span>
            </span>
          )}
          {detectedBrowser === 'safari' && (
            <span className="flex items-center gap-1.5 bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-lg font-black text-[11px]">
              <Compass className="h-3.5 w-3.5" />
              <span>سفاري (Safari)</span>
            </span>
          )}
          {detectedBrowser === 'firefox' && (
            <span className="flex items-center gap-1.5 bg-orange-500/20 text-orange-300 px-2 py-0.5 rounded-lg font-black text-[11px]">
              <Globe className="h-3.5 w-3.5" />
              <span>فايرفوكس (Firefox)</span>
            </span>
          )}
          {detectedBrowser === 'other' && (
            <span className="flex items-center gap-1.5 bg-slate-500/20 text-slate-300 px-2 py-0.5 rounded-lg font-black text-[11px]">
              <Globe className="h-3.5 w-3.5" />
              <span>متصفح آخر / تطبيق مدمج</span>
            </span>
          )}
        </div>

        {/* Interactive Instructional Tabs */}
        <div className="mt-4 space-y-3">
          <p className="text-[11px] font-bold text-slate-300">اختر نوع متصفحك لعرض دليل التثبيت التوضيحي المخصص بالخطوات:</p>
          <div className="grid grid-cols-3 gap-1 bg-white/5 p-1 rounded-xl text-[10px] font-black border border-white/5">
            <button
              onClick={() => setActiveGuideTab('chrome')}
              className={`py-1.5 px-1 rounded-lg text-center transition flex items-center justify-center gap-1 cursor-pointer ${
                activeGuideTab === 'chrome' 
                  ? 'bg-blue-600 text-white shadow' 
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <Chrome className="h-3 w-3" />
              <span>كروم / أندرويد</span>
            </button>
            <button
              onClick={() => setActiveGuideTab('safari')}
              className={`py-1.5 px-1 rounded-lg text-center transition flex items-center justify-center gap-1 cursor-pointer ${
                activeGuideTab === 'safari' 
                  ? 'bg-amber-600 text-white shadow' 
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <Compass className="h-3 w-3" />
              <span>سفاري / iOS</span>
            </button>
            <button
              onClick={() => setActiveGuideTab('general')}
              className={`py-1.5 px-1 rounded-lg text-center transition flex items-center justify-center gap-1 cursor-pointer ${
                activeGuideTab === 'general' 
                  ? 'bg-emerald-600 text-white shadow' 
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <Globe className="h-3 w-3" />
              <span>تعليمات عامة</span>
            </button>
          </div>

          {/* Guide Display Area */}
          <div className="bg-slate-900/45 border border-white/5 rounded-2xl p-3 text-xs leading-relaxed space-y-3">
            {isInIframe ? (
              /* Case A: User is viewing inside AI Studio iframe workspace */
              <div className="space-y-2.5">
                <div className="flex gap-2 items-start text-amber-300 font-bold text-[11px]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>قيود وضع المعاينة في المتصفح:</span>
                </div>
                <p className="text-[11px] text-slate-200">
                  المتصفحات تمنع تثبيت تطبيقات الـ PWA بشكل تلقائي من داخل الإطارات والمشغلات الجانبية (IFrame).
                </p>
                <div className="bg-amber-400/10 border border-amber-400/20 text-amber-300 p-2.5 rounded-xl text-[10px] leading-normal font-medium">
                  💡 <strong>الحل البسيط:</strong> انقر على زر <strong>"فتح في نافذة جديدة" (Open in a new tab) ↗</strong> الموجود في أعلى يمين شريط المعاينة. بعد الانتقال للموقع مباشرة، ستتمكن من النقر على تثبيت وتثبيت التطبيق فوراً.
                </div>
              </div>
            ) : activeGuideTab === 'safari' ? (
              /* Case B: Safari iOS Steps */
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-[11px]">
                  <Compass className="h-3.5 w-3.5" />
                  <span>دليل تثبيت سفاري المخصص (Safari / iOS):</span>
                </div>
                <div className="space-y-2 text-[11px] pr-1">
                  <div className="flex items-center gap-2.5 bg-white/5 p-2 rounded-xl">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 font-black text-[10px]">1</span>
                    <span>انقر على زر <strong>المشاركة (Share)</strong> <Share className="inline h-3.5 w-3.5 text-blue-300 mx-1" /> أسفل متصفح Safari.</span>
                  </div>
                  <div className="flex items-center gap-2.5 bg-white/5 p-2 rounded-xl">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 font-black text-[10px]">2</span>
                    <span>مرر القائمة لأسفل واختر <strong>إضافة إلى الصفحة الرئيسية (Add to Home)</strong> <PlusSquare className="inline h-3.5 w-3.5 text-emerald-400 mx-1" />.</span>
                  </div>
                  <div className="flex items-center gap-2.5 bg-white/5 p-2 rounded-xl">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-300 font-black text-[10px]">3</span>
                    <span>اضغط على زر <strong>"إضافة" (Add)</strong> في أعلى الزاوية اليسرى لتكتمل العملية.</span>
                  </div>
                </div>
              </div>
            ) : activeGuideTab === 'chrome' ? (
              /* Case C: Google Chrome Steps */
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-blue-300 font-bold text-[11px]">
                  <Chrome className="h-3.5 w-3.5" />
                  <span>دليل تثبيت جوجل كروم المخصص (Google Chrome):</span>
                </div>
                <div className="space-y-2 text-[11px] pr-1">
                  <div className="flex items-center gap-2.5 bg-white/5 p-2 rounded-xl">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-300 font-black text-[10px]">1</span>
                    <span>انقر على زر <strong>القائمة (⋮)</strong> في أعلى المتصفح.</span>
                  </div>
                  <div className="flex items-center gap-2.5 bg-white/5 p-2 rounded-xl">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-300 font-black text-[10px]">2</span>
                    <span>اختر <strong>تثبيت التطبيق (Install App)</strong> أو إضافة إلى الشاشة الرئيسية.</span>
                  </div>
                  <div className="flex items-center gap-2.5 bg-white/5 p-2 rounded-xl">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-blue-300 font-black text-[10px]">3</span>
                    <span>أكد الاختيار بالنقر على <strong>"تثبيت"</strong> لتظهر الأيقونة فوراً على جهازك.</span>
                  </div>
                </div>
              </div>
            ) : (
              /* Case D: General Browser Instructions */
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-[11px]">
                  <Globe className="h-3.5 w-3.5" />
                  <span>دليل التثبيت لجميع المتصفحات والأنظمة:</span>
                </div>
                <div className="space-y-2 text-[11px] pr-1">
                  <div className="flex items-start gap-2.5 bg-white/5 p-2 rounded-xl">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300 font-black text-[10px]">1</span>
                    <span>افتح إعدادات المتصفح الحالي (رمز الترس أو النقاط الثلاث أو المشاركة).</span>
                  </div>
                  <div className="flex items-start gap-2.5 bg-white/5 p-2 rounded-xl">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300 font-black text-[10px]">2</span>
                    <span>ابحث عن خيار <strong>"تثبيت على سطح المكتب"</strong> أو <strong>"إضافة للشاشة الرئيسية"</strong>.</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons Panel */}
        <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between gap-4">
          <button
            onClick={handleDismiss}
            className="px-4 py-2 text-xs font-bold text-white/75 hover:text-white transition-colors duration-200 cursor-pointer"
          >
            ليس الآن
          </button>
          
          {/* Display Install button if deferredPrompt is captured, otherwise fallback label */}
          {deferredPrompt ? (
            <button
              onClick={handleInstallClick}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-700/20 hover:bg-emerald-600 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <Download className="h-4 w-4 animate-bounce" />
              <span>تثبيت تلقائي بنقرة واحدة</span>
            </button>
          ) : (
            <button
              onClick={() => {
                if (isInIframe) {
                  window.open(window.location.href, '_blank');
                } else {
                  // Alert user or show guide
                  setActiveGuideTab(detectedBrowser === 'other' ? 'general' : detectedBrowser);
                }
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer"
            >
              {isInIframe ? (
                <>
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>فتح الموقع في نافذة جديدة للتثبيت</span>
                </>
              ) : (
                <>
                  <HelpCircle className="h-3.5 w-3.5 text-slate-300" />
                  <span>تابع دليل التثبيت أعلاه</span>
                </>
              )}
            </button>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

