import { describe, expect, it } from 'vitest';
import { groupByDay, monthGrid, monthOf, shiftMonth } from '@/lib/agenda';

describe('agenda des devoirs', () => {
  it('affiche 6 semaines qui commencent un lundi', () => {
    const grid = monthGrid(2026, 11); // décembre 2026 : le 1er est un mardi
    expect(grid).toHaveLength(42);
    expect(grid[0]).toEqual({ iso: '2026-11-30', day: 30, inMonth: false });
    expect(grid[1]).toEqual({ iso: '2026-12-01', day: 1, inMonth: true });
    expect(grid.filter(c => c.inMonth)).toHaveLength(31);
    expect(grid[41]!.iso).toBe('2027-01-10');
  });
  it('un mois qui commence un lundi n’a pas de jours avant', () => {
    const grid = monthGrid(2026, 5); // juin 2026 : le 1er est un lundi
    expect(grid[0]).toEqual({ iso: '2026-06-01', day: 1, inMonth: true });
  });
  it('gère février d’une année bissextile', () => {
    expect(monthGrid(2028, 1).filter(c => c.inMonth)).toHaveLength(29);
    expect(monthGrid(2027, 1).filter(c => c.inMonth)).toHaveLength(28);
  });
  it('passe d’une année à l’autre', () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2027, 0, -1)).toEqual({ year: 2026, month: 11 });
    expect(shiftMonth(2026, 5, 0)).toEqual({ year: 2026, month: 5 });
  });
  it('regroupe les devoirs par jour', () => {
    const days = groupByDay([{ due_date: '2026-12-03', id: 'a' }, { due_date: '2026-12-03', id: 'b' }, { due_date: '2026-12-04', id: 'c' }]);
    expect(days.get('2026-12-03')!.map(x => x.id)).toEqual(['a', 'b']);
    expect(days.get('2026-12-04')!.map(x => x.id)).toEqual(['c']);
    expect(days.get('2026-12-05')).toBeUndefined();
  });
  it('lit l’année et le mois d’un jour', () => {
    expect(monthOf('2026-12-26')).toEqual({ year: 2026, month: 11 });
  });
});
