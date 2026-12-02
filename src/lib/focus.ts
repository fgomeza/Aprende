/** Stable callback ref: focuses the element once, when it mounts. */
export function focusOnMount(el: HTMLElement | null) {
  el?.focus();
}

/** Stable callback ref: focuses the first button or link inside, once, when it mounts. */
export function focusFirstInside(el: HTMLElement | null) {
  el?.querySelector<HTMLElement>('button, a')?.focus();
}
