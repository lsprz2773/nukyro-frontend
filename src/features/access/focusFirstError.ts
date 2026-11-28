/**
 * After a failed submit, moves the focus to the first field with an error so screen readers
 * announce the field and its message (WCAG 3.3.1 / 4.1.3). It waits one tick so the message and
 * `aria-describedby` are already rendered when the field gets the focus.
 */
export function focusFirstError(
  form: HTMLFormElement,
  errors: Partial<Record<string, string>>,
  order: readonly string[],
): void {
  const first = order.find((name) => errors[name]);
  if (!first) return;
  const field = form.elements.namedItem(first);
  if (!(field instanceof HTMLElement)) return;
  setTimeout(() => field.focus(), 0);
}
