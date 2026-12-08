import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  type TaskFormInput,
  type TaskPriority,
  type TodoTask,
  validateTaskInput,
} from '../utils/taskUtils';

interface AddTaskModalProps {
  defaultDateIso: string;
  initialTask?: TodoTask | null;
  onClose: () => void;
  onSave: (input: TaskFormInput, existingTask?: TodoTask) => Promise<void>;
}

const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export function AddTaskModal({
  defaultDateIso,
  initialTask,
  onClose,
  onSave,
}: AddTaskModalProps) {
  const isEditing = Boolean(initialTask);
  const [title, setTitle] = useState(initialTask?.title || '');
  const [description, setDescription] = useState(initialTask?.description || '');
  const [dueDate, setDueDate] = useState(initialTask?.dueDate || defaultDateIso);
  const [dueTime, setDueTime] = useState(initialTask?.dueTime || '');
  const [priority, setPriority] = useState<TaskPriority>(initialTask?.priority || 'Medium');
  const [errors, setErrors] = useState<Partial<Record<keyof TaskFormInput, string>>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    const result = validateTaskInput({ title, description, dueDate, dueTime, priority });
    setErrors(result.errors);
    if (!result.valid) return;

    setIsSaving(true);
    try {
      await onSave(result.sanitized, initialTask || undefined);
      onClose();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Could not save task.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-task-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E1926]/30 backdrop-blur-[2px] p-0 sm:p-4"
    >
      <div className="w-full sm:max-w-md bg-[#FDF7F8] rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task form"
            className="w-11 h-11 rounded-full bg-white flex items-center justify-center text-[#1E1926] shadow-sm hover:bg-[#FFF0F3] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <h2 id="add-task-title" className="text-lg font-bold text-[#1E1926]">
            {isEditing ? 'Edit task' : 'Add new task'}
          </h2>
          <div className="w-11" aria-hidden="true" />
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="bg-white rounded-[24px] p-5 space-y-4 shadow-[0_10px_30px_-10px_rgba(255,84,112,0.1)]"
        >
          {submitError && (
            <div
              role="alert"
              className="rounded-xl bg-[#FFF0F3] border border-[#FF5470]/30 px-3.5 py-2.5 text-xs text-[#B92642]"
            >
              {submitError}
            </div>
          )}

          <div>
            <label htmlFor="task-name" className="block text-xs font-semibold text-[#6E6778] mb-1.5">
              Task Name
            </label>
            <input
              id="task-name"
              type="text"
              autoFocus
              maxLength={140}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 30 minutes reading"
              className="w-full h-12 rounded-2xl border border-[#ECE4E8] bg-[#FDFBFC] px-4 text-sm text-[#1E1926] placeholder:text-[#B5ACB9] focus:outline-none focus:border-[#FF5470] focus:ring-2 focus:ring-[#FF5470]/15"
            />
            {errors.title && <p className="mt-1.5 text-xs text-[#D93855]">{errors.title}</p>}
          </div>

          <div>
            <label
              htmlFor="task-description"
              className="block text-xs font-semibold text-[#6E6778] mb-1.5"
            >
              Description
            </label>
            <textarea
              id="task-description"
              rows={3}
              maxLength={500}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional short note..."
              className="w-full rounded-2xl border border-[#ECE4E8] bg-[#FDFBFC] px-4 py-3 text-sm text-[#1E1926] placeholder:text-[#B5ACB9] focus:outline-none focus:border-[#FF5470] focus:ring-2 focus:ring-[#FF5470]/15 resize-none"
            />
            {errors.description && (
              <p className="mt-1.5 text-xs text-[#D93855]">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-date"
                className="block text-xs font-semibold text-[#6E6778] mb-1.5"
              >
                Due Date
              </label>
              <input
                id="task-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-12 rounded-2xl border border-[#ECE4E8] bg-[#FDFBFC] px-3.5 text-sm text-[#1E1926] tabular-nums focus:outline-none focus:border-[#FF5470] focus:ring-2 focus:ring-[#FF5470]/15"
              />
              {errors.dueDate && (
                <p className="mt-1.5 text-xs text-[#D93855]">{errors.dueDate}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="task-time"
                className="block text-xs font-semibold text-[#6E6778] mb-1.5"
              >
                Time (optional)
              </label>
              <input
                id="task-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full h-12 rounded-2xl border border-[#ECE4E8] bg-[#FDFBFC] px-3.5 text-sm text-[#1E1926] tabular-nums focus:outline-none focus:border-[#FF5470] focus:ring-2 focus:ring-[#FF5470]/15"
              />
              {errors.dueTime && (
                <p className="mt-1.5 text-xs text-[#D93855]">{errors.dueTime}</p>
              )}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-[#6E6778] mb-1.5">Priority</span>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Task priority">
              {PRIORITIES.map((option) => {
                const active = priority === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setPriority(option)}
                    className={`h-11 rounded-full text-xs font-semibold transition-all border ${
                      active
                        ? 'bg-[#FFF0F3] text-[#FF5470] border-[#FF5470]/45'
                        : 'bg-[#FDFBFC] text-[#6E6778] border-[#ECE4E8] hover:border-[#D8D1DC]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="mt-2 w-full h-12 rounded-full bg-[#FF5470] text-white font-semibold text-sm shadow-[0_10px_24px_-6px_rgba(255,84,112,0.45)] hover:bg-[#F23F5E] active:scale-[0.99] disabled:opacity-60 transition-all"
          >
            {isSaving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
          </button>
        </form>
      </div>
    </div>
  );
}
