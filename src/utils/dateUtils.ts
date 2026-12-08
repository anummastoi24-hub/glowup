export interface CalendarDay {
  iso: string;
  dayShort: string;
  dayNum: number;
  isToday: boolean;
}

const SHORT_DAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function formatIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function addDays(iso: string, days: number): string {
  const dt = parseIsoDate(iso);
  dt.setDate(dt.getDate() + days);
  return formatIsoDate(dt);
}

export function getWeekDays(anchorIso: string, todayIso: string): CalendarDay[] {
  const anchor = parseIsoDate(anchorIso);
  const startOfWeek = new Date(anchor);
  startOfWeek.setDate(anchor.getDate() - anchor.getDay());

  const result: CalendarDay[] = [];
  for (let i = 0; i < 7; i++) {
    const current = new Date(startOfWeek);
    current.setDate(startOfWeek.getDate() + i);
    const iso = formatIsoDate(current);
    result.push({
      iso,
      dayShort: SHORT_DAYS[current.getDay()],
      dayNum: current.getDate(),
      isToday: iso === todayIso,
    });
  }
  return result;
}

export function formatMonthYear(iso: string): string {
  const dt = parseIsoDate(iso);
  return `${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;
}

export function formatFriendlyDay(iso: string, todayIso: string): string {
  if (iso === todayIso) return 'Today';
  if (iso === addDays(todayIso, 1)) return 'Tomorrow';
  const dt = parseIsoDate(iso);
  return `${SHORT_DAYS[dt.getDay()]}, ${MONTH_NAMES[dt.getMonth()].slice(0, 3)} ${dt.getDate()}`;
}

export function shiftMonth(iso: string, deltaMonths: number): string {
  const dt = parseIsoDate(iso);
  const targetDay = dt.getDate();
  const shifted = new Date(dt.getFullYear(), dt.getMonth() + deltaMonths, 1);
  const daysInTargetMonth = new Date(shifted.getFullYear(), shifted.getMonth() + 1, 0).getDate();
  shifted.setDate(Math.min(targetDay, daysInTargetMonth));
  return formatIsoDate(shifted);
}
