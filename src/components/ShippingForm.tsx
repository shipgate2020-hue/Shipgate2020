/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { COUNTRIES } from '../data';
import { Scale, Box, HelpCircle, Plus, Trash2 } from 'lucide-react';
import { PackageBox } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface ShippingFormProps {
  onCalculate: (data: {
    fromCountry: string;
    toCountry: string;
    weight: number;
    length: number;
    width: number;
    height: number;
    volumetricWeight: number;
    ratedWeight: number;
    unit?: 'cm' | 'inch';
    packages?: PackageBox[];
  }) => void;
}

export default function ShippingForm({ onCalculate }: ShippingFormProps) {
  const [fromCountry, setFromCountry] = useState('US');
  const [toCountry, setToCountry] = useState('SA');
  const [unit, setUnit] = useState<'cm' | 'inch'>('cm');

  // Multi-carton state
  const [boxes, setBoxes] = useState<PackageBox[]>([
    { id: 'box_1', weight: 0, length: 0, width: 0, height: 0 }
  ]);

  const addBox = () => {
    setBoxes(prev => [
      ...prev,
      {
        id: `box_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        weight: 0,
        length: 0,
        width: 0,
        height: 0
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

  // Convert dimensions when unit toggle switches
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

  // Sum weights & volumes across all added boxes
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

  // Format sums beautifully
  totalActualWeight = parseFloat(totalActualWeight.toFixed(2));
  totalVolumetricWeight = parseFloat(totalVolumetricWeight.toFixed(2));
  totalRatedWeight = parseFloat(totalRatedWeight.toFixed(2));

  // Determine which type wins for the shipment as a whole
  const isVolumetricHigherAll = totalVolumetricWeight > totalActualWeight;

  useEffect(() => {
    onCalculate({
      fromCountry,
      toCountry,
      weight: totalActualWeight,
      length: boxes[0]?.length || 0,
      width: boxes[0]?.width || 0,
      height: boxes[0]?.height || 0,
      volumetricWeight: totalVolumetricWeight,
      ratedWeight: totalRatedWeight,
      unit,
      packages: boxesCalculated,
    });
  }, [fromCountry, toCountry, boxes, unit]);

  const swapCountries = () => {
    const temp = fromCountry;
    setFromCountry(toCountry);
    setToCountry(temp);
  };

  return (
    <div className="w-full rounded-3xl border-2 border-slate-200 bg-white p-6 md:p-7 shadow-md border-t-4 border-t-[#163A6E] text-right font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b-2 border-slate-100">
        <h3 className="text-lg font-black text-slate-900 flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-blue-100 text-[#163A6E] border border-blue-200 shrink-0">
            <Box className="h-5 w-5 stroke-[2.2]" />
          </div>
          <span>تفاصيل الشحنة والمسار</span>
        </h3>

        {/* Unit Toggle Button */}
        <div className="flex rounded-xl bg-slate-100 p-1 border-2 border-slate-200 text-xs font-black self-start font-sans shadow-2xs">
          <button
            id="unit-cm-btn"
            type="button"
            onClick={() => handleUnitChange('cm')}
            className={`rounded-lg px-3.5 py-1.5 transition-all duration-200 cursor-pointer ${
              unit === 'cm' ? 'bg-[#163A6E] text-white shadow-sm font-black' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            سم (cm)
          </button>
          <button
            id="unit-inch-btn"
            type="button"
            onClick={() => handleUnitChange('inch')}
            className={`rounded-lg px-3.5 py-1.5 transition-all duration-200 cursor-pointer ${
              unit === 'inch' ? 'bg-[#163A6E] text-white shadow-sm font-black' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            إنش (inch)
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Country Selection */}
        <div className="bg-slate-50/90 border-2 border-slate-200 rounded-2xl p-4 sm:p-5 shadow-2xs">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-7 items-end">
            <div className="md:col-span-3">
              <label className="block text-xs font-black text-slate-800 mb-1.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                <span>بلد الإرسال (المنشأ)</span>
              </label>
              <select
                id="from-country-select"
                value={fromCountry}
                onChange={(e) => setFromCountry(e.target.value)}
                className="w-full rounded-xl border-2 border-slate-300 bg-white p-3 text-sm font-black text-slate-900 shadow-2xs hover:border-blue-500 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 select-none cursor-pointer transition"
              >
                {COUNTRIES.map((c) => (
                  <option key={`from-${c.code}`} value={c.code}>
                    {c.flag} {c.nameAr} ({c.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1 flex justify-center pb-0.5">
              <button
                id="swap-countries-btn"
                type="button"
                onClick={swapCountries}
                className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-blue-200 bg-blue-50 text-[#163A6E] hover:bg-[#163A6E] hover:text-white font-black text-lg transition duration-200 shadow-sm cursor-pointer"
                title="تبديل الاتجاه"
              >
                ⇄
              </button>
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-black text-slate-800 mb-1.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                <span>بلد الاستلام (الوجهة)</span>
              </label>
              <select
                id="to-country-select"
                value={toCountry}
                onChange={(e) => setToCountry(e.target.value)}
                className="w-full rounded-xl border-2 border-slate-300 bg-white p-3 text-sm font-black text-slate-900 shadow-2xs hover:border-blue-500 focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 select-none cursor-pointer transition"
              >
                {COUNTRIES.map((c) => (
                  <option key={`to-${c.code}`} value={c.code}>
                    {c.flag} {c.nameAr} ({c.code})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Multi carton list header */}
        <div className="flex items-center justify-between mt-6 border-t-2 border-slate-100 pt-5">
          <div>
            <span className="text-sm font-black text-slate-900 block">بيانات طرد / كرتون الشحنة</span>
            <span className="text-xs font-semibold text-slate-500 mt-0.5 block">أدخل وزن وأبعاد طرد الشحنة بدقة لحساب التكلفة السليمة</span>
          </div>
          <button
            type="button"
            onClick={addBox}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white border-2 border-indigo-200 transition duration-200 cursor-pointer shadow-2xs"
          >
            <Plus className="h-4 w-4" />
            <span>إضافة كرتون آخر</span>
          </button>
        </div>

        {/* List of packages */}
        <div className="space-y-4">
          <AnimatePresence initial={false}>
            {boxesCalculated.map((b, index) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, height: 0, y: 15 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: -15 }}
                transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                className="relative overflow-hidden rounded-2xl border-2 border-blue-200/80 bg-blue-50/20 p-5 space-y-4 hover:border-blue-400 hover:bg-blue-50/40 transition-all duration-200 shadow-2xs"
              >
              {/* Carton Number Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#163A6E] text-white text-xs font-black shadow-xs">
                    {index + 1}
                  </span>
                  <span className="text-xs font-black text-slate-900 font-sans">بيانات الطرد / الكرتون رقم {index + 1}</span>
                </div>
                
                {boxes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBox(b.id)}
                    className="flex items-center gap-1 text-xs font-black text-rose-700 bg-rose-50 hover:bg-rose-600 hover:text-white border border-rose-200 rounded-lg px-2.5 py-1 transition cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-current shrink-0" />
                    <span>حذف الطرد</span>
                  </button>
                )}
              </div>

              {/* Package Inputs weight and dims */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                {/* Weight Input */}
                <div className="bg-white border-2 border-blue-200/90 p-4 rounded-xl flex flex-col justify-center shadow-2xs space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-black text-slate-900">الوزن الفعلي للطرد</label>
                    <span className="text-xs font-black text-[#163A6E] bg-blue-100 px-2.5 py-0.5 rounded-md font-mono border border-blue-200">
                      {b.weight} كجم
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 font-sans select-none">
                    <input
                      type="number"
                      min="0"
                      max="1500"
                      step="0.1"
                      value={b.weight === 0 ? '' : b.weight}
                      onChange={(e) => updateBox(b.id, 'weight', Math.max(0, parseFloat(e.target.value) || 0))}
                      onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                      className="w-22 rounded-lg border-2 border-slate-300 bg-white px-2.5 py-1.5 text-xs font-black font-mono text-slate-900 text-center focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 shadow-2xs"
                      placeholder="0"
                    />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="0.1"
                      value={b.weight}
                      onChange={(e) => updateBox(b.id, 'weight', parseFloat(e.target.value) || 0)}
                      className="w-full cursor-pointer rounded-lg bg-slate-200 accent-[#163A6E]"
                    />
                  </div>
                </div>

                {/* Dimensions Input */}
                <div className="bg-white border-2 border-indigo-200/90 p-4 rounded-xl space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-black text-slate-900">أبعاد الطرد (الطول × العرض × الارتفاع)</label>
                    <span className="text-[10px] font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded font-mono">({unit === 'cm' ? 'سم' : 'إنش'})</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {/* Length */}
                    <div>
                      <span className="block text-[10px] font-bold text-slate-500 text-center mb-0.5">الطول</span>
                      <input
                        type="number"
                        min="0"
                        max="300"
                        value={b.length === 0 ? '' : b.length}
                        onChange={(e) => updateBox(b.id, 'length', Math.max(0, parseInt(e.target.value) || 0))}
                        onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                        className="w-full rounded-lg border-2 border-slate-300 bg-white p-2 text-xs font-black font-mono text-center text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 shadow-2xs"
                        placeholder="طول"
                        title="الطول"
                      />
                    </div>

                    {/* Width */}
                    <div>
                      <span className="block text-[10px] font-bold text-slate-500 text-center mb-0.5">العرض</span>
                      <input
                        type="number"
                        min="0"
                        max="300"
                        value={b.width === 0 ? '' : b.width}
                        onChange={(e) => updateBox(b.id, 'width', Math.max(0, parseInt(e.target.value) || 0))}
                        onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                        className="w-full rounded-lg border-2 border-slate-300 bg-white p-2 text-xs font-black font-mono text-center text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 shadow-2xs"
                        placeholder="عرض"
                        title="العرض"
                      />
                    </div>

                    {/* Height */}
                    <div>
                      <span className="block text-[10px] font-bold text-slate-500 text-center mb-0.5">الارتفاع</span>
                      <input
                        type="number"
                        min="0"
                        max="300"
                        value={b.height === 0 ? '' : b.height}
                        onChange={(e) => updateBox(b.id, 'height', Math.max(0, parseInt(e.target.value) || 0))}
                        onWheel={(e) => (e.currentTarget as HTMLInputElement).blur()}
                        className="w-full rounded-lg border-2 border-slate-300 bg-white p-2 text-xs font-black font-mono text-center text-slate-900 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-500/20 shadow-2xs"
                        placeholder="ارتفاع"
                        title="الارتفاع"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Carton Individual Volume Result */}
              <div className="flex flex-wrap items-center justify-between text-xs text-slate-700 border-t border-blue-200/60 pt-2 mt-1 gap-1">
                <span>
                  الوزن الحجمي لهذا الكرتون: <strong className="font-mono font-black text-slate-900">{b.volumetricWeight} كجم</strong>
                </span>
                <span className="text-xs font-bold text-[#163A6E] bg-white px-2 py-0.5 rounded border border-blue-200/80">
                  الوزن المعتمد له: {b.ratedWeight} كجم {b.volumetricWeight > b.weight ? '⚠️ (الوزن الحجمي أعلى)' : '✓ (الوزن الفعلي أعلى)'}
                </span>
              </div>
            </motion.div>
          ))}
          </AnimatePresence>
        </div>

        {/* Real-time Volumetric Weight Indicator Summary */}
        <div className="rounded-2xl border-2 border-emerald-300/80 bg-gradient-to-r from-emerald-50/90 via-teal-50/70 to-blue-50/90 p-5 shadow-sm space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shrink-0 shadow-sm">
                <Scale className="h-6 w-6 stroke-[2.2]" />
              </div>
              <div>
                <h4 className="text-sm font-black text-slate-900">مجموع الأوزان الكلية للشحنة ({boxes.length} كرتون)</h4>
                <p className="text-xs font-semibold text-slate-600 leading-normal mt-0.5 max-w-sm">
                  مقارنة فورية شفافة بين الوزن الفعلي والوزن الحجمي لمعرفة الوزن المعتمد النهائي للتسعير.
                </p>
              </div>
            </div>

            {/* Calculations scale values comparison in bento style */}
            <div className="flex items-center gap-3 bg-white p-3.5 rounded-2xl border-2 border-emerald-200/80 self-stretch lg:self-auto justify-around shadow-2xs">
              <div className="text-center font-sans px-3 border-l-2 border-slate-200">
                <span className="block text-[10px] font-black text-slate-500">الوزن الفعلي الكلي</span>
                <span className={`text-xs font-black font-mono ${!isVolumetricHigherAll ? 'text-blue-700' : 'text-slate-700'}`}>
                  {totalActualWeight.toFixed(2)} كجم
                </span>
              </div>
              
              <div className="text-center font-sans px-3 border-l-2 border-slate-200">
                <span className="block text-[10px] font-black text-slate-500">الوزن الحجمي الكلي</span>
                <span className={`text-xs font-black font-mono ${isVolumetricHigherAll ? 'text-amber-700' : 'text-slate-700'}`}>
                  {totalVolumetricWeight.toFixed(2)} كجم
                </span>
              </div>

              <div className="text-center font-sans px-3">
                <span className="block text-[10px] font-black text-slate-800">الوزن المعتمد النهائي</span>
                <span className="text-xs font-black font-mono text-white bg-emerald-600 px-2.5 py-1 rounded-lg shadow-2xs inline-block mt-0.5">
                  {totalRatedWeight.toFixed(2)} كجم
                </span>
              </div>
            </div>
          </div>

          {/* Explanation badge of selected weight */}
          <div className="mt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs border-t border-emerald-200/80 pt-3 gap-2">
            <span className="font-bold text-slate-700">
              يتم اعتماد الوزن المعتمد النهائي لحساب أسعار أرامكس، فيدكس، ودي إتش إل بدقة.
            </span>
            <div className="flex items-center gap-1.5 text-xs font-black text-white bg-emerald-700 px-3 py-1 rounded-xl shadow-2xs">
              <span>الوزن النهائي للتسعير:</span>
              <span className="font-mono">{totalRatedWeight} كجم</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
