import React, { useState, useEffect } from 'react';
import { Download, X, Share, PlusSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function PWAInstallPrompt() {
  const [showBanner, setShowBanner] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Check if already in standalone/PWA mode
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches 
      || (window.navigator as any).standalone 
      || document.referrer.includes('android-app://');

    if (isStandalone) return;

    // Check if dismissed recently (within 7 days)
    const dismissedTime = localStorage.getItem('pwa_prompt_dismissed');
    if (dismissedTime) {
      const parsedTime = parseInt(dismissedTime, 10);
      const now = Date.now();
      if (now - parsedTime < 7 * 24 * 60 * 60 * 1000) {
        return; // Don't show
      }
    }

    // Detect iOS
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIOS(ios);

    if (ios) {
      // For iOS, show the banner after a short delay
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

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log('[PWA] User response to install prompt:', outcome);
    setDeferredPrompt(null);
    setShowBanner(false);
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
        className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-md z-50 bg-[#163A6E] text-white p-5 rounded-2xl shadow-2xl border border-blue-500/20 text-right"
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
          <div className="bg-white/10 p-2.5 rounded-xl text-emerald-400 shrink-0 h-11 w-11 flex items-center justify-center">
            <Download className="h-6 w-6 animate-bounce" />
          </div>
          <div className="space-y-1.5 flex-1">
            <h3 className="text-sm font-black text-white font-sans flex items-center gap-1.5">
              <span>تثبيت تطبيق شِب قيت (ShipGate)</span>
              <span className="text-[9px] bg-emerald-500 text-white font-extrabold px-1.5 py-0.5 rounded-full">سريع</span>
            </h3>
            <p className="text-xs text-slate-200 leading-relaxed font-sans">
              {isIOS 
                ? 'أضف منصة شِب قيت لشاشتك الرئيسية لتصل إليها بلمسة واحدة وتحصل على أفضل تجربة لمقارنة وحساب الشحن.'
                : 'حمّل التطبيق مباشرة على شاشة جهازك لمقارنة أسعار الشحن الفورية وحساب الوزن الحجمي كأنه تطبيق حقيقي مجاني.'
              }
            </p>
          </div>
        </div>

        {isIOS ? (
          <div className="mt-4 pt-3.5 border-t border-white/10 text-xs text-white/90 space-y-2 font-sans bg-white/5 p-3 rounded-xl">
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[10px] font-black">1</span>
              <span>انقر على زر <strong>المشاركة (Share)</strong> <Share className="inline h-3.5 w-3.5 text-blue-300 mx-0.5" /> أسفل المتصفح.</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-[10px] font-black">2</span>
              <span>اختر <strong>إضافة إلى الصفحة الرئيسية</strong> <PlusSquare className="inline h-3.5 w-3.5 text-emerald-400 mx-0.5" />.</span>
            </div>
          </div>
        ) : (
          <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between gap-4">
            <button
              onClick={handleDismiss}
              className="px-4 py-2 text-xs font-bold text-white/75 hover:text-white transition-colors duration-200 cursor-pointer"
            >
              ليس الآن
            </button>
            <button
              onClick={handleInstallClick}
              className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-700/20 hover:bg-emerald-600 active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>تثبيت الآن</span>
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
