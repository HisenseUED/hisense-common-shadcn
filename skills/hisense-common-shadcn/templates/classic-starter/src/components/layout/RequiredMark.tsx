/**
 * Red asterisk after a required field label. It is hidden from screen readers: single controls
 * carry `required` / `aria-required`; for a group (checkboxes, radios) put
 * `<span className="sr-only">（必填）</span>` after the mark.
 */
export function RequiredMark() {
  return <span aria-hidden="true" className="ml-0.5 text-destructive-foreground">*</span>
}
