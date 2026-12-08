import { useState, type FormEvent } from 'react';
import { Droplets, Trash2 } from 'lucide-react';
import { formatFriendlyDay } from '../utils/dateUtils';
import {
  JOURNAL_MOODS,
  type JournalEntry,
  type JournalInput,
  type JournalMood,
  validateJournalInput,
} from '../utils/glowupUtils';
import { GlowupBrandMark } from './GlowupBrandMark';

interface JournalScreenProps {
  todayIso: string;
  entries: JournalEntry[];
  onCreateEntry: (input: JournalInput) => Promise<void>;
  onDeleteEntry: (entry: JournalEntry) => Promise<void>;
}

export function JournalScreen({
  todayIso,
  entries,
  onCreateEntry,
  onDeleteEntry,
}: JournalScreenProps) {
  const [mood, setMood] = useState<JournalMood>('Glowing');
  const [hydration, setHydration] = useState(4);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const result = validateJournalInput({ dateIso: todayIso, mood, hydration, note });
    if (!result.valid) {
      setError(result.errors.note || result.errors.dateIso || 'Please enter a reflection.');
      return;
    }

    setSaving(true);
    try {
      await onCreateEntry(result.sanitized);
      setNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save journal entry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-[32px] sm:text-4xl font-bold text-[#2D2226] tracking-tight leading-tight">
            Skin Journal
          </h1>
          <p className="mt-1 text-sm text-[#736168]">Track how your skin feels each day</p>
        </div>
        <div className="lg:hidden pt-1">
          <GlowupBrandMark compact />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Check-In Composer */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="lg:col-span-5 bg-white rounded-[24px] p-5 sm:p-6 border border-[#F4E7EA] shadow-[0_10px_28px_-14px_rgba(212,134,152,0.16)] space-y-4"
        >
          <h2 className="font-serif-display text-xl font-bold text-[#2D2226]">
            Today&apos;s Check-In
          </h2>

          <div>
            <span className="block text-xs font-semibold text-[#6F5C63] mb-2">Skin Feel</span>
            <div className="flex flex-wrap gap-2">
              {JOURNAL_MOODS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-pressed={mood === option}
                  onClick={() => setMood(option)}
                  className={`h-11 px-3.5 rounded-full text-xs font-semibold border transition-all whitespace-nowrap ${
                    mood === option
                      ? 'bg-[#D48698] text-white border-[#D48698]'
                      : 'bg-[#FDFBFC] text-[#6F5C63] border-[#ECE0E4]'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#6F5C63]">Hydration Level</span>
              <span className="text-xs font-semibold text-[#A8586D] tabular-nums">
                {hydration} / 5
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setHydration(level)}
                  aria-label={`Hydration level ${level}`}
                  className={`h-10 rounded-xl border flex items-center justify-center gap-1 text-xs font-semibold tabular-nums transition-all ${
                    hydration >= level
                      ? 'bg-[#F8EAEF] border-[#D48698] text-[#A8586D]'
                      : 'bg-[#FDFBFC] border-[#ECE0E4] text-[#736168]'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>{level}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="journal-note" className="block text-xs font-semibold text-[#6F5C63] mb-1.5">
              Notes
            </label>
            <textarea
              id="journal-note"
              rows={3}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="How did your skin respond to your routine today?"
              className="w-full rounded-2xl border border-[#ECE0E4] bg-[#FDFBFC] px-4 py-3 text-sm text-[#2D2226] placeholder:text-[#B9A7AE] focus:outline-none focus:border-[#D48698] resize-none"
            />
            {error && <p className="mt-1.5 text-xs text-[#B8526B]">{error}</p>}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full h-12 rounded-full bg-[#D48698] text-white font-semibold text-sm shadow-[0_10px_22px_-6px_rgba(212,134,152,0.5)] hover:bg-[#C67286] disabled:opacity-60 transition-all"
          >
            {saving ? 'Saving...' : 'Save Journal Entry'}
          </button>
        </form>

        {/* Entries List */}
        <section
          aria-label="Recent journal entries"
          className="lg:col-span-7 space-y-3.5"
        >
          {entries.length === 0 ? (
            <div className="bg-white rounded-[24px] border border-[#F4E7EA] p-8 text-center">
              <p className="text-sm text-[#736168]">
                No journal notes yet. Write your first skin check-in.
              </p>
            </div>
          ) : (
            entries.map((entry) => (
              <article
                key={entry.id}
                className="bg-white rounded-[22px] border border-[#F4E7EA] p-5 shadow-[0_8px_24px_-14px_rgba(212,134,152,0.14)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.12em] text-[#A8586D] uppercase">
                      {formatFriendlyDay(entry.dateIso, todayIso)} · {entry.mood} ·{' '}
                      <span className="tabular-nums">{entry.hydration}/5 hydration</span>
                    </p>
                    <p className="mt-2 text-sm text-[#2D2226] leading-relaxed">{entry.note}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => void onDeleteEntry(entry)}
                    aria-label={`Delete entry from ${entry.dateIso}`}
                    className="w-11 h-11 rounded-full flex items-center justify-center text-[#8E7C82] hover:text-[#A8586D] hover:bg-[#FDF0F3] shrink-0 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
