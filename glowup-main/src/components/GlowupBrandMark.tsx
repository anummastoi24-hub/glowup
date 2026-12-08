import { Sparkles } from 'lucide-react';

interface GlowupBrandMarkProps {
  compact?: boolean;
}

export function GlowupBrandMark({ compact = false }: GlowupBrandMarkProps) {
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <span
        aria-hidden="true"
        className={`${
          compact ? 'w-8 h-8 rounded-[10px]' : 'w-9 h-9 rounded-[11px]'
        } bg-[#D48698] text-white flex items-center justify-center shadow-[0_6px_16px_-4px_rgba(212,134,152,0.55)]`}
      >
        <Sparkles className={compact ? 'w-4 h-4' : 'w-[18px] h-[18px]'} />
      </span>
      <span
        className={`font-serif-display font-bold tracking-tight text-[#2D2226] ${
          compact ? 'text-lg' : 'text-[22px]'
        }`}
      >
        GlowUp
      </span>
    </span>
  );
}
