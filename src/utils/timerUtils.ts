export type FocusMode = 'focus' | 'shortBreak' | 'longBreak';

export const FOCUS_PRESETS: Record<FocusMode, { label: string; seconds: number }> = {
  focus: { label: 'Focus 25m', seconds: 25 * 60 },
  shortBreak: { label: 'Break 5m', seconds: 5 * 60 },
  longBreak: { label: 'Rest 15m', seconds: 15 * 60 },
};

export function formatTimerClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getTimerProgress(remainingSeconds: number, totalSeconds: number): number {
  if (totalSeconds <= 0) return 0;
  const elapsed = Math.max(0, Math.min(totalSeconds, totalSeconds - remainingSeconds));
  return elapsed / totalSeconds;
}
