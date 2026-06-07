/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ShippingRate, User, Carrier, CountryZone, ZoneRate } from '../types';
import { Truck, Sparkles, Plus, Clock, HelpCircle, CheckCircle2, Receipt, Compass, TrendingUp } from 'lucide-react';
import { motion } from 'motion/react';

interface RateCalculatorProps {
  fromCountry: string;
  toCountry: string;
  weight: number;
  length: number;
  width: number;
  height: number;
  volumetricWeight: number;
  ratedWeight: number;
  rates: ShippingRate[];
  user: User | null;
  onSaveEstimate: (estimate: {
    fromCountry: string;
    toCountry: string;
    weight: number;
    length: number;
    width: number;
    height: number;
    volumetricWeight: number;
    ratedWeight: number;
    results: { carrier: string; price: number; days: string }[];
  }) => void;
  onCheckoutInitiated?: (carrier: string, price: number) => void;
  carriers: Carrier[];
  countryZones: CountryZone[];
  zoneRates: ZoneRate[];
  profitMargin?: number;
}

export default function RateCalculator({
  fromCountry,
  toCountry,
  weight,
  length,
  width,
  height,
  volumetricWeight,
  ratedWeight,
  rates,
  user,
  onSaveEstimate,
  onCheckoutInitiated,
  carriers,
  countryZones,
  zoneRates,
  profitMargin = 0,
}: RateCalculatorProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);
  const [hideWholesaleCost, setHideWholesaleCost] = useState(true);

  // Filter or match rate for a specific carrier
  const calculateCarrierPrice = (carrierObj: Carrier) => {
    // 1. Try Zone-to-Zone Lookup First
    const fromZone = countryZones.find((cz) => cz.countryCode === fromCountry)?.zone;
    const toZone = countryZones.find((cz) => cz.countryCode === toCountry)?.zone;

    if (fromZone && toZone) {
      // Find matching entries for fromZone -> toZone
      const matchedZoneRules = zoneRates.filter(
        (zr) =>
          zr.fromZone === fromZone &&
          zr.toZone === toZone &&
          zr.carrier === carrierObj.id
      );

      if (matchedZoneRules.length > 0) {
        // Sort ascendingly by weight limit
        const sortedRules = [...matchedZoneRules].sort((a, b) => a.weightLimit - b.weightLimit);
        
        // Find first bracket that fits the rated weight
        const matchingBracket = sortedRules.find((rule) => rule.weightLimit >= ratedWeight);

        if (matchingBracket) {
          return {
            basePrice: matchingBracket.price,
            pricePerKg: 0,
            surcharge: 0,
            finalPrice: parseFloat(matchingBracket.price.toFixed(2)),
            days: matchingBracket.estimatedDays,
            isFallback: false,
            matchedByZone: true,
            fromZone,
            toZone,
            weightLimitMatched: matchingBracket.weightLimit,
          };
        } else {
          // Weight exceeds largest bracket in zone sheet! Pro-rate the rest using per-kg
          const maxBracket = sortedRules[sortedRules.length - 1];
          const extraWeight = Math.max(0, ratedWeight - maxBracket.weightLimit);
          const perKgPrice = carrierObj.defaultPricePerKg || 40;
          const surcharge = extraWeight * perKgPrice;
          const finalPrice = maxBracket.price + surcharge;

          return {
            basePrice: maxBracket.price,
            pricePerKg: perKgPrice,
            surcharge: parseFloat(surcharge.toFixed(2)),
            finalPrice: parseFloat(finalPrice.toFixed(2)),
            days: maxBracket.estimatedDays,
            isFallback: false,
            matchedByZone: true,
            fromZone,
            toZone,
            weightLimitMatched: maxBracket.weightLimit,
            isProRated: true,
          };
        }
      }
    }

    // Since standard country-to-country CSV pricing is removed, we only keep Zone-to-Zone pricing.
    // If not matched on zones above, we return 0 price and noZonePrice: true
    return {
      basePrice: 0,
      pricePerKg: 0,
      surcharge: 0,
      finalPrice: 0,
      days: 'غير متوفر',
      isFallback: false,
      matchedByZone: false,
      noZonePrice: true,
    };
  };

  const activeCarriers = carriers.filter((c) => c.isActive);

  const hasZeroDimension = weight <= 0 || length <= 0 || width <= 0 || height <= 0;

  const carriersArr = activeCarriers.map((carrier) => {
    // Determine raw stats from standard/zone database sheets
    let stats = calculateCarrierPrice(carrier);

    // If carrier API integration is active, let's simulate returning dynamic retrieved quote
    const isMockApiSecured = !!(carrier.apiActive && carrier.apiEndpoint);
    if (isMockApiSecured && !stats.noZonePrice) {
      // API call returns a base price with a tiny dynamic adjustment for realistic feeling!
      const randomAdjustment = Math.sin(ratedWeight) * 5; // dynamic but stable based on weight
      const apiQueriedBase = stats.basePrice + randomAdjustment;
      const apiSurcharge = (Math.max(0, ratedWeight - (stats.matchedByZone ? stats.weightLimitMatched || 1 : 1))) * (stats.pricePerKg || 30);
      const apiRawPrice = parseFloat((apiQueriedBase + apiSurcharge).toFixed(2));
      
      stats = {
        ...stats,
        basePrice: parseFloat(apiQueriedBase.toFixed(2)),
        surcharge: parseFloat(apiSurcharge.toFixed(2)),
        finalPrice: apiRawPrice,
      };
    }

    // Apply the customizable profit margin (either per-carrier custom setting or global fallback)
    let marginAmount = 0;
    let isCarrierSpecific = false;
    let marginLabel = '';

    if (carrier.profitValue !== undefined && carrier.profitValue > 0) {
      isCarrierSpecific = true;
      if (carrier.profitType === 'fixed') {
        marginAmount = carrier.profitValue;
        marginLabel = `+${carrier.profitValue} ر.س`;
      } else {
        marginAmount = stats.finalPrice * (carrier.profitValue / 100);
        marginLabel = `+${carrier.profitValue}%`;
      }
    } else {
      marginAmount = stats.finalPrice * (profitMargin / 100);
      marginLabel = `+${profitMargin}%`;
    }

    const calculatedFinalPrice = parseFloat((stats.finalPrice + marginAmount).toFixed(2));

    return {
      id: carrier.id,
      name: carrier.name,
      subtitle: carrier.subtitle,
      color: carrier.color,
      logoChar: carrier.logoChar,
      apiActive: carrier.apiActive,
      isMockApiSecured,
      originalPrice: stats.finalPrice,
      marginAmount: parseFloat(marginAmount.toFixed(2)),
      marginPercent: isCarrierSpecific ? (carrier.profitType === 'fixed' ? 0 : carrier.profitValue) : profitMargin,
      marginLabel,
      isCarrierSpecific,
      stats: {
        ...stats,
        finalPrice: calculatedFinalPrice,
      },
    };
  }).filter((c) => !c.stats.noZonePrice);

  const handleBookEstimate = () => {
    if (!user) {
      alert('الرجاء تسجيل الدخول أولاً لتتمكن من حفظ عروض الأسعار وحجز الشحنات.');
      return;
    }

    setLoading('booking');
    setTimeout(() => {
      onSaveEstimate({
        fromCountry,
        toCountry,
        weight,
        length,
        width,
        height,
        volumetricWeight,
        ratedWeight,
        results: carriersArr.map((c) => ({
          carrier: c.id,
          price: c.stats.finalPrice,
          days: c.stats.days,
        })),
      });
      setLoading(null);
      setSavedSuccess('تم حفظ عرض التسعير بنجاح في سجل الشحنات الخاص بك!');
      setTimeout(() => setSavedSuccess(null), 3500);
    }, 1200);
  };

  if (hasZeroDimension) {
    return (
      <div className="space-y-6" dir="rtl">
        {/* Title with live notification indicator */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">العروض المتاحة لشركات الشحن</h2>
            <p className="text-xs text-slate-400 mt-0.5">أسعار فورية لشركات الشحن المعتمدة حسب الوزن المقارن</p>
          </div>
          
          <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 font-sans border border-emerald-100">
            <Sparkles className="h-3 w-3 animate-pulse" />
            <span>مزامنة مباشرة مع الإدارة</span>
          </div>
        </div>

        <div className="border border-dashed border-slate-200 bg-slate-50/55 rounded-2xl py-12 px-6 text-center text-slate-400 font-bold space-y-3">
          <Truck className="h-10 w-10 mx-auto text-blue-600 animate-bounce" />
          <h4 className="text-sm font-extrabold text-slate-700">بانتظار إدخال أبعاد ومقاسات الكرتون الصحيحة</h4>
          <p className="text-[11px] text-slate-400 max-w-md mx-auto leading-normal font-medium">
            يرجى إكمال تفاصيل الشحنة (الوزن، الطول، العرض، الارتفاع) بقيم أكبر من الصفر ليتم إظهار وحساب تكلفة بوليصات شركات الشحن فورياً.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* Title with live notification indicator */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800">العروض المتاحة لشركات الشحن</h2>
          <p className="text-xs text-slate-400 mt-0.5">أسعار فورية لشركات الشحن المعتمدة حسب الوزن المقارن</p>
        </div>
        
        <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 font-sans border border-emerald-100">
          <Sparkles className="h-3 w-3 animate-pulse" />
          <span>مزامنة مباشرة مع الإدارة</span>
        </div>
      </div>

      {/* Admin Toggle to switch between Admin mode with costs and clean Client mode */}
      {user?.isAdmin && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl bg-indigo-50/70 border border-indigo-100/60 p-4 text-xs text-indigo-950 shadow-sm">
          <div className="space-y-0.5">
            <h4 className="font-extrabold text-indigo-950 flex items-center gap-1.5">
              <span>⚙️ وضع تسعير العميل النشط</span>
              <span className="bg-indigo-600 text-white font-mono text-[9px] px-1.5 py-0.5 rounded-full select-none">مسؤول</span>
            </h4>
            <p className="text-[10px] text-indigo-700 leading-normal">
              تحكم بظهور أسعار التكلفة الأصلية (سعر الشريحة المعتمد) لتتمكن من تسعير وعرض الشاشة للعميل بأمان دون كشف الربح.
            </p>
          </div>
          
          <button
            type="button"
            onClick={() => setHideWholesaleCost(!hideWholesaleCost)}
            className={`rounded-xl px-4 py-2 text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-sm border shrink-0 ${
              hideWholesaleCost
                ? 'bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-700'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>{hideWholesaleCost ? '🔒 وضع العميل (مخفي التكلفة والربح)' : '🔓 وضع المسؤول (معروض التكلفة والربح)'}</span>
          </button>
        </div>
      )}

      {savedSuccess && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-xs font-bold text-emerald-800 flex items-center gap-2"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          <span>{savedSuccess}</span>
        </motion.div>
      )}

      {/* Pricing Cards List loop */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {carriersArr.length > 0 ? (
          carriersArr.map((carrier, index) => {
            const s = carrier.stats;

            return (
              <motion.div
                key={carrier.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-all duration-300"
              >
              {/* Card Tag decoration indicator */}
              {s.matchedByZone ? (
                <div className="absolute top-0 left-0 bg-indigo-600 text-white text-[9px] font-black px-2.5 py-0.5 rounded-br-lg flex items-center gap-1">
                  <Compass className="h-3 w-3" />
                  <span>تسعير زونات {s.fromZone} ⇄ {s.toZone}</span>
                </div>
              ) : s.isFallback ? (
                <div className="absolute top-0 left-0 bg-slate-500 text-white text-[9px] font-bold px-2.5 py-0.5 rounded-br-lg">
                  تسعير افتراضي عالمي
                </div>
              ) : null}

              {/* Top part header & carrier */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-xl text-white font-extrabold text-lg shadow-inner ${carrier.color && !carrier.color.startsWith('#') ? carrier.color : 'bg-blue-600'}`}
                      style={carrier.color && carrier.color.startsWith('#') ? { backgroundColor: carrier.color } : {}}
                    >
                      {carrier.logoChar}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">{carrier.name}</h3>
                      <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{carrier.subtitle}</p>
                    </div>
                  </div>
                </div>

                {/* Duration Day limit */}
                <div className="flex items-center justify-between gap-1.5 rounded-lg bg-slate-50 p-2 text-xs text-slate-600 border border-slate-100/50">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-slate-400" />
                    <span>مدة التوصيل التقريبية:</span>
                  </div>
                  <span className="font-bold text-slate-800">{s.days}</span>
                </div>

                {/* Cost Slabs Breakdown */}
                <div className="border-t border-b border-slate-100 py-3.5 my-1 space-y-2">
                  {user?.isAdmin && !hideWholesaleCost ? (
                    s.matchedByZone ? (
                      <>
                        <div className="flex items-center justify-between text-xs bg-indigo-50/40 p-1.5 rounded border border-indigo-100/20">
                          <span className="text-indigo-800 font-bold">بوابة تسعير الزونات المباشرة (مسؤول)</span>
                          <span className="font-mono font-bold text-indigo-900 bg-white border px-1.5 py-0.5 rounded text-[9px]">نشط</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">وزن الشريحة المطبق</span>
                          <span className="font-semibold text-slate-705 font-mono">حتى {s.weightLimitMatched} كجم</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">سعر الشريحة المعتمد</span>
                          <span className="font-semibold text-slate-710 font-mono">{s.basePrice} ر.س</span>
                        </div>
                        {s.isProRated && s.surcharge > 0 && (
                          <div className="flex items-center justify-between text-[11px] bg-amber-50 p-1.5 rounded border border-amber-100/40">
                            <span className="text-amber-800 font-bold text-[10px]">وزن زائد مضاف ({s.pricePerKg} ر.س / كجم)</span>
                            <span className="font-mono font-bold text-amber-900">+{s.surcharge} ر.س</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between text-xs bg-slate-100/50 p-1.5 rounded">
                          <span className="text-slate-650 font-bold">تسعير عالمي افتراضي (مسؤول)</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">التكلفة الأساسية (لأول 1 كجم)</span>
                          <span className="font-semibold text-slate-705 font-mono">{s.basePrice} ر.س</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-400">سعر الوزن الإضافي</span>
                          <span className="font-mono text-slate-600">{s.pricePerKg} ر.س / كجم</span>
                        </div>
                        {ratedWeight > 1 && (
                          <div className="flex items-center justify-between text-xs bg-slate-50/50 p-1.5 rounded">
                            <span className="text-slate-500">إضافة وزن زائد (+{(ratedWeight - 1).toFixed(2)} كجم)</span>
                            <span className="font-mono font-semibold text-slate-600">+{s.surcharge.toFixed(2)} ر.س</span>
                          </div>
                        )}
                      </>
                    )
                  ) : (
                    // Customer Friendly display - hides carrier base prices completely
                    <>
                      <div className="flex items-center justify-between text-xs bg-blue-50/35 p-1.5 rounded border border-blue-105/10">
                        <span className="text-[#163A6E] font-bold">تفاصيل الشحن والمسار الموثق</span>
                        <span className="font-sans font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded text-[9px]">حجمي معتمد</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">الوزن المحتسب النهائي</span>
                        <span className="font-bold text-[#163A6E] font-sans">{ratedWeight} كجم معتمد</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-400">ميزة تسعير الوجهة</span>
                        <span className="text-slate-600 font-sans">زون مباشر ⇄ شامل الدعم والضريبة</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Bottom part Price value and action */}
              <div className="mt-5 pt-3 border-t border-slate-50 space-y-2.5">
                <div className="flex items-end justify-between mb-1">
                  <span className="text-xs font-medium text-slate-500">تكلفة الشحن الإجمالية:</span>
                  <div className="text-left font-sans">
                    <span className="text-3xl font-extrabold text-[#163A6E] tracking-tight font-mono">{s.finalPrice}</span>
                    <span className="text-xs text-slate-500 font-bold mr-1">ريال</span>
                  </div>
                </div>

                {user ? (
                  <button
                    id={`order-${carrier.id}-btn`}
                    type="button"
                    onClick={() => onCheckoutInitiated && onCheckoutInitiated(carrier.id, s.finalPrice)}
                    className="w-full rounded-xl bg-[#163A6E] hover:bg-blue-700 text-white font-extrabold py-2.5 text-[10.5px] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Receipt className="h-3.5 w-3.5 text-blue-200 shrink-0" />
                    <span>طلب شحن فوري وبوليصة</span>
                  </button>
                ) : (
                  <div className="rounded-lg bg-orange-50/50 border border-orange-100 p-2 text-center">
                    <p className="text-[10px] text-orange-700 font-black leading-tight">سجل دخولك لحجز وإصدار البوليصة فورياً للحوالة</p>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })
        ) : (
          <div className="col-span-full border border-dashed border-slate-200 bg-slate-50 rounded-2xl py-12 px-6 text-center text-slate-400 font-bold space-y-2">
            <Compass className="h-8 w-8 mx-auto text-slate-400" />
            <p className="text-xs">عذراً، لا تتوفر أسعار زونات شحن معرفة لهذا المسار (من بلد المنشأ إلى بلد الوجهة) حالياً.</p>
          </div>
        )}
      </div>

      {/* Bottom CTA to secure estimate */}
      <div className="rounded-xl bg-slate-900 text-white p-5 mt-6 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl shadow-slate-900/10">
        <div>
          <h4 className="text-sm font-bold flex items-center gap-1.5 leading-none">
            <Receipt className="h-4 w-4 text-emerald-400" />
            <span>حفظ الاستعلام والمتابعة للحجز؟</span>
          </h4>
          <p className="text-xs text-slate-300 mt-1.5 leading-normal max-w-xl">
            {user
              ? `مرحباً بك ${user.email}، يمكنك حفظ تفاصيل هذه الشحنة حالياً في حسابك للعودة لها أو للتصدير لاحقاً ومباشرة المتابعة.`
              : 'يرجى تسجيل الدخول لحفظ عروض الأسعار ومقارنة شحناتك المخزنة وإرسالها المباشر للجهد الإداري للمستندات.'}
          </p>
        </div>

        <div>
          {user ? (
            <button
              id="save-estimate-btn"
              onClick={handleBookEstimate}
              disabled={loading === 'booking'}
              className="w-full md:w-auto rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 text-xs font-bold font-sans flex items-center justify-center gap-2 shadow-lg shadow-blue-500/15 transition duration-200"
            >
              {loading === 'booking' ? (
                <>
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>جاري تسجيل الشحنة...</span>
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  <span>تأكيد وحفظ عرض السعر</span>
                </>
              )}
            </button>
          ) : (
            <div className="text-xs font-semibold text-amber-300 border border-amber-300/30 rounded-xl bg-amber-500/10 px-4 py-2.5 text-center leading-normal">
              دخول مطلوب للحفظ
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
