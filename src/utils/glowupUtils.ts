import { addDays } from './dateUtils';

export type SkincareCategory = 'Cleanser' | 'Toner' | 'Serum' | 'Moisturizer' | 'Sunscreen';
export type RoutineTime = 'morning' | 'night';
export type SkinType = 'Normal' | 'Dry' | 'Oily' | 'Combination' | 'Sensitive';
export type JournalMood = 'Glowing' | 'Hydrated' | 'Balanced' | 'Sensitive' | 'Dry';

export const SKINCARE_CATEGORIES: SkincareCategory[] = [
  'Cleanser',
  'Toner',
  'Serum',
  'Moisturizer',
  'Sunscreen',
];

export const SKIN_TYPES: SkinType[] = ['Normal', 'Dry', 'Oily', 'Combination', 'Sensitive'];

export const JOURNAL_MOODS: JournalMood[] = [
  'Glowing',
  'Hydrated',
  'Balanced',
  'Sensitive',
  'Dry',
];

export interface RoutineStep {
  id: string;
  ownerId: string;
  timeOfDay: RoutineTime;
  stepOrder: number;
  category: SkincareCategory;
  title: string;
  note: string;
  completed: boolean;
}

export interface SkincareProduct {
  id: string;
  ownerId: string;
  name: string;
  brand: string;
  category: SkincareCategory;
  addedToRoutine: boolean;
}

export interface JournalEntry {
  id: string;
  ownerId: string;
  dateIso: string;
  mood: JournalMood;
  hydration: number;
  note: string;
}

export interface RoutineStepInput {
  timeOfDay: RoutineTime;
  category: SkincareCategory;
  title: string;
  note: string;
}

export interface ProductInput {
  name: string;
  brand: string;
  category: SkincareCategory;
  addedToRoutine: boolean;
}

export interface JournalInput {
  dateIso: string;
  mood: JournalMood;
  hydration: number;
  note: string;
}

export const GLOWUP_LIMITS = {
  TITLE_MAX: 140,
  BRAND_MAX: 80,
  NOTE_MAX: 240,
  JOURNAL_NOTE_MAX: 500,
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
};

export const GLOW_NOTES: string[] = [
  'Apply serum to slightly damp skin to help lock in hydration.',
  'Use a two-finger amount of SPF 50+ every morning, even indoors.',
  'Massage cleanser gently for 60 seconds before rinsing with lukewarm water.',
  'Layer lighter water-based toners before richer barrier creams.',
];

export function createGlowupId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${rand}`;
}

export function validateRoutineStepInput(input: RoutineStepInput): {
  valid: boolean;
  errors: Partial<Record<keyof RoutineStepInput, string>>;
  sanitized: RoutineStepInput;
} {
  const title = input.title.trim();
  const note = input.note.trim();
  const errors: Partial<Record<keyof RoutineStepInput, string>> = {};

  if (!title) {
    errors.title = 'Enter a step or product name.';
  } else if (title.length > GLOWUP_LIMITS.TITLE_MAX) {
    errors.title = `Step name must be ${GLOWUP_LIMITS.TITLE_MAX} characters or less.`;
  }

  if (note.length > GLOWUP_LIMITS.NOTE_MAX) {
    errors.note = `Note must be ${GLOWUP_LIMITS.NOTE_MAX} characters or less.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      timeOfDay: input.timeOfDay === 'night' ? 'night' : 'morning',
      category: SKINCARE_CATEGORIES.includes(input.category) ? input.category : 'Cleanser',
      title: title.slice(0, GLOWUP_LIMITS.TITLE_MAX),
      note: note.slice(0, GLOWUP_LIMITS.NOTE_MAX),
    },
  };
}

export function validateProductInput(input: ProductInput): {
  valid: boolean;
  errors: Partial<Record<keyof ProductInput, string>>;
  sanitized: ProductInput;
} {
  const name = input.name.trim();
  const brand = input.brand.trim();
  const errors: Partial<Record<keyof ProductInput, string>> = {};

  if (!name) {
    errors.name = 'Enter a product name.';
  } else if (name.length > GLOWUP_LIMITS.TITLE_MAX) {
    errors.name = `Product name must be ${GLOWUP_LIMITS.TITLE_MAX} characters or less.`;
  }

  if (!brand) {
    errors.brand = 'Enter the brand name.';
  } else if (brand.length > GLOWUP_LIMITS.BRAND_MAX) {
    errors.brand = `Brand must be ${GLOWUP_LIMITS.BRAND_MAX} characters or less.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      name: name.slice(0, GLOWUP_LIMITS.TITLE_MAX),
      brand: brand.slice(0, GLOWUP_LIMITS.BRAND_MAX),
      category: SKINCARE_CATEGORIES.includes(input.category) ? input.category : 'Serum',
      addedToRoutine: Boolean(input.addedToRoutine),
    },
  };
}

export function validateJournalInput(input: JournalInput): {
  valid: boolean;
  errors: Partial<Record<keyof JournalInput, string>>;
  sanitized: JournalInput;
} {
  const note = input.note.trim();
  const dateIso = input.dateIso.trim();
  const hydration = Math.min(5, Math.max(1, Math.round(input.hydration || 3)));
  const errors: Partial<Record<keyof JournalInput, string>> = {};

  if (!note) {
    errors.note = 'Write a short note on how your skin feels today.';
  } else if (note.length > GLOWUP_LIMITS.JOURNAL_NOTE_MAX) {
    errors.note = `Journal note must be ${GLOWUP_LIMITS.JOURNAL_NOTE_MAX} characters or less.`;
  }

  if (!GLOWUP_LIMITS.DATE_PATTERN.test(dateIso)) {
    errors.dateIso = 'Select a valid date.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      dateIso,
      mood: JOURNAL_MOODS.includes(input.mood) ? input.mood : 'Glowing',
      hydration,
      note: note.slice(0, GLOWUP_LIMITS.JOURNAL_NOTE_MAX),
    },
  };
}

export interface RoutineProgress {
  completed: number;
  total: number;
  remaining: number;
  percent: number;
}

export function computeRoutineProgress(
  steps: RoutineStep[],
  timeOfDay?: RoutineTime,
): RoutineProgress {
  const scoped = timeOfDay ? steps.filter((s) => s.timeOfDay === timeOfDay) : steps;
  const total = scoped.length;
  const completed = scoped.filter((s) => s.completed).length;
  const remaining = Math.max(0, total - completed);
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, remaining, percent };
}

export function sortRoutineSteps(steps: RoutineStep[]): RoutineStep[] {
  return [...steps].sort((a, b) => a.stepOrder - b.stepOrder);
}

export function filterProductsByCategory(
  products: SkincareProduct[],
  category: 'All' | SkincareCategory,
): SkincareProduct[] {
  if (category === 'All') return products;
  return products.filter((p) => p.category === category);
}

export function formatBannerDate(date: Date = new Date()): string {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' }).toUpperCase();
  const day = date.getDate();
  const month = date.toLocaleDateString('en-US', { month: 'long' }).toUpperCase();
  return `${weekday}, ${day} ${month}`;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function getFirstName(name: string): string {
  const first = name.trim().split(/\s+/)[0];
  return first || 'Beautiful';
}

export function generateDemoRoutineSteps(): RoutineStep[] {
  return [
    {
      id: 'demo_step_m1',
      ownerId: 'demo_user',
      timeOfDay: 'morning',
      stepOrder: 1,
      category: 'Cleanser',
      title: 'Hydrating Facial Cleanser',
      note: 'Apply gently',
      completed: true,
    },
    {
      id: 'demo_step_m2',
      ownerId: 'demo_user',
      timeOfDay: 'morning',
      stepOrder: 2,
      category: 'Toner',
      title: 'Supple Preparation Toner',
      note: 'Apply gently',
      completed: true,
    },
    {
      id: 'demo_step_m3',
      ownerId: 'demo_user',
      timeOfDay: 'morning',
      stepOrder: 3,
      category: 'Serum',
      title: 'Niacinamide 10% + Zinc 1%',
      note: 'Apply gently',
      completed: true,
    },
    {
      id: 'demo_step_m4',
      ownerId: 'demo_user',
      timeOfDay: 'morning',
      stepOrder: 4,
      category: 'Moisturizer',
      title: 'Ultra Facial Cream',
      note: 'Apply gently',
      completed: false,
    },
    {
      id: 'demo_step_m5',
      ownerId: 'demo_user',
      timeOfDay: 'morning',
      stepOrder: 5,
      category: 'Sunscreen',
      title: 'Anthelios SPF 50+',
      note: 'Two-finger amount',
      completed: false,
    },
    {
      id: 'demo_step_n1',
      ownerId: 'demo_user',
      timeOfDay: 'night',
      stepOrder: 1,
      category: 'Cleanser',
      title: 'Hydrating Facial Cleanser',
      note: '60-second evening cleanse',
      completed: false,
    },
    {
      id: 'demo_step_n2',
      ownerId: 'demo_user',
      timeOfDay: 'night',
      stepOrder: 2,
      category: 'Toner',
      title: 'Supple Preparation Toner',
      note: 'Pat softly into skin',
      completed: false,
    },
    {
      id: 'demo_step_n3',
      ownerId: 'demo_user',
      timeOfDay: 'night',
      stepOrder: 3,
      category: 'Serum',
      title: 'Niacinamide 10% + Zinc 1%',
      note: '2–3 drops on damp skin',
      completed: false,
    },
    {
      id: 'demo_step_n4',
      ownerId: 'demo_user',
      timeOfDay: 'night',
      stepOrder: 4,
      category: 'Moisturizer',
      title: 'Ultra Facial Cream',
      note: 'Seal moisture overnight',
      completed: false,
    },
  ];
}

export function generateDemoProducts(): SkincareProduct[] {
  return [
    {
      id: 'demo_prod_1',
      ownerId: 'demo_user',
      name: 'Hydrating Facial Cleanser',
      brand: 'CeraVe',
      category: 'Cleanser',
      addedToRoutine: true,
    },
    {
      id: 'demo_prod_2',
      ownerId: 'demo_user',
      name: 'Niacinamide 10% + Zinc',
      brand: 'The Ordinary',
      category: 'Serum',
      addedToRoutine: true,
    },
    {
      id: 'demo_prod_3',
      ownerId: 'demo_user',
      name: 'Ultra Facial Cream',
      brand: "Kiehl's",
      category: 'Moisturizer',
      addedToRoutine: true,
    },
    {
      id: 'demo_prod_4',
      ownerId: 'demo_user',
      name: 'Anthelios UVmune SPF 50+',
      brand: 'La Roche-Posay',
      category: 'Sunscreen',
      addedToRoutine: true,
    },
  ];
}

export function generateDemoJournalEntries(todayIso: string): JournalEntry[] {
  const yesterdayIso = addDays(todayIso, -1);
  return [
    {
      id: 'demo_journal_1',
      ownerId: 'demo_user',
      dateIso: todayIso,
      mood: 'Glowing',
      hydration: 4,
      note: 'Skin felt calm and dewy after layering toner before niacinamide serum.',
    },
    {
      id: 'demo_journal_2',
      ownerId: 'demo_user',
      dateIso: yesterdayIso,
      mood: 'Hydrated',
      hydration: 5,
      note: 'Extra barrier cream overnight made morning texture noticeably smoother.',
    },
  ];
}
