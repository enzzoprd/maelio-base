// Dictée vocale : logique pure (insertion du texte dicté) séparée du composant pour pouvoir la tester.

export type EditableTarget = HTMLInputElement | HTMLTextAreaElement;

const TEXT_INPUT_TYPES = ['text', 'search', 'url', 'email', ''];

/** Vrai si l'élément accepte du texte libre (zone de texte ou champ texte). */
export function isEditable(el: EventTarget | null): el is EditableTarget {
  if (!el || typeof (el as HTMLElement).tagName !== 'string') return false;
  const node = el as HTMLElement;
  if (node.tagName === 'TEXTAREA') return !(node as HTMLTextAreaElement).readOnly && !(node as HTMLTextAreaElement).disabled;
  if (node.tagName === 'INPUT') {
    const input = node as HTMLInputElement;
    return TEXT_INPUT_TYPES.includes(input.type) && !input.readOnly && !input.disabled;
  }
  return false;
}

/** Calcule le nouveau texte après insertion de `spoken` à la sélection, avec un espace propre autour. */
export function insertAt(value: string, start: number, end: number, spoken: string): { value: string; caret: number } {
  const text = spoken.trim();
  if (!text) return { value, caret: end };
  const before = value.slice(0, start);
  const after = value.slice(end);
  const lead = before && !/[\s(«'’-]$/.test(before) ? ' ' : '';
  const trail = after && !/^[\s.,;:!?)»]/.test(after) ? ' ' : '';
  const inserted = lead + text + trail;
  return { value: before + inserted + after, caret: before.length + lead.length + text.length };
}

/** Remplace la valeur d'un champ comme si l'utilisateur tapait (React voit le changement et l'enregistrement automatique repart). */
export function setNativeValue(el: EditableTarget, value: string): void {
  const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
  if (setter) setter.call(el, value); else el.value = value;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}

export function insertSpoken(el: EditableTarget, spoken: string): void {
  const start = el.selectionStart ?? el.value.length;
  const end = el.selectionEnd ?? start;
  const result = insertAt(el.value, start, end, spoken);
  if (result.value === el.value) return;
  setNativeValue(el, result.value);
  try { el.setSelectionRange(result.caret, result.caret); } catch { /* certains types de champ n'ont pas de curseur */ }
}
