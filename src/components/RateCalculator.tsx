/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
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
  packages?: any[];
  fetchOTORates?: (params: {
    sender_city: string;
    delivery_city: string;
    weight: number;
    length: number;
    width: number;
    height: number;
    sender_country?: string;
    delivery_country?: string;
    actualWeight?: number;
  }) => Promise<any[]>;
  otoApiKey?: string;
  otoEnabled?: boolean;
  otoMarkupType?: 'percentage' | 'fixed';
  otoMarkupValue?: number;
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
  packages = [],
  fetchOTORates,
  otoApiKey,
  otoEnabled = false,
  otoMarkupType = 'percentage',
  otoMarkupValue = 0,
}: RateCalculatorProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);
  const [hideWholesaleCost, setHideWholesaleCost] = useState(true);

  // Live OTO pricing rates state for active comparison (disabled for international section)
  const [otoRates, setOtoRates] = useState<any[]>([]);
  const [otoLoading, setOtoLoading] = useState(false);
  const [otoError, setOtoError] = useState<string | null>(null);

  useEffect(() => {
    // Disabled OTO fetching in the international section per user request
    setOtoRates([]);
    setOtoLoading(false);
    setOtoError(null);
  }, [
    fromCountry,
    toCountry,
    weight,
    length,
    width,
    height,
    otoEnabled,
    fetchOTORates
  ]);

  // Filter or match rate for a specific carrier
  const calculateCarrierPrice = (carrierObj: Carrier, targetRatedWeight = ratedWeight) => {
    // 1. Try Direct Manual Country-to-Country Rate first (highest priority / specifically added by admin)
    const directRate = rates.find(
      (r) =>
        r.fromCountry.trim().toUpperCase() === fromCountry.trim().toUpperCase() &&
        r.toCountry.trim().toUpperCase() === toCountry.trim().toUpperCase() &&
        r.carrier.trim().toLowerCase() === carrierObj.id.trim().toLowerCase()
    );

    if (directRate) {
      const extraWeight = Math.max(0, targetRatedWeight - 1);
      const surcharge = extraWeight * directRate.pricePerKg;
      const finalPrice = directRate.basePrice + surcharge;
      return {
        basePrice: directRate.basePrice,
        pricePerKg: directRate.pricePerKg,
        surcharge: parseFloat(surcharge.toFixed(2)),
        finalPrice: parseFloat(finalPrice.toFixed(2)),
        days: directRate.estimatedDays,
        isFallback: false,
        matchedByZone: false,
        noZonePrice: false,
      };
    }

    // 2. Try Zone-to-Zone Lookup First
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
        const matchingBracket = sortedRules.find((rule) => rule.weightLimit >= targetRatedWeight);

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
          const extraWeight = Math.max(0, targetRatedWeight - maxBracket.weightLimit);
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

    // Since standard country-to-country CSV pricing is removed, we only keep Zone-to-Zone pricing or direct manual rates.
    // If not matched on zones above or direct rates, we return 0 price and noZonePrice: true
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

  const activeCarriers = carriers.filter((c) => c.isActive && (!c.visibility || c.visibility === 'both' || c.visibility === 'international'));

  const hasZeroDimension = weight <= 0 || length <= 0 || width <= 0 || height <= 0;

  const carriersArr = activeCarriers.map((carrier) => {
    // If carrier API integration is active, let's simulate returning dynamic retrieved quote
    const isMockApiSecured = !!(carrier.apiActive && carrier.apiEndpoint);

    let totalBasePrice = 0;
    let totalSurcharge = 0;
    let totalFinalPrice = 0;
    let hasNoZonePrice = false;
    let matchedByZone = false;
    let isProRated = false;
    let fromZone = '';
    let toZone = '';
    let days = 'غير متوفر';

    const hasMultiplePackages = packages && packages.length > 1;

    // Helper to calculate a single package's price (base, surcharge, final, etc.) with its specific ratedWeight
    const getPackagePriceStats = (pRatedWeight: number) => {
      let pStats = calculateCarrierPrice(carrier, pRatedWeight);
      if (isMockApiSecured && !pStats.noZonePrice) {
        const randomAdjustment = Math.sin(pRatedWeight) * 5;
        const apiQueriedBase = pStats.basePrice + randomAdjustment;
        const apiSurcharge = (Math.max(0, pRatedWeight - (pStats.matchedByZone ? pStats.weightLimitMatched || 1 : 1))) * (pStats.pricePerKg || 30);
        const apiRawPrice = parseFloat((apiQueriedBase + apiSurcharge).toFixed(2));
        pStats = {
          ...pStats,
          basePrice: parseFloat(apiQueriedBase.toFixed(2)),
          surcharge: parseFloat(apiSurcharge.toFixed(2)),
          finalPrice: apiRawPrice,
        };
      }
      return pStats;
    };

    let individualPackagePrices: {
      id: string;
      weight: number;
      ratedWeight: number;
      originalPrice: number;
      discountedPrice: number;
      discountApplied: boolean;
    }[] = [];

    let overallStats = {
      basePrice: 0,
      pricePerKg: 0,
      surcharge: 0,
      finalPrice: 0,
      days: 'غير متوفر',
      isFallback: false,
      matchedByZone: false,
      fromZone: '',
      toZone: '',
      weightLimitMatched: 0,
      isProRated: false,
      noZonePrice: false,
    };

    if (hasMultiplePackages) {
      packages.forEach((pkg, idx) => {
        const pkgRatedWeight = pkg.ratedWeight || pkg.weight || 0;
        const pStats = getPackagePriceStats(pkgRatedWeight);
        if (pStats.noZonePrice) {
          hasNoZonePrice = true;
        }
        if (pStats.matchedByZone) {
          matchedByZone = true;
          fromZone = pStats.fromZone || '';
          toZone = pStats.toZone || '';
          days = pStats.days;
          overallStats.weightLimitMatched = pStats.weightLimitMatched || 0;
        }
        if (pStats.isProRated) {
          isProRated = true;
        }

        // Calculate lower weight discount (10% discount based on the price of the lesser of weight or volumetric weight) - Disabled as requested
        const lesserWeightDiscount = 0;

        const originalPrice = pStats.finalPrice;
        const priceAfterLesserWeightDiscount = originalPrice;

        const isAdditional = idx > 0;
        // 10% discount on additional cartons (idx > 0) - Disabled as requested
        const discountedPrice = priceAfterLesserWeightDiscount;

        totalBasePrice += pStats.basePrice;
        totalSurcharge += pStats.surcharge;
        totalFinalPrice += discountedPrice;

        individualPackagePrices.push({
          id: pkg.id,
          weight: pkg.weight,
          ratedWeight: pkgRatedWeight,
          originalPrice,
          discountedPrice,
          discountApplied: false,
        });

        if (idx === 0) {
          overallStats.pricePerKg = pStats.pricePerKg;
          overallStats.isFallback = pStats.isFallback;
        }
      });

      overallStats.basePrice = parseFloat(totalBasePrice.toFixed(2));
      overallStats.surcharge = parseFloat(totalSurcharge.toFixed(2));
      overallStats.finalPrice = parseFloat(totalFinalPrice.toFixed(2));
      overallStats.days = days;
      overallStats.matchedByZone = matchedByZone;
      overallStats.fromZone = fromZone;
      overallStats.toZone = toZone;
      overallStats.isProRated = isProRated;
      overallStats.noZonePrice = hasNoZonePrice;
    } else {
      // Single package standard calculation
      const pStats = getPackagePriceStats(ratedWeight);
      hasNoZonePrice = pStats.noZonePrice;
      matchedByZone = pStats.matchedByZone;
      isProRated = pStats.isProRated || false;
      fromZone = pStats.fromZone || '';
      toZone = pStats.toZone || '';
      days = pStats.days;

      // Calculate lower weight discount for single package - Disabled as requested
      const lesserWeightDiscount = 0;
      const priceAfterLesserWeightDiscount = pStats.finalPrice;

      totalBasePrice = pStats.basePrice;
      totalSurcharge = pStats.surcharge;
      totalFinalPrice = priceAfterLesserWeightDiscount;

      overallStats = {
        basePrice: pStats.basePrice,
        pricePerKg: pStats.pricePerKg || 0,
        surcharge: pStats.surcharge,
        finalPrice: priceAfterLesserWeightDiscount,
        days: pStats.days,
        isFallback: pStats.isFallback,
        matchedByZone: pStats.matchedByZone,
        fromZone,
        toZone,
        weightLimitMatched: pStats.weightLimitMatched || 0,
        isProRated: pStats.isProRated || false,
        noZonePrice: pStats.noZonePrice,
      };

      individualPackagePrices.push({
        id: 'box_1',
        weight: weight,
        ratedWeight: ratedWeight,
        originalPrice: pStats.finalPrice,
        discountedPrice: priceAfterLesserWeightDiscount,
        discountApplied: false,
      });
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
        marginAmount = totalFinalPrice * (carrier.profitValue / 100);
        marginLabel = `+${carrier.profitValue}%`;
      }
    } else {
      marginAmount = totalFinalPrice * (profitMargin / 100);
      marginLabel = `+${profitMargin}%`;
    }

    const hazardFrom = carrier.hazardSurcharges?.[fromCountry] || 0;
    const hazardTo = carrier.hazardSurcharges?.[toCountry] || 0;
    const hazardSurcharge = hazardFrom + hazardTo;

    // Check if any package exceeds the oversize threshold of this specific carrier
    let isOversized = false;
    let oversizeMaxDim = 0;
    let appliedOversizeSurcharge = 0;

    if (carrier.oversizeThreshold && carrier.oversizeThreshold > 0 && carrier.oversizeSurcharge && carrier.oversizeSurcharge > 0) {
      if (hasMultiplePackages) {
        isOversized = packages.some((pkg) => {
          const maxDim = Math.max(pkg.length || 0, pkg.width || 0, pkg.height || 0);
          if (maxDim > (carrier.oversizeThreshold || 0)) {
            oversizeMaxDim = Math.max(oversizeMaxDim, maxDim);
            return true;
          }
          return false;
        });
      } else {
        const maxDim = Math.max(length, width, height);
        if (maxDim > carrier.oversizeThreshold) {
          isOversized = true;
          oversizeMaxDim = maxDim;
        }
      }

      if (isOversized) {
        appliedOversizeSurcharge = carrier.oversizeSurcharge;
      }
    }

    const calculatedFinalPrice = parseFloat((totalFinalPrice + marginAmount + hazardSurcharge + appliedOversizeSurcharge).toFixed(2));

    return {
      id: carrier.id,
      name: carrier.name,
      subtitle: carrier.subtitle,
      color: carrier.color,
      logoChar: carrier.logoChar,
      apiActive: carrier.apiActive,
      isMockApiSecured,
      originalPrice: parseFloat(totalFinalPrice.toFixed(2)),
      marginAmount: parseFloat(marginAmount.toFixed(2)),
      marginPercent: isCarrierSpecific ? (carrier.profitType === 'fixed' ? 0 : carrier.profitValue) : profitMargin,
      marginLabel,
      isCarrierSpecific,
      individualPackagePrices,
      hazardSurcharge,
      isOversized,
      oversizeThreshold: carrier.oversizeThreshold,
      appliedOversizeSurcharge,
      stats: {
        ...overallStats,
        finalPrice: calculatedFinalPrice,
      },
    };
  }).filter((c) => !c.stats.noZonePrice);

  // Unified rendering array for regional zone carriers and live OTO rates with markup
  const displayCarriersArr: any[] = [...carriersArr];

  if (otoEnabled && otoRates.length > 0) {
    otoRates.forEach((or) => {
      const carrierId = `oto-${or.carrier_code?.toLowerCase()}`;
      displayCarriersArr.push({
        id: carrierId,
        name: or.carrier_name || or.name || 'شحن مباشر',
        subtitle: or.expected_delivery || 'توصيل سريع',
        color: 'bg-rose-500',
        logoChar: 'O',
        isOtoRate: true,
        originalOtoDetail: or,
        stats: {
          finalPrice: or.price || or.delivery_fee,
          days: or.expected_delivery || '2-4 أيام',
          matchedByZone: false,
          isFallback: false,
          noZonePrice: false,
        },
        hazardSurcharge: 0,
        isOversized: false,
        appliedOversizeSurcharge: 0,
        individualPackagePrices: [],
      });
    });
  }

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
        results: displayCarriersArr.map((c) => ({
          carrier: c.name,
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
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">العروض المتاحة لشركات الشحن</h2>
          <p className="text-xs font-bold text-slate-600 mt-0.5">أسعار فورية لشركات الشحن المعتمدة حسب الوزن المقارن والمسار</p>
        </div>
        
        <div className="flex items-center gap-1.5 rounded-xl bg-emerald-100 px-3 py-1.5 text-xs font-black text-emerald-900 font-sans border-2 border-emerald-300 shadow-2xs">
          <Sparkles className="h-3.5 w-3.5 animate-pulse text-emerald-700" />
          <span>مزامنة مباشرة مع الإدارة</span>
        </div>
      </div>

      <>
          {/* Admin Toggle to switch between Admin mode with costs and clean Client mode */}
      {user?.isAdmin && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-2xl bg-indigo-50 border-2 border-indigo-200 p-4 text-xs text-indigo-950 shadow-xs">
          <div className="space-y-0.5">
            <h4 className="font-black text-indigo-950 flex items-center gap-1.5 text-sm">
              <span>⚙️ وضع تسعير العميل النشط</span>
              <span className="bg-indigo-700 text-white font-mono text-[10px] px-2 py-0.5 rounded-full select-none font-black">مسؤول</span>
            </h4>
            <p className="text-xs text-indigo-800 font-bold leading-normal">
              تحكم بظهور أسعار التكلفة الأصلية (سعر الشريحة المعتمد) لتتمكن من تسعير وعرض الشاشة للعميل بأمان دون كشف الربح.
            </p>
          </div>
          
          <button
            type="button"
            onClick={() => setHideWholesaleCost(!hideWholesaleCost)}
            className={`rounded-xl px-4 py-2 text-xs font-black transition-all cursor-pointer flex items-center gap-1.5 shadow-sm border-2 shrink-0 ${
              hideWholesaleCost
                ? 'bg-emerald-700 border-emerald-800 text-white hover:bg-emerald-800'
                : 'bg-white border-slate-300 text-slate-900 hover:bg-slate-100'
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
          className="rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-4 text-xs font-black text-emerald-950 flex items-center gap-2 shadow-xs"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
          <span>{savedSuccess}</span>
        </motion.div>
      )}

      {/* Pricing Cards List loop */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayCarriersArr.length > 0 ? (
          displayCarriersArr.map((carrier) => {
            const s = carrier.stats;

            return (
              <motion.div
                key={carrier.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4, scale: 1.015 }}
                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                className="relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-slate-300/90 bg-white p-6 shadow-md hover:shadow-xl hover:border-[#163A6E] duration-300"
              >
              {/* Card Tag decoration indicator */}
              {carrier.isOtoRate ? (
                <div className="absolute top-0 left-0 bg-rose-700 text-white text-[10px] font-black px-3 py-1 rounded-br-xl flex items-center gap-1 shadow-2xs">
                  <Sparkles className="h-3 w-3 animate-pulse" />
                  <span>بوابة الشحن الموحدة</span>
                </div>
              ) : s.matchedByZone ? (
                <div className="absolute top-0 left-0 bg-[#163A6E] text-white text-[10px] font-black px-3 py-1 rounded-br-xl flex items-center gap-1 shadow-2xs">
                  <Compass className="h-3 w-3 text-blue-200" />
                  <span>تسعير زونات {s.fromZone} ⇄ {s.toZone}</span>
                </div>
              ) : s.isFallback ? (
                <div className="absolute top-0 left-0 bg-slate-700 text-white text-[10px] font-black px-3 py-1 rounded-br-xl shadow-2xs">
                  تسعير افتراضي عالمي
                </div>
              ) : null}

              {/* Top part header & carrier */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl text-white font-black text-xl shadow-md border border-white/20 ${carrier.color && !carrier.color.startsWith('#') ? carrier.color : 'bg-[#163A6E]'}`}
                      style={carrier.color && carrier.color.startsWith('#') ? { backgroundColor: carrier.color } : {}}
                    >
                      {carrier.isOtoRate && carrier.originalOtoDetail?.logo ? (
                        <img src={carrier.originalOtoDetail.logo} alt={carrier.name} className="h-8 w-8 object-contain" referrerPolicy="no-referrer" />
                      ) : (
                        carrier.logoChar
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-900">{carrier.name}</h3>
                      <p className="text-xs font-bold text-slate-600 leading-tight mt-0.5">{carrier.subtitle}</p>
                    </div>
                  </div>
                </div>

                {/* Duration Day limit */}
                <div className="flex items-center justify-between gap-1.5 rounded-xl bg-slate-100/90 p-2.5 text-xs text-slate-800 border border-slate-200 font-extrabold">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-[#163A6E]" />
                    <span>مدة التوصيل التقريبية:</span>
                  </div>
                  <span className="font-black text-slate-900 bg-white px-2 py-0.5 rounded-lg border border-slate-300">{s.days}</span>
                </div>

                {/* Cost Slabs Breakdown */}
                <div className="border-t-2 border-b-2 border-slate-200/80 py-3.5 my-1 space-y-2">
                  {carrier.isOtoRate ? (
                    <>
                      <div className="flex items-center justify-between text-xs bg-rose-50 p-2 rounded-xl border border-rose-200">
                        <span className="text-rose-900 font-black text-xs">بوابة الشحن المباشرة (مسؤول)</span>
                        <span className="font-mono font-black text-rose-950 bg-white border border-rose-300 px-2 py-0.5 rounded-md text-[10px]">مزامنة حية</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-bold">التكلفة الأصلية للشركة</span>
                        <span className="font-black text-slate-900 font-mono">
                          {Number(carrier.originalOtoDetail?.originalPrice || carrier.originalOtoDetail?.price || 0).toFixed(2)} ر.س
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-emerald-900 font-black">
                        <span>هامش ربح إضافي للبوابة</span>
                        <span className="font-mono">
                          +{Number(carrier.originalOtoDetail?.markupAmount || 0).toFixed(2)} ر.س
                        </span>
                      </div>
                    </>
                  ) : user?.isAdmin && !hideWholesaleCost ? (
                    s.matchedByZone ? (
                      <>
                        <div className="flex items-center justify-between text-xs bg-indigo-50 p-2 rounded-xl border border-indigo-200">
                          <span className="text-indigo-950 font-black">بوابة تسعير الزونات المباشرة (مسؤول)</span>
                          <span className="font-mono font-black text-indigo-950 bg-white border border-indigo-300 px-2 py-0.5 rounded-md text-[10px]">نشط</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600 font-bold">وزن الشريحة المطبق</span>
                          <span className="font-black text-slate-900 font-mono">حتى {s.weightLimitMatched} كجم</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600 font-bold">سعر الشريحة المعتمد</span>
                          <span className="font-black text-slate-900 font-mono">{s.basePrice} ر.س</span>
                        </div>
                        {s.isProRated && s.surcharge > 0 && (
                          <div className="flex items-center justify-between text-xs bg-amber-50 p-2 rounded-xl border border-amber-200">
                            <span className="text-amber-950 font-black text-xs">وزن زائد مضاف ({s.pricePerKg} ر.س / كجم)</span>
                            <span className="font-mono font-black text-amber-950">+{s.surcharge} ر.س</span>
                          </div>
                        )}
                        {carrier.hazardSurcharge > 0 && (
                          <div className="flex items-center justify-between text-xs bg-amber-100 text-amber-950 p-2 rounded-xl font-black border border-amber-300">
                            <span>رسوم بدل خطر:</span>
                            <span className="font-mono font-black text-amber-950">+{carrier.hazardSurcharge} ر.س</span>
                          </div>
                        )}
                        {carrier.isOversized && carrier.appliedOversizeSurcharge > 0 && (
                          <div className="flex items-center justify-between text-xs bg-orange-100 text-orange-950 p-2 rounded-xl font-black border border-orange-300">
                            <span>⚠️ رسوم أبعاد زائدة (&gt; {carrier.oversizeThreshold} سم):</span>
                            <span className="font-mono font-black text-orange-950">+{carrier.appliedOversizeSurcharge} ر.س</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between text-xs bg-slate-100 p-2 rounded-xl border border-slate-200">
                          <span className="text-slate-900 font-black">تسعير عالمي افتراضي (مسؤول)</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600 font-bold">التكلفة الأساسية (لأول 1 كجم)</span>
                          <span className="font-black text-slate-900 font-mono">{s.basePrice} ر.س</span>
                        </div>
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-slate-600 font-bold">سعر الوزن الإضافي</span>
                          <span className="font-mono font-black text-slate-900">{s.pricePerKg} ر.س / كجم</span>
                        </div>
                        {ratedWeight > 1 && (
                          <div className="flex items-center justify-between text-xs bg-slate-100 p-2 rounded-xl border border-slate-200">
                            <span className="text-slate-700 font-bold">إضافة وزن زائد (+{(ratedWeight - 1).toFixed(2)} كجم)</span>
                            <span className="font-mono font-black text-slate-900">+{s.surcharge.toFixed(2)} ر.س</span>
                          </div>
                        )}
                        {carrier.hazardSurcharge > 0 && (
                          <div className="flex items-center justify-between text-xs bg-amber-100 text-amber-950 p-2 rounded-xl font-black border border-amber-300">
                            <span>رسوم بدل خطر:</span>
                            <span className="font-mono font-black text-amber-950">+{carrier.hazardSurcharge} ر.س</span>
                          </div>
                        )}
                        {carrier.isOversized && carrier.appliedOversizeSurcharge > 0 && (
                          <div className="flex items-center justify-between text-xs bg-orange-100 text-orange-950 p-2 rounded-xl font-black border border-orange-300">
                            <span>⚠️ رسوم أبعاد زائدة (&gt; {carrier.oversizeThreshold} سم):</span>
                            <span className="font-mono font-black text-orange-950">+{carrier.appliedOversizeSurcharge} ر.س</span>
                          </div>
                        )}
                      </>
                    )
                  ) : (
                    // Customer Friendly display - hides carrier base prices completely
                    <>
                      <div className="flex items-center justify-between text-xs bg-blue-50 p-2 rounded-xl border border-blue-200">
                        <span className="text-[#163A6E] font-black">تفاصيل الشحن والمسار الموثق</span>
                        <span className="font-sans font-black text-emerald-900 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-md text-[10px]">حجمي معتمد</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-bold">الوزن المحتسب النهائي</span>
                        <span className="font-black text-[#163A6E] font-sans text-sm bg-blue-50/80 px-2 py-0.5 rounded-lg border border-blue-200">{ratedWeight} كجم معتمد</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-600 font-bold">ميزة تسعير الوجهة</span>
                        <span className="text-slate-900 font-extrabold font-sans">مسار مباشر ⇄ شامل الدعم والخدمة</span>
                      </div>
                      {carrier.hazardSurcharge > 0 && (
                        <div className="flex items-center justify-between text-xs bg-amber-100 text-amber-950 p-2 rounded-xl border border-amber-300 font-sans font-black">
                          <span className="flex items-center gap-1">⚠️ رسوم بدل خطر:</span>
                          <span className="font-mono text-amber-950 font-black flex items-center shrink-0">+{carrier.hazardSurcharge} ر.س</span>
                        </div>
                      )}
                      {carrier.isOversized && carrier.appliedOversizeSurcharge > 0 && (
                        <div className="flex items-center justify-between text-xs bg-orange-100 text-orange-950 p-2 rounded-xl border border-orange-300 font-sans font-black">
                          <span className="flex items-center gap-1">⚠️ رسوم أبعاد زائدة (&gt; {carrier.oversizeThreshold} سم):</span>
                          <span className="font-mono text-orange-950 font-black flex items-center shrink-0">+{carrier.appliedOversizeSurcharge} ر.س</span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Carton-by-carton list & 10% discount breakdown */}
                  {!carrier.isOtoRate && user?.isAdmin && !hideWholesaleCost && carrier.individualPackagePrices && carrier.individualPackagePrices.length > 1 && (
                    <div className="mt-3 pt-3 border-t border-slate-200 space-y-1.5 text-xs font-sans bg-slate-100/80 p-2.5 rounded-xl border border-slate-200">
                      <div className="text-slate-900 font-black flex items-center justify-between gap-1 mb-1.5 bg-white border border-slate-300 px-2.5 py-1 rounded-lg">
                        <span>📦 تفاصيل حساب الكراتين على حدة:</span>
                        {user?.isAdmin && !hideWholesaleCost && (
                          <span className="text-[10px] bg-red-100 border border-red-300 text-red-900 px-2 py-0.5 rounded-md font-black select-none">خصم الكرتون الإضافي (10%)</span>
                        )}
                      </div>
                      {carrier.individualPackagePrices.map((p, pIdx) => (
                        <div key={p.id || pIdx} className="flex items-center justify-between font-black text-slate-800 px-1">
                          <span>الكرتون {pIdx + 1} ({p.ratedWeight} كجم):</span>
                          <div className="flex items-center gap-1.5">
                            {p.discountApplied && user?.isAdmin && !hideWholesaleCost ? (
                              <>
                                <span className="text-xs text-slate-500 line-through font-mono font-bold">
                                  {p.originalPrice} ر.س
                                </span>
                                <span className="text-[10px] bg-red-600 text-white px-2 py-0.5 rounded-md font-sans font-black select-none">
                                  خصم مطبق
                                </span>
                                <span className="font-black text-[#163A6E] font-mono text-sm">
                                  {p.discountedPrice} ر.س
                                </span>
                              </>
                            ) : (
                              <span className="font-black text-[#163A6E] font-mono text-sm">
                                {p.discountedPrice} ر.س
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom part Price value and action */}
              <div className="mt-4 pt-3 border-t-2 border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between bg-blue-50/80 p-2.5 rounded-2xl border border-blue-200">
                  <span className="text-xs font-black text-slate-800">التكلفة الإجمالية:</span>
                  <div className="text-left font-sans flex items-baseline gap-1">
                    <span className="text-3xl font-black text-[#163A6E] tracking-tight font-mono">{s.finalPrice}</span>
                    <span className="text-xs text-[#163A6E] font-black">ريال</span>
                  </div>
                </div>

                {user ? (
                  <button
                    id={`order-${carrier.id}-btn`}
                    type="button"
                    onClick={() => onCheckoutInitiated && onCheckoutInitiated(carrier.isOtoRate ? `oto-${carrier.originalOtoDetail?.carrier_code}` : carrier.id, s.finalPrice)}
                    className="w-full rounded-2xl bg-[#163A6E] hover:bg-[#0f2a52] active:bg-[#081a36] text-white font-black py-3 text-xs transition-all duration-200 flex items-center justify-center gap-2 shadow-md border border-blue-900 cursor-pointer"
                  >
                    <Receipt className="h-4 w-4 text-blue-200 shrink-0" />
                    <span>طلب شحن فوري وبوليصة</span>
                  </button>
                ) : (
                  <div className="rounded-xl bg-amber-50 border-2 border-amber-300 p-2.5 text-center">
                    <p className="text-xs text-amber-950 font-black leading-tight">سجل دخولك لحجز وإصدار البوليصة فورياً للحوالة</p>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })
        ) : (
          <div className="col-span-full border-2 border-dashed border-slate-300 bg-slate-50 rounded-3xl py-12 px-6 text-center text-slate-600 font-black space-y-2">
            <Compass className="h-10 w-10 mx-auto text-slate-400" />
            <p className="text-sm">عذراً، لا تتوفر أسعار زونات شحن معرفة لهذا المسار (من بلد المنشأ إلى بلد الوجهة) حالياً.</p>
          </div>
        )}
      </div>
        </>

      {/* Bottom CTA to secure estimate */}
      <div className="rounded-3xl bg-slate-950 text-white p-6 mt-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xl border-2 border-slate-800">
        <div>
          <h4 className="text-base font-black flex items-center gap-2 leading-none text-white">
            <Receipt className="h-5 w-5 text-emerald-400" />
            <span>حفظ الاستعلام والمتابعة للحجز؟</span>
          </h4>
          <p className="text-xs font-bold text-slate-300 mt-2 leading-relaxed max-w-xl">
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
              className="w-full md:w-auto rounded-2xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white px-6 py-3.5 text-xs font-black font-sans flex items-center justify-center gap-2 shadow-lg transition duration-200 cursor-pointer border border-blue-400"
            >
              {loading === 'booking' ? (
                <>
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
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
            <div className="text-xs font-black text-amber-200 border-2 border-amber-400/40 rounded-2xl bg-amber-500/20 px-5 py-3 text-center leading-normal">
              دخول مطلوب للحفظ
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
