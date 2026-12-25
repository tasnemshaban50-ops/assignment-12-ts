/** The controller: it connects the form, the buttons and the board to the store. */

type NotificationKind = 'success' | 'error';
type ModalMode = 'create' | 'edit';

class KanbanApp {
  private readonly store: TaskStore;
  private readonly renderer: BoardRenderer;
  private editingTaskId: string | null = null;

  private readonly form: HTMLFormElement;
  private readonly titleInput: HTMLInputElement;
  private readonly descriptionInput: HTMLTextAreaElement;
  private readonly dueDateInput: HTMLInputElement;
  private readonly prioritySelect: HTMLSelectElement;
  private readonly columnsContainer: HTMLElement;

  private readonly overlay: HTMLElement;
  private readonly modalTitleText: HTMLElement;
  private readonly modalIcon: HTMLElement;
  private readonly submitButtonText: HTMLElement;
  private readonly submitButtonIcon: HTMLElement;
  private readonly charCount: HTMLElement;

  private readonly titleError: HTMLElement;
  private readonly dateError: HTMLElement;
  private readonly descriptionError: HTMLElement;

  constructor() {
    this.form = getRequiredElement('task-form', HTMLFormElement);
    this.titleInput = getRequiredElement('task-title', HTMLInputElement);
    this.descriptionInput = getRequiredElement('task-description', HTMLTextAreaElement);
    this.dueDateInput = getRequiredElement('task-due-date', HTMLInputElement);
    this.prioritySelect = getRequiredElement('task-priority', HTMLSelectElement);
    this.columnsContainer = getRequiredElement('columns-container', HTMLElement);

    this.overlay = getRequiredElement('modal-overlay', HTMLElement);
    this.modalTitleText = getRequiredElement('modal-title-text', HTMLElement);
    this.modalIcon = getRequiredElement('modal-icon', HTMLElement);
    this.submitButtonText = getRequiredElement('submit-btn-text', HTMLElement);
    this.submitButtonIcon = getRequiredElement('submit-btn-icon', HTMLElement);
    this.charCount = getRequiredElement('char-count', HTMLElement);

    this.titleError = getRequiredElement('title-error', HTMLElement);
    this.dateError = getRequiredElement('date-error', HTMLElement);
    this.descriptionError = getRequiredElement('description-error', HTMLElement);

    this.store = new TaskStore(STORAGE_KEY);
    this.renderer = new BoardRenderer(this.columnsContainer, this.store);

    this.paintStaticIcons();
    this.bindEvents();
    this.renderer.render();
  }

  /** Fills the <span data-icon="..."> placeholders written in index.html. */
  private paintStaticIcons(): void {
    const placeholders = document.querySelectorAll<HTMLElement>('[data-icon]');
    placeholders.forEach((element) => {
      const name = element.dataset.icon;
      if (name === undefined || !isIconName(name)) {
        return;
      }
      const size = Number(element.dataset.iconSize ?? '16');
      setIcon(element, name, size);
    });
  }

  private bindEvents(): void {
    const addTaskButton = getRequiredElement('add-task-btn', HTMLButtonElement);
    addTaskButton.addEventListener('click', () => this.openModal('create'));

    const closeButton = getRequiredElement('close-modal-btn', HTMLButtonElement);
    closeButton.addEventListener('click', () => this.closeModal());

    const cancelButton = getRequiredElement('cancel-btn', HTMLButtonElement);
    cancelButton.addEventListener('click', () => this.closeModal());

    // Clicking the dark area around the modal closes it.
    this.overlay.addEventListener('click', (event: MouseEvent) => {
      if (event.target === this.overlay) {
        this.closeModal();
      }
    });

    document.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !this.overlay.classList.contains('is-hidden')) {
        this.closeModal();
      }
    });

    this.form.addEventListener('submit', (event: SubmitEvent) => {
      event.preventDefault();
      this.handleSubmit();
    });

    this.descriptionInput.addEventListener('input', () => this.updateCharCount());
    this.titleInput.addEventListener('input', () => this.clearFieldError(this.titleInput, this.titleError));
    this.dueDateInput.addEventListener('input', () => this.clearFieldError(this.dueDateInput, this.dateError));

    // One listener for every button on the board, instead of one per card.
    this.columnsContainer.addEventListener('click', (event: MouseEvent) => this.handleBoardClick(event));
  }

  private handleBoardClick(event: MouseEvent): void {
    const target = event.target;
    if (!(target instanceof Element)) {
      return;
    }
    const button = target.closest<HTMLButtonElement>('button[data-action]');
    if (button === null) {
      return;
    }
    const taskId = button.dataset.taskId;
    if (taskId === undefined) {
      return;
    }

    const action = button.dataset.action;
    if (action === 'edit') {
      this.openEditModal(taskId);
      return;
    }
    if (action === 'delete') {
      this.store.remove(taskId);
      this.refresh();
      return;
    }
    if (action === 'move') {
      const status = button.dataset.status ?? '';
      if (!isTaskStatus(status)) {
        return;
      }
      this.store.move(taskId, status);
      this.refresh();
    }
  }

  private openModal(mode: ModalMode): void {
    if (mode === 'create') {
      this.editingTaskId = null;
      this.form.reset();
      this.updateCharCount();
      this.clearAllErrors();
      this.modalTitleText.textContent = 'Create New Task';
      setIcon(this.modalIcon, 'plus', 18);
      this.submitButtonText.textContent = 'Add Task';
      setIcon(this.submitButtonIcon, 'plus', 14);
    }

    this.overlay.classList.remove('is-hidden');
    document.body.classList.add('modal-open');
    this.titleInput.focus();
  }

  private openEditModal(taskId: string): void {
    const task = this.store.findById(taskId);
    if (task === undefined) {
      return;
    }

    this.editingTaskId = taskId;
    this.clearAllErrors();
    this.titleInput.value = task.title;
    this.descriptionInput.value = task.description;
    this.dueDateInput.value = task.dueDate;
    this.prioritySelect.value = task.priority;
    this.updateCharCount();

    this.modalTitleText.textContent = 'Edit Task';
    setIcon(this.modalIcon, 'pencil', 18);
    this.submitButtonText.textContent = 'Save Changes';
    setIcon(this.submitButtonIcon, 'save', 14);

    this.overlay.classList.remove('is-hidden');
    document.body.classList.add('modal-open');
    this.titleInput.focus();
  }

  private closeModal(): void {
    this.editingTaskId = null;
    this.overlay.classList.add('is-hidden');
    document.body.classList.remove('modal-open');
    this.form.reset();
    this.updateCharCount();
    this.clearAllErrors();
  }

  private handleSubmit(): void {
    if (!this.validate()) {
      return;
    }

    const draft: TaskDraft = {
      title: this.titleInput.value,
      description: this.descriptionInput.value,
      priority: this.readPriority(),
      dueDate: this.dueDateInput.value,
    };

    if (this.editingTaskId === null) {
      this.store.add(draft);
      this.closeModal();
      this.refresh();
      this.showNotification('Task added successfully!', 'success');
      return;
    }

    this.store.update(this.editingTaskId, draft);
    this.closeModal();
    this.refresh();
    this.showNotification('Task updated successfully!', 'success');
  }

  /** Reads the <select> value and narrows it to Priority. */
  private readPriority(): Priority {
    const value = this.prioritySelect.value;
    return isTaskPriority(value) ? value : 'medium';
  }

  private validate(): boolean {
    this.clearAllErrors();
    let valid = true;

    const title = this.titleInput.value.trim();
    if (title === '') {
      this.showFieldError(this.titleInput, this.titleError, 'Task title is required');
      valid = false;
    } else if (title.length < LIMITS.TITLE_MIN) {
      this.showFieldError(this.titleInput, this.titleError, `Title must be at least ${LIMITS.TITLE_MIN} characters`);
      valid = false;
    } else if (title.length > LIMITS.TITLE_MAX) {
      this.showFieldError(this.titleInput, this.titleError, `Title must be less than ${LIMITS.TITLE_MAX} characters`);
      valid = false;
    }

    if (this.dueDateInput.value !== '') {
      if (parseDateOnly(this.dueDateInput.value).getTime() < startOfToday().getTime()) {
        this.showFieldError(this.dueDateInput, this.dateError, 'Due date cannot be in the past');
        valid = false;
      }
    }

    if (this.descriptionInput.value.length > LIMITS.DESCRIPTION_MAX) {
      this.showFieldError(
        this.descriptionInput,
        this.descriptionError,
        `Description must be less than ${LIMITS.DESCRIPTION_MAX} characters`,
      );
      valid = false;
    }

    return valid;
  }

  private showFieldError(field: HTMLElement, errorElement: HTMLElement, message: string): void {
    field.classList.add('has-error');
    errorElement.textContent = message;
    errorElement.classList.remove('is-hidden');
  }

  private clearFieldError(field: HTMLElement, errorElement: HTMLElement): void {
    field.classList.remove('has-error');
    errorElement.textContent = '';
    errorElement.classList.add('is-hidden');
  }

  private clearAllErrors(): void {
    this.clearFieldError(this.titleInput, this.titleError);
    this.clearFieldError(this.dueDateInput, this.dateError);
    this.clearFieldError(this.descriptionInput, this.descriptionError);
  }

  private updateCharCount(): void {
    const length = this.descriptionInput.value.length;
    this.charCount.textContent = `${length}/${LIMITS.DESCRIPTION_MAX}`;
    this.charCount.classList.toggle('is-over', length > LIMITS.DESCRIPTION_MAX);
  }

  private refresh(): void {
    this.renderer.render();
  }

  private showNotification(message: string, kind: NotificationKind): void {
    const previous = document.querySelector('.notification');
    if (previous !== null) {
      previous.remove();
    }

    const notification = document.createElement('div');
    notification.className = `notification ${kind}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    window.setTimeout(() => {
      notification.classList.add('fade-out');
      window.setTimeout(() => notification.remove(), TIMING.FADE_OUT_MS);
    }, TIMING.NOTIFICATION_MS);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new KanbanApp();
});
