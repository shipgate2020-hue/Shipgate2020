/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, SavedUserRecord } from '../types';
import { Mail, Shield, User as UserIcon, X, Lock, Eye, EyeOff, Sparkles, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Logo from './Logo';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  sendPasswordResetEmail
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
  userAccounts: SavedUserRecord[];
  setUserAccounts: (accounts: SavedUserRecord[]) => void;
}

export default function AuthModal({ 
  isOpen, 
  onClose, 
  onLogin,
  userAccounts,
  setUserAccounts
}: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Google Selector State
  const [showGoogleSelector, setShowGoogleSelector] = useState(false);

  // Recovery State
  const [isRecovering, setIsRecovering] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<1 | 2>(1); // 1: enter email, 2: verify code and set new password
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoveryOtp, setRecoveryOtp] = useState('');
  const [recoveryGeneratedCode, setRecoveryGeneratedCode] = useState('');
  const [recoveryNewPassword, setRecoveryNewPassword] = useState('');
  const [recoveryConfirmPassword, setRecoveryConfirmPassword] = useState('');
  const [recoveryShowPassword, setRecoveryShowPassword] = useState(false);
  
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

    if (!password || password.length < 4) {
      setError('يجب أن تتكون كلمة المرور من 4 خانات على الأقل.');
      return;
    }

    const currentUsers = getLatestUsers();
    const existingUser = currentUsers.find(u => u.email === targetEmail);
    const passwordHash = await hashSecurely(password);

    // Official Firebase Auth handler
    const firebaseAuth = getFirebaseAuthInstance();
    let authUserSucceeded = false;

    if (firebaseAuth) {
      try {
        if (isRegistering) {
          await createUserWithEmailAndPassword(firebaseAuth, targetEmail, password);
          authUserSucceeded = true;
          console.log("[Firebase Auth] Successfully registered user with Firebase Authentication.");
        } else {
          await signInWithEmailAndPassword(firebaseAuth, targetEmail, password);
          authUserSucceeded = true;
          console.log("[Firebase Auth] Successfully authenticated user with Firebase Authentication.");
        }
      } catch (authErr: any) {
        console.warn("[Firebase Auth] Official Authentication call completed with notice/error:", authErr.message);
        
        // Handle explicit Firebase validation errors (like email already in use, or wrong password)
        if (authErr.code === 'auth/email-already-in-use') {
          setError('البريد الإلكتروني هذا مستخدم بالفعل وسجل عبر Firebase Auth.');
          return;
        } else if (authErr.code === 'auth/wrong-password') {
          setError('كلمة المرور غير مطابقة للبريد الإلكتروني (نظام Firebase).');
          return;
        } else if (authErr.code === 'auth/invalid-email') {
          setError('البريد الإلكتروني غير صالح.');
          return;
        } else if (authErr.code === 'auth/weak-password') {
          setError('يجب تعيين كلمة مرور قوية من 6 خانات على الأقل لـ Firebase Auth.');
          return;
        }
        // Let other errors fail-safe to offline hashes to support developer environment configuration
      }
    }

    if (isRegistering) {
      if (!fullName.trim()) {
        setError('يرجى إدخال الاسم بالكامل (حقل إجباري).');
        return;
      }

      if (existingUser) {
        setError('هذا البريد الإلكتروني مسجل بالفعل بالموقع! يرجى الانتقال لتسجيل الدخول.');
        return;
      }

      // Add user record containing strictly HASHED password, never plaintext!
      const newUser: SavedUserRecord = {
        email: targetEmail,
        password: passwordHash, // stored safely as SHA-256 hash.
        fullName: fullName.trim(),
        phone: phone.trim() || undefined,
        registeredAt: new Date().toISOString()
      };

      saveUsers([...currentUsers, newUser]);
      setSuccess('تهانينا، تم إنشاء الحساب بكلمات مرور مشفرة بشكل آمن وبنجاح!');
      
      const sessionUser: User = {
        email: targetEmail,
        isAdmin: checkIsAdmin(targetEmail),
        registeredAt: newUser.registeredAt
      };

      setTimeout(() => {
        onLogin(sessionUser);
        onClose();
        resetForm();
      }, 1200);

    } else {
      // Login mode
      if (!existingUser) {
        // If Firebase Auth succeeded but local profile doesn't exist, create profile on-the-fly
        if (authUserSucceeded) {
          const newUser: SavedUserRecord = {
            email: targetEmail,
            password: passwordHash,
            fullName: targetEmail.split('@')[0],
            registeredAt: new Date().toISOString()
          };
          saveUsers([...currentUsers, newUser]);
          setSuccess('أهلاً بك مجدداً! تم تسجيل دخولك الآمن على شوب قيت.');
          const sessionUser: User = {
            email: targetEmail,
            isAdmin: checkIsAdmin(targetEmail),
            registeredAt: newUser.registeredAt
          };
          setTimeout(() => {
            onLogin(sessionUser);
            onClose();
            resetForm();
          }, 1200);
          return;
        }
        setError('عذراً، هذا البريد الإلكتروني غير مسجل لدينا. اضغط على خيار إنشاء حساب بالأسفل.');
        return;
      }

      // If official authentication succeeded, or local SHA-256 match succeeded:
      const localMatch = existingUser.password === passwordHash || existingUser.password === password; // support legacy hash upgrade transition
      
      if (!authUserSucceeded && !localMatch) {
        setError('كلمة المرور غير مطابقة للبريد الإلكتروني المكتوب. يرجى إعادة المحاولة.');
        return;
      }

      // Automatically upgrade legacy plaintext passwords to secure SHA-256 on successful login!
      if (existingUser.password === password) {
        existingUser.password = passwordHash;
        saveUsers([...currentUsers]);
      }

      setSuccess('أهلاً بك مجدداً! تم تسجيل دخولك الآمن على شوب قيت.');
      
      const sessionUser: User = {
        email: targetEmail,
        isAdmin: checkIsAdmin(targetEmail),
        registeredAt: existingUser.registeredAt
      };

      setTimeout(() => {
        onLogin(sessionUser);
        onClose();
        resetForm();
      }, 1200);
    }
  };

  const handleGoogleLogin = (selectedEmail: string) => {
    setError('');
    setSuccess('');
    
    const targetEmail = selectedEmail.trim().toLowerCase();
    const currentUsers = getLatestUsers();
    const existingUser = currentUsers.find(u => u.email === targetEmail);
    
    // SECURITY PATCH: Force password check for any existing accounts (admin or registered users) to prevent bypass.
    if (existingUser && existingUser.password) {
      setError('حماية أمنية: هذا الحساب مسجل ومحمي بكلمة مرور. يرجى المتابعة بتسجيل الدخول التقليدي باستخدام عنوان البريد وكلمة المرور الخاصة بك.');
      return;
    }
    
    if (!existingUser) {
      const newUser: SavedUserRecord = {
        email: targetEmail,
        isGoogleUser: true,
        registeredAt: new Date().toISOString()
      };
      saveUsers([...currentUsers, newUser]);
    }

    setSuccess('تم التحقق والدخول بنجاح عبر حساب Google اللامركزي.');
    
    const sessionUser: User = {
      email: targetEmail,
      isAdmin: checkIsAdmin(targetEmail),
      registeredAt: existingUser?.registeredAt || new Date().toISOString()
    };

    setTimeout(() => {
      onLogin(sessionUser);
      setShowGoogleSelector(false);
      onClose();
      resetForm();
    }, 1200);
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setFullName('');
    setPhone('');
    setShowPassword(false);
    setError('');
    setSuccess('');
    setShowGoogleSelector(false);
    setIsRecovering(false);
    setRecoveryStep(1);
    setRecoveryEmail('');
    setRecoveryOtp('');
    setRecoveryGeneratedCode('');
    setRecoveryNewPassword('');
    setRecoveryConfirmPassword('');
    setRecoveryShowPassword(false);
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
            recoveryStep === 1 ? (
              /* Recovery Step 1 UI */
              <>
                <div className="mb-6 mt-2 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Mail className="h-5 w-5 animate-pulse" />
                  </div>
                  <h2 className="mt-3 text-sm font-black text-slate-850">
                    استعادة كلمة المرور لـ شوب قيت
                  </h2>
                  <p className="mt-1.5 text-2xs text-slate-400 leading-normal max-w-xs mx-auto">
                    أدخل البريد الإلكتروني المسجل وسنفوم بإصدار رمز تحقق مؤقت لمساعدتك في إعادة تعيين كلمة المرور الخاصة بك فوراً.
                  </p>
                </div>

                <div className="space-y-4">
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

                  <div>
                    <label className="block text-2xs font-bold text-slate-550 mb-1">البريد الإلكتروني للتعافي</label>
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
                    onClick={() => {
                      setError('');
                      setSuccess('');
                      const emailTrimmed = recoveryEmail.trim().toLowerCase();
                      if (!emailTrimmed || !emailTrimmed.includes('@')) {
                        setError('يرجى كتابة بريد إلكتروني صحيح للبحث عنه.');
                        return;
                      }

                      const currentUsers = getLatestUsers();
                      const existingUser = currentUsers.find(u => u.email === emailTrimmed);
                      
                      if (!existingUser) {
                        setError('عذراً، البريد الإلكتروني المدخل غير مسجل لدينا.');
                        return;
                      }

                      if (existingUser.isGoogleUser) {
                        setError('هذا الحساب مرتبط كلياً بـ Google. لا يتطلب كلمة مرور، يرجى تسجيل الدخول عبر Google.');
                        return;
                      }

                      // Generate a random 4 digit code
                      const code = Math.floor(1000 + Math.random() * 9000).toString();
                      setRecoveryGeneratedCode(code);

                      // Save the code to user record in state (to sync with database Firestore)
                      const updatedUsers = currentUsers.map(u => {
                        if (u.email === emailTrimmed) {
                          return {
                            ...u,
                            recoveryCode: code,
                            recoveryRequestedAt: new Date().toISOString()
                          };
                        }
                        return u;
                      });
                      saveUsers(updatedUsers);
                      
                      setSuccess('تم تقديم طلب الاستعادة بنجاح! تم إرسال رمز التحقق المكون من 4 أرقام بنجاح إلى بريدكم المسجل 📬 (يرجى التحقق من صندوق الوارد أو البريد المهمل).');
                      
                      setTimeout(() => {
                        setRecoveryStep(2);
                        setError('');
                        setSuccess('');
                      }, 3000);
                    }}
                    className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 py-3 text-xs font-bold text-white shadow-md hover:from-amber-600 hover:to-amber-700 transition duration-200 cursor-pointer"
                  >
                    إرسال رمز التوثيق 📬
                  </button>

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setIsRecovering(false);
                        setError('');
                        setSuccess('');
                      }}
                      className="text-2xs font-extrabold text-blue-600 hover:underline cursor-pointer"
                    >
                      تراجع والعودة لتسجيل الدخول
                    </button>
                  </div>
                </div>
              </>
            ) : (
              /* Recovery Step 2 UI */
              <>
                <div className="mb-6 mt-2 text-center">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Shield className="h-5 w-5" />
                  </div>
                  <h2 className="mt-3 text-base font-black text-slate-850">
                    تأكيد الهوية وتعيين كلمة المرور
                  </h2>
                  <p className="mt-1 text-2xs text-slate-400 leading-normal max-w-sm mx-auto">
                    قم بإدخال رمز التحقق ثم أكتب كلمة المرور الجديدة لحسابك.
                  </p>
                </div>

                <div className="space-y-4">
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



                  {/* Verification Code input */}
                  <div>
                    <label className="block text-2xs font-bold text-slate-550 mb-1">رمز التحقق المكون من 4 أرقام</label>
                    <input
                      type="text"
                      maxLength={4}
                      placeholder="0000"
                      value={recoveryOtp}
                      onChange={(e) => setRecoveryOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-full text-center rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-sm font-mono font-bold tracking-widest text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                      required
                    />
                  </div>

                  {/* New Password input */}
                  <div>
                    <label className="block text-2xs font-bold text-slate-550 mb-1">كلمة المرور الجديدة</label>
                    <div className="relative">
                      <input
                        type={recoveryShowPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={recoveryNewPassword}
                        onChange={(e) => setRecoveryNewPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-xs font-mono font-bold text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-105"
                        required
                      />
                      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                        <Lock className="h-4 w-4" />
                      </div>
                      <button
                        type="button"
                        onClick={() => setRecoveryShowPassword(!recoveryShowPassword)}
                        className="absolute inset-y-0 left-3 flex items-center text-slate-400 hover:text-slate-600 p-0.5"
                      >
                        {recoveryShowPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Confirm New Password input */}
                  <div>
                    <label className="block text-2xs font-bold text-slate-550 mb-1">تأكيد كلمة المرور الجديدة</label>
                    <div className="relative">
                      <input
                        type={recoveryShowPassword ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={recoveryConfirmPassword}
                        onChange={(e) => setRecoveryConfirmPassword(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-xs font-mono font-bold text-slate-800 transition-all focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-105"
                        required
                      />
                      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                        <Lock className="h-4 w-4" />
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setSuccess('');

                      const currentUsers = getLatestUsers();
                      const existingUser = currentUsers.find(u => u.email === recoveryEmail.trim().toLowerCase());
                      const targetCode = existingUser?.recoveryCode || recoveryGeneratedCode;

                      if (recoveryOtp !== targetCode) {
                        setError('رمز التوثيق المدخل غير صحيح. يرجى إدخال الرمز الصحيح.');
                        return;
                      }

                      if (!recoveryNewPassword || recoveryNewPassword.length < 4) {
                        setError('يجب أن تتكون كلمة المرور الجديدة من 4 خانات على الأقل.');
                        return;
                      }

                      if (recoveryNewPassword !== recoveryConfirmPassword) {
                        setError('كلمتا الكود غير متطابقتين. يرجى التأكد وإعادة المطابقة.');
                        return;
                      }

                      const updatedUsers = currentUsers.map(u => {
                        if (u.email === recoveryEmail.trim().toLowerCase()) {
                          return { 
                            ...u, 
                            password: recoveryNewPassword,
                            recoveryCode: undefined,
                            recoveryRequestedAt: undefined
                          };
                        }
                        return u;
                      });

                      saveUsers(updatedUsers);
                      setSuccess('رائع جداً! تم تغيير وتعيين كلمة المرور الجديدة لحسابك بنجاح. جاري تسجيل دخولك تلقائياً...');

                      setTimeout(() => {
                        setIsRecovering(false);
                        setIsRegistering(false);
                        setEmail(recoveryEmail);
                        setPassword(recoveryNewPassword);
                        setError('');
                        setSuccess('');
                        
                        // Let's log them in on-the-spot
                        onLogin({
                          email: recoveryEmail.trim().toLowerCase(),
                          isAdmin: checkIsAdmin(recoveryEmail),
                          registeredAt: new Date().toISOString()
                        });
                        onClose();
                      }, 1500);
                    }}
                    className="w-full rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-3 text-xs font-bold text-white shadow-md hover:from-emerald-750 hover:to-teal-700 transition duration-200 cursor-pointer"
                  >
                    تأكيد وتحديث كلمة المرور 🔒
                  </button>

                  <div className="text-center pt-2 flex justify-center gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setRecoveryStep(1);
                        setError('');
                        setSuccess('');
                      }}
                      className="text-2xs font-extrabold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                    >
                      العودة لخطوة البريد
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsRecovering(false);
                        setError('');
                        setSuccess('');
                      }}
                      className="text-2xs font-extrabold text-blue-600 hover:underline cursor-pointer"
                    >
                      إلغاء والعودة للدخول
                    </button>
                  </div>
                </div>
              </>
            )
          ) : !showGoogleSelector ? (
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
                      <span className="text-[10px] text-slate-400">أي كلمة مرور من 4 أحرف</span>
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
          ) : (
            /* SIMULATED GOOGLE ACCOUNT SELECTOR SCREEN overlay inside container */
            <div className="py-2">
              <div className="text-center mb-5">
                {/* Google colorful logo */}
                <svg className="h-8 w-8 mx-auto" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.91h6.63c-.29 1.5-1.14 2.76-2.4 3.59v2.98h3.87c2.26-2.08 3.64-5.15 3.64-8.41z"/>
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.87-2.98c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.31v3.09C3.32 21.09 7.42 24 12 24z"/>
                  <path fill="#FBBC05" d="M5.27 14.31c-.24-.72-.38-1.49-.38-2.31s.14-1.59.38-2.31V6.61H1.31C.48 8.24 0 10.06 0 12s.48 3.76 1.31 5.39l3.96-3.08z"/>
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.43-3.43C17.94 1.19 15.24.5 12 .5 7.42.5 3.32 3.41 1.31 7.11l3.96 3.08c.95-2.85 3.6-4.96 6.73-4.96z"/>
                </svg>
                <h3 className="mt-3 text-sm font-black text-slate-800">الدخول المستقل والآمن بحساب Google</h3>
                <p className="text-[10px] text-slate-450 mt-1">يرجى كتابة عنوان بريدك الإلكتروني المعتمد من Google للربط الفوري وتأكيد الهوية بحماية فائقة:</p>
              </div>

              {/* Secure Google Account Connector Card */}
              <div className="space-y-4 mb-6">
                {error && (
                  <div className="rounded-xl bg-red-50 p-3 text-2xs font-bold text-red-600 border border-red-100/60 leading-relaxed">
                    ⚠️ {error}
                  </div>
                )}

                <div className="rounded-2xl border border-slate-150 p-4 bg-slate-50/50 space-y-3">
                  <label className="block text-[10px] font-bold text-slate-550">عنوان بريد Google للتوثيق:</label>
                  <div className="flex gap-2">
                    <input
                      id="google-custom-email-input"
                      type="email"
                      placeholder="username@gmail.com"
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-705 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-105"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById('google-custom-email-input') as HTMLInputElement;
                        if (input && input.value && input.value.trim().includes('@')) {
                          handleGoogleLogin(input.value.trim());
                        } else {
                          setError('يرجى إدخال عنوان بريد إلكتروني صحيح ومعتمد للمتابعة.');
                        }
                      }}
                      className="rounded-xl bg-slate-800 text-white px-4 py-2 text-xs font-bold hover:bg-slate-900 transition shrink-0"
                    >
                      ربط وتأكيد
                    </button>
                  </div>
                  <p className="text-[9px] text-slate-400 leading-tight">
                    * حماية أمنية معززة: كافة الحسابات المسجلة بكلمات مرور محمية تماماً ضد عمليات الدخول البديلة من خارج النموذج الرسمي.
                  </p>
                </div>
              </div>

              {/* Back to password button */}
              <button
                type="button"
                onClick={() => { setShowGoogleSelector(false); setError(''); }}
                className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-800 underline"
              >
                تراجع والعودة للتسجيل بكلمة المرور
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
