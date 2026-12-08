import { ChevronRight, Moon, Plus, Sparkles, Sun } from 'lucide-react';
import {
  computeRoutineProgress,
  formatBannerDate,
  getFirstName,
  GLOW_NOTES,
  type RoutineStep,
  type RoutineTime,
  type SkincareProduct,
} from '../utils/glowupUtils';
import { ProductBottleGraphic } from './ProductBottleGraphic';

interface GlowHomeScreenProps {
  displayName: string;
  steps: RoutineStep[];
  products: SkincareProduct[];
  glowNoteIndex: number;
  onNextGlowNote: () => void;
  onNavigateRoutine: (time?: RoutineTime) => void;
  onNavigateProducts: () => void;
  onOpenAddProduct: () => void;
  onLoadStarter?: () => void;
  isLoadingData: boolean;
}

export function GlowHomeScreen({
  displayName,
  steps,
  products,
  glowNoteIndex,
  onNextGlowNote,
  onNavigateRoutine,
  onNavigateProducts,
  onOpenAddProduct,
  onLoadStarter,
  isLoadingData,
}: GlowHomeScreenProps) {
  const morningProgress = computeRoutineProgress(steps, 'morning');
  const nightProgress = computeRoutineProgress(steps, 'night');
  const primaryProgress =
    morningProgress.total > 0 ? morningProgress : computeRoutineProgress(steps);

  const firstName = getFirstName(displayName);
  const greetingName = displayName === 'Anila Balouch' ? 'Beautiful' : firstName;
  const recentProducts = products.slice(0, 2);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - primaryProgress.percent / 100);

  return (
    <div className="space-y-7">
      {/* Greeting */}
      <section>
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#A8586D] uppercase">
          {formatBannerDate()}
        </p>
        <h1 className="mt-1.5 font-serif-display text-[32px] sm:text-4xl font-bold text-[#2D2226] leading-tight tracking-tight">
          Hello, {greetingName}!
        </h1>
        <p className="mt-1 text-sm text-[#736168]">Your skin deserves a little love today.</p>
      </section>

      {/* Starter Prompt if brand new Firebase account is empty */}
      {!isLoadingData && steps.length === 0 && products.length === 0 && onLoadStarter && (
        <section className="bg-white rounded-[24px] p-5 border border-[#F1DCE2] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_10px_28px_-14px_rgba(212,134,152,0.16)]">
          <div>
            <p className="font-serif-display text-lg font-bold text-[#2D2226]">
              Start your GlowUp shelf
            </p>
            <p className="text-xs text-[#736168] mt-0.5">
              Load our 5-step starter skincare routine and 4 essential products in one tap.
            </p>
          </div>
          <button
            type="button"
            onClick={onLoadStarter}
            className="h-11 px-5 rounded-full bg-[#D48698] text-white text-xs font-semibold hover:bg-[#C67286] whitespace-nowrap shrink-0"
          >
            Load Starter Routine
          </button>
        </section>
      )}

      {/* Daily Progress Card */}
      <section
        aria-label="Daily progress"
        className="bg-white rounded-[26px] p-6 border border-[#F4E7EA] shadow-[0_14px_38px_-16px_rgba(212,134,152,0.22)] flex items-center justify-between gap-4"
      >
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[#A8586D] uppercase">
            Daily Progress
          </p>
          <h2 className="mt-1.5 font-serif-display text-2xl font-bold text-[#2D2226] tracking-tight">
            {primaryProgress.percent === 100 && primaryProgress.total > 0
              ? 'Routine complete!'
              : "You're glowing!"}
          </h2>
          <p className="mt-1 text-sm text-[#736168] tabular-nums">
            {primaryProgress.completed} of {primaryProgress.total} steps completed
          </p>
          <button
            type="button"
            onClick={() => onNavigateRoutine('morning')}
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#A8586D] hover:text-[#A95F73] py-1"
          >
            <span>Continue routine</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
          <svg className="w-24 h-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
            <circle cx="48" cy="48" r={radius} fill="none" stroke="#EFE5E8" strokeWidth="8" />
            <circle
              cx="48"
              cy="48"
              r={radius}
              fill="none"
              stroke="#D48698"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-300"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-serif-display text-xl font-bold text-[#2D2226] tabular-nums leading-none">
              {primaryProgress.percent}%
            </span>
            <span className="mt-0.5 text-[10px] text-[#736168]">complete</span>
          </div>
        </div>
      </section>

      {/* Today's Plan: Morning & Night Cards */}
      <section aria-label="Your routines" className="space-y-3.5">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#A8586D] uppercase">
              Today&apos;s Plan
            </p>
            <h2 className="mt-0.5 font-serif-display text-2xl font-bold text-[#2D2226]">
              Your routines
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigateRoutine('morning')}
            className="text-xs font-semibold text-[#A8586D] hover:text-[#A95F73] py-1.5 px-2"
          >
            See all
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
          <button
            type="button"
            onClick={() => onNavigateRoutine('morning')}
            className="text-left rounded-[22px] bg-[#FDF8EE] border border-[#F6EBD8] p-4 sm:p-5 hover:border-[#EED8B8] transition-colors shadow-[0_8px_24px_-14px_rgba(195,155,95,0.16)]"
          >
            <span className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-[#D48698] shadow-xs">
              <Sun className="w-5 h-5" />
            </span>
            <p className="mt-4 text-base font-bold text-[#2D2226]">Morning</p>
            <p className="mt-0.5 text-xs text-[#736168] tabular-nums">
              {morningProgress.completed} of {morningProgress.total} complete
            </p>
            <div className="mt-4 h-1.5 rounded-full bg-[#EFE6D8] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D48698] transition-all duration-300"
                style={{ width: `${morningProgress.percent}%` }}
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateRoutine('night')}
            className="text-left rounded-[22px] bg-[#F6F2FA] border border-[#EAE2F2] p-4 sm:p-5 hover:border-[#D9CCE8] transition-colors shadow-[0_8px_24px_-14px_rgba(148,124,180,0.16)]"
          >
            <span className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-[#8E7B9C] shadow-xs">
              <Moon className="w-5 h-5" />
            </span>
            <p className="mt-4 text-base font-bold text-[#2D2226]">Night</p>
            <p className="mt-0.5 text-xs text-[#736168] tabular-nums">
              {nightProgress.completed === 0
                ? 'Starts at 8:00 PM'
                : `${nightProgress.completed} of ${nightProgress.total} complete`}
            </p>
            <div className="mt-4 h-1.5 rounded-full bg-[#E6DFF0] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#D48698] transition-all duration-300"
                style={{ width: `${Math.max(nightProgress.percent, 4)}%` }}
              />
            </div>
          </button>
        </div>
      </section>

      {/* Glow Note Tip */}
      <section aria-label="Glow note">
        <button
          type="button"
          onClick={onNextGlowNote}
          className="w-full text-left bg-white rounded-[22px] border border-[#F1DCE2] p-4 sm:p-5 flex items-center gap-3.5 hover:border-[#E2BFC9] transition-colors"
        >
          <span className="w-10 h-10 rounded-full bg-[#F8EAEF] text-[#D48698] flex items-center justify-center shrink-0">
            <Sparkles className="w-4 h-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#A8586D] uppercase">
              Glow Note
            </p>
            <p className="mt-0.5 text-sm text-[#4C3B41] leading-snug">
              {GLOW_NOTES[glowNoteIndex % GLOW_NOTES.length]}
            </p>
          </div>
        </button>
      </section>

      {/* Your Shelf: Recently Added */}
      <section aria-label="Recently added products" className="space-y-3.5">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-[#A8586D] uppercase">
              Your Shelf
            </p>
            <h2 className="mt-0.5 font-serif-display text-2xl font-bold text-[#2D2226]">
              Recently added
            </h2>
          </div>
          <button
            type="button"
            onClick={onNavigateProducts}
            className="text-xs font-semibold text-[#A8586D] hover:text-[#A95F73] py-1.5 px-2"
          >
            View all
          </button>
        </div>

        {recentProducts.length === 0 ? (
          <div className="bg-white rounded-[22px] border border-[#F4E7EA] p-5 text-center">
            <p className="text-sm text-[#736168]">No products on your shelf yet.</p>
            <button
              type="button"
              onClick={onOpenAddProduct}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#A8586D] py-1.5 px-3"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add your first product</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {recentProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={onNavigateProducts}
                className="bg-white rounded-[20px] border border-[#F4E7EA] p-3.5 flex items-center gap-3 text-left hover:border-[#E4C2CC] transition-colors shadow-[0_8px_22px_-14px_rgba(212,134,152,0.16)]"
              >
                <ProductBottleGraphic category={product.category} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#2D2226] truncate">{product.name}</p>
                  <p className="text-xs text-[#736168] truncate">{product.brand}</p>
                </div>
              </button>
            ))}
          </div>
        )}

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onOpenAddProduct}
            className="h-11 px-5 rounded-full bg-[#D48698] text-white text-xs font-semibold shadow-[0_10px_22px_-6px_rgba(212,134,152,0.55)] hover:bg-[#C67286] active:scale-[0.98] transition-all inline-flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Add product</span>
          </button>
        </div>
      </section>
    </div>
  );
}
