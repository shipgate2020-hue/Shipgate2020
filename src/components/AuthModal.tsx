/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, SavedUserRecord } from '../types';
import { Mail, Shield, User as UserIcon, X, Lock, Eye, EyeOff, Sparkles, Phone, MessageSquare, Check, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from './Logo';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
  userAccounts: SavedUserRecord[];
  setUserAccounts: (accounts: SavedUserRecord[]) => void;
  clientDb?: any;
}

export default function AuthModal({ 
  isOpen, 
  onClose, 
  onLogin,
  userAccounts,
  setUserAccounts,
  clientDb
}: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Recovery State
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<1 | 2>(1); // 1: enter email, 2: verify code and set new password
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryOtp, setRecoveryOtp] = useState('');
  const [recoveryGeneratedCode, setRecoveryGeneratedCode] = useState('');
  const [recoveryNewPassword, setRecoveryNewPassword] = useState('');
  const [recoveryConfirmPassword, setRecoveryConfirmPassword] = useState('');
  const [recoveryShowPassword, setRecoveryShowPassword] = useState(false);
  const [recoveryMethodsVisible, setRecoveryMethodsVisible] = useState(false);
  const [recoveryRequestLogged, setRecoveryRequestLogged] = useState(false);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Local state for mocked accounts mapped to props (persisted and synced across all panels/devices)
  const registeredUsers = userAccounts;

  const getLatestUsers = (): SavedUserRecord[] => {
    return userAccounts;
  };

  const saveUsers = (updatedList: SavedUserRecord[]) => {
    setUserAccounts(updatedList);
  };

  const checkIsAdmin = (testEmail: string) => {
    const emailLower = testEmail.trim().toLowerCase();
    const adminEmail = localStorage.getItem('shipgate_admin_email') || 'shipgate2020@gmail.com';
    let assistants: string[] = [];
    try {
      assistants = JSON.parse(localStorage.getItem('shipgate_assistant_admins') || '[]');
    } catch (e) {}
    
    return emailLower === 'shipgate2020@gmail.com' ||
           emailLower === 'mazenphone@gmail.com' ||
           emailLower === adminEmail.toLowerCase() ||
           assistants.map((a: string) => a.toLowerCase()).includes(emailLower);
  };

  // SHA-256 secure password hashing helper to avoid ANY plaintext password storage in database
  const hashSecurely = async (passwordStr: string): Promise<string> => {
    const msgUint8 = new TextEncoder().encode(passwordStr);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  };

  // Lazy initialization of Firebase auth
  const getFirebaseAuthInstance = () => {
    try {
      const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
      return getAuth(app);
    } catch (e) {
      console.error("Firebase auth lazy init failed:", e);
      return null;
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const targetEmail = email.trim().toLowerCase();
    
    if (!targetEmail || !targetEmail.includes('@')) {
      setError('يرجى إدخال بريد إلكتروني صحيح.');
      return;
    }

    if (!password || password.length < 6) {
      setError('يجب أن تتكون كلمة المرور من 6 خانات على الأقل.');
      return;
    }

    let activeAccounts = userAccounts;
    try {
      console.log("[Auth Sync] Real-time pull of freshest credentials database from the server...");
      const res = await fetch('/api/data');
      if (res.ok) {
        const serverData = await res.json();
        if (serverData && serverData.shipgate_user_accounts) {
          const parsed = typeof serverData.shipgate_user_accounts === 'string' 
            ? JSON.parse(serverData.shipgate_user_accounts) 
            : serverData.shipgate_user_accounts;
          if (Array.isArray(parsed)) {
            // merge with local state to make sure nothing is lost
            const mergedMap = new Map();
            userAccounts.forEach(acc => {
              if (acc && acc.email) mergedMap.set(acc.email.toLowerCase(), acc);
            });
            parsed.forEach((acc: any) => {
              if (acc && acc.email) mergedMap.set(acc.email.toLowerCase(), acc);
            });
            activeAccounts = Array.from(mergedMap.values());
            setUserAccounts(activeAccounts);
            console.log("[Auth Sync] Successfully synchronized account database. Count:", activeAccounts.length);
          }
        }
      }
    } catch (err) {
      console.warn("[Auth Sync] Direct pull failed, using current state fallback:", err);
    }

    if (isRegistering) {
      if (!fullName.trim()) {
        setError('يرجى إدخال الاسم بالكامل (حقل إجباري).');
        return;
      }

      // Check if email already registered
      const emailLower = targetEmail.toLowerCase();
      const existing = activeAccounts.find(u => u.email.toLowerCase() === emailLower);
      if (existing) {
        setError('البريد الإلكتروني هذا مستخدم بالفعل ومسجل لدينا.');
        return;
      }

      try {
        const hashedPassword = await hashSecurely(password);
        const newRecord: SavedUserRecord = {
          email: emailLower,
          password: hashedPassword,
          fullName: fullName.trim(),
          phone: phone.trim() || undefined,
          registeredAt: new Date().toISOString(),
          walletBalance: 0
        };

        const updatedAccounts = [...activeAccounts, newRecord];
        setUserAccounts(updatedAccounts);

        setSuccess('تهانينا، تم إنشاء الحساب بنجاح!');
        
        const sessionUser: User = {
          uid: `local_${Date.now()}`,
          email: emailLower,
          fullName: fullName.trim(),
          phone: phone.trim() || undefined,
          isAdmin: checkIsAdmin(emailLower),
          registeredAt: newRecord.registeredAt,
          walletBalance: 0
        };

        setTimeout(() => {
          onLogin(sessionUser);
          onClose();
          resetForm();
        }, 1200);

      } catch (err: any) {
        console.error("Local registration failed:", err);
        setError(`فشل إنشاء الحساب: ${err.message || err}`);
      }

    } else {
      // Login mode
      const emailLower = targetEmail.toLowerCase();
      const matchedAccount = activeAccounts.find(u => u.email.toLowerCase() === emailLower);
      
      if (!matchedAccount) {
        setError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
        return;
      }

      try {
        const inputHash = await hashSecurely(password);
        const passwordMatches = (matchedAccount.password === inputHash) || (matchedAccount.password === password);
        
        if (!passwordMatches) {
          setError('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
          return;
        }

        setSuccess('أهلاً بك مجدداً! تم تسجيل دخولك بنجاح.');
        
        const sessionUser: User = {
          uid: `local_${Date.now()}`,
          email: matchedAccount.email,
          fullName: matchedAccount.fullName || matchedAccount.email.split('@')[0],
          phone: matchedAccount.phone || undefined,
          isAdmin: checkIsAdmin(matchedAccount.email),
          registeredAt: matchedAccount.registeredAt || new Date().toISOString(),
          walletBalance: matchedAccount.walletBalance || 0
        };
        
        setTimeout(() => {
          onLogin(sessionUser);
          onClose();
          resetForm();
        }, 1200);

      } catch (err: any) {
        console.error("Local login failed:", err);
        setError('عذراً، حدث خطأ أثناء التحقق من الحساب.');
      }
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
    setShowPassword(false);
    setError('');
    setSuccess('');
    setIsRecovering(false);
    setRecoveryStep(1);
    setRecoveryEmail('');
    setRecoveryOtp('');
    setRecoveryGeneratedCode('');
    setRecoveryNewPassword('');
    setRecoveryConfirmPassword('');
    setRecoveryShowPassword(false);
    setRecoveryMethodsVisible(false);
    setRecoveryRequestLogged(false);
  };

  const isCurrentInputAdmin = checkIsAdmin(email);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => { onClose(); resetForm(); }}
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        />

        {/* Modal card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white p-6 shadow-2xl border border-slate-100"
          dir="rtl"
        >
          {/* Close trigger */}
          <button
            id="close-auth-modal"
            onClick={() => { onClose(); resetForm(); }}
            className="absolute left-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          {isRecovering ? (
            /* Custom secure password recovery screen */
            <>
              <div className="mb-6 mt-2 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                  <Shield className="h-5 w-5 animate-pulse" />
                </div>
                <h2 className="mt-3 text-sm font-black text-slate-850">
                  استعادة كلمة المرور للحساب
                </h2>
                <p className="mt-1.5 text-2xs text-slate-400 leading-normal max-w-xs mx-auto">
                  أدخل بريدك الإلكتروني المسجل لتقديم طلب استعادة كلمة المرور الخاص بك وتعيين كلمة مرور جديدة عبر الدعم أو لوحة التحكم.
                </p>
              </div>

              <div className="space-y-4 text-right">
                {error && (
                  <div className="rounded-xl bg-red-50 p-3 text-2xs font-bold text-red-600 border border-red-100/60 leading-relaxed">
                    ⚠️ {error}
                  </div>
                )}
                
                {success && (
                  <div className="rounded-xl bg-emerald-50 p-3 text-2xs font-bold text-emerald-800 border border-emerald-100/60 leading-relaxed">
                    ✅ {success}
                  </div>
                )}

                {!recoveryMethodsVisible ? (
                  <>
                    <div>
                      <label className="block text-2xs font-bold text-slate-550 mb-1">البريد الإلكتروني المسجل</label>
                      <div className="relative">
                        <input
                          type="email"
                          placeholder="name@example.com"
                          value={recoveryEmail}
                          onChange={(e) => setRecoveryEmail(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-mono font-bold text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                          required
                        />
                        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                          <Mail className="h-4 w-4" />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={async () => {
                        setError('');
                        setSuccess('');
                        const emailTrimmed = recoveryEmail.trim().toLowerCase();
                        if (!emailTrimmed || !emailTrimmed.includes('@')) {
                          setError('يرجى كتابة بريد إلكتروني صحيح للبحث عنه.');
                          return;
                        }

                        // Search custom accounts
                        const matched = userAccounts.find(u => u.email.toLowerCase() === emailTrimmed);
                        if (!matched) {
                          setError('عذراً، البريد الإلكتروني المدخل غير مسجل لدينا كعميل في النظام.');
                          return;
                        }

                        // Mark request locally and trigger sync
                        const updated = userAccounts.map(u => {
                          if (u.email.toLowerCase() === emailTrimmed) {
                            return {
                              ...u,
                              resetRequested: true,
                              resetRequestedAt: new Date().toISOString()
                            };
                          }
                          return u;
                        });
                        setUserAccounts(updated);

                        setRecoveryMethodsVisible(true);
                        setSuccess('رائع! لقد وجدنا حسابك بنجاح. نظراً لأن الخصوصية والأمان تدار بالكامل محلياً ومشفرة، يرجى اختيار إحدى الطرق السريعة التالية لاستعادة كلمة المرور فوراً:');
                      }}
                      className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-3 text-xs font-bold text-white shadow-md hover:from-amber-600 hover:to-amber-700 transition duration-200 cursor-pointer"
                    >
                      التحقق من البريد ومتابعة الاستعادة 🔍
                    </button>
                  </>
                ) : (
                  <div className="space-y-3 pt-1">
                    {/* Option 1: WhatsApp Support Direct */}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 text-right">
                      <span className="block text-[10px] font-extrabold text-slate-400 mb-2">الخيار الأول: الاستعادة الفورية عبر الواتساب</span>
                      <button
                        type="button"
                        onClick={() => {
                          const adminWhatsApp = localStorage.getItem('shipgate_admin_whatsapp') || '966552222222';
                          const cleanPhone = adminWhatsApp.replace(/[\s\+\-]/g, '');
                          const msg = `مرحباً دعم شِب قيت، لقد فقدت كلمة المرور لحسابي المسجل بالبريد: ${recoveryEmail.trim().toLowerCase()}. أرجو تزويدي بكلمة مرور مؤقتة لإعادة تعيينها. شكراً لكم.`;
                          const url = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(msg)}`;
                          window.open(url, '_blank', 'noopener,noreferrer');
                        }}
                        className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2 px-3 text-2xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                      >
                        <MessageSquare className="h-4 w-4" />
                        <span>تواصل فوري مع الدعم عبر WhatsApp 💬</span>
                      </button>
                    </div>

                    {/* Option 2: Internal request */}
                    <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 text-right">
                      <span className="block text-[10px] font-extrabold text-slate-400 mb-2">الخيار الثاني: إرسال تنبيه إلكتروني للوحة الإدارة</span>
                      
                      {recoveryRequestLogged ? (
                        <div className="rounded-lg bg-indigo-50 border border-indigo-100 p-2 text-center text-3xs font-bold text-indigo-800 flex items-center justify-center gap-1.5">
                          <Check className="h-3.5 w-3.5 text-indigo-600" />
                          <span>تم تسجيل وإرسال طلب التنبيه بنجاح إلى لوحة الإدارة!</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setRecoveryRequestLogged(true);
                            // We already set resetRequested: true on search step
                          }}
                          className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-2 px-3 text-2xs transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                        >
                          <Check className="h-4 w-4" />
                          <span>إرسال طلب استعادة إلكتروني للإدارة 🖥️</span>
                        </button>
                      )}
                      <p className="text-[9px] text-slate-400 mt-2 leading-relaxed">
                        عند إرسال الطلب، سيظهر تنبيه وامض باللون الذهبي بجانب اسمك في لوحة تحكم الإدارة لتقوم الإدارة فوراً بتعيين كلمة مرور مؤقتة والتواصل معك هاتفياً.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setRecoveryMethodsVisible(false);
                        setRecoveryRequestLogged(false);
                        setError('');
                        setSuccess('');
                      }}
                      className="w-full text-center text-2xs font-bold text-slate-500 hover:text-slate-700 transition"
                    >
                      ← الرجوع وإدخال بريد إلكتروني آخر
                    </button>
                  </div>
                )}

                <div className="text-center pt-2 border-t border-slate-50 mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRecovering(false);
                      setError('');
                      setSuccess('');
                      setRecoveryMethodsVisible(false);
                      setRecoveryRequestLogged(false);
                    }}
                    className="text-2xs font-extrabold text-blue-600 hover:underline cursor-pointer animate-pulse"
                  >
                    تراجع والعودة لتسجيل الدخول
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Title and Intro */}
              <div className="mb-6 mt-2 text-center flex flex-col items-center">
                <Logo size="md" showText={true} className="mb-2" />
                <h2 className="mt-3 text-base font-black text-slate-850">
                  {isRegistering ? 'إنشاء حساب مستخدم جديد بكلمة مرور' : 'تسجيل الدخول الآمن للمنصة'}
                </h2>
                <p className="mt-1 text-2xs text-slate-400 leading-normal max-w-xs mx-auto">
                  قم بحماية حسابك ومزامنة تفاصيل شحن كراتينك ودعم الخرائط ودفتر العناوين المحفوظة بخصوصية مطلقة.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="rounded-xl bg-red-50 p-3 text-2xs font-bold text-red-600 border border-red-100/60 leading-relaxed">
                    ⚠️ {error}
                  </div>
                )}
                
                {success && (
                  <div className="rounded-xl bg-emerald-50 p-3 text-2xs font-bold text-emerald-800 border border-emerald-100/60 leading-relaxed">
                    ✅ {success}
                  </div>
                )}

                {/* Name & WhatsApp fields (visible during registration only) */}
                {isRegistering && (
                  <>
                    {/* Full Name input field - Required */}
                    <div>
                      <label className="block text-2xs font-bold text-slate-550 mb-1">
                        الاسم الكامل <span className="text-red-500 font-bold">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="auth-fullname-input"
                          type="text"
                          placeholder="أدخل اسمك الكامل"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-bold text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                          required
                        />
                        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                          <UserIcon className="h-4 w-4" />
                        </div>
                      </div>
                    </div>

                    {/* WhatsApp Number input field - Optional */}
                    <div>
                      <label className="block text-2xs font-bold text-slate-550 mb-1">
                        رقم الواتساب <span className="text-slate-400 text-[10px] font-normal">(اختياري)</span>
                      </label>
                      <div className="relative">
                        <input
                          id="auth-phone-input"
                          type="tel"
                          placeholder="مثال: 9665xxxxxxxx"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-mono font-bold text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                        />
                        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                          <Phone className="h-4 w-4" />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Email input field */}
                <div>
                  <label className="block text-2xs font-bold text-slate-550 mb-1">البريد الإلكتروني</label>
                  <div className="relative">
                    <input
                      id="auth-email-input"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-mono font-bold text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                      required
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                {/* Password input field */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-2xs font-bold text-slate-550">كلمة المرور</label>
                    {!isRegistering ? (
                      <button
                        type="button"
                        onClick={() => {
                          setIsRecovering(true);
                          setRecoveryStep(1);
                          setRecoveryEmail(email || '');
                          setError('');
                          setSuccess('');
                        }}
                        className="text-[10px] text-blue-600 hover:underline font-bold transition select-none cursor-pointer text-left"
                      >
                        نسيت كلمة المرور؟
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400">أي كلمة مرور من 6 خانات على الأقل</span>
                    )}
                  </div>
                  
                  <div className="relative">
                    <input
                      id="auth-password-input"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-xs font-mono font-bold text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                      required
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <Lock className="h-4 w-4" />
                    </div>
                    
                    {/* Toggle password visibility */}
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 left-3 flex items-center text-slate-400 hover:text-slate-600 p-0.5"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>



                {/* Submit button */}
                <button
                  id="auth-submit-btn"
                  type="submit"
                  className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-xs font-bold text-white shadow-md shadow-blue-250/20 hover:from-blue-700 hover:to-indigo-700 transition duration-200"
                >
                  {isRegistering ? 'إنشاء حساب جديد وتفعيل الخصائص' : 'تسجيل دخول لوحة التحكم'}
                </button>
              </form>

              {/* Toggle registering mode link */}
              <div className="mt-4 text-center">
                <button
                  id="auth-toggle-register-btn"
                  type="button"
                  onClick={() => {
                    setIsRegistering(!isRegistering);
                    setError('');
                  }}
                  className="text-2xs font-extrabold text-blue-600 hover:underline"
                >
                  {isRegistering ? 'لديك حساب بالفعل؟ سجل دخولك الآن من هنا' : 'ليس لديك بريد مسجل؟ أنشئ حسابك فورياً بكلمة مرور'}
                </button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
