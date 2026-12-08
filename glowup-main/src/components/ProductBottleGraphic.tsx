import type { SkincareCategory } from '../utils/glowupUtils';

interface ProductBottleGraphicProps {
  category: SkincareCategory;
  size?: 'sm' | 'md' | 'lg';
}

const CATEGORY_BACKDROP: Record<SkincareCategory, string> = {
  Cleanser: 'bg-[#E4F0EF]',
  Toner: 'bg-[#E8EEF5]',
  Serum: 'bg-[#F7E8EC]',
  Moisturizer: 'bg-[#F6F2E1]',
  Sunscreen: 'bg-[#F9E9E0]',
};

export function ProductBottleGraphic({ category, size = 'md' }: ProductBottleGraphicProps) {
  const containerClass =
    size === 'sm'
      ? 'w-14 h-14 rounded-2xl'
      : size === 'lg'
        ? 'w-full h-40 rounded-t-[20px]'
        : 'w-12 h-12 rounded-2xl';

  const svgClass = size === 'lg' ? 'w-24 h-32' : size === 'sm' ? 'w-10 h-11' : 'w-9 h-10';

  return (
    <div
      className={`${containerClass} ${CATEGORY_BACKDROP[category]} flex items-center justify-center overflow-hidden shrink-0`}
      aria-hidden="true"
    >
      {category === 'Cleanser' && (
        <svg viewBox="0 0 80 104" className={svgClass} fill="none">
          <rect x="29" y="10" width="22" height="5" rx="2.5" fill="#C9A0A8" />
          <rect x="35" y="15" width="10" height="7" fill="#D9B7BE" />
          <rect x="27" y="21" width="26" height="8" rx="4" fill="#C9A0A8" />
          <rect x="19" y="28" width="42" height="66" rx="11" fill="#FFFFFF" />
          <rect x="20" y="29" width="40" height="64" rx="10" stroke="#F0E6E8" strokeWidth="1" />
          <text
            x="40"
            y="63"
            textAnchor="middle"
            fill="#B78B94"
            fontSize="9"
            fontFamily="Georgia, serif"
          >
            pure
          </text>
        </svg>
      )}

      {category === 'Toner' && (
        <svg viewBox="0 0 80 104" className={svgClass} fill="none">
          <rect x="32" y="11" width="16" height="12" rx="4" fill="#C8CEDB" />
          <rect x="23" y="24" width="34" height="68" rx="10" fill="#FFFFFF" />
          <rect x="24" y="25" width="32" height="66" rx="9" stroke="#E2E7F0" strokeWidth="1" />
          <text
            x="40"
            y="60"
            textAnchor="middle"
            fill="#8E96A8"
            fontSize="8.5"
            fontFamily="Georgia, serif"
          >
            mist
          </text>
        </svg>
      )}

      {category === 'Serum' && (
        <svg viewBox="0 0 80 104" className={svgClass} fill="none">
          <defs>
            <linearGradient id="serumPinkGrad" x1="40" y1="30" x2="40" y2="94" gradientUnits="userSpaceOnUse">
              <stop stopColor="#F5CFD7" />
              <stop offset="1" stopColor="#FBF1F3" />
            </linearGradient>
          </defs>
          <rect x="33" y="10" width="14" height="13" rx="6" fill="#5D484D" />
          <rect x="26" y="22" width="28" height="7" rx="3" fill="#B9929B" />
          <rect x="21" y="29" width="38" height="64" rx="12" fill="url(#serumPinkGrad)" />
          <rect x="22" y="30" width="36" height="62" rx="11" stroke="#EED6DC" strokeWidth="1" />
          <text
            x="40"
            y="63"
            textAnchor="middle"
            fill="#9C6F79"
            fontSize="9"
            fontFamily="Georgia, serif"
          >
            glow
          </text>
        </svg>
      )}

      {category === 'Moisturizer' && (
        <svg viewBox="0 0 80 104" className={svgClass} fill="none">
          <circle cx="40" cy="30" r="14" fill="#FFFFFF" opacity="0.7" />
          <rect x="13" y="42" width="54" height="10" rx="4" fill="#C79FA8" />
          <rect x="16" y="52" width="48" height="40" rx="12" fill="#FFFFFF" />
          <rect x="17" y="53" width="46" height="38" rx="11" stroke="#EFE8DA" strokeWidth="1" />
          <text
            x="40"
            y="75"
            textAnchor="middle"
            fill="#A5868D"
            fontSize="9"
            fontFamily="Georgia, serif"
          >
            dew
          </text>
        </svg>
      )}

      {category === 'Sunscreen' && (
        <svg viewBox="0 0 80 104" className={svgClass} fill="none">
          <circle cx="40" cy="24" r="13" fill="#FFFFFF" opacity="0.65" />
          <g transform="rotate(-3 40 56)">
            <rect x="21" y="20" width="38" height="66" rx="9" fill="#FFFFFF" />
            <rect x="22" y="21" width="36" height="64" rx="8" stroke="#F0E1D8" strokeWidth="1" />
            <rect x="25" y="84" width="30" height="7" rx="3" fill="#C79FA8" />
            <text
              x="40"
              y="55"
              textAnchor="middle"
              fill="#A8888F"
              fontSize="9"
              fontFamily="Georgia, serif"
            >
              sun
            </text>
          </g>
        </svg>
      )}
    </div>
  );
}
