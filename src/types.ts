/**
 * Shared types and constants for the Kanban board.
 *
 * These files are compiled as classic scripts (no import / export) so that
 * index.html works by double-clicking it from the file system, with no server.
 */

/** The three columns of the board. A union type: only these three strings are allowed. */
type TaskStatus = 'todo' | 'in-progress' | 'completed';

/** How urgent a task is. */
type Priority = 'low' | 'medium' | 'high';

/** One task, exactly as it is stored in localStorage. */
interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  /** 'YYYY-MM-DD' from the date input, or '' when the user picked no date. */
  dueDate: string;
  /** ISO date string, set once when the task is created. */
  createdAt: string;
}

/** What the form gives us: everything except the fields the store generates. */
type TaskDraft = Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>;

/** One column header on the board. */
interface ColumnDefinition {
  id: TaskStatus;
  title: string;
  icon: IconName;
}

const STORAGE_KEY = 'kanban-tasks';

const TASK_STATUSES: readonly TaskStatus[] = ['todo', 'in-progress', 'completed'];

const TASK_PRIORITIES: readonly Priority[] = ['low', 'medium', 'high'];

const LIMITS = {
  TITLE_MIN: 3,
  TITLE_MAX: 100,
  DESCRIPTION_MAX: 500,
} as const;

const TIMING = {
  NOTIFICATION_MS: 3000,
  FADE_OUT_MS: 300,
  DUE_SOON_DAYS: 2,
  MS_PER_DAY: 86_400_000,
} as const;

const COLUMNS: readonly ColumnDefinition[] = [
  { id: 'todo', title: 'To Do', icon: 'clipboard' },
  { id: 'in-progress', title: 'In Progress', icon: 'progress' },
  { id: 'completed', title: 'Completed', icon: 'checkCircle' },
];

interface PriorityMeta {
  label: string;
  /** CSS modifier, e.g. .badge--high */
  modifier: string;
}

/** Record<Priority, ...> forces us to describe all three priorities. */
const PRIORITY_META: Record<Priority, PriorityMeta> = {
  high: { label: 'High Priority', modifier: 'high' },
  medium: { label: 'Medium', modifier: 'medium' },
  low: { label: 'Low', modifier: 'low' },
};

/** A type guard: it tells TypeScript that a plain string is really a TaskStatus. */
function isTaskStatus(value: string): value is TaskStatus {
  return (TASK_STATUSES as readonly string[]).includes(value);
}

function isTaskPriority(value: string): value is Priority {
  return (TASK_PRIORITIES as readonly string[]).includes(value);
}
