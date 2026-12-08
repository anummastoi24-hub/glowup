import { Check, Heart, Moon, Plus, Sun, Trash2 } from 'lucide-react';
import {
  computeRoutineProgress,
  type RoutineStep,
  type RoutineTime,
  sortRoutineSteps,
} from '../utils/glowupUtils';
import { GlowupBrandMark } from './GlowupBrandMark';
import { ProductBottleGraphic } from './ProductBottleGraphic';

interface RoutineScreenProps {
  routineTime: RoutineTime;
  onChangeTime: (time: RoutineTime) => void;
  steps: RoutineStep[];
  onToggleStep: (step: RoutineStep) => void;
  onDeleteStep: (step: RoutineStep) => void;
  onOpenAddStep: () => void;
}

export function RoutineScreen({
  routineTime,
  onChangeTime,
  steps,
  onToggleStep,
  onDeleteStep,
  onOpenAddStep,
}: RoutineScreenProps) {
  const scopedSteps = sortRoutineSteps(steps.filter((s) => s.timeOfDay === routineTime));
  const progress = computeRoutineProgress(steps, routineTime);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-[24px] sm:text-4xl font-bold text-[#2D2226] tracking-tight leading-tight">
            My Skincare Routine
          </h1>
          <p className="mt-1 text-sm text-[#736168]">Small steps, beautiful results</p>
        </div>
        <div className="lg:hidden pt-1">
          <GlowupBrandMark compact />
        </div>
      </div>

      {/* Morning / Night Segmented Switch */}
      <div
        role="tablist"
        aria-label="Routine time of day"
        className="grid grid-cols-2 p-1.5 rounded-[20px] bg-[#F5EAEE] w-full"
      >
        <button
          type="button"
          role="tab"
          aria-selected={routineTime === 'morning'}
          onClick={() => onChangeTime('morning')}
          className={`h-11 rounded-[15px] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
            routineTime === 'morning'
              ? 'bg-white text-[#A8586D] shadow-sm'
              : 'text-[#736168] hover:text-[#2D2226]'
          }`}
        >
          <Sun className="w-4 h-4" />
          <span>Morning</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={routineTime === 'night'}
          onClick={() => onChangeTime('night')}
          className={`h-11 rounded-[15px] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all ${
            routineTime === 'night'
              ? 'bg-white text-[#A8586D] shadow-sm'
              : 'text-[#736168] hover:text-[#2D2226]'
          }`}
        >
          <Moon className="w-4 h-4" />
          <span>Night</span>
        </button>
      </div>

      {/* Routine Progress Summary Card */}
      <section className="bg-white rounded-[24px] p-5 border border-[#F4E7EA] shadow-[0_10px_30px_-14px_rgba(212,134,152,0.16)]">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-[#736168]">
            {routineTime === 'morning' ? 'Morning glow' : 'Night glow'}
          </p>
          <p className="text-sm font-bold text-[#A8586D] tabular-nums">
            {progress.completed} of {progress.total} steps
          </p>
        </div>

        <div className="mt-3 h-2 rounded-full bg-[#EFE5E8] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#D48698] transition-all duration-300"
            style={{ width: `${progress.percent}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-xs text-[#736168]">
            {progress.remaining === 0 && progress.total > 0
              ? 'All gentle steps finished for today'
              : `${progress.remaining} gentle ${progress.remaining === 1 ? 'step' : 'steps'} left for today`}
          </p>
          <button
            type="button"
            onClick={onOpenAddStep}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#A8586D] hover:text-[#A95F73] py-1 px-2 whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add step</span>
          </button>
        </div>
      </section>

      {/* Step Cards */}
      {scopedSteps.length === 0 ? (
        <div className="bg-white rounded-[24px] border border-[#F4E7EA] p-8 text-center">
          <p className="text-sm text-[#736168]">
            No {routineTime} steps yet. Add your first step to begin.
          </p>
          <button
            type="button"
            onClick={onOpenAddStep}
            className="mt-3 h-11 px-5 rounded-full bg-[#D48698] text-white text-xs font-semibold hover:bg-[#C67286]"
          >
            + Add {routineTime} step
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {scopedSteps.map((step, index) => (
            <div
              key={step.id}
              className="group bg-white rounded-[22px] border border-[#F4E7EA] px-3 py-3 sm:px-4 sm:py-3.5 shadow-[0_8px_24px_-14px_rgba(212,134,152,0.14)] flex items-center gap-2 sm:gap-3"
            >
              <button
                type="button"
                onClick={() => onToggleStep(step)}
                aria-label={
                  step.completed
                    ? `Mark step ${index + 1} "${step.title}" incomplete`
                    : `Complete step ${index + 1} "${step.title}"`
                }
                aria-pressed={step.completed}
                className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center rounded-full"
              >
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
                    step.completed
                      ? 'bg-[#D48698] text-white'
                      : 'bg-[#F3ECEE] text-[#736168] hover:bg-[#F8EAEF]'
                  }`}
                >
                  {step.completed ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : index + 1}
                </span>
              </button>

              <ProductBottleGraphic category={step.category} size="sm" />

              <div className="min-w-0 flex-1">
                <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.06em] sm:tracking-[0.1em] text-[#A8586D] uppercase">
                  Step {index + 1} · {step.category}
                </p>
                <p
                  className={`mt-0.5 text-[14px] sm:text-[15px] font-bold leading-snug ${
                    step.completed ? 'text-[#736168]' : 'text-[#2D2226]'
                  }`}
                >
                  {step.title}
                </p>
                {step.note && (
                  <p className="mt-0.5 text-xs text-[#736168] truncate">{step.note}</p>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onDeleteStep(step)}
                  aria-label={`Delete step "${step.title}"`}
                  className="w-11 h-11 rounded-full flex items-center justify-center text-[#8E7C82] hover:text-[#A8586D] hover:bg-[#FDF0F3] sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => onToggleStep(step)}
                  aria-label={`Toggle "${step.title}"`}
                  className="w-11 h-11 flex items-center justify-center rounded-xl"
                >
                  <span
                    className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                      step.completed
                        ? 'bg-[#D48698] text-white'
                        : 'border-[1.75px] border-[#DECED3] bg-white hover:border-[#D48698]'
                    }`}
                  >
                    {step.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="pt-2 pb-1 flex items-center justify-center gap-2 text-xs text-[#736168]">
        <Heart className="w-3.5 h-3.5 text-[#D48698]" />
        <span>Consistency is your skin&apos;s best friend.</span>
      </p>
    </div>
  );
}
