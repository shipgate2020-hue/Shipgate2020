/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { COUNTRIES } from '../data';
import { Scale, Box, HelpCircle, Plus, Trash2 } from 'lucide-react';
import { PackageBox } from '../types';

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
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm border-slate-100">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5 pb-4 border-b border-slate-100">
        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
          <Box className="h-5 w-5 text-blue-600 stroke-[1.8]" />
          <span>تفاصيل الشحنة والمسار</span>
        </h3>

        {/* Unit Toggle Button */}
        <div className="flex rounded-lg bg-slate-200/50 p-0.5 border border-slate-200/20 text-[11px] font-bold self-start font-sans">
          <button
            id="unit-cm-btn"
            type="button"
            onClick={() => handleUnitChange('cm')}
            className={`rounded-md px-3 py-1 transition-all duration-150 ${
              unit === 'cm' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            سم (cm)
          </button>
          <button
            id="unit-inch-btn"
            type="button"
            onClick={() => handleUnitChange('inch')}
            className={`rounded-md px-3 py-1 transition-all duration-150 ${
              unit === 'inch' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            إنش (inch)
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Country Selection */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-7 items-end">
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">بلد الإرسال (المنشأ)</label>
            <select
              id="from-country-select"
              value={fromCountry}
              onChange={(e) => setFromCountry(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 select-none cursor-pointer font-medium"
            >
              {COUNTRIES.map((c) => (
                <option key={`from-${c.code}`} value={c.code}>
                  {c.flag} {c.nameAr} ({c.code})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-center pb-1">
            <button
              id="swap-countries-btn"
              type="button"
              onClick={swapCountries}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 bg-slate-50 text-slate-500 hover:text-blue-600 hover:bg-blue-50 hover:border-blue-100 transition duration-200"
              title="تبديل الإتجاه"
            >
              ⇄
            </button>
          </div>

          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-500 mb-1.5">بلد الاستلام (الوجهة)</label>
            <select
              id="to-country-select"
              value={toCountry}
              onChange={(e) => setToCountry(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 select-none cursor-pointer font-medium"
            >
              {COUNTRIES.map((c) => (
                <option key={`to-${c.code}`} value={c.code}>
                  {c.flag} {c.nameAr} ({c.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Multi carton list header */}
        <div className="flex items-center justify-between mt-6 border-t border-slate-100 pt-4">
          <div>
            <span className="text-xs font-bold text-slate-700 block">طرود وكراتين الشحنة</span>
            <span className="text-[10px] text-slate-400">يمكنك إضافة كرتون إضافي وإدخال وزن وأبعاد كل كرتون على حدة</span>
          </div>
          <button
            id="add-container-box-btn"
            type="button"
            onClick={addBox}
            className="flex items-center gap-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl px-3 py-1.5 text-xs font-bold shadow-sm shadow-blue-200 hover:from-blue-700 hover:to-indigo-700 transition"
          >
            <Plus className="h-3.5 w-3.5 shrink-0" />
            <span>إضافة كرتون إضافي</span>
          </button>
        </div>

        {/* List of packages */}
        <div className="space-y-4">
          {boxesCalculated.map((b, index) => (
            <div
              key={b.id}
              className="relative rounded-2xl border border-slate-200/80 bg-slate-50/20 p-5 space-y-4 hover:border-slate-300 transition-colors"
            >
              {/* Carton Number Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-lg bg-blue-100 text-blue-700 text-[10px] font-black">
                    {index + 1}
                  </span>
                  <span className="text-xs font-bold text-slate-700 font-sans">بيانات الطرد / الكرتون رقم {index + 1}</span>
                </div>
                
                {boxes.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBox(b.id)}
                    className="flex items-center gap-1 text-[10px] font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/40 rounded-lg px-2 py-1 transition"
                  >
                    <Trash2 className="h-3 w-3 text-current shrink-0" />
                    <span>حذف الطرد</span>
                  </button>
                )}
              </div>

              {/* Package Inputs weight and dims */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                {/* Weight Input */}
                <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl flex flex-col justify-center">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-[11px] font-bold text-slate-650">الوزن الفعلي للطرد</label>
                    <span className="text-[10px] font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded font-mono">
                      {b.weight} كجم
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-sans select-none">
                    <input
                      type="number"
                      min="0"
                      max="1500"
                      step="0.1"
                      value={b.weight === 0 ? '' : b.weight}
                      onChange={(e) => updateBox(b.id, 'weight', Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold font-mono text-slate-800 text-center focus:outline-none focus:border-blue-500"
                      placeholder="0"
                    />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="0.1"
                      value={b.weight}
                      onChange={(e) => updateBox(b.id, 'weight', parseFloat(e.target.value) || 0)}
                      className="w-full cursor-pointer rounded-lg bg-slate-200 accent-blue-600"
                    />
                  </div>
                </div>

                {/* Dimensions Input */}
                <div className="bg-slate-50 border border-slate-100 p-3 rounded-xl space-y-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-650">أبعاد الطرد (الطول × العرض × الارتفاع)</label>
                    <span className="text-[9px] font-mono text-slate-400">({unit === 'cm' ? 'سم' : 'إنش'})</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {/* Length */}
                    <div>
                      <input
                        type="number"
                        min="0"
                        max="300"
                        value={b.length === 0 ? '' : b.length}
                        onChange={(e) => updateBox(b.id, 'length', Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full rounded-lg border border-slate-200 bg-white p-1.5 text-xs font-bold font-mono text-center text-slate-800"
                        placeholder="طول"
                        title="الطول"
                      />
                    </div>

                    {/* Width */}
                    <div>
                      <input
                        type="number"
                        min="0"
                        max="300"
                        value={b.width === 0 ? '' : b.width}
                        onChange={(e) => updateBox(b.id, 'width', Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full rounded-lg border border-slate-200 bg-white p-1.5 text-xs font-bold font-mono text-center text-slate-800"
                        placeholder="عرض"
                        title="العرض"
                      />
                    </div>

                    {/* Height */}
                    <div>
                      <input
                        type="number"
                        min="0"
                        max="300"
                        value={b.height === 0 ? '' : b.height}
                        onChange={(e) => updateBox(b.id, 'height', Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-full rounded-lg border border-slate-200 bg-white p-1.5 text-xs font-bold font-mono text-center text-slate-800"
                        placeholder="ارتفاع"
                        title="الارتفاع"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Carton Individual Volume Result */}
              <div className="flex items-center justify-between text-[10px] text-slate-500 border-t border-slate-150/50 pt-1.5 mt-1">
                <span>
                  الوزن الحجمي له: <strong className="font-mono text-slate-700">{b.volumetricWeight} كجم</strong>
                </span>
                <span className="font-sans text-[9px] text-slate-400">
                  سعر بوزنه المعتمد: {b.ratedWeight} كجم {b.volumetricWeight > b.weight ? '(الحوزن الحجمي أكبر)' : '(الوزن الفعلي أكبر)'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Real-time Volumetric Weight Indicator Summary */}
        <div className="rounded-xl border border-blue-50 bg-blue-50/20 p-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 shrink-0">
                <Scale className="h-5 w-5 stroke-[1.8]" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">مجموع الأوزان الكلية للشحنة ({boxes.length} كرتون)</h4>
                <p className="text-[11px] text-slate-500 leading-normal mt-0.5 max-w-sm">
                  يتم حساب الوزن المعتمد النهائي بناءً على مجموع أوزان الطرود المعتمدة لضمان مطابقة معايير الشحن الدولية.
                </p>
              </div>
            </div>

            {/* Calculations scale values comparison in bento style */}
            <div className="flex items-center gap-4 bg-white p-3 rounded-xl border border-slate-200/50 self-stretch lg:self-auto justify-around">
              <div className="text-center font-sans px-3 border-l border-slate-200/60">
                <span className="block text-[9px] text-slate-400">الوزن الفعلي الكلي</span>
                <span className={`text-xs font-bold font-mono ${!isVolumetricHigherAll ? 'text-blue-600' : 'text-slate-500'}`}>
                  {totalActualWeight.toFixed(2)} كجم
                </span>
              </div>
              
              <div className="text-center font-sans px-3 border-l border-slate-200/60">
                <span className="block text-[9px] text-slate-400">الوزن الحجمي الكلي</span>
                <span className={`text-xs font-bold font-mono ${isVolumetricHigherAll ? 'text-amber-600' : 'text-slate-500'}`}>
                  {totalVolumetricWeight.toFixed(2)} كجم
                </span>
              </div>

              <div className="text-center font-sans px-3">
                <span className="block text-[9px] text-slate-400 font-bold">الوزن المعتمد النهائي</span>
                <span className="text-xs font-black font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                  {totalRatedWeight.toFixed(2)} كجم
                </span>
              </div>
            </div>
          </div>

          {/* Explanation badge of selected weight */}
          <div className="mt-3 flex items-center justify-between text-[11px] border-t border-slate-100/60 pt-2.5">
            <span className="text-slate-500">
              يقوم النظام بتجميع الوزن المعتمد الأكبر لكل طرد على حدة لتقدير تكلفة الشحن الإجمالية بدقة.
            </span>
            <div className="flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-50/50 px-2.5 py-0.5 rounded-lg border border-emerald-150">
              <span>تم اعتماد:</span>
              <span>{totalRatedWeight} كجم</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
