"use strict";
/**
 * TaskStore owns the data: the list of tasks and every change to it.
 * It never touches the DOM, and the renderer never changes the data.
 */
class TaskStore {
    constructor(storageKey) {
        this.storage = new StorageService(storageKey);
        this.tasks = this.storage.load() ?? [];
    }
    /** readonly, so callers can read the list but cannot push into it directly. */
    getAll() {
        return this.tasks;
    }
    getByStatus(status) {
        return this.tasks.filter((task) => task.status === status);
    }
    findById(id) {
        return this.tasks.find((task) => task.id === id);
    }
    /** CREATE: every new task starts in the To Do column. */
    add(draft) {
        const task = {
            id: this.generateId(),
            title: draft.title.trim(),
            description: draft.description.trim(),
            status: 'todo',
            priority: draft.priority,
            dueDate: draft.dueDate,
            createdAt: new Date().toISOString(),
        };
        this.tasks.push(task);
        this.persist();
        return task;
    }
    /** UPDATE: title, description, priority and due date. Status is changed by move(). */
    update(id, draft) {
        const task = this.findById(id);
        if (task === undefined) {
            return;
        }
        task.title = draft.title.trim();
        task.description = draft.description.trim();
        task.priority = draft.priority;
        task.dueDate = draft.dueDate;
        this.persist();
    }
    /** Moves a task to another column. */
    move(id, status) {
        const task = this.findById(id);
        if (task === undefined) {
            return;
        }
        task.status = status;
        this.persist();
    }
    /** DELETE. */
    remove(id) {
        this.tasks = this.tasks.filter((task) => task.id !== id);
        this.persist();
    }
    persist() {
        this.storage.save(this.tasks);
    }
    generateId() {
        return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    }
}
