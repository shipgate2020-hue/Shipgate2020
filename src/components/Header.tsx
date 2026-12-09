/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User } from '../types';
import { LogOut, User as UserIcon, LayoutDashboard, Calculator, Globe, Menu, X } from 'lucide-react';
import Logo from './Logo';
import { useLanguage } from '../context/LanguageContext';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
  onOpenAuth: () => void;
  showAdminPanel: boolean;
  setShowAdminPanel: (show: boolean) => void;
  isDbConnected: boolean;
  onOpenSyncDiagnostics: () => void;
  isFirestoreQuotaExceeded?: boolean;
}

export default function Header({
  user,
  onLogout,
  onOpenAuth,
  showAdminPanel,
  setShowAdminPanel,
  isDbConnected,
  onOpenSyncDiagnostics,
  isFirestoreQuotaExceeded = false
}: HeaderProps) {
  const { toggleLanguage, t, isAr, dir } = useLanguage();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 md:h-20 max-w-7xl items-center justify-between gap-2 md:gap-4 px-4 sm:px-6 lg:px-8" dir={dir}>
        {/* Brand Logo & Title */}
        <div className="flex items-center gap-2 md:gap-3 min-w-0">
          <div className="shrink-0 [&_svg]:h-8 md:[&_svg]:h-10">
            <Logo size="sm" showText={false} />
          </div>
          <div className={`min-w-0 ${isAr ? 'text-right' : 'text-left'}`}>
            <h1 className="text-base md:text-xl font-black tracking-tight text-[#163A6E] font-sans flex items-center gap-1.5 whitespace-nowrap">
              <span className="truncate">{t('brand.title')}</span>
              <span className={`${isAr ? 'inline' : 'hidden md:inline'} text-[11px] md:text-xs font-bold text-slate-400 font-mono tracking-wide`}>
                ShipGate
              </span>
              {user?.isAdmin && (isFirestoreQuotaExceeded ? (
                <span 
                  onClick={onOpenSyncDiagnostics}
                  className="hidden md:inline-flex items-center gap-1 rounded bg-purple-50 px-1.5 py-0.5 text-[10px] font-bold text-purple-700 border border-purple-150 cursor-pointer hover:bg-purple-100 hover:scale-105 transition-all duration-200 select-none animate-fade-in" 
                  title={isAr ? "تم الوصول للحد السحابي اليومي المسموح. تفضل بعرض تفاصيل مركز المزامنة الاحتياطي الآمن." : "Daily cloud quota reached. View backup sync diagnostics."}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-purple-500 animate-pulse"></span>
                  {t('brand.sync_backup')}
                </span>
              ) : isDbConnected ? (
                <span 
                  onClick={onOpenSyncDiagnostics}
                  className="hidden md:inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 border border-emerald-100/60 cursor-pointer hover:bg-emerald-100/60 hover:scale-105 transition-all duration-200 select-none animate-fade-in" 
                  title={isAr ? "متصل سحابياً بالكامل. انقر لتشخيص فحص المزامنة والتحكم بالسحاب." : "Connected to Cloud. Click for diagnostics."}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  {t('brand.sync_realtime')}
                </span>
              ) : (
                <span 
                  onClick={onOpenSyncDiagnostics}
                  className="hidden md:inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 border border-amber-100/60 cursor-pointer hover:bg-amber-100/60 hover:scale-105 transition-all duration-200 select-none animate-fade-in" 
                  title={isAr ? "يتم الحفظ محلياً حالياً. انقر لتشخيص المزامنة والربط اليدوي." : "Saved locally. Click for cloud sync options."}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400"></span>
                  {t('brand.sync_local')}
                </span>
              ))}
            </h1>
            <p className="hidden md:block text-[10px] text-slate-400 font-bold" style={{ letterSpacing: '0.05em' }}>{t('brand.subtitle')}</p>
          </div>
        </div>

        {/* Mobile Actions (< 768px): Language Switcher + Hamburger Menu */}
        <div className="flex md:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              toggleLanguage();
              setIsMobileMenuOpen(false);
            }}
            className="flex items-center gap-1 px-2.5 py-2 text-xs font-bold text-slate-600 hover:text-[#163A6E] bg-slate-50 hover:bg-slate-100 border border-slate-150 rounded-xl transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
            title={isAr ? 'Change to English' : 'التحويل إلى العربية'}
          >
            <Globe className="h-4 w-4 text-slate-400 shrink-0" />
            <span>{isAr ? 'EN' : 'العربية'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-[#163A6E] transition-colors cursor-pointer shrink-0"
            aria-label={isAr ? 'فتح القائمة' : 'Toggle menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            {user && !isMobileMenuOpen && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
            )}
          </button>
        </div>

        {/* Desktop Action Buttons & Info (>= 768px) */}
        <div className="hidden md:flex items-center gap-3">
          {/* Universal Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1 px-3 py-2 text-xs font-bold text-slate-600 hover:text-[#163A6E] bg-slate-50 hover:bg-slate-100 border border-slate-150 rounded-xl transition-all duration-200 cursor-pointer"
            title={isAr ? 'Change to English' : 'التحويل إلى العربية'}
          >
            <Globe className="h-4 w-4 text-slate-400" />
            <span>{isAr ? 'EN' : 'العربية'}</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2 sm:gap-4">
              {/* Profile indicator */}
              <div className="hidden sm:flex items-center gap-2.5 rounded-2xl bg-slate-50/70 px-3.5 py-2 border border-slate-150/80 shadow-3xs transition hover:bg-white duration-200">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-bold text-slate-700 font-mono tracking-tight">{user.email}</span>
                {user.isAdmin && (
                  <span className="rounded-xl bg-[#163A6E]/10 px-2 py-0.5 text-[10px] font-black text-[#163A6E] font-sans border border-[#163A6E]/10">{t('header.owner_system')}</span>
                )}
              </div>

              {/* Admin toggle if the user is a simulated admin or has general access */}
              {user.isAdmin && (
                <button
                  id="admin-toggle-btn"
                  onClick={() => setShowAdminPanel(!showAdminPanel)}
                  className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all duration-300 cursor-pointer ${
                    showAdminPanel
                      ? 'bg-amber-500 text-white shadow-lg shadow-amber-200 hover:bg-amber-600'
                      : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                  }`}
                >
                  {showAdminPanel ? (
                    <>
                      <Calculator className="h-4 w-4" />
                      <span>{t('header.main_calculator')}</span>
                    </>
                  ) : (
                    <>
                      <LayoutDashboard className="h-4 w-4" />
                      <span>{t('header.admin_panel')}</span>
                    </>
                  )}
                </button>
              )}

              {/* Logout Button */}
              <button
                id="logout-btn"
                onClick={onLogout}
                className="flex items-center gap-1.5 rounded-xl border border-slate-150 px-3 py-2.5 text-xs font-black text-slate-505 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all duration-200 cursor-pointer"
                title={t('header.logout')}
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline">{t('header.logout')}</span>
              </button>
            </div>
          ) : (
            <button
              id="login-trigger-btn"
              onClick={onOpenAuth}
              className="flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-black text-white shadow-md shadow-slate-900/20 hover:bg-[#163A6E] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              <UserIcon className="h-4 w-4 text-blue-300" />
              <span>{t('header.login')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Dropdown Menu (< 768px) */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md px-4 py-3.5 shadow-lg" dir={dir}>
          <div className="flex flex-col gap-2.5">
            {user ? (
              <>
                <div className="flex items-center justify-between gap-2 rounded-2xl bg-slate-50/80 px-3.5 py-2.5 border border-slate-150/80">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="relative flex h-2.5 w-2.5 shrink-0">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                    </span>
                    <span className="text-xs font-bold text-slate-700 font-mono tracking-tight truncate">{user.email}</span>
                  </div>
                  {user.isAdmin && (
                    <span className="shrink-0 rounded-xl bg-[#163A6E]/10 px-2 py-0.5 text-[10px] font-black text-[#163A6E] font-sans border border-[#163A6E]/10">
                      {t('header.owner_system')}
                    </span>
                  )}
                </div>

                {user.isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onOpenSyncDiagnostics();
                        setIsMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold border transition-colors cursor-pointer ${
                        isFirestoreQuotaExceeded
                          ? 'bg-purple-50 text-purple-700 border-purple-150'
                          : isDbConnected
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100/60'
                          : 'bg-amber-50 text-amber-600 border-amber-100/60'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`h-2 w-2 rounded-full ${
                            isFirestoreQuotaExceeded
                              ? 'bg-purple-500 animate-pulse'
                              : isDbConnected
                              ? 'bg-emerald-500 animate-pulse'
                              : 'bg-amber-400'
                          }`}
                        />
                        {isFirestoreQuotaExceeded
                          ? t('brand.sync_backup')
                          : isDbConnected
                          ? t('brand.sync_realtime')
                          : t('brand.sync_local')}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowAdminPanel(!showAdminPanel);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                        showAdminPanel
                          ? 'bg-amber-500 text-white shadow-md shadow-amber-200 hover:bg-amber-600'
                          : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                      }`}
                    >
                      {showAdminPanel ? (
                        <>
                          <Calculator className="h-4 w-4" />
                          <span>{t('header.main_calculator')}</span>
                        </>
                      ) : (
                        <>
                          <LayoutDashboard className="h-4 w-4" />
                          <span>{t('header.admin_panel')}</span>
                        </>
                      )}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-black text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-100 transition-all duration-200 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{t('header.logout')}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onOpenAuth();
                  setIsMobileMenuOpen(false);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs font-black text-white shadow-md shadow-slate-900/20 hover:bg-[#163A6E] transition-all duration-200 cursor-pointer"
              >
                <UserIcon className="h-4 w-4 text-blue-300" />
                <span>{t('header.login')}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
