import { useMemo, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { groupByDay, monthGrid, monthOf, shiftMonth } from '@/lib/agenda';
import { dateLocale, tr } from '@/lib/i18n';
import { isoDay, type Homework } from '@/lib/workspace';

const format = (options: Intl.DateTimeFormatOptions, date: Date) => new Intl.DateTimeFormat(dateLocale(), { ...options, timeZone: 'UTC' }).format(date);

/** Vue calendrier des devoirs : un mois, les jours à devoirs sont marqués, un clic affiche les devoirs du jour. */
export function HomeworkCalendar({ items, renderRow }: { items: Homework[]; renderRow: (h: Homework) => ReactNode }) {
  const today = isoDay();
  const [cursor, setCursor] = useState(() => monthOf(today));
  const [selected, setSelected] = useState(today);
  const days = useMemo(() => groupByDay(items), [items]);
  const grid = useMemo(() => monthGrid(cursor.year, cursor.month), [cursor]);
  const weekdays = Array.from({ length: 7 }, (_, i) => format({ weekday: 'short' }, new Date(Date.UTC(2026, 5, 1 + i))));
  const chosen = days.get(selected) ?? [];

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-2">
        <Button variant="ghost" size="icon" onClick={() => setCursor(c => shiftMonth(c.year, c.month, -1))} aria-label={tr('Mois précédent')} title={tr('Mois précédent')}><ChevronLeft size={18}/></Button>
        <h2 className="text-lg font-medium capitalize" aria-live="polite">{format({ month: 'long', year: 'numeric' }, new Date(Date.UTC(cursor.year, cursor.month, 1)))}</h2>
        <Button variant="ghost" size="icon" onClick={() => setCursor(c => shiftMonth(c.year, c.month, 1))} aria-label={tr('Mois suivant')} title={tr('Mois suivant')}><ChevronRight size={18}/></Button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground" aria-hidden="true">
        {weekdays.map(w => <div key={w} className="py-1 capitalize">{w}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {grid.map(cell => {
          const here = days.get(cell.iso) ?? [];
          const todo = here.filter(h => !h.done).length;
          const label = format({ weekday: 'long', day: 'numeric', month: 'long' }, new Date(`${cell.iso}T00:00:00Z`));
          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => { setSelected(cell.iso); if (!cell.inMonth) setCursor(monthOf(cell.iso)); }}
              aria-label={todo > 0 ? tr('{0}, {1} à faire', label, todo) : label}
              aria-pressed={cell.iso === selected}
              className={`flex min-h-12 flex-col items-center justify-start rounded-md border p-1 text-sm transition-colors hover:bg-accent focus-visible:outline focus-visible:outline-2 ${cell.inMonth ? 'bg-card' : 'bg-muted/40 text-muted-foreground'} ${cell.iso === selected ? 'border-foreground' : ''} ${cell.iso === today ? 'font-semibold underline underline-offset-4' : ''}`}
            >
              <span>{cell.day}</span>
              {here.length > 0 && <span className={`mt-1 h-1.5 w-1.5 rounded-full ${todo > 0 ? 'bg-foreground' : 'bg-muted-foreground/50'}`} aria-hidden="true"/>}
            </button>
          );
        })}
      </div>

      <div className="mt-4">
        <h3 className="mb-2 font-medium">{tr('Devoirs du {0}', format({ weekday: 'long', day: 'numeric', month: 'long' }, new Date(`${selected}T00:00:00Z`)))}</h3>
        {chosen.length === 0 ? <p className="empty-copy">{tr('Aucun devoir ce jour-là.')}</p> : <ul className="grid gap-3">{chosen.map(renderRow)}</ul>}
      </div>
    </section>
  );
}
