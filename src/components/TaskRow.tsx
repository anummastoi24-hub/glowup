import { Check, Clock, Trash2 } from 'lucide-react';
import type { TodoTask } from '../utils/taskUtils';

interface TaskRowProps {
  task: TodoTask;
  onToggle: (task: TodoTask) => void;
  onEdit?: (task: TodoTask) => void;
  onDelete: (task: TodoTask) => void;
}

export function TaskRow({ task, onToggle, onEdit, onDelete }: TaskRowProps) {
  return (
    <div className="group flex items-center gap-2 py-2 px-1 rounded-2xl hover:bg-[#FDF7F8]/80 transition-colors">
      <button
        type="button"
        onClick={() => onToggle(task)}
        aria-label={task.completed ? `Mark "${task.title}" incomplete` : `Complete "${task.title}"`}
        aria-pressed={task.completed}
        className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full"
      >
        <span
          className={`w-[22px] h-[22px] rounded-full flex items-center justify-center transition-all duration-150 ${
            task.completed
              ? 'bg-[#FF5470] text-white shadow-[0_4px_12px_-2px_rgba(255,84,112,0.45)]'
              : 'border-[1.75px] border-[#D8D1DC] bg-white group-hover:border-[#FF5470]'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onEdit?.(task)}
        className="min-w-0 flex-1 py-1 text-left"
      >
        <p
          className={`text-[15px] font-semibold leading-snug truncate transition-colors ${
            task.completed ? 'line-through text-[#A49CA9]' : 'text-[#1E1926]'
          }`}
        >
          {task.title}
        </p>

        {(task.description || task.priority === 'High') && (
          <p className="mt-0.5 text-[12.5px] text-[#9A92A0] truncate flex items-center gap-1.5">
            {task.description && <span className="truncate">{task.description}</span>}
            {task.description && task.priority === 'High' && <span aria-hidden="true">·</span>}
            {task.priority === 'High' && (
              <span className={task.completed ? 'text-[#A49CA9]' : 'text-[#E0435F] font-medium'}>
                High priority
              </span>
            )}
          </p>
        )}
      </button>

      <div className="flex items-center shrink-0">
        {task.dueTime && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9A92A0] tabular-nums pr-1">
            <Clock className="w-3.5 h-3.5 text-[#B5ACB9]" />
            {task.dueTime}
          </span>
        )}
        <button
          type="button"
          onClick={() => onDelete(task)}
          aria-label={`Delete "${task.title}"`}
          className="h-11 w-9 sm:w-0 sm:overflow-hidden sm:group-hover:w-10 sm:group-focus-within:w-10 focus:w-10 rounded-full flex items-center justify-center text-[#B5ACB9] hover:text-[#E0435F] hover:bg-[#FFF0F3] sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 focus:opacity-100 transition-all"
        >
          <Trash2 className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  );
}
