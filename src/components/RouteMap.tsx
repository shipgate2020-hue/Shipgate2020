/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { MapPin, Plane, Globe, Compass } from 'lucide-react';
import { motion } from 'motion/react';

interface RouteMapProps {
  fromCountry: string;
  toCountry: string;
}

// Coordinate mappings on a 400x200 canvas
interface MapCoordinate {
  x: number;
  y: number;
  nameAr: string;
  airportCode: string;
  airportName: string;
}

const COUNTRY_COORDS: Record<string, MapCoordinate> = {
  SA: { x: 260, y: 130, nameAr: 'السعودية', airportCode: 'RUH', airportName: 'مطار الملك خالد الدولي' },
  AE: { x: 295, y: 132, nameAr: 'الإمارات', airportCode: 'DXB', airportName: 'مطار دبي الدولي' },
  KW: { x: 275, y: 116, nameAr: 'الكويت', airportCode: 'KWI', airportName: 'مطار الكويت الدولي' },
  QA: { x: 286, y: 126, nameAr: 'قطر', airportCode: 'DOH', airportName: 'مطار حمد الدولي' },
  BH: { x: 280, y: 122, nameAr: 'البحرين', airportCode: 'BAH', airportName: 'مطار البحرين الدولي' },
  OM: { x: 310, y: 142, nameAr: 'عُمان', airportCode: 'MCT', airportName: 'مطار مسقط الدولي' },
  US: { x: 45,  y: 85,  nameAr: 'أمريكا', airportCode: 'JFK', airportName: 'مطار جون إف كينيدي' },
  CA: { x: 50,  y: 55,  nameAr: 'كندا', airportCode: 'YYZ', airportName: 'مطار تورونتو بيرسون' },
  ES: { x: 155, y: 88,  nameAr: 'إسبانيا', airportCode: 'MAD', airportName: 'مطار مدريد باراخاس' },
  IT: { x: 185, y: 86,  nameAr: 'إيطاليا', airportCode: 'FCO', airportName: 'مطار ليوناردو دا فينشي' },
  FR: { x: 168, y: 72,  nameAr: 'فرنسا', airportCode: 'CDG', airportName: 'مطار شارل ديغول' },
  DE: { x: 184, y: 66,  nameAr: 'ألمانيا', airportCode: 'FRA', airportName: 'مطار فرانكفورت' },
  BE: { x: 178, y: 69,  nameAr: 'بلجيكا', airportCode: 'BRU', airportName: 'مطار بروكسل الدولي' },
  EG: { x: 228, y: 122, nameAr: 'مصر', airportCode: 'CAI', airportName: 'مطار القاهرة الدولي' },
  JO: { x: 242, y: 114, nameAr: 'الأردن', airportCode: 'AMM', airportName: 'مطار الملكة علياء' },
};

export default function RouteMap({ fromCountry, toCountry }: RouteMapProps) {
  // Extract or fallback coordinate positions
  const origin = useMemo(() => {
    return COUNTRY_COORDS[fromCountry] || { x: 120, y: 120, nameAr: fromCountry, airportCode: 'ORG', airportName: 'محطة الشحن الأصلية' };
  }, [fromCountry]);

  const dest = useMemo(() => {
    return COUNTRY_COORDS[toCountry] || { x: 280, y: 80, nameAr: toCountry, airportCode: 'DST', airportName: 'محطة التسليم المستهدفة' };
  }, [toCountry]);

  // Curve calculation for high quality Bezier path
  const curvePath = useMemo(() => {
    const dx = dest.x - origin.x;
    const dy = dest.y - origin.y;
    const dr = Math.sqrt(dx * dx + dy * dy);
    
    // Determine offset angle to create curved arc
    const isWeirdDistance = dr < 40;
    const controlY = Math.min(origin.y, dest.y) - (isWeirdDistance ? 20 : Math.min(65, dr * 0.45));
    const controlX = (origin.x + dest.x) / 2;
    
    return {
      d: `M ${origin.x} ${origin.y} Q ${controlX} ${controlY} ${dest.x} ${dest.y}`,
      controlX,
      controlY,
      distanceKm: Math.round(dr * 22) + 250 // Realistic flight distance simulator
    };
  }, [origin, dest]);

  // Generate some high-tech dots to mock continent structure or background grids
  const gridDots = useMemo(() => {
    const dots = [];
    for (let i = 15; i < 385; i += 18) {
      for (let j = 15; j < 185; j += 15) {
        // Add subtle wave or natural distribution pattern
        const opacity = (Math.sin(i / 30) * Math.cos(j / 25) > 0.1) ? 0.09 : 0.02;
        dots.push({ i, j, opacity });
      }
    }
    return dots;
  }, []);

  const isSameCountry = fromCountry === toCountry;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm space-y-4 text-right" dir="rtl">
      <div>
        <h4 className="text-xs font-black text-slate-800 flex items-center gap-1.5 justify-start leading-none">
          <span className="p-1 rounded-lg bg-blue-50 text-blue-600 block"><Globe className="h-4 w-4" /></span>
          <span>الخريطة التفاعلية لمسار الشحنة</span>
        </h4>
        <p className="text-[10px] text-slate-400 mt-1">توضيح مرئي ديناميكي لمسار الناقل اللوجستي المعتمد للشحنة جوياً وبرياً</p>
      </div>

      {/* SVG Container Viewbox */}
      <div className="relative overflow-hidden bg-slate-950 rounded-xl p-1 select-none border border-slate-800 shadow-inner">
        <div className="absolute top-2.5 right-3 flex items-center gap-1 bg-slate-900/80 backdrop-blur border border-white/5 py-1 px-1.5 rounded-md text-[9px] font-mono text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>اتصال جوي مباشر نشط</span>
        </div>

        <svg viewBox="0 0 400 180" className="w-full h-auto block" xmlns="http://www.w3.org/2000/svg">
          {/* Cyber Blueprint Grid dots */}
          <g>
            {gridDots.map((dot, index) => (
              <circle
                key={`grid-dot-${index}`}
                cx={dot.i}
                cy={dot.j}
                r="1"
                fill="#ffffff"
                opacity={dot.opacity}
              />
            ))}
          </g>

          {/* Connected Curved Arc Route line */}
          {!isSameCountry && (
            <>
              {/* Outer Glow Path */}
              <path
                d={curvePath.d}
                fill="none"
                stroke="#60a5fa"
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.15"
              />
              {/* Core Dotted Path */}
              <path
                d={curvePath.d}
                fill="none"
                stroke="#3b82f6"
                strokeWidth="1.5"
                strokeDasharray="4 3"
                strokeLinecap="round"
                opacity="0.8"
                id="flight-trajectory-path"
              />

              {/* Animated Glowing Signal Pulse following path */}
              <path
                d={curvePath.d}
                fill="none"
                stroke="#60a5fa"
                strokeWidth="2.5"
                strokeLinecap="round"
                opacity="0.9"
                strokeDasharray="14 110"
              >
                <animate
                  attributeName="stroke-dashoffset"
                  values="124;0"
                  dur="4s"
                  repeatCount="indefinite"
                />
              </path>

              {/* Moving Airplane Icon Indicator along the arc curve */}
              <g stroke="#ffffff" fill="#2563eb" strokeWidth="1">
                <circle r="4" fill="#60a5fa" className="animate-pulse">
                  <animateMotion dur="4s" repeatCount="indefinite" rotate="auto">
                    <mpath href="#flight-trajectory-path" />
                  </animateMotion>
                </circle>
              </g>
            </>
          )}

          {/* Same Country Internal Circular Courier Network */}
          {isSameCountry && (
            <path
              d={`M ${origin.x - 30} ${origin.y} A 30 30 0 1 1 ${origin.x + 30} ${origin.y}`}
              fill="none"
              stroke="#10b981"
              strokeWidth="1.5"
              strokeDasharray="3 3"
              opacity="0.6"
            />
          )}

          {/* Origin Station/Country Point */}
          <g transform={`translate(${origin.x}, ${origin.y})`}>
            {/* Pulsing Outer circular wave */}
            <circle cx="0" cy="0" r="10" fill="#3b82f6" opacity="0.15" className="animate-ping" style={{ animationDuration: '3s' }} />
            <circle cx="0" cy="0" r="5" fill="#3b82f6" opacity="0.4" />
            <circle cx="0" cy="0" r="3.5" fill="#60a5fa" />
            {/* Label box */}
            <g transform="translate(0, -13)">
              <rect x="-35" y="-12" width="70" height="15" rx="3" fill="#1e293b" stroke="#3b82f6" strokeWidth="0.8" opacity="0.95" />
              <text x="0" y="-2" textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="bold" fontFamily="sans-serif">
                {origin.nameAr} ({origin.airportCode})
              </text>
            </g>
          </g>

          {/* Destination Station/Country Point */}
          {!isSameCountry && (
            <g transform={`translate(${dest.x}, ${dest.y})`}>
              {/* Pulsing Outer circular wave */}
              <circle cx="0" cy="0" r="10" fill="#10b981" opacity="0.15" className="animate-ping" style={{ animationDuration: '2.5s' }} />
              <circle cx="0" cy="0" r="5" fill="#10b981" opacity="0.4" />
              <circle cx="0" cy="0" r="3.5" fill="#34d399" />
              {/* Label box */}
              <g transform="translate(0, -13)">
                <rect x="-35" y="-12" width="70" height="15" rx="3" fill="#1e293b" stroke="#10b981" strokeWidth="0.8" opacity="0.95" />
                <text x="0" y="-2" textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="bold" fontFamily="sans-serif">
                  {dest.nameAr} ({dest.airportCode})
                </text>
              </g>
            </g>
          )}
        </svg>

        {/* Dynamic Route Info Legend */}
        <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center text-[8px] sm:text-[9px] font-medium text-slate-400 bg-slate-900/95 border border-white/5 p-2 rounded-lg backdrop-blur">
          <div className="flex items-center gap-1">
            <span className="text-blue-400 font-bold">المنشأ:</span>
            <span className="text-white truncate max-w-[100px] inline-block" title={origin.airportName}>{origin.airportName}</span>
          </div>
          
          {!isSameCountry ? (
            <div className="flex items-center gap-2">
              <span className="text-slate-500 font-mono">⇄</span>
              <span className="text-slate-350 font-sans">المسافة المقدرة: ~<strong className="text-emerald-400 font-mono">{curvePath.distanceKm} كم</strong></span>
            </div>
          ) : (
            <span className="text-emerald-400 font-bold">توزيع محلي داخلي سريع 🇸🇦</span>
          )}

          {!isSameCountry && (
            <div className="flex items-center gap-1">
              <span className="text-emerald-400 font-bold">الوجهة:</span>
              <span className="text-white truncate max-w-[100px] inline-block" title={dest.airportName}>{dest.airportName}</span>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl bg-slate-50 border p-3 flex gap-2.5 items-start">
        <Compass className="h-4.5 w-4.5 text-blue-600 shrink-0 mt-0.5" />
        <div className="text-2xs sm:text-xs leading-relaxed text-slate-500">
          <span>نظام الملاحة الذكي يقوم بتوجيه الطرود مباشرة عبر أقرب مطار جوي في <strong>{origin.nameAr}</strong> ليرتبط مباشرة عبر الخطوط الجوية المفتوحة إلى المستودع الرئيسي في <strong>{dest.nameAr}</strong> لضمان سرعة الفسح الجمركي الفوري.</span>
        </div>
      </div>
    </div>
  );
}
