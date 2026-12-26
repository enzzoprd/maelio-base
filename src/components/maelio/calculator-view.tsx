import { getLang, tr } from '@/lib/i18n';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { calculate, type AngleMode } from '@/lib/calculator';

type Key = { label: string; insert?: string; action?: 'clear' | 'back' | 'equals'; aria?: string; tone?: 'num' | 'fn' | 'eq' };

const k = (label: string, insert: string, tone: Key['tone'] = 'fn', aria?: string): Key => ({ label, insert, tone, ...(aria ? { aria } : {}) });
const num = (d: string): Key => k(d, d, 'num');

const ROWS: Key[][] = [
  [k('sin', 'sin('), k('cos', 'cos('), k('tan', 'tan('), k('(', '('), k(')', ')')],
  [k('sin⁻¹', 'asin(', 'fn', 'arc sinus'), k('cos⁻¹', 'acos(', 'fn', 'arc cosinus'), k('tan⁻¹', 'atan(', 'fn', 'arc tangente'), k('π', 'π', 'fn', 'pi'), k('e', 'e', 'fn', 'nombre e')],
  [k('ln', 'ln(', 'fn', 'logarithme népérien'), k('log', 'log(', 'fn', 'logarithme décimal'), k('√', '√(', 'fn', 'racine carrée'), k('x²', '^2', 'fn', 'au carré'), k('xʸ', '^', 'fn', 'puissance')],
  [num('7'), num('8'), num('9'), k('÷', '÷', 'fn', 'divisé par'), { label: '⌫', action: 'back', aria: 'Effacer le dernier caractère', tone: 'fn' }],
  [num('4'), num('5'), num('6'), k('×', '×', 'fn', 'multiplié par'), { label: 'C', action: 'clear', aria: 'Tout effacer', tone: 'fn' }],
  [num('1'), num('2'), num('3'), k('−', '−', 'fn', 'moins'), k('Rép', 'ans', 'fn', 'dernier résultat')],
  [num('0'), k(',', ',', 'num', 'virgule'), k('!', '!', 'fn', 'factorielle'), k('+', '+', 'fn', 'plus'), { label: '=', action: 'equals', aria: 'Calculer', tone: 'eq' }],
];

/** Le calcul garde la virgule en interne ; en anglais, on affiche un point. */
const decimal = (text: string) => (getLang() === 'en' ? text.replace(',', '.') : text);

type Output = { ok: true; text: string } | { ok: false; error: string } | null;
type HistoryItem = { expr: string; text: string };

export function CalculatorView() {
  const inputRef = useRef<HTMLInputElement>(null);
  const selection = useRef({ start: 0, end: 0 });
  const pendingCursor = useRef<number | null>(null);
  const [expr, setExpr] = useState('');
  const [angle, setAngle] = useState<AngleMode>('deg');
  const [ans, setAns] = useState(0);
  const [output, setOutput] = useState<Output>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    if (pendingCursor.current === null || !inputRef.current) return;
    const pos = pendingCursor.current;
    pendingCursor.current = null;
    inputRef.current.setSelectionRange(pos, pos);
  }, [expr]);

  function rememberSelection(el: HTMLInputElement) {
    selection.current = { start: el.selectionStart ?? el.value.length, end: el.selectionEnd ?? el.value.length };
  }

  function replaceSelection(text: string, deleteBefore = false) {
    const length = expr.length;
    let start = Math.min(selection.current.start, length);
    const end = Math.min(selection.current.end, length);
    if (deleteBefore && start === end) start = Math.max(0, start - 1);
    const next = expr.slice(0, start) + text + expr.slice(end);
    const cursor = start + text.length;
    selection.current = { start: cursor, end: cursor };
    pendingCursor.current = cursor;
    setExpr(next);
    setOutput(null);
  }

  function equals() {
    const result = calculate(expr, { angle, ans });
    if (result.ok) {
      setOutput({ ok: true, text: result.text });
      setAns(result.value);
      setHistory(h => [{ expr, text: result.text }, ...h].slice(0, 8));
    } else {
      setOutput({ ok: false, error: result.error });
    }
  }

  function press(key: Key) {
    if (key.action === 'clear') { setExpr(''); setOutput(null); selection.current = { start: 0, end: 0 }; return; }
    if (key.action === 'back') { replaceSelection('', true); return; }
    if (key.action === 'equals') { equals(); return; }
    if (key.insert) replaceSelection(key.insert);
  }

  const variant = (tone: Key['tone']) => (tone === 'eq' ? 'default' : tone === 'num' ? 'secondary' : 'outline');

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="calc-input">{tr('Calcul')}</Label>
          <Button type="button" size="sm" variant="outline" onClick={() => setAngle(a => (a === 'deg' ? 'rad' : 'deg'))} aria-label={tr('Unité des angles : {0}. Appuie pour changer.', angle === 'deg' ? tr('degrés') : 'radians')}>
            {angle === 'deg' ? tr('DEG (degrés)') : 'RAD (radians)'}
          </Button>
        </div>
        <input
          id="calc-input"
          ref={inputRef}
          value={expr}
          onChange={e => { setExpr(e.target.value); setOutput(null); rememberSelection(e.currentTarget); }}
          onSelect={e => rememberSelection(e.currentTarget)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); equals(); } }}
          inputMode="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder={tr('Ex. : 2(3+4) ou sin(30)')}
          className="h-12 w-full rounded-md border bg-background px-3 text-right text-lg"
          maxLength={200}
        />
        <div role="status" aria-live="polite" className="min-h-8 text-right">
          {output?.ok && <span className="text-2xl font-semibold">= {decimal(output.text)}</span>}
          {output && !output.ok && <span className="text-sm text-destructive">{tr(output.error)}</span>}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1.5">
        {ROWS.flat().map((key, i) => (
          <Button key={i} type="button" variant={variant(key.tone)} className="h-10 px-0 text-sm" aria-label={tr(key.aria ?? key.label)} onClick={() => press(key)}>
            {decimal(tr(key.label))}
          </Button>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">{tr('Tu peux aussi taper au clavier. Les fonctions s’écrivent avec une parenthèse : sin(30), √(16), ln(2).')}</p>

      {history.length > 0 && (
        <section aria-label={tr('Historique des calculs')} className="space-y-1">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium">{tr('Historique')}</h3>
            <Button type="button" variant="ghost" size="sm" onClick={() => setHistory([])}>{tr('Effacer')}</Button>
          </div>
          <ul className="space-y-1">
            {history.map((item, i) => (
              <li key={i}>
                <Button type="button" variant="ghost" className="h-auto w-full justify-between gap-2 px-2 py-1.5 text-sm font-normal" onClick={() => { setExpr(item.expr); setOutput(null); selection.current = { start: item.expr.length, end: item.expr.length }; }} aria-label={tr('Réutiliser le calcul {0}, résultat {1}', item.expr, decimal(item.text))}>
                  <span className="truncate text-muted-foreground">{item.expr}</span>
                  <span className="shrink-0 font-medium">= {decimal(item.text)}</span>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
