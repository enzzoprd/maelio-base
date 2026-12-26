export const SUBJECT_COLORS = ['rouge', 'orange', 'jaune', 'vert', 'bleu', 'violet', 'rose'] as const;
export type SubjectColor = (typeof SUBJECT_COLORS)[number];

export const SUBJECT_COLOR_HEX: Record<SubjectColor, string> = {
  rouge: '#dc2626', orange: '#ea580c', jaune: '#ca8a04', vert: '#16a34a', bleu: '#2563eb', violet: '#7c3aed', rose: '#db2777',
};

/** Couleur d'une matière, ou undefined si aucune (ou valeur inconnue). */
export function subjectColorHex(color: string | null | undefined): string | undefined {
  return color && (SUBJECT_COLORS as readonly string[]).includes(color) ? SUBJECT_COLOR_HEX[color as SubjectColor] : undefined;
}

/** Échange deux chapitres voisins et renvoie les positions à écrire (uniquement celles qui changent). */
export function reorder<T extends { id: string; position: number }>(items: T[], id: string, direction: -1 | 1): { id: string; position: number }[] {
  const from = items.findIndex(i => i.id === id);
  const to = from + direction;
  if (from < 0 || to < 0 || to >= items.length) return [];
  const next = items.slice();
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved as T);
  return next.flatMap((item, index) => (item.position !== index + 1 ? [{ id: item.id, position: index + 1 }] : []));
}
