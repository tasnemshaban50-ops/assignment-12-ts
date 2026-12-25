"use strict";
/**
 * BoardRenderer turns the tasks in TaskStore into HTML.
 * It only reads the store; every change goes through the app controller.
 */
class BoardRenderer {
    constructor(container, store) {
        this.container = container;
        this.store = store;
    }
    /** Redraws the whole board. Simple, and always in sync with the store. */
    render() {
        this.container.innerHTML = '';
        for (const column of COLUMNS) {
            this.container.appendChild(this.createColumn(column));
        }
    }
    createColumn(column) {
        const tasks = this.store.getByStatus(column.id);
        const element = document.createElement('section');
        element.className = 'column';
        element.dataset.status = column.id;
        const list = tasks.length === 0
            ? this.createEmptyState()
            : tasks.map((task) => this.createCard(task)).join('');
        element.innerHTML = `
      <div class="column-header">
        <div class="column-icon column-icon--${column.id}">${icon(column.icon, 18)}</div>
        <div>
          <h2 class="column-title">${column.title}</h2>
          <p class="column-count">${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}</p>
        </div>
      </div>
      <div class="task-list">${list}</div>
    `;
        return element;
    }
    createEmptyState() {
        return `
      <div class="empty-state">
        ${icon('folder', 36)}
        <p class="empty-title">No tasks yet</p>
        <p class="empty-hint">Click + to add one</p>
      </div>
    `;
    }
    createCard(task) {
        const priority = PRIORITY_META[task.priority];
        const overdue = isOverdue(task);
        const dueSoon = isDueSoon(task);
        const completed = task.status === 'completed';
        const cardClasses = ['task-card'];
        if (overdue) {
            cardClasses.push('is-overdue');
        }
        if (completed) {
            cardClasses.push('is-completed');
        }
        return `
      <article class="${cardClasses.join(' ')}" data-task-id="${task.id}">
        <div class="card-top">
          <div class="card-meta">
            <span class="status-dot status-dot--${task.status}"></span>
            <span class="task-number">#${this.taskNumber(task)}</span>
          </div>
          <div class="card-actions">
            <button type="button" class="card-action" data-action="edit" data-task-id="${task.id}" title="Edit task" aria-label="Edit task">
              ${icon('pencil', 12)}
            </button>
            <button type="button" class="card-action card-action--danger" data-action="delete" data-task-id="${task.id}" title="Delete task" aria-label="Delete task">
              ${icon('trash', 12)}
            </button>
          </div>
        </div>

        <h3 class="task-title">${escapeHtml(task.title)}</h3>

        ${task.description === '' ? '' : `<p class="task-description">${escapeHtml(task.description)}</p>`}

        <div class="badges">
          <span class="badge badge--${priority.modifier}">
            <span class="badge-dot badge-dot--${priority.modifier}"></span>${priority.label}
          </span>
          ${overdue ? `<span class="badge badge--overdue">${icon('warning', 10)} Overdue</span>` : ''}
          ${dueSoon ? '<span class="badge badge--soon">Due Soon</span>' : ''}
          ${completed ? `<span class="badge badge--done">${icon('check', 10)} Done</span>` : ''}
        </div>

        <div class="card-footer">
          ${task.dueDate === ''
            ? ''
            : `<span class="meta ${overdue ? 'meta--overdue' : dueSoon ? 'meta--soon' : ''}">
                   ${icon('calendar', 13)} ${formatDueDate(task.dueDate)}
                 </span>`}
          <span class="meta" title="Created ${new Date(task.createdAt).toLocaleString()}">
            ${icon('clock', 13)} ${timeAgo(task.createdAt)}
          </span>
        </div>

        <div class="move-buttons">${this.moveButtons(task)}</div>
      </article>
    `;
    }
    /** One button per column the task is not already in. */
    moveButtons(task) {
        const buttons = [];
        if (task.status !== 'todo') {
            buttons.push(`
        <button type="button" class="move-btn move-btn--todo" data-action="move" data-status="todo" data-task-id="${task.id}">
          ${icon('undo', 12)} To Do
        </button>`);
        }
        if (task.status !== 'in-progress') {
            buttons.push(`
        <button type="button" class="move-btn move-btn--progress" data-action="move" data-status="in-progress" data-task-id="${task.id}">
          ${icon('play', 12)} Start
        </button>`);
        }
        if (task.status !== 'completed') {
            buttons.push(`
        <button type="button" class="move-btn move-btn--complete" data-action="move" data-status="completed" data-task-id="${task.id}">
          ${icon('check', 12)} Complete
        </button>`);
        }
        return buttons.join('');
    }
    /** Position of the task in the list, shown as #001, #002 ... */
    taskNumber(task) {
        const index = this.store.getAll().findIndex((item) => item.id === task.id);
        return String(index + 1).padStart(3, '0');
    }
}
