/** Calcul de la vue calendrier des devoirs. Fonctions pures (aucun accès à la base), dates en texte AAAA-MM-JJ. */
export type AgendaCell = { iso: string; day: number; inMonth: boolean };

const pad = (n: number) => String(n).padStart(2, '0');
const toIso = (date: Date) => `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;

/** Les 6 semaines (42 cases) d'un mois, la semaine commençant le lundi. `month` va de 0 (janvier) à 11. */
export function monthGrid(year: number, month: number): AgendaCell[] {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(Date.UTC(year, month, 1 - offset + i));
    return { iso: toIso(date), day: date.getUTCDate(), inMonth: date.getUTCMonth() === month };
  });
}

/** Mois précédent (−1) ou suivant (+1), l'année change toute seule. */
export function shiftMonth(year: number, month: number, step: number): { year: number; month: number } {
  const date = new Date(Date.UTC(year, month + step, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() };
}

/** Regroupe les devoirs par jour d'échéance. */
export function groupByDay<T extends { due_date: string }>(items: readonly T[]): Map<string, T[]> {
  const days = new Map<string, T[]>();
  for (const item of items) days.set(item.due_date, [...(days.get(item.due_date) ?? []), item]);
  return days;
}

/** Année et mois (0 à 11) d'un jour AAAA-MM-JJ. */
export function monthOf(iso: string): { year: number; month: number } {
  return { year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) - 1 };
}
