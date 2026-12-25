"use strict";
/** Date helpers. Kept in one place so the card code stays readable. */
/** '2026-12-25' -> a Date at local midnight on that day. */
function parseDateOnly(value) {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
}
function startOfToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
}
/** 'Dec 25' */
function formatDueDate(value) {
    return parseDateOnly(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
function isOverdue(task) {
    if (task.dueDate === '' || task.status === 'completed') {
        return false;
    }
    return parseDateOnly(task.dueDate).getTime() < startOfToday().getTime();
}
function isDueSoon(task) {
    if (task.dueDate === '' || task.status === 'completed' || isOverdue(task)) {
        return false;
    }
    const days = Math.round((parseDateOnly(task.dueDate).getTime() - startOfToday().getTime()) / TIMING.MS_PER_DAY);
    return days >= 0 && days <= TIMING.DUE_SOON_DAYS;
}
/** 'Just now', '5m ago', '3h ago', '2d ago', then 'Dec 25'. */
function timeAgo(isoDate) {
    const created = new Date(isoDate);
    const elapsed = Date.now() - created.getTime();
    const minutes = Math.floor(elapsed / 60000);
    const hours = Math.floor(elapsed / 3600000);
    const days = Math.floor(elapsed / TIMING.MS_PER_DAY);
    if (minutes < 1) {
        return 'Just now';
    }
    if (minutes < 60) {
        return `${minutes}m ago`;
    }
    if (hours < 24) {
        return `${hours}h ago`;
    }
    if (days < 7) {
        return `${days}d ago`;
    }
    return created.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
