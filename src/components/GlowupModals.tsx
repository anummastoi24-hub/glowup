import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  type ProductInput,
  type RoutineStepInput,
  type RoutineTime,
  SKINCARE_CATEGORIES,
  type SkincareCategory,
  validateProductInput,
  validateRoutineStepInput,
} from '../utils/glowupUtils';

interface AddProductModalProps {
  onClose: () => void;
  onSave: (input: ProductInput) => Promise<void>;
}

export function AddProductModal({ onClose, onSave }: AddProductModalProps) {
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<SkincareCategory>('Serum');
  const [addedToRoutine, setAddedToRoutine] = useState(true);
  const [errors, setErrors] = useState<Partial<Record<keyof ProductInput, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const result = validateProductInput({ name, brand, category, addedToRoutine });
    setErrors(result.errors);
    if (!result.valid) return;

    setSaving(true);
    try {
      await onSave(result.sanitized);
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-product-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2D2226]/30 backdrop-blur-[2px] p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md bg-[#FDF8F8] rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product form"
            className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-[#2D2226] border border-[#F2E4E8] hover:bg-[#F8EAEF] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <h2 id="add-product-title" className="font-serif-display text-xl font-bold text-[#2D2226]">
            Add New Product
          </h2>
          <div className="w-11" aria-hidden="true" />
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-[24px] p-5 space-y-4 border border-[#F4E7EA] shadow-[0_10px_28px_-12px_rgba(212,134,152,0.18)]"
        >
          {submitError && (
            <div role="alert" className="rounded-xl bg-[#FDF0F3] border border-[#D48698]/40 px-3.5 py-2.5 text-xs text-[#9C485B]">
              {submitError}
            </div>
          )}

          <div>
            <label htmlFor="prod-name" className="block text-xs font-semibold text-[#6F5C63] mb-1.5">
              Product Name
            </label>
            <input
              id="prod-name"
              type="text"
              autoFocus
              maxLength={140}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Niacinamide 10% + Zinc"
              className="w-full h-12 rounded-2xl border border-[#ECE0E4] bg-[#FDFBFC] px-4 text-sm text-[#2D2226] placeholder:text-[#B9A7AE] focus:outline-none focus:border-[#D48698]"
            />
            {errors.name && <p className="mt-1.5 text-xs text-[#B8526B]">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="prod-brand" className="block text-xs font-semibold text-[#6F5C63] mb-1.5">
              Brand
            </label>
            <input
              id="prod-brand"
              type="text"
              maxLength={80}
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. The Ordinary"
              className="w-full h-12 rounded-2xl border border-[#ECE0E4] bg-[#FDFBFC] px-4 text-sm text-[#2D2226] placeholder:text-[#B9A7AE] focus:outline-none focus:border-[#D48698]"
            />
            {errors.brand && <p className="mt-1.5 text-xs text-[#B8526B]">{errors.brand}</p>}
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#6F5C63] mb-1.5">Category</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Product category">
              {SKINCARE_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setCategory(cat)}
                    className={`h-10 px-4 rounded-full text-xs font-semibold transition-all border ${
                      active
                        ? 'bg-[#D48698] text-white border-[#D48698]'
                        : 'bg-[#FDFBFC] text-[#6F5C63] border-[#ECE0E4] hover:border-[#D48698]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-3 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={addedToRoutine}
              onChange={(e) => setAddedToRoutine(e.target.checked)}
              className="w-4 h-4 accent-[#D48698] rounded"
            />
            <span className="text-xs font-medium text-[#6F5C63]">Mark as added to routine</span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full h-12 rounded-full bg-[#D48698] text-white font-semibold text-sm shadow-[0_10px_22px_-6px_rgba(212,134,152,0.55)] hover:bg-[#C67286] disabled:opacity-60 transition-all"
          >
            {saving ? 'Saving...' : 'Add Product'}
          </button>
        </form>
      </div>
    </div>
  );
}

interface AddRoutineStepModalProps {
  defaultTime: RoutineTime;
  onClose: () => void;
  onSave: (input: RoutineStepInput) => Promise<void>;
}

export function AddRoutineStepModal({
  defaultTime,
  onClose,
  onSave,
}: AddRoutineStepModalProps) {
  const [timeOfDay, setTimeOfDay] = useState<RoutineTime>(defaultTime);
  const [category, setCategory] = useState<SkincareCategory>('Serum');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('Apply gently');
  const [errors, setErrors] = useState<Partial<Record<keyof RoutineStepInput, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const result = validateRoutineStepInput({ timeOfDay, category, title, note });
    setErrors(result.errors);
    if (!result.valid) return;

    setSaving(true);
    try {
      await onSave(result.sanitized);
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not save step.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-step-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2D2226]/30 backdrop-blur-[2px] p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md bg-[#FDF8F8] rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close step form"
            className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-[#2D2226] border border-[#F2E4E8] hover:bg-[#F8EAEF] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <h2 id="add-step-title" className="font-serif-display text-xl font-bold text-[#2D2226]">
            Add Routine Step
          </h2>
          <div className="w-11" aria-hidden="true" />
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-[24px] p-5 space-y-4 border border-[#F4E7EA] shadow-[0_10px_28px_-12px_rgba(212,134,152,0.18)]"
        >
          {submitError && (
            <div role="alert" className="rounded-xl bg-[#FDF0F3] border border-[#D48698]/40 px-3.5 py-2.5 text-xs text-[#9C485B]">
              {submitError}
            </div>
          )}

          <div>
            <span className="block text-xs font-semibold text-[#6F5C63] mb-1.5">Routine</span>
            <div className="grid grid-cols-2 gap-2">
              {(['morning', 'night'] as const).map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => setTimeOfDay(time)}
                  className={`h-11 rounded-full text-xs font-semibold border transition-all ${
                    timeOfDay === time
                      ? 'bg-[#D48698] text-white border-[#D48698]'
                      : 'bg-[#FDFBFC] text-[#6F5C63] border-[#ECE0E4]'
                  }`}
                >
                  {time === 'morning' ? 'Morning' : 'Night'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#6F5C63] mb-1.5">Category</span>
            <div className="flex flex-wrap gap-2">
              {SKINCARE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`h-10 px-3.5 rounded-full text-xs font-semibold border transition-all ${
                    category === cat
                      ? 'bg-[#F8EAEF] text-[#C5788C] border-[#D48698]'
                      : 'bg-[#FDFBFC] text-[#6F5C63] border-[#ECE0E4]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="step-title" className="block text-xs font-semibold text-[#6F5C63] mb-1.5">
              Step / Product Name
            </label>
            <input
              id="step-title"
              type="text"
              autoFocus
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Supple Preparation Toner"
              className="w-full h-12 rounded-2xl border border-[#ECE0E4] bg-[#FDFBFC] px-4 text-sm text-[#2D2226] placeholder:text-[#B9A7AE] focus:outline-none focus:border-[#D48698]"
            />
            {errors.title && <p className="mt-1.5 text-xs text-[#B8526B]">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="step-note" className="block text-xs font-semibold text-[#6F5C63] mb-1.5">
              Application Note
            </label>
            <input
              id="step-note"
              type="text"
              maxLength={240}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. Apply gently"
              className="w-full h-12 rounded-2xl border border-[#ECE0E4] bg-[#FDFBFC] px-4 text-sm text-[#2D2226] placeholder:text-[#B9A7AE] focus:outline-none focus:border-[#D48698]"
            />
            {errors.note && <p className="mt-1.5 text-xs text-[#B8526B]">{errors.note}</p>}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full h-12 rounded-full bg-[#D48698] text-white font-semibold text-sm shadow-[0_10px_22px_-6px_rgba(212,134,152,0.55)] hover:bg-[#C67286] disabled:opacity-60 transition-all"
          >
            {saving ? 'Saving...' : 'Save Step'}
          </button>
        </form>
      </div>
    </div>
  );
}
