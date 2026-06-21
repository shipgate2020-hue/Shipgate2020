import React, { useState } from 'react';
import { ShippingOrder } from '../types';
import { ChevronLeft, ChevronRight, Calendar, Info } from 'lucide-react';

interface OrdersCalendarProps {
  orders: ShippingOrder[];
  selectedDate: Date | null;
  onSelectDate: (date: Date | null) => void;
}

const MONTHS_AR = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
];

const WEEKDAYS_AR = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

export default function OrdersCalendar({ orders, selectedDate, onSelectDate }: OrdersCalendarProps) {
  const [currentMonthDate, setCurrentMonthDate] = useState(new Date());

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth();

  // Get total days in month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // Get first day of the month offset
  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday, ..., 6 is Saturday

  // Navigation handlers
  const handlePrevMonth = () => {
    setCurrentMonthDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  const handleDayClick = (day: number) => {
    const clickedDate = new Date(year, month, day);
    if (
      selectedDate &&
      selectedDate.getFullYear() === clickedDate.getFullYear() &&
      selectedDate.getMonth() === clickedDate.getMonth() &&
      selectedDate.getDate() === clickedDate.getDate()
    ) {
      // Toggle off if clicking same day
      onSelectDate(null);
    } else {
      onSelectDate(clickedDate);
    }
  };

  // Helper to get orders belonging to a specific day
  const getOrdersCountForDay = (day: number) => {
    const targetDate = new Date(year, month, day);
    const dayOrders = orders.filter(order => {
      if (!order.createdAt) return false;
      const orderDate = new Date(order.createdAt);
      return (
        orderDate.getFullYear() === targetDate.getFullYear() &&
        orderDate.getMonth() === targetDate.getMonth() &&
        orderDate.getDate() === targetDate.getDate()
      );
    });

    const hasPending = dayOrders.some(o => o.status === 'pending');
    const hasConfirmed = dayOrders.some(o => o.status === 'confirmed');

    return {
      count: dayOrders.length,
      hasPending,
      hasConfirmed
    };
  };

  const blanks = Array(firstDayIndex).fill(null);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  // Status statistics for current month
  const getMonthStats = () => {
    let pendingCount = 0;
    let confirmedCount = 0;
    orders.forEach(order => {
      if (!order.createdAt) return;
      const d = new Date(order.createdAt);
      if (d.getFullYear() === year && d.getMonth() === month) {
        if (order.status === 'pending') pendingCount++;
        else if (order.status === 'confirmed') confirmedCount++;
      }
    });
    return { pendingCount, confirmedCount };
  };

  const { pendingCount, confirmedCount } = getMonthStats();

  return (
    <div className="bg-slate-50 border border-slate-100 rounded-xl p-2.5 max-w-sm sm:mr-0 sm:ml-auto shadow-xs select-none" dir="rtl">
      {/* Calendar Header with subtle colors */}
      <div className="flex items-center justify-between mb-2 border-b border-slate-200/50 pb-2 bg-white rounded-lg p-1.5 shadow-2xs">
        <div className="flex items-center gap-1">
          <div className="p-1 px-1.5 bg-indigo-50 text-[#163A6E] rounded-md">
            <Calendar className="h-3.5 w-3.5" />
          </div>
          <div>
            <h4 className="text-[10px] font-black text-slate-800 leading-tight">
              أجندة الشحنات السريعة
            </h4>
            <p className="text-[8px] text-slate-400 font-bold font-sans mt-0.5">
              {MONTHS_AR[month]} {year}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            onClick={handlePrevMonth}
            className="p-1 hover:bg-slate-100 rounded text-slate-500 transition cursor-pointer"
            title="الشهر السابق"
          >
            <ChevronRight className="h-3 w-3" />
          </button>
          
          <button
            onClick={() => {
              setCurrentMonthDate(new Date());
              onSelectDate(null);
            }}
            className="text-[8px] font-bold px-1.5 py-0.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 rounded transition cursor-pointer"
          >
            الأسبوع
          </button>

          <button
            onClick={handleNextMonth}
            className="p-1 hover:bg-slate-100 rounded text-slate-500 transition cursor-pointer"
            title="الشهر التالي"
          >
            <ChevronLeft className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Week Days Header: Denser and Compact */}
      <div className="grid grid-cols-7 gap-0.5 text-center text-[8px] font-extrabold text-slate-400 mb-1">
        {WEEKDAYS_AR.map(dayName => (
          <div key={`weekday-${dayName}`} className="py-0.5">
            {dayName}
          </div>
        ))}
      </div>

      {/* Days Grid - Compact optimized box */}
      <div className="grid grid-cols-7 gap-0.5">
        {blanks.map((_, i) => (
          <div key={`blank-${i}`} className="w-full h-7" />
        ))}
        {days.map(day => {
          const { count, hasPending, hasConfirmed } = getOrdersCountForDay(day);
          const isSelected = selectedDate && 
                             selectedDate.getFullYear() === year && 
                             selectedDate.getMonth() === month && 
                             selectedDate.getDate() === day;
          
          const isToday = new Date().getFullYear() === year && 
                          new Date().getMonth() === month && 
                          new Date().getDate() === day;

          return (
            <button
              key={`day-${day}`}
              onClick={() => handleDayClick(day)}
              className={`h-7 w-full rounded flex flex-col items-center justify-between py-0.5 px-0.5 border cursor-pointer transition relative group ${
                isSelected 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-3xs' 
                  : isToday 
                    ? 'bg-blue-50/70 border-blue-200 text-[#163A6E] font-black'
                    : count > 0
                      ? 'bg-white hover:bg-slate-100 border-slate-200 text-slate-850 shadow-3xs font-extrabold'
                      : 'bg-white/60 hover:bg-slate-50 border-slate-100/50 text-slate-400 font-medium'
              }`}
            >
              {/* Day Number */}
              <span className={`text-[9px] ${isSelected ? 'font-black text-white' : 'font-bold text-slate-700'}`}>
                {day}
              </span>

              {/* Status Indicator Dots */}
              <div className="flex gap-0.5 items-center justify-center h-1">
                {hasPending && (
                  <span className={`h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-red-500'}`} />
                )}
                {hasConfirmed && (
                  <span className={`h-1 w-1 rounded-full ${isSelected ? 'bg-white' : 'bg-emerald-500'}`} />
                )}
              </div>

              {/* Tiny Count helper badge */}
              {count > 0 && !isSelected && (
                <span className="absolute top-0 left-0 bg-[#163A6E] text-white text-[6.5px] px-0.5 rounded scale-90 font-black min-w-[8px] text-center">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Denser Footer Legend Area */}
      <div className="mt-1.5 pt-1.5 border-t border-slate-200/50 flex items-center justify-between text-[8px] text-slate-450">
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            <span className="h-1 w-1 rounded-full bg-red-500 inline-block" />
            <span className="font-bold text-slate-500">طلب جديد</span>
          </div>
          <div className="flex items-center gap-0.5">
            <span className="h-1 w-1 rounded-full bg-emerald-500 inline-block" />
            <span className="font-bold text-slate-500">منفذ</span>
          </div>
        </div>

        {selectedDate ? (
          <button 
            onClick={() => onSelectDate(null)} 
            className="text-red-500 hover:text-red-650 font-black flex items-center gap-0.5 hover:underline cursor-pointer transition"
          >
            <span>عرض الكل ({selectedDate.getDate()}/{selectedDate.getMonth() + 1}) ✕</span>
          </button>
        ) : (
          <div className="text-[7.5px] font-bold text-slate-400">
            شحنات الشهر: ({pendingCount}) جديدة • ({confirmedCount}) منفذة
          </div>
        )}
      </div>
    </div>
  );
}
