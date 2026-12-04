import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CalendarDayStatus } from '../types';

interface CalendarPickerProps {
  monthStr: string; // YYYY-MM
  days: CalendarDayStatus[];
  selectedDate: string;
  loading: boolean;
  onMonthChange: (nextMonthStr: string) => void;
  onSelectDate: (dateStr: string) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const CalendarPicker: React.FC<CalendarPickerProps> = ({
  monthStr,
  days,
  selectedDate,
  loading,
  onMonthChange,
  onSelectDate,
}) => {
  const [year, month] = monthStr.split('-').map(Number);
  const firstDayUtc = new Date(Date.UTC(year, month - 1, 1, 12, 0, 0));
  const startOffset = firstDayUtc.getUTCDay();
  const monthLabel = firstDayUtc.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

  const now = new Date();
  const currentMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const canGoPrev = monthStr > currentMonthStr;

  const shiftMonth = (delta: number) => {
    const dt = new Date(Date.UTC(year, month - 1 + delta, 1));
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    onMonthChange(`${y}-${m}`);
  };

  return (
    <div className="rounded-3xl bg-white p-5 sm:p-6 shadow-soft hairline-border">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-heading text-base sm:text-lg font-bold text-[#123C3A]">{monthLabel}</h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canGoPrev}
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="h-9 w-9 rounded-full border border-[#123C3A]/15 flex items-center justify-center text-[#123C3A] hover:bg-[#F8FAF9] disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="h-9 w-9 rounded-full border border-[#123C3A]/15 flex items-center justify-center text-[#123C3A] hover:bg-[#F8FAF9] transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
        {WEEKDAYS.map((wd) => (
          <div key={wd} className="py-1 text-[11px] font-bold uppercase tracking-wider text-[#71817E]">
            {wd}
          </div>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-7 gap-1.5 py-2">
          {Array.from({ length: 35 }).map((_, i) => (
            <div key={i} className="h-11 rounded-xl bg-[#F1F5F4] animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: startOffset }).map((_, i) => (
            <div key={`empty-${i}`} className="h-11" />
          ))}
          {days.map((day) => {
            const dayNum = Number(day.date.split('-')[2]);
            const isSelected = day.date === selectedDate;
            return (
              <button
                key={day.date}
                type="button"
                disabled={!day.available}
                onClick={() => onSelectDate(day.date)}
                title={day.available ? `${day.availableCount} slots open` : day.reason || 'Unavailable'}
                className={`h-11 sm:h-12 rounded-xl flex flex-col items-center justify-center text-sm font-medium transition-all ${
                  isSelected
                    ? 'bg-[#123C3A] text-white font-bold shadow-sm'
                    : day.available
                    ? 'bg-[#F8FAF9] text-[#123C3A] hover:bg-[#B9E4D8]/60 border border-[#123C3A]/10'
                    : 'text-[#71817E]/40 bg-transparent cursor-not-allowed line-through'
                }`}
              >
                <span>{dayNum}</span>
                {day.available && !isSelected && (
                  <span className="h-1 w-1 rounded-full bg-[#1C7770] mt-0.5" />
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="mt-5 pt-4 border-t border-[#123C3A]/10 flex flex-wrap items-center gap-4 text-xs text-[#71817E]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#1C7770]" />
          Available date
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#123C3A]" />
          Selected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#D7DFDD]" />
          Unavailable / Past
        </span>
      </div>
    </div>
  );
};
