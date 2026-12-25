export type TextField = HTMLInputElement | HTMLTextAreaElement;

/** Writes the text without telling anyone; the caller reports the change. */
export function writeValue(field: TextField, value: string) {
  // through the prototype's setter: React replaces the one on the element
  // and would otherwise take the new value for one it already knows
  const prototype =
    field instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
  if (setter) setter.call(field, value);
  else field.value = value;
}

/**
 * Sets the text of a field so that React's onChange hears about it. Sent as
 * `change`, not `input`: the phonetic keyboard listens to `input` and would
 * open its suggestions for text nobody is typing.
 */
export function setFieldValue(field: TextField, value: string, caret?: number) {
  writeValue(field, value);
  field.dispatchEvent(new Event("change", { bubbles: true }));
  if (caret !== undefined) field.setSelectionRange(caret, caret);
}
