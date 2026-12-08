import { ChevronLeft, ChevronRight } from 'lucide-react';
import { formatMonthYear, getWeekDays, shiftMonth } from '../utils/dateUtils';

interface WeekCalendarCardProps {
  selectedDateIso: string;
  todayIso: string;
  onSelectDate: (iso: string) => void;
  taskCountByDate: Record<string, number>;
}

export function WeekCalendarCard({
  selectedDateIso,
  todayIso,
  onSelectDate,
  taskCountByDate,
}: WeekCalendarCardProps) {
  const days = getWeekDays(selectedDateIso, todayIso);
  const monthLabel = formatMonthYear(selectedDateIso);

  return (
    <section
      aria-label="Weekly calendar"
      className="bg-white rounded-[24px] px-4 py-5 sm:px-6 shadow-[0_12px_34px_-12px_rgba(255,84,112,0.1)]"
    >
      <div className="flex items-center justify-between mb-4">
        <button
          type="button"
          onClick={() => onSelectDate(shiftMonth(selectedDateIso, -1))}
          aria-label="Previous month"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#8E8896] hover:text-[#1E1926] hover:bg-[#FDF7F8] transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2">
          <h2 className="text-[15px] font-bold text-[#1E1926] tracking-tight">{monthLabel}</h2>
          {selectedDateIso !== todayIso && (
            <button
              type="button"
              onClick={() => onSelectDate(todayIso)}
              className="text-xs font-semibold text-[#FF5470] hover:text-[#E03D5A] px-1.5 py-1 transition-colors"
            >
              Today
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelectDate(shiftMonth(selectedDateIso, 1))}
          aria-label="Next month"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#8E8896] hover:text-[#1E1926] hover:bg-[#FDF7F8] transition-colors"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {days.map((day) => {
          const isSelected = day.iso === selectedDateIso;
          const hasTasks = (taskCountByDate[day.iso] || 0) > 0;

          return (
            <div key={day.iso} className="flex flex-col items-center">
              <span className="text-[12px] font-medium text-[#A49CA9] mb-2">{day.dayShort}</span>
              <button
                type="button"
                onClick={() => onSelectDate(day.iso)}
                aria-label={`Select ${day.dayShort} ${day.dayNum}`}
                aria-pressed={isSelected}
                className={`relative w-[44px] h-[56px] rounded-full flex flex-col items-center justify-center text-sm font-semibold tabular-nums transition-all duration-150 ${
                  isSelected
                    ? 'bg-[#FF5470] text-white shadow-[0_8px_20px_-4px_rgba(255,84,112,0.5)]'
                    : 'text-[#1E1926] hover:bg-[#FFF0F3]'
                }`}
              >
                <span className="leading-none">{day.dayNum}</span>
                {hasTasks && (
                  <span
                    aria-hidden="true"
                    className={`mt-1.5 w-1.5 h-1.5 rounded-full ${
                      isSelected ? 'bg-white/90' : 'bg-[#FF5470]'
                    }`}
                  />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
