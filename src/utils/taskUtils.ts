import { addDays, formatFriendlyDay, getWeekDays } from './dateUtils';

export type TaskPriority = 'High' | 'Medium' | 'Low';

export interface TodoTask {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm or ''
  priority: TaskPriority;
  completed: boolean;
  createdAtMs?: number;
}

export interface TaskFormInput {
  title: string;
  description: string;
  dueDate: string;
  dueTime: string;
  priority: TaskPriority;
}

export interface TaskValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof TaskFormInput, string>>;
  sanitized: TaskFormInput;
}

export const BLUEPRINT_LIMITS = {
  TITLE_MIN: 1,
  TITLE_MAX: 140,
  DESCRIPTION_MAX: 500,
  DATE_PATTERN: /^\d{4}-\d{2}-\d{2}$/,
  TIME_PATTERN: /^(\d{2}:\d{2})?$/,
  PRIORITIES: ['High', 'Medium', 'Low'] as const,
};

export function validateTaskInput(input: TaskFormInput): TaskValidationResult {
  const title = input.title.trim();
  const description = input.description.trim();
  const dueDate = input.dueDate.trim();
  const dueTime = input.dueTime.trim();
  const priority = input.priority;

  const errors: Partial<Record<keyof TaskFormInput, string>> = {};

  if (title.length < BLUEPRINT_LIMITS.TITLE_MIN) {
    errors.title = 'Please enter a task name.';
  } else if (title.length > BLUEPRINT_LIMITS.TITLE_MAX) {
    errors.title = `Task name must be ${BLUEPRINT_LIMITS.TITLE_MAX} characters or less.`;
  }

  if (description.length > BLUEPRINT_LIMITS.DESCRIPTION_MAX) {
    errors.description = `Description must be ${BLUEPRINT_LIMITS.DESCRIPTION_MAX} characters or less.`;
  }

  if (!BLUEPRINT_LIMITS.DATE_PATTERN.test(dueDate)) {
    errors.dueDate = 'Select a valid date (YYYY-MM-DD).';
  }

  if (!BLUEPRINT_LIMITS.TIME_PATTERN.test(dueTime)) {
    errors.dueTime = 'Time must be HH:MM or blank.';
  }

  if (!BLUEPRINT_LIMITS.PRIORITIES.includes(priority)) {
    errors.priority = 'Select High, Medium, or Low priority.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized: {
      title: title.slice(0, BLUEPRINT_LIMITS.TITLE_MAX),
      description: description.slice(0, BLUEPRINT_LIMITS.DESCRIPTION_MAX),
      dueDate,
      dueTime,
      priority: BLUEPRINT_LIMITS.PRIORITIES.includes(priority) ? priority : 'Medium',
    },
  };
}

const PRIORITY_RANK: Record<TaskPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export function sortTasks(tasks: TodoTask[]): TodoTask[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    if (a.dueDate !== b.dueDate) {
      return a.dueDate.localeCompare(b.dueDate);
    }
    if (a.dueTime !== b.dueTime) {
      if (!a.dueTime) return 1;
      if (!b.dueTime) return -1;
      return a.dueTime.localeCompare(b.dueTime);
    }
    return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
  });
}

export interface TaskGroup {
  key: 'today' | 'tomorrow' | 'week' | 'selected';
  label: string;
  accent: 'pink' | 'teal' | 'amber';
  tasks: TodoTask[];
}

export function groupTasksForView(
  tasks: TodoTask[],
  selectedDateIso: string,
  todayIso: string,
): TaskGroup[] {
  const sorted = sortTasks(tasks);
  const tomorrowIso = addDays(todayIso, 1);

  if (selectedDateIso === todayIso) {
    const weekSet = new Set(getWeekDays(selectedDateIso, todayIso).map((d) => d.iso));
    const todayTasks = sorted.filter((t) => t.dueDate === todayIso);
    const tomorrowTasks = sorted.filter((t) => t.dueDate === tomorrowIso);
    const weekTasks = sorted.filter(
      (t) => t.dueDate !== todayIso && t.dueDate !== tomorrowIso && (weekSet.has(t.dueDate) || t.dueDate > tomorrowIso),
    );

    const groups: TaskGroup[] = [
      { key: 'today', label: 'Today', accent: 'pink', tasks: todayTasks },
    ];
    if (tomorrowTasks.length > 0) {
      groups.push({ key: 'tomorrow', label: 'Tomorrow', accent: 'teal', tasks: tomorrowTasks });
    }
    if (weekTasks.length > 0) {
      groups.push({ key: 'week', label: 'Week', accent: 'amber', tasks: weekTasks });
    }
    return groups;
  }

  const selectedTasks = sorted.filter((t) => t.dueDate === selectedDateIso);
  const otherTasks = sorted.filter((t) => t.dueDate !== selectedDateIso && t.dueDate >= todayIso);

  const groups: TaskGroup[] = [
    {
      key: 'selected',
      label: formatFriendlyDay(selectedDateIso, todayIso),
      accent: 'pink',
      tasks: selectedTasks,
    },
  ];
  if (otherTasks.length > 0) {
    groups.push({
      key: 'week',
      label: 'Upcoming',
      accent: 'teal',
      tasks: otherTasks,
    });
  }
  return groups;
}

export function createTaskId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `task_${Date.now()}_${rand}`;
}

export function generateDemoTasks(todayIso: string): TodoTask[] {
  const tomorrowIso = addDays(todayIso, 1);
  const dayAfterIso = addDays(todayIso, 2);

  return [
    {
      id: 'demo_task_1',
      ownerId: 'demo_user',
      title: '30 minutes reading',
      description: 'For fresh up the mind',
      dueDate: todayIso,
      dueTime: '08:30',
      priority: 'High',
      completed: false,
    },
    {
      id: 'demo_task_2',
      ownerId: 'demo_user',
      title: 'Review design notes',
      description: 'Quick pink palette polish check',
      dueDate: todayIso,
      dueTime: '14:00',
      priority: 'Medium',
      completed: false,
    },
    {
      id: 'demo_task_3',
      ownerId: 'demo_user',
      title: 'Morning workout',
      description: '20 min stretch and walk',
      dueDate: tomorrowIso,
      dueTime: '07:30',
      priority: 'Medium',
      completed: false,
    },
    {
      id: 'demo_task_4',
      ownerId: 'demo_user',
      title: 'Grocery pickup',
      description: 'Fresh fruit and matcha',
      dueDate: tomorrowIso,
      dueTime: '18:00',
      priority: 'Low',
      completed: false,
    },
    {
      id: 'demo_task_5',
      ownerId: 'demo_user',
      title: 'Weekend family dinner',
      description: 'Reserve table for 7 PM',
      dueDate: dayAfterIso,
      dueTime: '19:00',
      priority: 'Low',
      completed: false,
    },
  ];
}

export type TaskFilter = 'all' | 'pending' | 'completed';

export function filterTasks(tasks: TodoTask[], filter: TaskFilter): TodoTask[] {
  if (filter === 'pending') return tasks.filter((t) => !t.completed);
  if (filter === 'completed') return tasks.filter((t) => t.completed);
  return tasks;
}

export interface TaskStats {
  total: number;
  pending: number;
  completed: number;
  highPriorityPending: number;
  completionRate: number;
}

export function computeTaskStats(tasks: TodoTask[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const highPriorityPending = tasks.filter((t) => !t.completed && t.priority === 'High').length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, pending, completed, highPriorityPending, completionRate };
}
