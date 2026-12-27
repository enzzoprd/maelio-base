import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { getLang } from '@/lib/i18n';
import { insertSpoken, isEditable, type EditableTarget } from '@/lib/dictation';

type Recognition = {
  lang: string; continuous: boolean; interimResults: boolean;
  start: () => void; stop: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

function getRecognitionClass(): (new () => Recognition) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

/**
 * Bouton micro flottant : dicte du texte dans le dernier champ où tu as cliqué (note, mémo, chapitre, devoir…).
 * Utilise la reconnaissance vocale du navigateur : rien n'est installé, rien n'est payant.
 */
export function DictationButton({ inline = false }: { inline?: boolean }) {
  const [supported, setSupported] = useState(false);
  const [hasField, setHasField] = useState(!inline);
  const marker = useRef<HTMLSpanElement | null>(null);
  const [listening, setListening] = useState(false);
  const [hasTarget, setHasTarget] = useState(false);
  const target = useRef<EditableTarget | null>(null);
  const recognition = useRef<Recognition | null>(null);
  const wanted = useRef(false);

  useEffect(() => { setSupported(getRecognitionClass() !== null); }, []);

  // Dans une fenêtre (nouvelle note, mémo…) : le bouton flottant est caché derrière la fenêtre, donc on affiche un micro dans la fenêtre elle-même,
  // seulement s'il y a une zone de texte à remplir.
  useEffect(() => {
    if (!inline) return;
    const container = marker.current?.parentElement;
    setHasField(Boolean(container?.querySelector('textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio])')));
  }, [inline]);

  // Mémorise le dernier champ de texte utilisé.
  useEffect(() => {
    const onFocus = (e: FocusEvent) => { if (isEditable(e.target)) { target.current = e.target; setHasTarget(true); } };
    document.addEventListener('focusin', onFocus);
    return () => document.removeEventListener('focusin', onFocus);
  }, []);

  const stop = useCallback(() => {
    wanted.current = false;
    recognition.current?.stop();
    recognition.current = null;
    setListening(false);
  }, []);
  useEffect(() => stop, [stop]);

  function start() {
    if (inline && (!target.current || !document.contains(target.current))) {
      // Fenêtre déjà ouverte avant le premier clic : on prend le champ actif, sinon la première zone de texte de la fenêtre.
      const container = marker.current?.parentElement;
      const first = container?.querySelector('textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio])');
      const candidate = isEditable(document.activeElement) ? document.activeElement : first;
      if (isEditable(candidate)) { target.current = candidate; setHasTarget(true); }
    }
    const el = target.current;
    const Klass = getRecognitionClass();
    if (!Klass) return;
    if (!el || !document.contains(el)) { toast.info('Clique d’abord dans la zone où écrire, puis appuie sur le micro.'); return; }
    const rec = new Klass();
    rec.lang = getLang() === 'en' ? 'en-GB' : 'fr-FR';
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const result = e.results[i];
        if (result && result.isFinal && target.current && document.contains(target.current)) insertSpoken(target.current, result[0].transcript);
      }
    };
    rec.onerror = e => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { toast.error('Le micro est bloqué. Autorise-le dans ton navigateur pour dicter.'); stop(); }
      else if (e.error !== 'no-speech' && e.error !== 'aborted') toast.error('La dictée s’est interrompue. Réessaie.');
    };
    // Le navigateur coupe la dictée après un silence : on la relance tant que l'utilisateur ne l'a pas arrêtée.
    rec.onend = () => {
      if (wanted.current) { try { rec.start(); } catch { stop(); } } else setListening(false);
    };
    wanted.current = true;
    recognition.current = rec;
    try { rec.start(); setListening(true); el.focus(); } catch { stop(); }
  }

  if (inline && !hasField) return <span ref={marker} hidden />;
  if (!supported) return inline ? <span ref={marker} hidden /> : null;

  return (
    <>
    {inline && <span ref={marker} hidden />}
    <Button
      type="button"
      variant={listening ? 'default' : 'outline'}
      size="icon"
      // Garde le curseur dans le champ pendant le clic sur le bouton.
      onMouseDown={e => e.preventDefault()}
      onClick={() => (listening ? stop() : start())}
      aria-pressed={listening}
      aria-label={listening ? 'Arrêter la dictée' : 'Dicter du texte'}
      title={listening ? 'Arrêter la dictée' : hasTarget ? 'Dicter du texte' : 'Dicter : clique d’abord dans une zone de texte'}
      className={inline ? 'absolute right-[3.75rem] top-3 h-11 w-11 rounded-full bg-card shadow-sm' : 'fixed bottom-20 left-14 z-40 rounded-full bg-card shadow-md md:bottom-4'}
    >
      {listening ? <MicOff size={20}/> : <Mic size={20}/>}
    </Button>
    </>
  );
}
