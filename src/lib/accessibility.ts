// Réglages d'accessibilité (mode dyslexie, taille du texte, lecture à voix haute…) et thème clair/sombre.
// Tout est appliqué par des attributs sur <html> et une feuille de style injectée : aucune dépendance externe.

export const TEXT_SIZES = [100, 115, 130, 150] as const;
export type TextSize = (typeof TEXT_SIZES)[number];

export type Theme = 'clair' | 'sombre' | 'auto';
export const THEMES: readonly Theme[] = ['clair', 'sombre', 'auto'];

export type A11ySettings = {
  theme: Theme;
  textSize: TextSize;
  readableFont: boolean;
  spacing: boolean;
  cream: boolean;
  narrow: boolean;
  ruler: boolean;
  readAloud: boolean;
};

export const DEFAULT_SETTINGS: A11ySettings = { theme: 'clair', textSize: 100, readableFont: false, spacing: false, cream: false, narrow: false, ruler: false, readAloud: false };

/** Ce que active le bouton « Mode dyslexie ». */
export const DYSLEXIA_PRESET: A11ySettings = { theme: 'clair', textSize: 115, readableFont: true, spacing: true, cream: true, narrow: true, ruler: true, readAloud: true };

export const STORAGE_KEY = 'maelio-accessibility';

const BOOLEAN_KEYS = ['readableFont', 'spacing', 'cream', 'narrow', 'ruler', 'readAloud'] as const;

/** Reconstruit des réglages valides à partir de n'importe quelle valeur (JSON abîmé, ancienne version…). */
export function normalize(raw: unknown): A11ySettings {
  const out: A11ySettings = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== 'object') return out;
  const source = raw as Record<string, unknown>;
  if (typeof source['theme'] === 'string' && (THEMES as readonly string[]).includes(source['theme'])) out.theme = source['theme'] as Theme;
  if (typeof source['textSize'] === 'number' && (TEXT_SIZES as readonly number[]).includes(source['textSize'])) out.textSize = source['textSize'] as TextSize;
  for (const key of BOOLEAN_KEYS) if (typeof source[key] === 'boolean') out[key] = source[key] as boolean;
  return out;
}

export function parseStored(text: string | null): A11ySettings | null {
  if (!text) return null;
  try { return normalize(JSON.parse(text)); } catch { return null; }
}

export const sameSettings = (a: A11ySettings, b: A11ySettings) => JSON.stringify(a) === JSON.stringify(b);

/** Le mode dyslexie est « actif » quand tous ses réglages sont au niveau du préréglage ou au-dessus. */
export function dyslexiaActive(s: A11ySettings): boolean {
  return s.textSize >= DYSLEXIA_PRESET.textSize && BOOLEAN_KEYS.every(key => s[key] || !DYSLEXIA_PRESET[key]);
}

export function toggleDyslexia(s: A11ySettings): A11ySettings {
  // Le thème (clair/sombre) n'est pas un réglage de dyslexie : on le garde tel quel.
  return dyslexiaActive(s) ? { ...DEFAULT_SETTINGS, theme: s.theme } : { ...DYSLEXIA_PRESET, theme: s.theme };
}

export const READABLE_FONT_STACK = 'Lexend, Verdana, "Trebuchet MS", "Atkinson Hyperlegible", "Segoe UI", Tahoma, sans-serif';

/** Feuille de style correspondant aux réglages (les attributs sont posés sur <html>). */
export const ACCESSIBILITY_CSS = `
html[data-a11y-size="115"] { font-size: 115%; }
html[data-a11y-size="130"] { font-size: 130%; }
html[data-a11y-size="150"] { font-size: 150%; }
html[data-a11y-font] body, html[data-a11y-font] body *:not(code):not(pre):not(.font-mono) { font-family: ${READABLE_FONT_STACK} !important; }
html[data-a11y-spacing] body *:not(code):not(pre) { letter-spacing: 0.04em !important; word-spacing: 0.14em !important; }
html[data-a11y-spacing] body :is(p, li, td, th, blockquote, textarea) { line-height: 1.8 !important; }
html[data-a11y-cream] body, html[data-a11y-cream] :is(.app-shell, .main-shell, .topbar, .sidebar, main, .page) { background: #fbf5e6 !important; color: #222 !important; }
html[data-a11y-cream] :is(.bg-card, .bg-background, .bg-muted) { background-color: #fff9ea !important; }
html[data-a11y-narrow] main :is(p, li, blockquote) { max-width: 65ch; }
`;

/** Palette du mode sombre : remplace les variables de couleur de styles.css quand <html> porte la classe « dark ». */
export const DARK_CSS = `
html.dark { color-scheme: dark;
  --background: oklch(.19 .01 165); --foreground: oklch(.93 .008 160);
  --card: oklch(.235 .012 165); --primary: oklch(.74 .12 165); --primary-foreground: oklch(.17 .02 165);
  --secondary: oklch(.285 .012 165); --muted: oklch(.285 .012 165); --muted-foreground: oklch(.74 .014 160);
  --accent: oklch(.31 .04 165); --border: oklch(.34 .012 165); --destructive: oklch(.68 .19 25); --overlay: oklch(.1 .01 160 / .6);
  --tint-ai: oklch(.31 .04 164); --ink-ai: oklch(.83 .09 165);
  --tint-scan: oklch(.31 .04 245); --ink-scan: oklch(.82 .09 245);
  --tint-transform: oklch(.33 .04 82); --ink-transform: oklch(.86 .08 80);
  --tint-tools: oklch(.31 .04 305); --ink-tools: oklch(.83 .07 305);
  --illustration-line: oklch(.68 .05 163); --illustration-fill: oklch(.3 .03 163);
}
html.dark img:not([data-keep-colors]) { filter: brightness(.92); }
`;

/** Le thème effectif : « auto » suit la préférence du système. */
export const isDark = (theme: Theme, systemPrefersDark: boolean) => theme === 'sombre' || (theme === 'auto' && systemPrefersDark);

export function applyToDocument(s: A11ySettings, doc: Document = document, systemPrefersDark = false): void {
  const root = doc.documentElement;
  const dark = isDark(s.theme, systemPrefersDark);
  if (dark) root.classList.add('dark'); else root.classList.remove('dark');
  const flag = (name: string, on: boolean) => { if (on) root.setAttribute(name, ''); else root.removeAttribute(name); };
  if (s.textSize === 100) root.removeAttribute('data-a11y-size'); else root.setAttribute('data-a11y-size', String(s.textSize));
  flag('data-a11y-font', s.readableFont);
  flag('data-a11y-spacing', s.spacing);
  flag('data-a11y-cream', s.cream && !dark); // le fond crème n'a pas de sens en mode sombre
  flag('data-a11y-narrow', s.narrow);
  let style = doc.getElementById('maelio-a11y-style');
  if (!style) {
    style = doc.createElement('style');
    style.id = 'maelio-a11y-style';
    style.textContent = ACCESSIBILITY_CSS + DARK_CSS;
    doc.head.appendChild(style);
  }
}

/** Découpe un texte en morceaux courts pour la synthèse vocale (les longs textes s'arrêtent sinon sur certains navigateurs). */
export function splitForSpeech(text: string, max = 220): string[] {
  const sentences = text.replace(/\s+/g, ' ').trim().split(/(?<=[.!?…:;])\s+/).filter(Boolean);
  const chunks: string[] = [];
  let current = '';
  const push = () => { if (current) { chunks.push(current); current = ''; } };
  for (const sentence of sentences) {
    if (sentence.length > max) {
      push();
      let part = '';
      for (const word of sentence.split(' ')) {
        if (part && (part + ' ' + word).length > max) { chunks.push(part); part = word; } else part = part ? part + ' ' + word : word;
      }
      current = part;
      continue;
    }
    if (current && (current + ' ' + sentence).length > max) push();
    current = current ? current + ' ' + sentence : sentence;
  }
  push();
  return chunks;
}
