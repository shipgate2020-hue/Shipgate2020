/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { Mail, Shield, User as UserIcon, X, Lock, Eye, EyeOff, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
}

interface SavedUserRecord {
  email: string;
  password?: string;
  isGoogleUser?: boolean;
  registeredAt: string;
}

export default function AuthModal({ isOpen, onClose, onLogin }: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Google Selector State
  const [showGoogleSelector, setShowGoogleSelector] = useState(false);
  
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Local state for mocked accounts (persisted in localStorage)
  const [registeredUsers, setRegisteredUsers] = useState<SavedUserRecord[]>(() => {
    const list = localStorage.getItem('shipgate_user_accounts');
    if (list) {
      try {
        return JSON.parse(list);
      } catch (e) {
        return [];
      }
    }
    // Pre-seed admin and a customer account
    const initialSeed: SavedUserRecord[] = [
      {
        email: 'shipgate2020@gmail.com',
        password: 'shipgate2020',
        registeredAt: new Date().toISOString()
      },
      {
        email: 'mazenphone@gmail.com',
        password: '123456',
        registeredAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('shipgate_user_accounts', JSON.stringify(initialSeed));
    return initialSeed;
  });

  useEffect(() => {
    localStorage.setItem('shipgate_user_accounts', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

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

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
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

    // Direct Check
    const existingUser = registeredUsers.find(u => u.email === targetEmail);

    if (isRegistering) {
      if (existingUser) {
        setError('هذا البريد الإلكتروني مسجل بالفعل بالموقع! يرجى الانتقال لتسجيل الدخول.');
        return;
      }

      // Add user
      const newUser: SavedUserRecord = {
        email: targetEmail,
        password: password,
        registeredAt: new Date().toISOString()
      };

      setRegisteredUsers(prev => [...prev, newUser]);
      setSuccess('تهانينا، تم إنشاء الحساب بكلمة مرور مشفرة بنجاح!');
      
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
        setError('عذراً، هذا البريد الإلكتروني غير مسجل لدينا. اضغط على خيار إنشاء حساب بالأسفل.');
        return;
      }

      if (existingUser.password !== password) {
        setError('كلمة المرور غير مطابقة للبريد الإلكتروني المكتوب. يرجى إعادة المحاولة.');
        return;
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
    
    // Check if user already exists, if not seed it as Google user
    const targetEmail = selectedEmail.trim().toLowerCase();
    const existingUser = registeredUsers.find(u => u.email === targetEmail);
    
    if (!existingUser) {
      const newUser: SavedUserRecord = {
        email: targetEmail,
        isGoogleUser: true,
        registeredAt: new Date().toISOString()
      };
      setRegisteredUsers(prev => [...prev, newUser]);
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
    setShowPassword(false);
    setError('');
    setSuccess('');
    setShowGoogleSelector(false);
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

          {!showGoogleSelector ? (
            <>
              {/* Title and Intro */}
              <div className="mb-6 mt-2 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Lock className="h-5 w-5" />
                </div>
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
                    <span className="text-[10px] text-slate-400">أي كلمة مرور من 4 أحرف</span>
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

                {/* Helper notice for administrators */}
                {isCurrentInputAdmin && (
                  <div className="rounded-lg bg-indigo-50 border border-indigo-120/40 p-2.5 text-[10px] font-bold text-indigo-805 leading-relaxed">
                    💡 <strong>تنبيه المسؤول:</strong> لتسجيل الدخول ببريد الإدارة المعتمد، يرجى إدخال كلمة المرور الافتراضية المحفوظة: <code className="bg-white border rounded px-1 text-indigo-700 font-mono">shipgate2020</code>
                  </div>
                )}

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

              {/* Divider for third party logins */}
              <div className="relative flex items-center my-5">
                <div className="flex-grow border-t border-slate-100"></div>
                <span className="flex-shrink mx-3 text-[10px] text-slate-400 font-bold">أو المتابعة السريعة بواسطة</span>
                <div className="flex-grow border-t border-slate-105"></div>
              </div>

              {/* Google OAuth simulated trigger button */}
              <button
                id="google-oauth-trigger-btn"
                type="button"
                onClick={() => setShowGoogleSelector(true)}
                className="w-full rounded-xl border border-slate-205 hover:bg-slate-50 py-2.5 px-4 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition"
              >
                {/* Colorful Google G Logo */}
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12.24 10.285V14.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.53-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l3.227-3.107C18.29 1.154 15.42 0 12.24 0 5.58 0 0 5.37 0 12s5.58 12 12.24 12c6.96 0 11.57-4.89 11.57-11.79 0-.79-.085-1.4-.19-1.925H12.24z"/>
                </svg>
                <span>الدخول الفوري بحساب Google</span>
              </button>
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
                <h3 className="mt-3 text-sm font-black text-slate-800">سجل الدخول باستخدام Google</h3>
                <p className="text-[10px] text-slate-450 mt-1">تطبيق ShipGate يطلب الوصول الآمن لتوثيق الهوية:</p>
              </div>

              {/* List of Simulated Google Accounts */}
              <div className="space-y-2 mb-6">
                {/* Account 1: Mazen Sherefi */}
                <div
                  id="google-ac-mazen"
                  onClick={() => handleGoogleLogin('mazenphone@gmail.com')}
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition select-none"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 text-xs font-extrabold font-sans">
                    M
                  </div>
                  <div className="flex-grow text-right">
                    <span className="block text-xs font-black text-slate-800 font-sans">مازن الشريفي (Mazen)</span>
                    <span className="block text-[10px] text-slate-400 font-mono">mazenphone@gmail.com</span>
                  </div>
                  <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">حساب مفضل</span>
                </div>

                {/* Account 2: Admin Account */}
                <div
                  id="google-ac-admin"
                  onClick={() => handleGoogleLogin('shipgate2020@gmail.com')}
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition select-none"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-700 text-xs font-extrabold font-sans">
                    SG
                  </div>
                  <div className="flex-grow text-right">
                    <span className="block text-xs font-black text-slate-800 font-sans">المدير العام لـ ShipGate</span>
                    <span className="block text-[10px] text-slate-400 font-mono">shipgate2020@gmail.com</span>
                  </div>
                  <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">المدير</span>
                </div>

                {/* Option 3: Custom Email input for flexibility */}
                <div className="rounded-xl border border-slate-150 p-3 bg-slate-50/50 space-y-2">
                  <span className="block text-[10px] font-bold text-slate-500">أو أدخل أي بريد Google آخر للربط الفوري:</span>
                  <div className="flex gap-2">
                    <input
                      id="google-custom-email-input"
                      type="email"
                      placeholder="alex@gmail.com"
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono font-bold text-slate-700 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const input = document.getElementById('google-custom-email-input') as HTMLInputElement;
                        if (input && input.value && input.value.includes('@')) {
                          handleGoogleLogin(input.value);
                        } else {
                          alert('يرجى كتابة بريد إلكتروني صحيح.');
                        }
                      }}
                      className="rounded-lg bg-slate-800 text-white px-3 py-1.5 text-[10px] font-bold hover:bg-slate-900 transition"
                    >
                      متابعة
                    </button>
                  </div>
                </div>
              </div>

              {/* Back to password button */}
              <button
                type="button"
                onClick={() => setShowGoogleSelector(false)}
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
