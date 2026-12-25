/** Small helpers for finding elements and escaping text. */

/**
 * Finds an element by id and checks its type at the same time.
 * T is inferred from the constructor you pass, so the result is an HTMLInputElement
 * when you ask for HTMLInputElement, and you never need a cast.
 */
function getRequiredElement<T extends HTMLElement>(id: string, type: new () => T): T {
  const element = document.getElementById(id);
  if (element === null) {
    throw new Error(`Element #${id} was not found in index.html`);
  }
  if (!(element instanceof type)) {
    throw new Error(`Element #${id} is not a ${type.name}`);
  }
  return element;
}

/** Turns user text into safe HTML, so a title like <b> cannot break the card. */
function escapeHtml(value: string): string {
  const holder = document.createElement('div');
  holder.textContent = value;
  return holder.innerHTML;
}

/** Puts an inline SVG icon inside an element. */
function setIcon(element: HTMLElement, name: IconName, size = 16): void {
  element.innerHTML = icon(name, size);
}
