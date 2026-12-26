import { tr } from '@/lib/i18n';
import { Label } from '@/components/ui/label';
import { MONTHS } from '@/lib/age';

const field = 'h-10 w-full rounded-md border border-input bg-background px-3 text-sm';

/** Mois et année de naissance. « value » vaut AAAA-MM, ou reste incomplet pendant la saisie. */
export function BirthMonth({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [year = '', month = ''] = value.split('-');
  const thisYear = new Date().getFullYear();
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-medium">{tr('Mois et année de naissance')}</legend>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label htmlFor="birth-month" className="sr-only">{tr('Mois de naissance')}</Label>
          <select id="birth-month" className={field} value={month} onChange={e => onChange(`${year}-${e.target.value}`)} required>
            <option value="">{tr('Mois')}</option>
            {MONTHS.map((name, i) => <option key={name} value={String(i + 1).padStart(2, '0')}>{tr(name)}</option>)}
          </select>
        </div>
        <div>
          <Label htmlFor="birth-year" className="sr-only">{tr('Année de naissance')}</Label>
          <select id="birth-year" className={field} value={year} onChange={e => onChange(`${e.target.value}-${month}`)} required>
            <option value="">{tr('Année')}</option>
            {Array.from({ length: 100 }, (_, i) => String(thisYear - i)).map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>
    </fieldset>
  );
}
