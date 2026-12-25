"use strict";
/**
 * Shared types and constants for the Kanban board.
 *
 * These files are compiled as classic scripts (no import / export) so that
 * index.html works by double-clicking it from the file system, with no server.
 */
const STORAGE_KEY = 'kanban-tasks';
const TASK_STATUSES = ['todo', 'in-progress', 'completed'];
const TASK_PRIORITIES = ['low', 'medium', 'high'];
const LIMITS = {
    TITLE_MIN: 3,
    TITLE_MAX: 100,
    DESCRIPTION_MAX: 500,
};
const TIMING = {
    NOTIFICATION_MS: 3000,
    FADE_OUT_MS: 300,
    DUE_SOON_DAYS: 2,
    MS_PER_DAY: 86400000,
};
const COLUMNS = [
    { id: 'todo', title: 'To Do', icon: 'clipboard' },
    { id: 'in-progress', title: 'In Progress', icon: 'progress' },
    { id: 'completed', title: 'Completed', icon: 'checkCircle' },
];
/** Record<Priority, ...> forces us to describe all three priorities. */
const PRIORITY_META = {
    high: { label: 'High Priority', modifier: 'high' },
    medium: { label: 'Medium', modifier: 'medium' },
    low: { label: 'Low', modifier: 'low' },
};
/** A type guard: it tells TypeScript that a plain string is really a TaskStatus. */
function isTaskStatus(value) {
    return TASK_STATUSES.includes(value);
}
function isTaskPriority(value) {
    return TASK_PRIORITIES.includes(value);
}
