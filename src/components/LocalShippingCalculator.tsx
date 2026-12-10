/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Truck, Scale, Box, Plus, Trash2, HelpCircle, Flame, CheckCircle, TrendingUp, DollarSign, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Carrier, PackageBox } from '../types';

interface LocalShippingCalculatorProps {
  carriers: Carrier[];
  profitMargin: number;
  otoApiKey?: string;
  otoEnabled: boolean;
  otoMarkupType: 'percentage' | 'fixed';
  otoMarkupValue: number;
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
  onCheckoutInitiated: (carrier: string, price: number) => void;
  setEstimate: (est: any) => void;
  user?: any;
}

const SAUDI_CITIES = [
  'الرياض (Riyadh)',
  'جدة (Jeddah)',
  'الدمام (Dammam)',
  'مكة المكرمة (Makkah)',
  'المدينة المنورة (Madinah)',
  'الخبر (Khobar)',
  'القصيم (Qassim)',
  'بريدة (Buraydah)',
  'عنيزة (Unaizah)',
  'تبوك (Tabuk)',
  'أبها (Abha)',
  'خميس مشيط (Khamis Mushait)',
  'جيزان (Jizan)',
  'نجران (Najran)',
  'حائل (Hail)',
  'سكاكا (Sakaka)',
  'عرعر (Arar)',
  'الباحة (Al Bahah)',
  'الطائف (Taif)',
  'ينبع (Yanbu)',
  'الجبيل (Jubail)',
  'الاحساء (Al Ahsa)',
  'المنطقة الشرقية (Eastern Province)',
  'الخرج (Al Kharj)',
  'الهفوف (Hofuf)',
  'القطيف (Qatif)',
];

export default function LocalShippingCalculator({
  carriers,
  profitMargin,
  otoApiKey,
  otoEnabled,
  otoMarkupType,
  otoMarkupValue,
  fetchOTORates,
  onCheckoutInitiated,
  setEstimate,
  user,
}: LocalShippingCalculatorProps) {
  // Input parameters state (totally separated from international shipping)
  const [senderCity, setSenderCity] = useState('الرياض');
  const [recipientCity, setRecipientCity] = useState('جدة');
  const [isCustomSender, setIsCustomSender] = useState(false);
  const [isCustomRecipient, setIsCustomRecipient] = useState(false);
  const [customSenderCity, setCustomSenderCity] = useState('');
  const [customRecipientCity, setCustomRecipientCity] = useState('');

  const [unit, setUnit] = useState<'cm' | 'inch'>('cm');
  const [boxes, setBoxes] = useState<PackageBox[]>([
    { id: 'local_box_1', weight: 1.5, length: 25, width: 20, height: 15 }
  ]);

  // Query Results
  const [rates, setRates] = useState<any[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Manage package list
  const addBox = () => {
    setBoxes(prev => [
      ...prev,
      {
        id: `local_box_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        weight: 1,
        length: 20,
        width: 20,
        height: 15
      }
    ]);
  };

  const removeBox = (id: string) => {
    if (boxes.length <= 1) return;
    setBoxes(prev => prev.filter(b => b.id !== id));
  };

  const updateBox = (id: string, field: keyof Omit<PackageBox, 'id'>, value: number) => {
    setBoxes(prev => prev.map(b => b.id === id ? { ...b, [field]: value } : b));
  };

  const handleUnitChange = (newUnit: 'cm' | 'inch') => {
    if (unit === newUnit) return;
    setBoxes(prev => prev.map(b => {
      if (newUnit === 'inch') {
        return {
          ...b,
          length: Math.max(1, Math.round(b.length / 2.54)),
          width: Math.max(1, Math.round(b.width / 2.54)),
          height: Math.max(1, Math.round(b.height / 2.54)),
        };
      } else {
        return {
          ...b,
          length: Math.max(1, Math.round(b.length * 2.54)),
          width: Math.max(1, Math.round(b.width * 2.54)),
          height: Math.max(1, Math.round(b.height * 2.54)),
        };
      }
    }));
    setUnit(newUnit);
  };

  // Live metrics calculations
  let totalActualWeight = 0;
  let totalVolumetricWeight = 0;
  let totalRatedWeight = 0;

  const boxesCalculated = boxes.map(b => {
    const lCm = unit === 'inch' ? b.length * 2.54 : b.length;
    const wCm = unit === 'inch' ? b.width * 2.54 : b.width;
    const hCm = unit === 'inch' ? b.height * 2.54 : b.height;
    const bVol = parseFloat(((lCm * wCm * hCm) / 5000).toFixed(2));
    const bRated = parseFloat(Math.max(b.weight, bVol).toFixed(2));

    totalActualWeight += b.weight;
    totalVolumetricWeight += bVol;
    totalRatedWeight += bRated;

    return {
      ...b,
      volumetricWeight: bVol,
      ratedWeight: bRated,
    };
  });

  totalActualWeight = parseFloat(totalActualWeight.toFixed(2));
  totalVolumetricWeight = parseFloat(totalVolumetricWeight.toFixed(2));
  totalRatedWeight = parseFloat(totalRatedWeight.toFixed(2));

  const resolvedSenderCity = isCustomSender ? customSenderCity.trim() : senderCity;
  const resolvedRecipientCity = isCustomRecipient ? customRecipientCity.trim() : recipientCity;

  const handleQueryLocalRates = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!resolvedSenderCity) {
      setError('يرجى تحديد أو كتابة مدينة المرسل أولاً');
      return;
    }
    if (!resolvedRecipientCity) {
      setError('يرجى تحديد أو كتابة مدينة المستلم أولاً');
      return;
    }

    setLoading(true);
    setError(null);
    setRates(null);

    try {
      // 1. Calculate manual/custom domestic carrier prices first
      const localManualCarriers = carriers.filter(c => c.isActive && c.id !== 'oto' && (c.visibility === 'local' || c.visibility === 'both'));
      const manualResults = localManualCarriers.map(c => {
        const basePrice = c.defaultBasePrice || 0;
        const pricePerKg = c.defaultPricePerKg || 0;
        const extraWeight = Math.max(0, totalRatedWeight - 1);
        const standardExtraCost = extraWeight * pricePerKg;
        
        let heavySurcharge = 0;
        if (c.heavyWeightActive) {
          const threshold = c.heavyWeightThreshold ?? 15;
          const unitSize = c.heavyWeightUnit ?? 1;
          const fee = c.heavyWeightFee ?? 0;
          
          if (totalRatedWeight > threshold && unitSize > 0) {
            const extraHeavyWeight = totalRatedWeight - threshold;
            const blocks = Math.ceil(extraHeavyWeight / unitSize);
            heavySurcharge = blocks * fee;
          }
        }
        
        const finalPrice = Math.round((basePrice + standardExtraCost + heavySurcharge) * 105) / 105;
        
        return {
          id: c.id,
          carrier_code: c.id,
          carrier_name: c.name,
          name: c.name,
          logoChar: c.logoChar || c.name.substring(0, 1).toUpperCase(),
          logoUrl: c.logoUrl,
          color: c.color || '#10b981',
          price: finalPrice,
          delivery_fee: finalPrice,
          expected_delivery: c.defaultEstimatedDays || '2-4 أيام عمل',
          customEstimatedDays: c.defaultEstimatedDays,
          heavyWeightSurcharge: heavySurcharge,
          isManual: true
        };
      });

      // 2. Fetch OTO API live results if configured
      let fetchedResults: any[] = [];
      let otoFetchError: string | null = null;
      let enabledSubCarriers: string[] = [];

      try {
        const otoCarrier = carriers?.find((c) => c.id === 'oto');
        let rawEnabledSubCarriers = otoCarrier?.otoSubCarriersConfig 
          ? otoCarrier.otoSubCarriersConfig.filter(sc => sc.isEnabled).map(sc => sc.id)
          : otoCarrier?.otoEnabledCarriers;
        if (!Array.isArray(rawEnabledSubCarriers) || rawEnabledSubCarriers.length === 0) {
          rawEnabledSubCarriers = ['aramex', 'dhl', 'smsa', 'spl', 'fedex', 'fastlo'];
        }
        
        const activeCarriersMap = new Map(carriers.map(c => [c.id.toLowerCase(), c.isActive]));
        enabledSubCarriers = rawEnabledSubCarriers
          .map(code => String(code).toLowerCase())
          .filter(code => {
            const activeStatus = activeCarriersMap.get(code);
            return activeStatus !== false;
          });

        if (enabledSubCarriers.length === 0) {
          enabledSubCarriers = ['aramex', 'dhl', 'smsa', 'spl', 'fedex', 'fastlo'];
        }

        if (fetchOTORates) {
          fetchedResults = await fetchOTORates({
            sender_city: resolvedSenderCity,
            delivery_city: resolvedRecipientCity,
            weight: totalRatedWeight,
            actualWeight: totalActualWeight,
            length: boxes[0]?.length || 20,
            width: boxes[0]?.width || 20,
            height: boxes[0]?.height || 15,
            sender_country: 'SA',
            delivery_country: 'SA'
          });
        } else {
          // Inline fallback proxy
          const res = await fetch('/api/oto/rates', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              sender_city: resolvedSenderCity,
              sender_country: 'SA',
              delivery_city: resolvedRecipientCity,
              delivery_country: 'SA',
              weight: totalRatedWeight,
              actualWeight: totalActualWeight,
              length: boxes[0]?.length || 20,
              width: boxes[0]?.width || 20,
              height: boxes[0]?.height || 15,
              packages: boxesCalculated,
              payment_method: 'paid',
              amount: 0,
              apiKey: otoApiKey || otoCarrier?.apiKey || '',
            }),
          });

          const data = await res.json();
          if (res.ok && data.success) {
            const allResults = data.results || [];
            const applyMarkup = (p: number, carrierCode: string) => {
              const subConfigs = otoCarrier?.otoSubCarriersConfig || [];
              const subConfig = subConfigs.find(sc => sc.id.toLowerCase() === carrierCode.toLowerCase() || carrierCode.toLowerCase().includes(sc.id.toLowerCase()));
              
              const pType = subConfig ? subConfig.markupType : (otoMarkupType || 'percentage');
              const pVal = subConfig ? subConfig.markupValue : (otoMarkupValue !== undefined ? otoMarkupValue : profitMargin);
              
              if (pType === 'percentage') {
                return p + (p * (pVal / 100));
              } else {
                return p + pVal;
              }
            };

            fetchedResults = allResults.map((r: any) => {
              const baseCost = Number(r.price || r.delivery_fee) || 25;
              const cCode = (r.carrier_code || '').toLowerCase().trim();
              const markupPrice = applyMarkup(baseCost, cCode);
              const subConfig = (otoCarrier?.otoSubCarriersConfig || []).find(sc => sc.id.toLowerCase() === cCode || cCode.includes(sc.id.toLowerCase()));
              
              const subDivisor = subConfig?.volumetricDivisor !== undefined ? subConfig.volumetricDivisor : 5000;
              const subUseVol = subConfig?.useVolumetricWeight !== false;
              
              let calculatedVolWeight = 0;
              const firstBox = boxes[0];
              if (subUseVol && firstBox) {
                const lCm = unit === 'inch' ? firstBox.length * 2.54 : firstBox.length;
                const wCm = unit === 'inch' ? firstBox.width * 2.54 : firstBox.width;
                const hCm = unit === 'inch' ? firstBox.height * 2.54 : firstBox.height;
                calculatedVolWeight = parseFloat(((lCm * wCm * hCm) / subDivisor).toFixed(2));
              }
              const currentSubRatedWeight = parseFloat(Math.max(totalActualWeight, calculatedVolWeight).toFixed(2));

              let subHeavySurcharge = 0;
              const isHeavyActive = subConfig?.heavyWeightActive !== undefined 
                ? subConfig.heavyWeightActive 
                : (otoCarrier?.otoHeavyWeightActive || false);

              if (isHeavyActive) {
                const threshold = subConfig?.heavyWeightThreshold !== undefined 
                  ? subConfig.heavyWeightThreshold 
                  : (otoCarrier?.otoHeavyWeightThreshold !== undefined ? otoCarrier.otoHeavyWeightThreshold : 15);
                const extraUnit = subConfig?.heavyWeightUnit !== undefined 
                  ? subConfig.heavyWeightUnit 
                  : (otoCarrier?.otoHeavyWeightUnit !== undefined ? otoCarrier.otoHeavyWeightUnit : 5);
                const fee = subConfig?.heavyWeightFee !== undefined 
                  ? subConfig.heavyWeightFee 
                  : (otoCarrier?.otoHeavyWeightFee !== undefined ? otoCarrier.otoHeavyWeightFee : 5);

                if (currentSubRatedWeight > threshold && extraUnit > 0) {
                  const extraWeight = currentSubRatedWeight - threshold;
                  const blocks = Math.ceil(extraWeight / extraUnit);
                  subHeavySurcharge = blocks * fee;
                }
              }

              const finalPrice = Math.round((markupPrice + subHeavySurcharge) * 105) / 105;
              
              const matchedGlobal = carriers.find(
                (c) => c.id.toLowerCase() === cCode || cCode.includes(c.id.toLowerCase())
              );
              const customLogoUrl = subConfig?.logoUrl || matchedGlobal?.logoUrl;

              return {
                ...r,
                id: `oto-${r.carrier_code}`,
                originalPrice: baseCost,
                markupAmount: finalPrice - baseCost,
                heavyWeightSurcharge: subHeavySurcharge,
                profitType: subConfig ? subConfig.markupType : (otoMarkupType || 'percentage'),
                profitValue: subConfig ? subConfig.markupValue : (otoMarkupValue !== undefined ? otoMarkupValue : profitMargin),
                price: finalPrice,
                delivery_fee: finalPrice,
                customEstimatedDays: subConfig?.estimatedDays,
                logoUrl: customLogoUrl
              };
            });
          } else {
            throw new Error(data.error || 'فشل جلب عروض الأسعار من خادم OTO');
          }
        }
      } catch (err: any) {
        console.warn('OTO API fetch failed or skipped, falling back to local carriers:', err);
        otoFetchError = err?.message || 'فشل الاتصال الفوري ببوابة OTO';
      }

      // Filter OTO rates to match enabled sub-carriers chosen by system configuration
      let filtered = fetchedResults;
      if (enabledSubCarriers.length > 0) {
        filtered = fetchedResults.filter((r: any) => {
          const code = (r.carrier_code || r.carrier_name || r.name || '').toLowerCase();
          return enabledSubCarriers.some(enabledCode => code.includes(enabledCode));
        });
      }

      const combined = [...manualResults, ...filtered];

      setRates(combined);

      if (combined.length === 0) {
        if (otoFetchError) {
          setError(`فشل الاتصال الفوري ببوابة OTO (${otoFetchError})، ولا توجد شركات شحن داخلي مخصصة ومفعلة حالياً.`);
        } else {
          setError('لا توجد عروض أسعار تفصيلية متطابقة لهذا المسار حالياً. يرجى مراجعة مدينة الإرسال والاستلام.');
        }
      }
    } catch (err: any) {
      console.error('Error fetching domestic rates:', err);
      setError(err?.message || 'فشل معالجة عروض الأسعار للشحن الداخلي.');
    } finally {
      setLoading(false);
    }
  };

  const handleBookOffer = (rate: any) => {
    // Generate unified estimate object to feed into standard Checkout Modal
    const compositeEstimate = {
      fromCountry: 'SA',
      toCountry: 'SA',
      senderCity: resolvedSenderCity,
      recipientCity: resolvedRecipientCity,
      weight: totalActualWeight,
      length: boxes[0]?.length || 20,
      width: boxes[0]?.width || 20,
      height: boxes[0]?.height || 15,
      volumetricWeight: totalVolumetricWeight,
      ratedWeight: totalRatedWeight,
      unit,
      packages: boxesCalculated,
      isDomestic: true,
      senderAddressDetail: `المستودع الرئيسي في ${resolvedSenderCity}`,
      recipientAddressDetail: `توصيل منزلي في ${resolvedRecipientCity}`
    };

    setEstimate(compositeEstimate);
    onCheckoutInitiated(rate.id || `oto-${rate.carrier_code}`, rate.price || rate.delivery_fee);
  };

  return (
    <div className="space-y-8 w-full flex flex-col" dir="rtl">
      {/* Upper Introduction Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-emerald-900 via-[#112F4E] to-[#163A6E] p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-36 h-36 bg-emerald-500/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl"></div>
        
        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              خدمة الشحن الداخلي الفوري (داخل مدن المملكة 🇸🇦)
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-white font-sans">بوابة الشحن الداخلي</h2>
            <p className="text-xs text-slate-350 leading-relaxed font-sans">
              صفحة مخصصة بالكامل لعملائنا اللوجستيين لتقدير وحساب مسارات وتكاليف الشحن بين كافة القرى ومحافظات المملكة العربية السعودية بلحظات. حدد مدينتك، أبعاد الكراتين، واحجز بوليسة شحنك فوراً.
            </p>
          </div>
          <div className="flex h-16 w-16 md:h-20 md:w-20 items-center justify-center rounded-2xl bg-white/5 border border-white/10 shrink-0 text-3xl">
            🇸🇦
          </div>
        </div>
      </div>

      <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-5 items-start">
        {/* Left column: Cities input & carton sizes (3 columns width) */}
        <form onSubmit={handleQueryLocalRates} className="col-span-1 lg:col-span-3 w-full space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs space-y-6">
            <h3 className="text-base font-black text-slate-800 flex items-center gap-2 pb-3 border-b border-slate-50">
              <span className="text-xl">📍</span>
              <span>مسار التوصيل المحلي الفوري</span>
            </h3>

            {/* Sender and Receiver Cities Inputs */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Sender Location */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">مدينة الإرسال (المنشأ)</label>
                  <button
                    type="button"
                    onClick={() => setIsCustomSender(!isCustomSender)}
                    className="text-[10px] font-bold text-emerald-600 hover:underline hover:text-emerald-700"
                  >
                    {isCustomSender ? 'اختر من القائمة' : 'كتابة مدينة مخصصة ✍️'}
                  </button>
                </div>

                {isCustomSender ? (
                  <input
                    type="text"
                    required
                    value={customSenderCity}
                    onChange={(e) => setCustomSenderCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-emerald-50/10 px-3.5 py-2.5 text-xs font-bold focus:border-emerald-500 focus:bg-white focus:outline-none"
                    placeholder="مثال: الرياض، الدمام، القصيم..."
                  />
                ) : (
                  <select
                    value={senderCity}
                    onChange={(e) => setSenderCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  >
                    {SAUDI_CITIES.map(c => (
                      <option key={`sc-${c}`} value={c.split(' ')[0]}>{c}</option>
                    ))}
                  </select>
                )}
              </div>

              {/* Recipient Location */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">مدينة الاستلام (الوجهة)</label>
                  <button
                    type="button"
                    onClick={() => setIsCustomRecipient(!isCustomRecipient)}
                    className="text-[10px] font-bold text-emerald-600 hover:underline hover:text-emerald-700"
                  >
                    {isCustomRecipient ? 'اختر من القائمة' : 'كتابة مدينة مخصصة ✍️'}
                  </button>
                </div>

                {isCustomRecipient ? (
                  <input
                    type="text"
                    required
                    value={customRecipientCity}
                    onChange={(e) => setCustomRecipientCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-emerald-50/10 px-3.5 py-2.5 text-xs font-bold focus:border-emerald-500 focus:bg-white focus:outline-none"
                    placeholder="مثال: جدة، ينبع، سكاكا..."
                  />
                ) : (
                  <select
                    value={recipientCity}
                    onChange={(e) => setRecipientCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:bg-white focus:outline-none"
                  >
                    {SAUDI_CITIES.map(c => (
                      <option key={`rc-${c}`} value={c.split(' ')[0]}>{c}</option>
                    ))}
                  </select>
                )}
              </div>
            </div>
          </div>

          {/* Carton dimensions parameters */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-50">
              <h3 className="text-base font-black text-slate-800 flex items-center gap-2">
                <Box className="h-5 w-5 text-emerald-600 stroke-[1.8]" />
                <span>أبعاد ووزن الطرود المحلية</span>
              </h3>

              {/* Unit switcher */}
              <div className="flex rounded-lg bg-slate-200/50 p-0.5 border border-slate-200/20 text-[11px] font-bold self-start font-sans">
                <button
                  type="button"
                  onClick={() => handleUnitChange('cm')}
                  className={`rounded-md px-3 py-1 transition-all duration-155 ${
                    unit === 'cm' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  سم (cm)
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitChange('inch')}
                  className={`rounded-md px-3 py-1 transition-all duration-155 ${
                    unit === 'inch' ? 'bg-white text-emerald-700 shadow-xs' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  إنش (inch)
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-700 block">بيانات طرد / كرتون الشحنة</span>
                <p className="text-[10px] text-slate-400">أدخل وزن وأبعاد طرد الشحنة للحساب الصحيح</p>
              </div>
            </div>

            {/* List of custom local boxes */}
            <div className="space-y-4">
              {boxesCalculated.map((b, index) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-emerald-100/50 bg-emerald-50/5 p-4 space-y-4 hover:border-emerald-200 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700 text-[10px] font-black">
                      {index + 1}
                    </span>
                    
                    {boxes.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeBox(b.id)}
                        className="flex items-center gap-1 text-[10px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/40 rounded-lg px-2 py-1 transition"
                      >
                        <Trash2 className="h-3 w-3 shrink-0" />
                        <span>حذف الطرد</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Weight */}
                    <div className="bg-white border p-3 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-[10px] font-bold text-slate-500">الوزن الفعلي (كجم)</label>
                        <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 rounded font-mono">
                          {b.weight} كجم
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          step="0.1"
                          value={b.weight === 0 ? '' : b.weight}
                          onChange={(e) => updateBox(b.id, 'weight', Math.max(0, parseFloat(e.target.value) || 0))}
                          onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                          className="w-16 rounded-lg border px-1.5 py-1 text-xs font-bold font-mono text-center"
                        />
                        <input
                          type="range"
                          min="0.1"
                          max="40"
                          step="0.1"
                          value={b.weight}
                          onChange={(e) => updateBox(b.id, 'weight', parseFloat(e.target.value) || 0.1)}
                          className="w-full cursor-pointer rounded bg-slate-100 accent-emerald-600"
                        />
                      </div>
                    </div>

                    {/* Dimensions */}
                    <div className="bg-white border p-3 rounded-xl space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 block">أبعاد الطرد (الطول × العرض × الارتفاع) ({unit === 'cm' ? 'سم' : 'إنش'})</label>
                      <div className="grid grid-cols-3 gap-2 font-mono">
                        <input
                          type="number"
                          min="0"
                          value={b.length === 0 ? '' : b.length}
                          onChange={(e) => updateBox(b.id, 'length', Math.max(0, parseInt(e.target.value) || 0))}
                          onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                          className="w-full rounded border p-1 text-xs text-center font-bold"
                          placeholder="طول"
                        />
                        <input
                          type="number"
                          min="0"
                          value={b.width === 0 ? '' : b.width}
                          onChange={(e) => updateBox(b.id, 'width', Math.max(0, parseInt(e.target.value) || 0))}
                          onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                          className="w-full rounded border p-1 text-xs text-center font-bold"
                          placeholder="عرض"
                        />
                        <input
                          type="number"
                          min="0"
                          value={b.height === 0 ? '' : b.height}
                          onChange={(e) => updateBox(b.id, 'height', Math.max(0, parseInt(e.target.value) || 0))}
                          onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                          className="w-full rounded border p-1 text-xs text-center font-bold"
                          placeholder="ارتفاع"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1.5 border-t border-dashed">
                    <span>الوزن الحجمي للكرتون: <strong className="font-mono text-emerald-600 font-bold">{b.volumetricWeight} كجم</strong></span>
                    <span>الوزن المعتمد: {b.ratedWeight} كجم</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Total metric weight summary banner */}
            <div className="rounded-xl border border-emerald-100/75 bg-emerald-50/20 p-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <Scale className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
                  <span className="font-bold text-slate-800">مجموع الوزن المعتمد للطرود ({boxes.length} كرتون):</span>
                </div>
                <div className="flex gap-4 font-mono select-none">
                  <div className="text-center">
                    <span className="block text-[9px] text-slate-400">الفعلي الكلي</span>
                    <span className="font-bold text-slate-600">{totalActualWeight} كجم</span>
                  </div>
                  <div className="text-center border-r pr-3">
                    <span className="block text-[9px] text-slate-400">الحجمي الكلي</span>
                    <span className="font-bold text-slate-600">{totalVolumetricWeight} كجم</span>
                  </div>
                  <div className="text-center border-r pr-3">
                    <span className="block text-[9px] text-slate-400 font-bold">الوزن للحساب</span>
                    <span className="font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100">{totalRatedWeight} كجم</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Primary Action Button */}
            <button
              id="local-query-rates-btn"
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 py-4.5 font-bold text-white shadow-lg transition-transform active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 hover:from-emerald-700 font-sans"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-5 w-5 animate-spin" />
                  <span>جاري الاتصال والتحقق من بوابة الشحن...</span>
                </>
              ) : (
                <>
                  <Truck className="h-5 w-5" />
                  <span>🔍 احسب الأسعار وقارن الآن</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Right column: live prices & quote selections (2 columns width) */}
        <div className="col-span-1 lg:col-span-2 w-full space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-[#0F172A] text-slate-200 p-6 shadow-sm space-y-4">
            <h4 className="text-xs font-black text-emerald-400 uppercase tracking-widest font-sans flex items-center gap-1.5">
              <span>⚡</span>
              <span>عروض بوابة الشحن الداخلي</span>
            </h4>

            <p className="text-[11px] text-slate-400 leading-relaxed font-sans mt-1">
              يتم استيراد أسعار شركات التوصيل الشهيرة للخط الرابط من <strong className="text-white font-sans">{resolvedSenderCity}</strong> إلى <strong className="text-white font-sans">{resolvedRecipientCity}</strong> بلحظتها مع هامش إضافي لبوابتنا.
            </p>

            <AnimatePresence mode="wait">
              {loading && (
                <motion.div
                  key="calc-local-loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4 py-6"
                >
                  <div className="space-y-2">
                    <div className="h-10 bg-slate-800/80 rounded-xl animate-pulse"></div>
                    <div className="h-10 bg-slate-800/50 rounded-xl animate-pulse"></div>
                    <div className="h-10 bg-slate-800/30 rounded-xl animate-pulse"></div>
                  </div>
                  <div className="text-center text-[11px] text-slate-500 font-sans mt-3">جاري جلب الأسعار الحية لشركات النائل (سبل، سمسا، أرامكس)...</div>
                </motion.div>
              )}

              {error && !loading && (
                <motion.div
                  key="calc-local-error"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 bg-rose-950/40 border border-rose-900 text-rose-300 rounded-2xl text-xs space-y-2 mt-4"
                >
                  <span className="font-extrabold block">⚠️ إشعار الاستعلام:</span>
                  <p className="leading-relaxed font-sans">{error}</p>
                  <div>
                    {user?.isAdmin && (!otoApiKey || !otoEnabled) && (
                      <p className="text-[10px] text-rose-400/80 leading-normal border-t border-rose-900/40 pt-2 mt-1 font-sans">
                        تلميح: تأكد من تفعيل بوابة OTO وإدراج مفتاح API السري الخاص بك بشكل صحيح في لوحة التحكم.
                      </p>
                    )}
                  </div>
                </motion.div>
              )}

              {rates && rates.length > 0 && !loading && (
                <motion.div
                  key="calc-local-results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-4 mt-2"
                >
                  {rates.map((rate, idx) => {
                    const cCode = (rate.carrier_code || rate.carrier_name || rate.name || 'oto').toLowerCase();
                    let logoChar = 'O';
                    let bgLogo = 'bg-emerald-600';
                    let cName = rate.carrier_name || rate.name || rate.carrier_code || (user?.isAdmin ? 'ناقل OTO' : 'ناقل معتمد');

                    if (cCode.includes('aramex')) {
                      logoChar = 'A';
                      bgLogo = 'bg-red-650';
                      cName = 'أرامكس (Aramex)';
                    } else if (cCode.includes('smsa')) {
                      logoChar = 'S';
                      bgLogo = 'bg-indigo-900';
                      cName = 'سمسا إكسبريس (SMSA)';
                    } else if (cCode.includes('spl') || cCode.includes('saudi post') || cCode.includes('barq') || cCode.includes('سبل')) {
                      logoChar = 'P';
                      bgLogo = 'bg-green-700';
                      cName = 'سبل - البريد السعودي (SPL)';
                    } else if (cCode.includes('dhl')) {
                      logoChar = 'D';
                      bgLogo = 'bg-amber-500';
                      cName = 'دي اتش ال (DHL)';
                    } else if (cCode.includes('fedex')) {
                      logoChar = 'F';
                      bgLogo = 'bg-violet-900';
                      cName = 'فيدكس (FedEx)';
                    } else if (cCode.includes('fastlo') || cCode.includes('فاستلو')) {
                      logoChar = 'FL';
                      bgLogo = 'bg-orange-600';
                      cName = 'فاستلو (Fastlo)';
                    }

                    const matchedCarrierObj = carriers.find(
                      (c) => c.id.toLowerCase() === cCode || cCode.includes(c.id.toLowerCase())
                    );
                    const otoSubMatch = carriers
                      .find((c) => c.id === 'oto')
                      ?.otoSubCarriersConfig?.find((sc) => cCode.includes(sc.id.toLowerCase()));
                    const resolvedLogoUrl = rate.logoUrl || otoSubMatch?.logoUrl || matchedCarrierObj?.logoUrl;
                    if (matchedCarrierObj?.logoChar) {
                      logoChar = matchedCarrierObj.logoChar;
                    }

                    const displayPrice = rate.price || rate.delivery_fee;
                    const deliveryDays = rate.customEstimatedDays || rate.expected_delivery || rate.days || '2-4 أيام عمل';

                    return (
                      <motion.div
                        key={rate.id || `rate-local-${idx}`}
                        className="rounded-xl border border-slate-800 bg-slate-900 hover:border-emerald-500/50 p-4 transition duration-300 relative overflow-hidden"
                      >
                        {rate.isFallback && (
                          <div className="absolute top-0 left-0 bg-yellow-500/10 text-yellow-500 text-[8px] font-bold px-1.5 py-0.5 rounded-br-lg uppercase">
                            توجيه احتياطي
                          </div>
                        )}

                        <div className="flex justify-between items-center gap-3">
                          <div className="flex items-center gap-2.5">
                            {resolvedLogoUrl ? (
                              <span className="h-9 w-9 rounded-lg bg-white border border-slate-700 overflow-hidden flex items-center justify-center shadow-sm shrink-0">
                                <img
                                  src={resolvedLogoUrl}
                                  alt={cName}
                                  className="h-full w-full object-contain p-1"
                                  referrerPolicy="no-referrer"
                                />
                              </span>
                            ) : (
                              <span className={`h-9 w-9 rounded-lg ${bgLogo} text-white font-sans font-black flex items-center justify-center text-sm shadow-sm select-none shrink-0`}>
                                {logoChar}
                              </span>
                            )}
                            <div>
                              <h5 className="text-xs font-black text-white">{cName}</h5>
                              <p className="text-[10px] text-slate-450 flex items-center gap-1.5 mt-0.5">
                                <span>🚀 المدة المقدرة:</span>
                                <strong className="text-slate-300">{deliveryDays}</strong>
                              </p>
                            </div>
                          </div>

                          <div className="text-left font-sans shrink-0">
                            <span className="text-xs text-slate-450 mr-1 block text-[10px]">السعر لعملائنا:</span>
                            <span className="text-xl font-black font-mono text-emerald-400">{displayPrice}</span>
                            <span className="text-[10px] text-slate-500 mr-1">ر.س</span>
                          </div>
                        </div>

                        {/* Order action button */}
                        <div className="mt-3.5 pt-3 border-t border-slate-800 flex justify-between items-center text-[10px]">
                          <div className="flex flex-col text-right">
                            <span className="text-slate-500 font-mono">الوزن المحسوب: {totalRatedWeight} كجم</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleBookOffer(rate)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg text-[10px] transition shadow-md shadow-emerald-900/20 active:scale-[0.98]"
                          >
                            احجز بوليصة الشحن الآن 🚚
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}

              {!rates && !loading && !error && (
                <motion.div
                  key="calc-local-empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-10 space-y-3"
                >
                  <div className="text-4xl">📦</div>
                  <h5 className="text-xs font-bold text-slate-300">مستعد للمقارنة اللحظية</h5>
                  <p className="text-[11px] text-slate-500 leading-normal max-w-xs mx-auto">
                    أدخل معلومات المسار، أوزان وقياسات كراتين طرودك المحلية ثم اضغط معالجة جلب عروض الأسعار.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Guidelines notes specifically for Saudi domestic shipping */}
          <div className="rounded-2xl border border-slate-100 bg-white p-5 flex gap-3 text-right" dir="rtl">
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-700 shrink-0 h-9 w-9 flex items-center justify-center font-bold">
              💡
            </div>
            <div className="space-y-1">
              <h5 className="text-xs font-bold text-slate-800">إرشادات هامة للتسليم وتجميع الطرود محلياً:</h5>
              <ul className="list-disc list-inside text-[11px] text-slate-500 space-y-1 selection:bg-emerald-100 font-sans leading-relaxed">
                <li>يرجى إدخال اسم المدينة العربي الصحيح (مثل: الرياض، الدمام، جدة) لضمان تفادي أخطاء تسعير المسارات الفورية.</li>
                <li>يتم تسعير الشحن تلقائياً بالمطابقة بين الوزن الفعلي أو الحجام للتأكد من الوزن الأكبر المعتمد.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
