import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouteContext } from '@tanstack/react-router';
import { Accessibility, Square, Volume2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import {
  DEFAULT_SETTINGS, STORAGE_KEY, TEXT_SIZES, THEMES, applyToDocument, dyslexiaActive, normalize, parseStored, sameSettings, splitForSpeech, toggleDyslexia,
  type A11ySettings, type Theme,
} from '@/lib/accessibility';

const OPTIONS: { key: Exclude<keyof A11ySettings, 'textSize' | 'theme'>; label: string; hint: string }[] = [
  { key: 'readableFont', label: 'Police facile à lire', hint: 'Police Lexend, conçue pour faciliter la lecture.' },
  { key: 'spacing', label: 'Espacement plus large', hint: 'Plus de place entre les lettres, les mots et les lignes.' },
  { key: 'cream', label: 'Fond crème', hint: 'Remplace le blanc pur, moins éblouissant.' },
  { key: 'narrow', label: 'Lignes courtes', hint: 'Le texte ne court plus d’un bord à l’autre de l’écran.' },
  { key: 'ruler', label: 'Surligner la ligne lue', hint: 'Une bande suit ta souris pour garder le fil.' },
  { key: 'readAloud', label: 'Lecture à voix haute', hint: 'Sélectionne un texte puis clique sur « Lire », ou lis toute la page.' },
];

const THEME_LABELS: Record<Theme, string> = { clair: 'Clair', sombre: 'Sombre', auto: 'Automatique' };

const speechAvailable = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

export function AccessibilityPanel() {
  const { user } = useRouteContext({ from: '/_authenticated' });
  const [settings, setSettings] = useState<A11ySettings>(DEFAULT_SETTINGS);
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [systemDark, setSystemDark] = useState(false);
  const [rulerY, setRulerY] = useState<number | null>(null);
  const hadLocal = useRef(false);
  const syncTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Réglages enregistrés sur cet appareil, puis sur le compte (si rien n'existe encore ici).
  useEffect(() => {
    let local: A11ySettings | null = null;
    try { local = parseStored(window.localStorage.getItem(STORAGE_KEY)); } catch { /* stockage indisponible */ }
    if (local) { hadLocal.current = true; setSettings(local); }
    let cancelled = false;
    void (async () => {
      const { data } = await supabase.from('profiles').select('accessibility').eq('user_id', user.id).maybeSingle();
      const remote = (data as { accessibility: unknown } | null)?.accessibility;
      if (!cancelled && remote && !hadLocal.current) setSettings(normalize(remote));
    })();
    return () => { cancelled = true; };
  }, [user.id]);

  // Préférence « sombre » du système, pour le thème automatique.
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(query.matches);
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => { applyToDocument(settings, document, systemDark); }, [settings, systemDark]);

  const update = useCallback((next: A11ySettings) => {
    setSettings(prev => {
      if (sameSettings(prev, next)) return prev;
      hadLocal.current = true;
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* ignoré */ }
      clearTimeout(syncTimer.current);
      syncTimer.current = setTimeout(() => {
        void supabase.from('profiles').update({ accessibility: next }).eq('user_id', user.id);
      }, 800);
      return next;
    });
  }, [user.id]);

  // Texte sélectionné (pour le bouton « Lire »).
  useEffect(() => {
    if (!settings.readAloud) { setSelection(''); return; }
    const onChange = () => setSelection(window.getSelection()?.toString().trim() ?? '');
    document.addEventListener('selectionchange', onChange);
    return () => document.removeEventListener('selectionchange', onChange);
  }, [settings.readAloud]);

  // Bande de lecture qui suit la souris.
  useEffect(() => {
    if (!settings.ruler) { setRulerY(null); return; }
    const onMove = (e: MouseEvent) => setRulerY(e.clientY);
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [settings.ruler]);

  const stop = useCallback(() => {
    if (speechAvailable()) window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);
  useEffect(() => stop, [stop]);
  useEffect(() => { if (!settings.readAloud) stop(); }, [settings.readAloud, stop]);

  function speak(text: string) {
    if (!speechAvailable() || !text.trim()) return;
    window.speechSynthesis.cancel();
    const voice = window.speechSynthesis.getVoices().find(v => v.lang.toLowerCase().startsWith('fr'));
    const chunks = splitForSpeech(text);
    chunks.forEach((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = 'fr-FR';
      if (voice) utterance.voice = voice;
      utterance.rate = 0.95;
      if (index === chunks.length - 1) { utterance.onend = () => setSpeaking(false); utterance.onerror = () => setSpeaking(false); }
      window.speechSynthesis.speak(utterance);
    });
    setSpeaking(true);
  }

  const readPage = () => speak((document.querySelector<HTMLElement>('main')?.innerText ?? document.body.innerText ?? '').slice(0, 20000));
  const active = dyslexiaActive(settings);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={() => setOpen(true)}
        aria-label="Ouvrir les réglages d’accessibilité"
        title="Accessibilité"
        className="fixed bottom-20 left-3 z-40 rounded-full bg-card shadow-md md:bottom-4"
      >
        <Accessibility size={20}/>
      </Button>

      {settings.readAloud && speechAvailable() && (
        <div className="fixed bottom-36 left-1/2 z-40 flex -translate-x-1/2 gap-2 md:bottom-16" role="region" aria-label="Lecture à voix haute">
          {speaking ? (
            <Button type="button" onClick={stop} onMouseDown={e => e.preventDefault()}><Square/>Arrêter la lecture</Button>
          ) : selection ? (
            <Button type="button" onClick={() => speak(selection)} onMouseDown={e => e.preventDefault()}><Volume2/>Lire la sélection</Button>
          ) : (
            <Button type="button" variant="outline" className="bg-card" onClick={readPage}><Volume2/>Lire la page</Button>
          )}
        </div>
      )}

      {settings.ruler && rulerY !== null && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 z-30" style={{ top: rulerY - 18, height: 36, background: 'rgba(250, 204, 21, 0.22)', borderTop: '1px solid rgba(202, 138, 4, 0.5)', borderBottom: '1px solid rgba(202, 138, 4, 0.5)' }}/>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogTitle>Accessibilité</DialogTitle>
          <DialogDescription>Adapte Maelio à ta façon de lire. Tes réglages te suivent sur tous tes appareils.</DialogDescription>

          <Button type="button" variant={active ? 'default' : 'outline'} aria-pressed={active} onClick={() => update(toggleDyslexia(settings))} className="w-full">
            {active ? 'Mode dyslexie activé : cliquer pour désactiver' : 'Activer le mode dyslexie'}
          </Button>
          <p className="text-sm text-muted-foreground">Le mode dyslexie active tous les réglages ci-dessous d’un coup. Tu peux ensuite en couper un seul.</p>

          <fieldset className="space-y-2">
            <legend className="mb-1 font-medium">Thème</legend>
            <div className="flex flex-wrap gap-2">
              {THEMES.map(theme => (
                <Button key={theme} type="button" size="sm" variant={settings.theme === theme ? 'default' : 'outline'} aria-pressed={settings.theme === theme} onClick={() => update({ ...settings, theme })}>
                  {THEME_LABELS[theme]}
                </Button>
              ))}
            </div>
          </fieldset>

          <fieldset className="space-y-2">
            <legend className="mb-1 font-medium">Taille du texte</legend>
            <div className="flex flex-wrap gap-2">
              {TEXT_SIZES.map(size => (
                <Button key={size} type="button" size="sm" variant={settings.textSize === size ? 'default' : 'outline'} aria-pressed={settings.textSize === size} onClick={() => update({ ...settings, textSize: size })}>
                  {size === 100 ? 'Normal' : `${size} %`}
                </Button>
              ))}
            </div>
          </fieldset>

          <ul className="space-y-3">
            {OPTIONS.map(option => (
              <li key={option.key}>
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    role="switch"
                    className="mt-1 h-5 w-5 shrink-0"
                    checked={settings[option.key]}
                    onChange={e => update({ ...settings, [option.key]: e.target.checked })}
                  />
                  <span>
                    <span className="block font-medium">{option.label}</span>
                    <span className="block text-sm text-muted-foreground">
                      {option.key === 'readAloud' && !speechAvailable() ? 'Ton navigateur ne propose pas la lecture à voix haute.' : option.hint}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
