import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS, DYSLEXIA_PRESET, dyslexiaActive, isDark, normalize, parseStored, splitForSpeech, toggleDyslexia,
} from '@/lib/accessibility';

describe('réglages d’accessibilité', () => {
  it('normalize remplace tout ce qui est invalide par les valeurs par défaut', () => {
    expect(normalize(null)).toEqual(DEFAULT_SETTINGS);
    expect(normalize('texte')).toEqual(DEFAULT_SETTINGS);
    expect(normalize({ theme: 'rose', textSize: 999, spacing: 'oui' })).toEqual(DEFAULT_SETTINGS);
  });

  it('normalize garde les valeurs valides', () => {
    expect(normalize({ theme: 'sombre', textSize: 130, cream: true, inconnu: 1 })).toEqual({ ...DEFAULT_SETTINGS, theme: 'sombre', textSize: 130, cream: true });
  });

  it('parseStored supporte un JSON abîmé ou absent', () => {
    expect(parseStored(null)).toBeNull();
    expect(parseStored('')).toBeNull();
    expect(parseStored('{pas du json')).toBeNull();
    expect(parseStored('{"theme":"auto"}')).toEqual({ ...DEFAULT_SETTINGS, theme: 'auto' });
  });

  it('le mode dyslexie s’active puis se désactive', () => {
    expect(dyslexiaActive(DEFAULT_SETTINGS)).toBe(false);
    const on = toggleDyslexia(DEFAULT_SETTINGS);
    expect(on).toEqual(DYSLEXIA_PRESET);
    expect(dyslexiaActive(on)).toBe(true);
    expect(toggleDyslexia(on)).toEqual(DEFAULT_SETTINGS);
  });

  it('le mode dyslexie garde le thème choisi', () => {
    const dark = { ...DEFAULT_SETTINGS, theme: 'sombre' as const };
    expect(toggleDyslexia(dark).theme).toBe('sombre');
    expect(toggleDyslexia(toggleDyslexia(dark)).theme).toBe('sombre');
  });

  it('désactiver un seul réglage coupe le mode dyslexie', () => {
    expect(dyslexiaActive({ ...DYSLEXIA_PRESET, cream: false })).toBe(false);
    expect(dyslexiaActive({ ...DYSLEXIA_PRESET, textSize: 100 })).toBe(false);
  });

  it('isDark suit le thème et la préférence du système', () => {
    expect(isDark('sombre', false)).toBe(true);
    expect(isDark('clair', true)).toBe(false);
    expect(isDark('auto', true)).toBe(true);
    expect(isDark('auto', false)).toBe(false);
  });
});

describe('lecture à voix haute : découpe du texte', () => {
  it('ne perd aucun mot et respecte la taille maximale', () => {
    const text = 'Première phrase. Deuxième phrase plus longue que la première ! Troisième : fin ; encore une idée… Dernière ?';
    const chunks = splitForSpeech(text, 40);
    expect(chunks.join(' ')).toBe(text);
    for (const chunk of chunks) expect(chunk.length).toBeLessThanOrEqual(40);
  });

  it('coupe une phrase sans ponctuation trop longue entre deux mots', () => {
    const text = Array.from({ length: 60 }, (_, i) => `mot${i}`).join(' ');
    const chunks = splitForSpeech(text, 50);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.join(' ')).toBe(text);
    for (const chunk of chunks) expect(chunk.length).toBeLessThanOrEqual(50);
  });

  it('un texte vide ne donne rien', () => {
    expect(splitForSpeech('')).toEqual([]);
    expect(splitForSpeech('   \n  ')).toEqual([]);
  });
});
