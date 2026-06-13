/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { User } from '../types';
import { Lock, LogOut, User as UserIcon, LayoutDashboard, Calculator } from 'lucide-react';
import Logo from './Logo';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  showAdminPanel: boolean;
  setShowAdminPanel: (show: boolean) => void;
  isDbConnected: boolean;
  onOpenSyncDiagnostics: () => void;
}

export default function Header({
  user,
  onLogout,
  onOpenAuth,
  showAdminPanel,
  setShowAdminPanel,
  isDbConnected,
  onOpenSyncDiagnostics
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" dir="rtl">
        {/* Brand Logo & Title */}
        <div className="flex items-center gap-3">
          <Logo size="sm" showText={false} />
          <div>
            <h1 className="text-xl font-black tracking-tight text-[#163A6E] font-sans flex items-center gap-1.5">
              <span>بوابة الشحن</span>
              <span className="text-xs font-bold text-slate-400 font-mono tracking-wide">ShipGate</span>
              {isDbConnected ? (
                <span 
                  onClick={onOpenSyncDiagnostics}
                  className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 border border-emerald-100/60 cursor-pointer hover:bg-emerald-100/60 hover:scale-105 transition-all duration-200 select-none animate-fade-in" 
                  title="متصل سحابياً بالكامل. انقر لتشخيص فحص المزامنة والتحكم بالسحاب."
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  متزامن فوري
                </span>
              ) : (
                <span 
                  onClick={onOpenSyncDiagnostics}
                  className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 border border-amber-100/60 cursor-pointer hover:bg-amber-100/60 hover:scale-105 transition-all duration-200 select-none animate-fade-in" 
                  title="يتم الحفظ محلياً حالياً. انقر لتشخيص المزامنة والربط اليدوي."
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400"></span>
                  حفظ محلي آمن
                </span>
              )}
            </h1>
            <p className="text-[10px] text-slate-400 font-bold" style={{ letterSpacing: '0.05em' }}>بوابة حساب ومقارنة أسعار الشحن فورا</p>
          </div>
        </div>

        {/* Action Buttons & Info */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Profile indicator */}
              <div className="hidden sm:flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-1.5 border border-slate-100">
                <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-xs font-semibold text-slate-600 font-mono">{user.email}</span>
                {user.isAdmin && (
                  <span className="rounded-md bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">مستشار</span>
                )}
              </div>

              {/* Admin toggle if the user is a simulated admin or has general access */}
              {user.isAdmin && (
                <button
                  id="admin-toggle-btn"
                  onClick={() => setShowAdminPanel(!showAdminPanel)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300 ${
                    showAdminPanel
                      ? 'bg-amber-500 text-white shadow-lg shadow-amber-200 hover:bg-amber-600'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  {showAdminPanel ? (
                    <>
                      <Calculator className="h-4 w-4" />
                      <span>الحاسبة الرئيسية</span>
                    </>
                  ) : (
                    <>
                      <LayoutDashboard className="h-4 w-4" />
                      <span>لوحة التحكم والأسعار</span>
                    </>
                  )}
                </button>
              )}

              {/* Logout Button */}
              <button
                id="logout-btn"
                onClick={onLogout}
                className="flex items-center gap-1.5 rounded-xl border border-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-500 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-all duration-200"
                title="تسجيل الخروج"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline">تسجيل خروج</span>
              </button>
            </div>
          ) : (
            <button
              id="login-trigger-btn"
              onClick={onOpenAuth}
              className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-slate-900/20 hover:bg-slate-800 hover:-translate-y-0.5 transition-all duration-200"
            >
              <UserIcon className="h-4 w-4" />
              <span>تسجيل الدخول / إنشاء حساب</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
