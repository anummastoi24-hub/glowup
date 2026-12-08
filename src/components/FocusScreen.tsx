import { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { computeTaskStats, type TodoTask } from '../utils/taskUtils';
import {
  FOCUS_PRESETS,
  type FocusMode,
  formatTimerClock,
  getTimerProgress,
} from '../utils/timerUtils';

interface FocusScreenProps {
  tasks: TodoTask[];
}

const MODE_KEYS: FocusMode[] = ['focus', 'shortBreak', 'longBreak'];

export function FocusScreen({ tasks }: FocusScreenProps) {
  const [mode, setMode] = useState<FocusMode>('focus');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(FOCUS_PRESETS.focus.seconds);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(0);

  const totalSeconds = FOCUS_PRESETS[mode].seconds;
  const progress = getTimerProgress(remainingSeconds, totalSeconds);
  const stats = computeTaskStats(tasks);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (mode === 'focus') {
            setCompletedSessions((s) => s + 1);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning, mode]);

  const handleSelectMode = (nextMode: FocusMode) => {
    setIsRunning(false);
    setMode(nextMode);
    setRemainingSeconds(FOCUS_PRESETS[nextMode].seconds);
  };

  const handleReset = () => {
    setIsRunning(false);
    setRemainingSeconds(FOCUS_PRESETS[mode].seconds);
  };

  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Pomodoro Focus Timer */}
      <section
        aria-label="Focus timer"
        className="lg:col-span-7 bg-white rounded-[28px] p-6 sm:p-8 shadow-[0_12px_36px_-12px_rgba(255,84,112,0.12)] flex flex-col items-center text-center"
      >
        <div
          role="tablist"
          aria-label="Focus timer mode"
          className="inline-flex items-center gap-1 p-1 rounded-full bg-[#FDF7F8] border border-[#F2E7EC]"
        >
          {MODE_KEYS.map((key) => {
            const active = mode === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectMode(key)}
                className={`h-10 px-4 rounded-full text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#FF5470] text-white shadow-[0_6px_16px_-4px_rgba(255,84,112,0.45)]'
                    : 'text-[#6E6778] hover:text-[#1E1926]'
                }`}
              >
                {FOCUS_PRESETS[key].label}
              </button>
            );
          })}
        </div>

        <div className="relative my-8 w-52 h-52 flex items-center justify-center">
          <svg className="w-52 h-52 -rotate-90" viewBox="0 0 200 200" aria-hidden="true">
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#FFF0F3"
              strokeWidth="12"
            />
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#FF5470"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              data-testid="focus-clock"
              className="text-4xl font-bold text-[#1E1926] tabular-nums tracking-tight"
            >
              {formatTimerClock(remainingSeconds)}
            </span>
            <span className="mt-1 text-xs font-medium text-[#8E8896]">
              {isRunning ? 'In session' : 'Ready'}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setIsRunning((prev) => !prev)}
            className="h-12 px-7 rounded-full bg-[#FF5470] text-white text-sm font-semibold shadow-[0_10px_24px_-6px_rgba(255,84,112,0.48)] hover:bg-[#F23F5E] active:scale-[0.98] transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isRunning ? 'Pause' : 'Start'}</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset timer"
            className="h-12 px-5 rounded-full bg-[#FDF7F8] text-[#6E6778] hover:text-[#1E1926] hover:bg-[#FFF0F3] text-sm font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>

        <p className="mt-5 text-xs text-[#8E8896] tabular-nums">
          Completed focus sessions today: {completedSessions}
        </p>
      </section>

      {/* Productivity Breakdown */}
      <section
        aria-label="Task progress breakdown"
        className="lg:col-span-5 bg-white rounded-[28px] p-6 sm:p-7 shadow-[0_12px_36px_-12px_rgba(255,84,112,0.12)] space-y-5"
      >
        <div>
          <h2 className="text-base font-bold text-[#1E1926]">Task Progress</h2>
          <p className="mt-1 text-xs text-[#8E8896]">
            Overview across all your scheduled to-dos
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-[#6E6778]">Completion Rate</span>
            <span className="text-[#FF5470] tabular-nums">{stats.completionRate}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-[#FFF0F3] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#FF5470] transition-all duration-300"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
        </div>

        <div className="divide-y divide-[#F5ECEF] text-sm">
          <div className="py-3 flex items-center justify-between">
            <span className="text-[#6E6778]">Total Tasks</span>
            <span className="font-bold text-[#1E1926] tabular-nums">{stats.total}</span>
          </div>
          <div className="py-3 flex items-center justify-between">
            <span className="text-[#6E6778]">Completed</span>
            <span className="font-bold text-[#FF5470] tabular-nums">{stats.completed}</span>
          </div>
          <div className="py-3 flex items-center justify-between">
            <span className="text-[#6E6778]">Pending</span>
            <span className="font-bold text-[#1E1926] tabular-nums">{stats.pending}</span>
          </div>
          <div className="py-3 flex items-center justify-between">
            <span className="text-[#6E6778]">High Priority Pending</span>
            <span className="font-bold text-[#E0435F] tabular-nums">
              {stats.highPriorityPending}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
