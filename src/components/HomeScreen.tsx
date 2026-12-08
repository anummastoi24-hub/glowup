import { ArrowRight, CalendarDays, Check, Clock, Timer } from 'lucide-react';
import { formatFriendlyDay } from '../utils/dateUtils';
import { computeTaskStats, sortTasks, type TodoTask } from '../utils/taskUtils';

interface HomeScreenProps {
  displayName: string;
  todayIso: string;
  tasks: TodoTask[];
  onToggleTask: (task: TodoTask) => void;
  onEditTask: (task: TodoTask) => void;
  onOpenCreate: () => void;
  onNavigate: (tab: 'home' | 'tasks' | 'focus' | 'profile') => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function HomeScreen({
  displayName,
  todayIso,
  tasks,
  onToggleTask,
  onEditTask,
  onOpenCreate,
  onNavigate,
}: HomeScreenProps) {
  const stats = computeTaskStats(tasks);
  const pendingSorted = sortTasks(tasks.filter((t) => !t.completed));
  const topPriorityTask =
    pendingSorted.find((t) => t.dueDate === todayIso && t.priority === 'High') ||
    pendingSorted.find((t) => t.dueDate === todayIso) ||
    pendingSorted[0] ||
    null;

  const upcomingPreview = pendingSorted
    .filter((t) => t.id !== topPriorityTask?.id)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Overview Banner */}
      <section className="bg-white rounded-[28px] p-6 sm:p-7 shadow-[0_12px_36px_-12px_rgba(255,84,112,0.12)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[#8E8896]">
            {getGreeting()} · {formatFriendlyDay(todayIso, todayIso)}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#1E1926] tracking-tight truncate">
            Hi, {displayName}
          </h1>
          <p className="mt-1.5 text-sm text-[#6E6778]">
            {stats.pending === 0
              ? 'All caught up for now. Add a new goal or start a calm focus session.'
              : `You have ${stats.pending} pending ${stats.pending === 1 ? 'task' : 'tasks'} scheduled.`}
          </p>
        </div>

        <div className="sm:text-right shrink-0">
          <p className="text-xs font-medium text-[#8E8896]">Completion Rate</p>
          <p className="mt-1 text-2xl sm:text-3xl font-bold text-[#FF5470] tabular-nums">
            {stats.completionRate}%
          </p>
        </div>
      </section>

      {/* 3 Stat Summary Cards */}
      <section aria-label="Task summary" className="grid grid-cols-3 gap-3 sm:gap-5">
        <div className="bg-white rounded-[24px] p-4 sm:p-5 shadow-[0_10px_30px_-12px_rgba(255,84,112,0.1)]">
          <p className="text-xs font-medium text-[#8E8896]">Pending</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#1E1926] tabular-nums">
            {stats.pending}
          </p>
        </div>

        <div className="bg-white rounded-[24px] p-4 sm:p-5 shadow-[0_10px_30px_-12px_rgba(255,84,112,0.1)]">
          <p className="text-xs font-medium text-[#8E8896]">Completed</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#FF5470] tabular-nums">
            {stats.completed}
          </p>
        </div>

        <div className="bg-white rounded-[24px] p-4 sm:p-5 shadow-[0_10px_30px_-12px_rgba(255,84,112,0.1)]">
          <p className="text-xs font-medium text-[#8E8896]">High Priority</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[#1E1926] tabular-nums">
            {stats.highPriorityPending}
          </p>
        </div>
      </section>

      {/* 2-Column Content Grid on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Top Priority + Quick Actions */}
        <div className="lg:col-span-5 space-y-5">
          <section
            aria-label="Today's top priority"
            className="bg-white rounded-[24px] p-5 sm:p-6 shadow-[0_12px_34px_-12px_rgba(255,84,112,0.1)]"
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-[#1E1926]">Today&apos;s Top Priority</h2>
              {topPriorityTask && (
                <span className="text-xs font-medium text-[#E0435F]">
                  {topPriorityTask.priority}
                </span>
              )}
            </div>

            {topPriorityTask ? (
              <div className="rounded-2xl bg-[#FDF7F8] p-4 flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => onToggleTask(topPriorityTask)}
                  aria-label={`Complete "${topPriorityTask.title}"`}
                  className="w-11 h-11 -ml-1.5 -mt-1.5 shrink-0 flex items-center justify-center rounded-full"
                >
                  <span className="w-[22px] h-[22px] rounded-full border-[1.75px] border-[#FF5470] bg-white flex items-center justify-center hover:bg-[#FFF0F3] transition-colors">
                    {topPriorityTask.completed && (
                      <Check className="w-3.5 h-3.5 text-[#FF5470]" />
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onEditTask(topPriorityTask)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p className="text-[15px] font-semibold text-[#1E1926] truncate">
                    {topPriorityTask.title}
                  </p>
                  {topPriorityTask.description && (
                    <p className="mt-1 text-xs text-[#6E6778] line-clamp-2">
                      {topPriorityTask.description}
                    </p>
                  )}
                  <p className="mt-2 text-xs text-[#8E8896] tabular-nums">
                    {formatFriendlyDay(topPriorityTask.dueDate, todayIso)}
                    {topPriorityTask.dueTime ? ` · ${topPriorityTask.dueTime}` : ''}
                  </p>
                </button>
              </div>
            ) : (
              <div className="rounded-2xl bg-[#FDF7F8] p-5 text-center">
                <p className="text-sm text-[#6E6778]">No pending tasks right now.</p>
                <button
                  type="button"
                  onClick={onOpenCreate}
                  className="mt-2 text-xs font-semibold text-[#FF5470] hover:text-[#E03D5A] py-1.5 px-3"
                >
                  + Add your first priority
                </button>
              </div>
            )}
          </section>

          <section
            aria-label="Quick actions"
            className="bg-white rounded-[24px] p-5 sm:p-6 shadow-[0_12px_34px_-12px_rgba(255,84,112,0.1)]"
          >
            <h2 className="text-sm font-bold text-[#1E1926] mb-3">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onNavigate('tasks')}
                className="h-12 px-4 rounded-2xl bg-[#FDF7F8] hover:bg-[#FFF0F3] text-left flex items-center gap-2.5 transition-colors"
              >
                <CalendarDays className="w-4 h-4 text-[#FF5470] shrink-0" />
                <span className="text-xs font-semibold text-[#1E1926] whitespace-nowrap">
                  Open Planner
                </span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('focus')}
                className="h-12 px-4 rounded-2xl bg-[#FDF7F8] hover:bg-[#FFF0F3] text-left flex items-center gap-2.5 transition-colors"
              >
                <Timer className="w-4 h-4 text-[#FF5470] shrink-0" />
                <span className="text-xs font-semibold text-[#1E1926] whitespace-nowrap">
                  Focus Timer
                </span>
              </button>
            </div>
          </section>
        </div>

        {/* Upcoming Tasks Preview */}
        <section
          aria-label="Upcoming tasks"
          className="lg:col-span-7 bg-white rounded-[24px] p-5 sm:p-6 shadow-[0_12px_34px_-12px_rgba(255,84,112,0.1)]"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-[#1E1926]">Upcoming Tasks</h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF5470] hover:text-[#E03D5A] py-1.5 px-2 whitespace-nowrap"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {upcomingPreview.length === 0 ? (
            <div className="rounded-2xl bg-[#FDF7F8] px-5 py-8 text-center">
              <p className="text-sm text-[#8E8896]">No additional upcoming tasks.</p>
              <button
                type="button"
                onClick={onOpenCreate}
                className="mt-2 text-xs font-semibold text-[#FF5470] hover:text-[#E03D5A] py-1.5 px-3"
              >
                + Plan ahead
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#F5ECEF]">
              {upcomingPreview.map((task) => (
                <div key={task.id} className="flex items-center gap-2 py-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleTask(task)}
                    aria-label={`Complete "${task.title}"`}
                    className="w-11 h-11 shrink-0 flex items-center justify-center rounded-full"
                  >
                    <span className="w-[22px] h-[22px] rounded-full border-[1.75px] border-[#D8D1DC] bg-white hover:border-[#FF5470] transition-colors" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onEditTask(task)}
                    className="min-w-0 flex-1 text-left py-1"
                  >
                    <p className="text-[15px] font-semibold text-[#1E1926] truncate">
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[#8E8896] truncate">
                      {formatFriendlyDay(task.dueDate, todayIso)}
                      {task.priority === 'High' ? ' · High priority' : ''}
                    </p>
                  </button>

                  {task.dueTime && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#9A92A0] tabular-nums shrink-0 pr-1">
                      <Clock className="w-3.5 h-3.5 text-[#B5ACB9]" />
                      {task.dueTime}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
