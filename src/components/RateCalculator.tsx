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
  packages?: any[];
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
}: RateCalculatorProps) {
  const [loading, setLoading] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);
  const [hideWholesaleCost, setHideWholesaleCost] = useState(true);

  // OTO API Live Connection States
  const [activeTab, setActiveTab] = useState<'local' | 'oto'>('local');
  const [otoSenderCity, setOtoSenderCity] = useState('الرياض');
  const [otoRecipientCity, setOtoRecipientCity] = useState('جدة');
  const [otoPaymentMethod, setOtoPaymentMethod] = useState<'paid' | 'cod'>('paid');
  const [otoCodAmount, setOtoCodAmount] = useState('100');
  const [otoRates, setOtoRates] = useState<any[] | null>(null);
  const [otoLoading, setOtoLoading] = useState(false);
  const [otoError, setOtoError] = useState<string | null>(null);
  const [isOtoMock, setIsOtoMock] = useState(false);

  const fetchOtoRates = async () => {
    setOtoLoading(true);
    setOtoError(null);
    try {
      const otoCarrier = carriers?.find((c) => c.id === 'oto');
      const enabledSubCarriers = otoCarrier?.otoEnabledCarriers || ['aramex', 'dhl', 'smsa', 'spl', 'fedex'];

      const res = await fetch('/api/oto/rates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender_city: otoSenderCity,
          sender_country: fromCountry,
          delivery_city: otoRecipientCity,
          delivery_country: toCountry,
          weight: ratedWeight,
          payment_method: otoPaymentMethod,
          amount: Number(otoCodAmount) || 100,
          apiKey: otoCarrier?.apiKey || '', // Pass customized API key from admin settings
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        const allResults = data.results || [];
        // Filter rates list to only show allowed carriers chosen by the admin
        const filtered = allResults.filter((r: any) => {
          const code = (r.carrier_code || r.carrier_name || '').toLowerCase();
          return enabledSubCarriers.some(enabledCode => code.includes(enabledCode));
        });

        // Compute custom or global margins on dynamic rates
        const withMargins = filtered.map((r: any) => {
          const baseCost = Number(r.price || r.delivery_fee) || 0;
          let marginAmount = 0;
          const pType = otoCarrier?.profitType || 'percentage';
          const pVal = otoCarrier?.profitValue !== undefined ? otoCarrier.profitValue : profitMargin;

          if (pType === 'fixed') {
            marginAmount = pVal;
          } else {
            marginAmount = baseCost * (pVal / 100);
          }

          const finalPrice = Math.round((baseCost + marginAmount) * 100) / 100;

          return {
            ...r,
            originalPrice: baseCost,
            markupAmount: marginAmount,
            profitType: pType,
            profitValue: pVal,
            price: finalPrice,
            delivery_fee: finalPrice
          };
        });

        setOtoRates(withMargins);
        setIsOtoMock(!!data.is_mock);
      } else {
        setOtoError(data.error || 'فشلت معالجة أسعار الشحن من خادم OTO');
      }
    } catch (err: any) {
      console.error('Error fetching OTO rates:', err);
      setOtoError('فشل الاتصال بالخادم الداخلي للتحقق من أسعار OTO');
    } finally {
      setOtoLoading(false);
    }
  };

  // Auto-fetch when switching tab if no rates loaded yet
  React.useEffect(() => {
    if (activeTab === 'oto' && !otoRates && !otoLoading) {
      fetchOtoRates();
    }
  }, [activeTab]);

  // Filter or match rate for a specific carrier
  const calculateCarrierPrice = (carrierObj: Carrier, targetRatedWeight = ratedWeight) => {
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

        // Calculate lower weight discount (10% discount based on the price of the lesser of weight or volumetric weight)
        const pkgMinWeight = Math.min(pkg.weight, pkg.volumetricWeight || 0);
        const minStats = getPackagePriceStats(pkgMinWeight);
        const lesserWeightDiscount = parseFloat((minStats.finalPrice * 0.10).toFixed(2));

        const originalPrice = pStats.finalPrice;
        const priceAfterLesserWeightDiscount = Math.max(0, originalPrice - lesserWeightDiscount);

        const isAdditional = idx > 0;
        // 10% discount on additional cartons (idx > 0)
        const discountedPrice = isAdditional ? parseFloat((priceAfterLesserWeightDiscount * 0.9).toFixed(2)) : priceAfterLesserWeightDiscount;

        totalBasePrice += pStats.basePrice;
        totalSurcharge += pStats.surcharge;
        totalFinalPrice += discountedPrice;

        individualPackagePrices.push({
          id: pkg.id,
          weight: pkg.weight,
          ratedWeight: pkgRatedWeight,
          originalPrice,
          discountedPrice,
          discountApplied: isAdditional || lesserWeightDiscount > 0,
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

      // Calculate lower weight discount for single package
      const pkgMinWeight = Math.min(weight, volumetricWeight || 0);
      const minStats = getPackagePriceStats(pkgMinWeight);
      const lesserWeightDiscount = parseFloat((minStats.finalPrice * 0.10).toFixed(2));
      const priceAfterLesserWeightDiscount = Math.max(0, pStats.finalPrice - lesserWeightDiscount);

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
        discountApplied: lesserWeightDiscount > 0,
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

      {/* OTO vs Local Integration Tabs */}
      <div className="flex border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab('local')}
          className={`flex-1 py-3 text-center text-xs font-black transition-all ${
            activeTab === 'local'
              ? 'border-b-2 border-[#163A6E] text-[#163A6E]'
              : 'text-slate-450 hover:text-slate-700'
          }`}
        >
          أسعار الشحن الدولي (زونات)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('oto')}
          className={`flex-1 py-3 text-center text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
            activeTab === 'oto'
              ? 'border-b-2 border-[#163A6E] text-[#163A6E]'
              : 'text-slate-450 hover:text-slate-700'
          }`}
        >
          <span>أسعار الشحن الداخلي (ربط حي ⚡)</span>
          <span className="bg-amber-100 text-amber-800 text-[9px] px-1.5 py-0.5 rounded-full font-serif font-bold">بوابة حية</span>
        </button>
      </div>

      {activeTab === 'local' ? (
        <>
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
                        {carrier.hazardSurcharge > 0 && (
                          <div className="flex items-center justify-between text-xs bg-amber-50 text-amber-800 p-1.5 rounded font-bold border border-amber-200/55">
                            <span>رسوم بدل خطر:</span>
                            <span className="font-mono font-extrabold text-amber-900">+{carrier.hazardSurcharge} ر.س</span>
                          </div>
                        )}
                        {carrier.isOversized && carrier.appliedOversizeSurcharge > 0 && (
                          <div className="flex items-center justify-between text-xs bg-orange-50 text-orange-800 p-1.5 rounded font-bold border border-orange-200/55">
                            <span>⚠️ رسوم أبعاد زائدة (&gt; {carrier.oversizeThreshold} سم):</span>
                            <span className="font-mono font-extrabold text-orange-900">+{carrier.appliedOversizeSurcharge} ر.س</span>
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
                        {carrier.hazardSurcharge > 0 && (
                          <div className="flex items-center justify-between text-xs bg-amber-50 text-amber-800 p-1.5 rounded font-bold border border-amber-200/55">
                            <span>رسوم بدل خطر:</span>
                            <span className="font-mono font-extrabold text-amber-900">+{carrier.hazardSurcharge} ر.س</span>
                          </div>
                        )}
                        {carrier.isOversized && carrier.appliedOversizeSurcharge > 0 && (
                          <div className="flex items-center justify-between text-xs bg-orange-50 text-orange-800 p-1.5 rounded font-bold border border-orange-200/55">
                            <span>⚠️ رسوم أبعاد زائدة (&gt; {carrier.oversizeThreshold} سم):</span>
                            <span className="font-mono font-extrabold text-orange-900">+{carrier.appliedOversizeSurcharge} ر.س</span>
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
                      {carrier.hazardSurcharge > 0 && (
                        <div className="flex items-center justify-between text-xs bg-amber-50 text-amber-800 p-1.5 rounded border border-amber-200/50 font-sans font-bold">
                          <span className="flex items-center gap-1">⚠️ رسوم بدل خطر:</span>
                          <span className="font-mono text-amber-900 font-extrabold flex items-center shrink-0">+{carrier.hazardSurcharge} ر.س</span>
                        </div>
                      )}
                      {carrier.isOversized && carrier.appliedOversizeSurcharge > 0 && (
                        <div className="flex items-center justify-between text-xs bg-orange-50 text-orange-805 p-1.5 rounded border border-orange-200/50 font-sans font-bold">
                          <span className="flex items-center gap-1">⚠️ رسوم أبعاد زائدة (&gt; {carrier.oversizeThreshold} سم):</span>
                          <span className="font-mono text-orange-900 font-extrabold flex items-center shrink-0">+{carrier.appliedOversizeSurcharge} ر.س</span>
                        </div>
                      )}
                    </>
                  )}

                  {/* Carton-by-carton list & 10% discount breakdown */}
                  {user?.isAdmin && !hideWholesaleCost && carrier.individualPackagePrices && carrier.individualPackagePrices.length > 1 && (
                    <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5 text-[11px] font-sans bg-slate-50/50 p-2 rounded-xl">
                      <div className="text-slate-705 font-extrabold flex items-center justify-between gap-1 mb-1.5 bg-white border border-slate-150 px-2 py-1 rounded-lg">
                        <span>📦 تفاصيل حساب الكراتين على حدة:</span>
                        {user?.isAdmin && !hideWholesaleCost && (
                          <span className="text-[9px] bg-red-50 text-red-700 px-1.5 py-0.5 rounded font-black select-none">خصم الكرتون الإضافي (10%)</span>
                        )}
                      </div>
                      {carrier.individualPackagePrices.map((p, pIdx) => (
                        <div key={p.id || pIdx} className="flex items-center justify-between font-bold text-slate-600 px-1">
                          <span>الكرتون {pIdx + 1} ({p.ratedWeight} كجم):</span>
                          <div className="flex items-center gap-1.5">
                            {p.discountApplied && user?.isAdmin && !hideWholesaleCost ? (
                              <>
                                <span className="text-[9px] text-slate-400 line-through font-mono font-bold">
                                  {p.originalPrice} ر.س
                                </span>
                                <span className="text-[9px] bg-red-100 text-red-700 px-1.5 py-0.2 rounded font-sans font-bold select-none scale-90">
                                  خصم مطبق
                                </span>
                                <span className="font-extrabold text-[#163A6E] font-mono">
                                  {p.discountedPrice} ر.س
                                </span>
                              </>
                            ) : (
                              <span className="font-extrabold text-[#163A6E] font-mono">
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
        </>
      ) : (
        <div className="space-y-6">
          {/* OTO parameters configurator */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 bg-slate-50/80 border border-slate-200/50 rounded-2xl">
            <div className="space-y-1.5 text-right font-sans">
              <label className="text-[11px] font-black text-slate-500">مدينة المرسل</label>
              <input
                type="text"
                value={otoSenderCity}
                onChange={(e) => setOtoSenderCity(e.target.value)}
                className="w-full text-xs font-bold rounded-lg border border-slate-200 bg-white p-2 text-[#163A6E] focus:outline-none focus:border-blue-500"
                placeholder="مثال: Riyadh"
              />
            </div>

            <div className="space-y-1.5 text-right font-sans">
              <label className="text-[11px] font-black text-slate-500">مدينة المستلم</label>
              <input
                type="text"
                value={otoRecipientCity}
                onChange={(e) => setOtoRecipientCity(e.target.value)}
                className="w-full text-xs font-bold rounded-lg border border-slate-200 bg-white p-2 text-[#163A6E] focus:outline-none focus:border-blue-500"
                placeholder="مثال: Jeddah"
              />
            </div>

            <div className="md:col-span-2 flex justify-end pt-2 border-t border-slate-200/40">
              <button
                type="button"
                onClick={fetchOtoRates}
                disabled={otoLoading}
                className="rounded-xl bg-[#163A6E] hover:bg-blue-700 text-white font-bold text-xs py-2 px-5 transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {otoLoading ? (
                  <>
                    <div className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>جاري تحديث الأسعار...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 text-blue-200 shrink-0" />
                    <span>تحديث وحساب أسعار الشحن الداخلي ✨</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* OTO Rates Results state banner */}
          {isOtoMock && (
            <div className="rounded-xl bg-amber-50 border border-amber-200/50 px-4 py-3.5 text-xs font-bold text-amber-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-right">
              <span>⚠️ وضع المعاينة التجريبي مفعّل: تم توليد هذه الأسعار تلقائياً لأن مفتاح API الخاص بالشحن الداخلي لم يتم ملؤه في إعدادات المسؤول بعد.</span>
              <span className="text-[9.5px] bg-[#163A6E] text-white px-2 py-0.5 rounded-full shrink-0 font-sans select-none">سيعمل تلقائياً فور ضبط الرمز</span>
            </div>
          )}

          {otoError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs font-bold text-red-700 text-right">
              {otoError}
            </div>
          )}

          {/* OTO Pricing Cards Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {otoLoading ? (
              <div className="col-span-full py-12 text-center text-slate-400 space-y-3 font-bold">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#163A6E] border-t-transparent mx-auto" />
                <p className="text-xs">جاري الاتصال بـ tryoto.com للاستعلام عن البوليصات الحية...</p>
              </div>
            ) : otoRates && otoRates.length > 0 ? (
              otoRates.map((c, index) => (
                <motion.div
                  key={c.carrier_code || index}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow-md transition-all duration-300"
                >
                  <div className="absolute top-0 left-0 bg-emerald-600 text-white text-[9px] font-black px-2.5 py-0.5 rounded-br-lg flex items-center gap-1">
                    <Sparkles className="h-2.5 w-2.5" />
                    <span>ربط شحن داخلي وحي</span>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-50 border border-slate-150 p-1 font-extrabold text-[#163A6E] overflow-hidden">
                        {c.logo ? (
                          <img referrerPolicy="no-referrer" src={c.logo} alt={c.carrier_name} className="h-full w-full object-contain" />
                        ) : (
                          c.carrier_name.substring(0, 2)
                        )}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">{c.carrier_name}</h3>
                        <p className="text-[10px] text-slate-400 leading-tight mt-0.5 font-sans">رمز الخدمة: {c.carrier_code?.toUpperCase()}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 rounded-lg bg-slate-50 p-2 text-xs text-slate-600 border border-slate-100/50">
                      <div className="flex items-center gap-1.5 font-sans">
                        <Clock className="h-4 w-4 text-slate-400" />
                        <span>الوصول المتوقع:</span>
                      </div>
                      <span className="font-bold text-slate-800">{c.expected_delivery}</span>
                    </div>

                    <div className="border-t border-b border-slate-100 py-3 mt-1 text-right space-y-1.5 text-xs text-slate-500">
                      <div className="flex justify-between">
                        <span>الوزن المقارال محسب</span>
                        <span className="font-bold text-slate-800">{ratedWeight} كجم</span>
                      </div>
                      <div className="flex justify-between">
                        <span>قناة الشحن</span>
                        <span className="font-bold text-slate-800">بوابة شحن داخلي</span>
                      </div>
                      {user?.isAdmin && !hideWholesaleCost && (
                        <div className="mt-2.5 pt-2 border-t border-dashed border-slate-100 space-y-1 text-[11px] bg-indigo-50/40 p-2 rounded-xl text-indigo-950 font-sans">
                          <div className="flex justify-between">
                            <span className="text-indigo-805 font-bold">بوابة أوتو الحية (مسؤول)</span>
                            <span className="font-mono text-[9px] bg-white px-1.5 rounded border border-indigo-100/30">مفعل</span>
                          </div>
                          <div className="flex justify-between">
                            <span>التكلفة الأصلية (من OTO)</span>
                            <span className="font-mono">{(c.originalPrice ?? c.price).toFixed(2)} ر.س</span>
                          </div>
                          <div className="flex justify-between text-emerald-800">
                            <span>هامش ربح مضاف ({c.profitType === 'fixed' ? 'ثابت' : `${c.profitValue}%`})</span>
                            <span className="font-mono">+{((c.markupAmount !== undefined) ? c.markupAmount : 0).toFixed(2)} ر.س</span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-50 space-y-2.5">
                    <div className="flex items-end justify-between mb-1">
                      <span className="text-xs font-medium text-slate-500">تكلفة الشحن المستحقة:</span>
                      <div className="text-left font-sans">
                        <span className="text-3xl font-extrabold text-[#163A6E] tracking-tight font-mono">{c.price}</span>
                        <span className="text-xs text-slate-500 font-bold mr-1">{c.currency || 'SAR'}</span>
                      </div>
                    </div>

                    {user ? (
                      <button
                        type="button"
                        onClick={() => onCheckoutInitiated && onCheckoutInitiated(`oto-${c.carrier_code}`, c.price)}
                        className="w-full rounded-xl bg-[#163A6E] hover:bg-blue-700 text-white font-extrabold py-2.5 text-[10.5px] transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Receipt className="h-3.5 w-3.5 text-blue-200 shrink-0" />
                        <span>طلب بوليصة شحن داخلي</span>
                      </button>
                    ) : (
                      <div className="rounded-lg bg-orange-50/50 border border-orange-100 p-2 text-center pointer-events-none">
                        <p className="text-[10px] text-orange-700 font-black leading-tight select-none">سجل دخولك لحجز وإصدار البوليصة فورياً للحوالة</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full border border-dashed border-slate-200 bg-slate-50 rounded-2xl py-12 px-6 text-center text-slate-400 font-bold space-y-2">
                <Compass className="h-8 w-8 mx-auto text-slate-400" />
                <p className="text-xs">لم يتم جلب أي أسعار بعد. يرجى تعديل خيارات المدن والضغط على "تحديث وحساب أسعار الشحن الداخلي ✨" بالأعلى للتحقق.</p>
              </div>
            )}
          </div>
        </div>
      )}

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
