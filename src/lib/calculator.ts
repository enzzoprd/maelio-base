// Petit calculateur scientifique : un analyseur d'expressions écrit à la main (aucun eval, aucune bibliothèque).

export type AngleMode = 'deg' | 'rad';
export type CalcResult = { ok: true; value: number; text: string } | { ok: false; error: string };

class CalcError extends Error {}

type Token = { kind: 'num'; value: number } | { kind: 'id'; name: string } | { kind: 'op'; op: string };

const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'ln', 'log', 'sqrt', 'cbrt', 'abs', 'exp']);
const CONSTANTS = new Set(['pi', 'e', 'ans']);
const MAX_LENGTH = 200;

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[−–—]/g, '-')
    .replace(/,/g, '.')
    .replace(/π/g, ' pi ')
    .replace(/√/g, ' sqrt ')
    .replace(/∛/g, ' cbrt ')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/rép/g, 'ans');
}

function tokenize(input: string): Token[] {
  const s = normalize(input);
  const tokens: Token[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i] as string;
    if (/\s/.test(ch)) { i += 1; continue; }
    const rest = s.slice(i);
    const num = /^(\d+\.?\d*|\.\d+)/.exec(rest);
    if (num) { tokens.push({ kind: 'num', value: Number(num[0]) }); i += num[0].length; continue; }
    const id = /^[a-z]+/.exec(rest);
    if (id) {
      const name = id[0];
      if (!FUNCTIONS.has(name) && !CONSTANTS.has(name)) throw new CalcError(`« ${name} » n’est pas reconnu`);
      tokens.push({ kind: 'id', name });
      i += name.length;
      continue;
    }
    if ('+-*/^()!%'.includes(ch)) { tokens.push({ kind: 'op', op: ch }); i += 1; continue; }
    throw new CalcError(`Caractère non reconnu : ${ch}`);
  }
  return tokens;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > 170) throw new CalcError('La factorielle demande un entier entre 0 et 170');
  let result = 1;
  for (let i = 2; i <= n; i += 1) result *= i;
  return result;
}

const tidy = (x: number) => (Math.abs(x) < 1e-14 ? 0 : x);

function evaluate(tokens: Token[], angle: AngleMode, ans: number): number {
  let pos = 0;
  const peek = () => tokens[pos];
  const isOp = (t: Token | undefined, op: string) => t?.kind === 'op' && t.op === op;
  const startsPrimary = (t: Token | undefined) => t !== undefined && (t.kind === 'id' || isOp(t, '('));
  const toRad = (x: number) => (angle === 'deg' ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (angle === 'deg' ? (x * 180) / Math.PI : x);

  function applyFunction(name: string, x: number): number {
    switch (name) {
      case 'sin': return tidy(Math.sin(toRad(x)));
      case 'cos': return tidy(Math.cos(toRad(x)));
      case 'tan':
        if (angle === 'deg' && Math.abs((((x % 180) + 180) % 180) - 90) < 1e-9) throw new CalcError('tan n’est pas défini pour cet angle');
        return tidy(Math.tan(toRad(x)));
      case 'asin':
        if (x < -1 || x > 1) throw new CalcError('asin demande une valeur entre −1 et 1');
        return fromRad(Math.asin(x));
      case 'acos':
        if (x < -1 || x > 1) throw new CalcError('acos demande une valeur entre −1 et 1');
        return fromRad(Math.acos(x));
      case 'atan': return fromRad(Math.atan(x));
      case 'ln':
        if (x <= 0) throw new CalcError('ln demande un nombre strictement positif');
        return Math.log(x);
      case 'log':
        if (x <= 0) throw new CalcError('log demande un nombre strictement positif');
        return Math.log10(x);
      case 'sqrt':
        if (x < 0) throw new CalcError('La racine carrée d’un nombre négatif n’est pas réelle');
        return Math.sqrt(x);
      case 'cbrt': return Math.cbrt(x);
      case 'abs': return Math.abs(x);
      case 'exp': return Math.exp(x);
      default: throw new CalcError(`« ${name} » n’est pas reconnu`);
    }
  }

  function expr(): number {
    let v = term();
    for (;;) {
      const t = peek();
      if (isOp(t, '+')) { pos += 1; v += term(); }
      else if (isOp(t, '-')) { pos += 1; v -= term(); }
      else return v;
    }
  }

  function term(): number {
    let v = unary();
    for (;;) {
      const t = peek();
      if (isOp(t, '*')) { pos += 1; v *= unary(); }
      else if (isOp(t, '/')) { pos += 1; v /= unary(); }
      else if (startsPrimary(t)) { v *= unary(); } // multiplication implicite : 2π, 3(4+1), 2sin(30)
      else return v;
    }
  }

  function unary(): number {
    const t = peek();
    if (isOp(t, '-')) { pos += 1; return -unary(); }
    if (isOp(t, '+')) { pos += 1; return unary(); }
    return power();
  }

  function power(): number {
    const base = postfix();
    if (isOp(peek(), '^')) { pos += 1; return Math.pow(base, unary()); }
    return base;
  }

  function postfix(): number {
    let v = primary();
    for (;;) {
      const t = peek();
      if (isOp(t, '!')) { pos += 1; v = factorial(v); }
      else if (isOp(t, '%')) { pos += 1; v /= 100; }
      else return v;
    }
  }

  function closeParen() {
    const t = peek();
    if (t === undefined) return; // parenthèse finale facultative
    if (isOp(t, ')')) { pos += 1; return; }
    throw new CalcError('Parenthèse attendue');
  }

  function primary(): number {
    const t = tokens[pos];
    pos += 1;
    if (t === undefined) throw new CalcError('Calcul incomplet');
    if (t.kind === 'num') return t.value;
    if (t.kind === 'op' && t.op === '(') {
      const v = expr();
      closeParen();
      return v;
    }
    if (t.kind === 'id') {
      if (t.name === 'pi') return Math.PI;
      if (t.name === 'e') return Math.E;
      if (t.name === 'ans') return ans;
      if (!isOp(peek(), '(')) throw new CalcError(`${t.name} doit être suivi d’une parenthèse, par exemple ${t.name}(30)`);
      pos += 1;
      const arg = expr();
      closeParen();
      return applyFunction(t.name, arg);
    }
    throw new CalcError('Expression invalide');
  }

  const value = expr();
  if (pos < tokens.length) throw new CalcError('Expression invalide');
  return value;
}

/** Écrit un résultat en français : 12 chiffres significatifs, virgule décimale. */
export function formatResult(x: number): string {
  if (x === 0 || Math.abs(x) < 1e-12) return '0';
  const rounded = Number(x.toPrecision(12));
  const abs = Math.abs(rounded);
  const text = abs >= 1e12 || abs < 1e-6 ? rounded.toExponential(8).replace(/\.?0+e/, 'e') : String(rounded);
  return text.replace('.', ',');
}

export function calculate(input: string, options: { angle: AngleMode; ans?: number }): CalcResult {
  try {
    if (input.length > MAX_LENGTH) throw new CalcError('Calcul trop long');
    const tokens = tokenize(input);
    if (tokens.length === 0) throw new CalcError('Écris un calcul');
    const value = evaluate(tokens, options.angle, options.ans ?? 0);
    if (!Number.isFinite(value)) throw new CalcError('Résultat non défini (division par zéro ?)');
    return { ok: true, value, text: formatResult(value) };
  } catch (error) {
    if (error instanceof CalcError) return { ok: false, error: error.message };
    return { ok: false, error: 'Calcul impossible' };
  }
}
