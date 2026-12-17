import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  CalendarClock,
  Check,
  CheckCircle2,
  CheckSquare,
  ListTodo,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useCRM } from '../../context/CRMContext';
import type { Task, TaskCategory, TaskPriority } from '../../types/crm';
import { cn, getDueDateMeta, TODAY_ISO } from '../../utils/format';
import {
  Avatar,
  Button,
  EASE_EXPO,
  EmptyState,
  FieldLabel,
  GlassCard,
  IconTile,
  NeonKpiCard,
  PriorityText,
  SegmentedControl,
  StatusPill,
} from '../ui/GlassPrimitives';
import { ConfirmDialog, Modal } from '../ui/Overlays';

const PRIORITY_RANK: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };

const CATEGORY_TONE: Record<TaskCategory, 'sky' | 'violet' | 'blue' | 'emerald' | 'slate'> = {
  'Follow-up': 'sky',
  Demo: 'violet',
  Proposal: 'blue',
  Renewal: 'emerald',
  Internal: 'slate',
};

const EMPTY_TASK = {
  title: '',
  description: '',
  relatedTo: '',
  priority: 'medium' as TaskPriority,
  category: 'Follow-up' as TaskCategory,
  dueDate: TODAY_ISO,
  assigneeId: 'tm_1',
};

export function TasksView() {
  const { state, getMember, addTask, updateTask, toggleTask, deleteTask } = useCRM();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'completed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all');
  const [sortBy, setSortBy] = useState<'dueDate' | 'priority' | 'newest'>('dueDate');

  const [quickTitle, setQuickTitle] = useState('');
  const [quickPriority, setQuickPriority] = useState<TaskPriority>('medium');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [form, setForm] = useState(EMPTY_TASK);

  const stats = useMemo(() => {
    const open = state.tasks.filter((t) => !t.completed);
    const completed = state.tasks.filter((t) => t.completed);
    const dueToday = open.filter((t) => t.dueDate.slice(0, 10) === TODAY_ISO);
    const overdue = open.filter((t) => getDueDateMeta(t.dueDate, false).isOverdue);
    const completionRate =
      state.tasks.length > 0 ? Math.round((completed.length / state.tasks.length) * 100) : 0;
    return {
      all: state.tasks.length,
      open: open.length,
      completed: completed.length,
      dueToday: dueToday.length,
      overdue: overdue.length,
      completionRate,
    };
  }, [state.tasks]);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.tasks.filter((t) => {
      if (statusFilter === 'open' && t.completed) return false;
      if (statusFilter === 'completed' && !t.completed) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.relatedTo.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (statusFilter === 'all' && a.completed !== b.completed) return a.completed ? 1 : -1;
      if (sortBy === 'priority') {
        const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        if (diff !== 0) return diff;
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [priorityFilter, query, sortBy, state.tasks, statusFilter]);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    addTask({
      title: quickTitle.trim(),
      description: '',
      relatedTo: 'General',
      priority: quickPriority,
      category: 'Follow-up',
      dueDate: TODAY_ISO,
      assigneeId: state.profile.memberId,
    });
    setQuickTitle('');
    setQuickPriority('medium');
  };

  const openCreate = () => {
    setEditingTask(null);
    setForm({ ...EMPTY_TASK, assigneeId: state.profile.memberId });
    setModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditingTask(task);
    setForm({
      title: task.title,
      description: task.description,
      relatedTo: task.relatedTo,
      priority: task.priority,
      category: task.category,
      dueDate: task.dueDate,
      assigneeId: task.assigneeId,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      relatedTo: form.relatedTo.trim() || 'General',
      priority: form.priority,
      category: form.category,
      dueDate: form.dueDate || TODAY_ISO,
      assigneeId: form.assigneeId,
    };

    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-2">
        <div className="flex items-center gap-3.5">
          <IconTile tone="emerald" size="lg">
            <CheckSquare className="w-6 h-6" />
          </IconTile>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight ink-1">Tasks</h1>
            <p className="text-sm ink-3 mt-0.5">
              Stay ahead of renewals, follow-ups, demos, and proposal deadlines.
            </p>
          </div>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4" />
          New Task
        </Button>
      </div>

      {/* 4 Glowing Neon KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <NeonKpiCard
          tone="violet"
          label="Open Tasks"
          value={stats.open}
          delta={`${stats.all} total`}
          deltaLabel="in workspace"
          icon={<ListTodo className="w-5 h-5" />}
          sparkData={[14, 16, 13, 18, 15, 17, 14, Math.max(4, stats.open + 6)]}
          onClick={() => setStatusFilter('open')}
          delay={0}
        />
        <NeonKpiCard
          tone="cyan"
          label="Due Today"
          value={stats.dueToday}
          delta="Priority"
          deltaLabel="scheduled today"
          icon={<CalendarClock className="w-5 h-5" />}
          sparkData={[8, 11, 9, 13, 10, 12, 11, Math.max(4, stats.dueToday + 8)]}
          onClick={() => {
            setStatusFilter('open');
            setSortBy('dueDate');
          }}
          delay={0.04}
        />
        <NeonKpiCard
          tone={stats.overdue > 0 ? 'rose' : 'amber'}
          label="Overdue"
          value={stats.overdue}
          delta={stats.overdue > 0 ? 'Needs focus' : 'On track'}
          deltaLabel={stats.overdue > 0 ? 'past due date' : 'zero overdue'}
          positive={stats.overdue === 0}
          icon={<AlertCircle className="w-5 h-5" />}
          sparkData={stats.overdue > 0 ? [9, 12, 10, 14, 11, 13, 15, 14] : [14, 12, 10, 9, 7, 6, 5, 4]}
          onClick={() => {
            setStatusFilter('open');
            setPriorityFilter('high');
          }}
          delay={0.08}
        />
        <NeonKpiCard
          tone="emerald"
          label="Completed"
          value={stats.completed}
          delta={`${stats.completionRate}%`}
          deltaLabel="completion rate"
          icon={<CheckCircle2 className="w-5 h-5" />}
          sparkData={[6, 9, 11, 14, 16, 19, 22, 26]}
          onClick={() => setStatusFilter('completed')}
          delay={0.12}
        />
      </div>

      {/* Filters toolbar */}
      <GlassCard padded={false} className="p-3.5 sm:p-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
            <div className="relative w-full sm:max-w-xs">
              <Search className="w-4 h-4 ink-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tasks or account..."
                aria-label="Search tasks"
                className="w-full h-10 pl-10 pr-4 rounded-full glass-input text-sm"
              />
            </div>
            <SegmentedControl
              layoutId="task-status-filter"
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { value: 'all', label: 'All', count: stats.all },
                { value: 'open', label: 'Open', count: stats.open },
                { value: 'completed', label: 'Completed', count: stats.completed },
              ]}
            />
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as typeof priorityFilter)}
              className="h-10 px-4 rounded-full glass-input glass-select text-xs font-medium cursor-pointer"
            >
              <option value="all">All priorities</option>
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>

            <select
              aria-label="Sort tasks"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="h-10 px-4 rounded-full glass-input glass-select text-xs font-medium cursor-pointer"
            >
              <option value="dueDate">Sort by due date</option>
              <option value="priority">Sort by priority</option>
              <option value="newest">Newest first</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Quick add + task list inside unified neon glass panel */}
      <GlassCard padded={false} delay={0.14} className="overflow-hidden">
        <form
          onSubmit={handleQuickAdd}
          className="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-3.5 border-b neo-divider neo-tint"
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <span className="w-7 h-7 rounded-full btn-accent inline-flex items-center justify-center text-white shrink-0">
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Quick add a task due today..."
              aria-label="Quick add task title"
              className="flex-1 bg-transparent text-sm ink-1 placeholder:text-slate-400 focus:outline-none min-w-0"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0 justify-end">
            <select
              aria-label="Quick task priority"
              value={quickPriority}
              onChange={(e) => setQuickPriority(e.target.value as TaskPriority)}
              className="h-9 px-3 rounded-full glass-input glass-select text-xs font-medium cursor-pointer"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <Button type="submit" variant="outline-neon" size="sm" disabled={!quickTitle.trim()}>
              Add Task
            </Button>
          </div>
        </form>

        {filteredTasks.length === 0 ? (
          <EmptyState
            icon={<CheckSquare className="w-5 h-5" />}
            title="No tasks match these filters"
            description="Add a new task above or clear your current filters to view all items."
            action={
              <Button
                variant="outline-neon"
                size="sm"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('all');
                  setPriorityFilter('all');
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <div className="neo-divide-y">
            <AnimatePresence initial={false}>
              {filteredTasks.map((task) => {
                const assignee = getMember(task.assigneeId);
                const due = getDueDateMeta(task.dueDate, task.completed);
                return (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                    transition={{ duration: 0.22, ease: EASE_EXPO }}
                    className="px-5 py-row flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 neo-row-hover transition-colors group"
                  >
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.84 }}
                        onClick={() => toggleTask(task.id)}
                        aria-label={task.completed ? `Reopen "${task.title}"` : `Complete "${task.title}"`}
                        className={cn(
                          'w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 cursor-pointer transition-all',
                          task.completed
                            ? 'btn-accent border-transparent text-white shadow-[0_0_14px_-2px_rgba(139,92,246,0.8)]'
                            : 'border-violet-400/50 hover:border-violet-300 neo-tint'
                        )}
                      >
                        {task.completed && <Check className="w-3 h-3 stroke-[2.8]" />}
                      </motion.button>

                      <div className="min-w-0 flex-1">
                        <p
                          className={cn(
                            'text-sm leading-snug transition-colors',
                            task.completed ? 'ink-4 line-through' : 'ink-1 font-semibold'
                          )}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs ink-3 mt-0.5 line-clamp-1">{task.description}</p>
                        )}
                        <div className="flex items-center gap-2 mt-2 text-xs flex-wrap">
                          <span className="ink-2 font-medium">{task.relatedTo}</span>
                          <StatusPill label={task.category} tone={CATEGORY_TONE[task.category]} />
                          <PriorityText priority={task.priority} />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pl-8 sm:pl-0">
                      <span
                        className={cn(
                          'font-mono tabular-nums text-xs whitespace-nowrap',
                          due.isOverdue
                            ? 'text-rose-500 dark:text-rose-400 font-semibold'
                            : due.isToday
                            ? 'accent-text font-semibold'
                            : 'ink-3'
                        )}
                      >
                        {due.label}
                      </span>

                      {assignee && (
                        <div className="hidden md:flex items-center gap-2 min-w-[96px]">
                          <Avatar src={assignee.avatar} name={assignee.name} size="xs" />
                          <span className="text-xs ink-2 truncate">
                            {assignee.name.split(' ')[0]}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(task)}
                          aria-label={`Edit "${task.title}"`}
                          className="w-8 h-8 rounded-full flex items-center justify-center ink-3 hover:ink-1 neo-row-hover transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(task)}
                          aria-label={`Delete "${task.title}"`}
                          className="w-8 h-8 rounded-full flex items-center justify-center ink-3 hover:text-rose-400 hover:bg-rose-500/12 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </GlassCard>

      {/* Add / Edit Task Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit task' : 'Create new task'}
        description="Assign ownership, priority, and a due date for this action item."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <FieldLabel htmlFor="task-title">Task title</FieldLabel>
            <input
              id="task-title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Send renewal deck to Northstar"
              className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="task-related">Related account</FieldLabel>
              <input
                id="task-related"
                type="text"
                value={form.relatedTo}
                onChange={(e) => setForm({ ...form, relatedTo: e.target.value })}
                placeholder="Company or lead name"
                className="w-full h-10 px-3.5 rounded-xl glass-input text-sm"
              />
            </div>
            <div>
              <FieldLabel htmlFor="task-category">Category</FieldLabel>
              <select
                id="task-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as TaskCategory })}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                <option value="Follow-up">Follow-up</option>
                <option value="Demo">Demo</option>
                <option value="Proposal">Proposal</option>
                <option value="Renewal">Renewal</option>
                <option value="Internal">Internal</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="task-priority">Priority</FieldLabel>
              <select
                id="task-priority"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as TaskPriority })}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="task-due">Due date</FieldLabel>
              <input
                id="task-due"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full h-10 px-3 rounded-xl glass-input text-sm font-mono"
              />
            </div>
            <div>
              <FieldLabel htmlFor="task-assignee">Assignee</FieldLabel>
              <select
                id="task-assignee"
                value={form.assigneeId}
                onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
                className="w-full h-10 px-3 rounded-xl glass-input glass-select text-sm"
              >
                {state.team.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="task-desc">Description</FieldLabel>
            <textarea
              id="task-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Optional instructions or talking points..."
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-sm resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t neo-divider">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingTask ? 'Save changes' : 'Create task'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteTask(deleteTarget.id);
        }}
        title="Delete task"
        message={deleteTarget ? `Remove "${deleteTarget.title}" from your task list?` : ''}
      />
    </div>
  );
}
