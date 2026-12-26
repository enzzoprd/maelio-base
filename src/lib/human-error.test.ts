import { describe, expect, it } from 'vitest';
import { humanError } from './human-error';
import { safeRedirect } from './profile';

describe('messages d’erreur', () => {
  it('garde nos messages français', () => {
    for (const m of ['Tu n’as plus de crédits aujourd’hui.', 'Attends 10 minutes avant de renvoyer une demande.', 'Ce fichier n’est pas valide. Joins un PDF ou une image.']) expect(humanError(new Error(m))).toBe(m);
  });
  it('ne montre jamais un message technique', () => {
    expect(humanError(new TypeError('Failed to fetch'))).toContain('Connexion internet perdue');
    expect(humanError(new Error('Unauthorized: Invalid token'))).toContain('session a expiré');
    expect(humanError(new Error('[{"code":"invalid_format","format":"email","path":["parentEmail"]}]'))).toContain('adresse e-mail');
    for (const m of ['JWT expired', 'permission denied for table x', 'Unexpected token < in JSON', '<!DOCTYPE html>', "Cannot read properties of undefined (reading 'x')", '']) expect(humanError(new Error(m), 'Réessaie.')).toBe('Réessaie.');
  });
});

describe('redirection après connexion', () => {
  it('reste sur Maelio', () => {
    expect(safeRedirect('/matieres?x=1#a')).toBe('/matieres?x=1#a');
    for (const v of ['//evil.fr', '/\\evil.fr', '/\t/evil.fr', 'https://evil.fr', '/%5Cevil.fr\n', '/acces', '/acces?redirect=/acces', '/connexion', undefined]) expect(safeRedirect(v), String(v)).toBe('/accueil');
  });
});
