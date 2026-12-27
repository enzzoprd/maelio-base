import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';

function withSpeech() {
  (window as unknown as { webkitSpeechRecognition: unknown }).webkitSpeechRecognition = class { start() {} stop() {} };
}

describe('dictée dans les fenêtres', () => {
  it('affiche un micro dans une fenêtre qui contient une zone de texte', async () => {
    withSpeech();
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Nouvelle note</DialogTitle>
          <DialogDescription>x</DialogDescription>
          <textarea aria-label="Contenu" />
        </DialogContent>
      </Dialog>,
    );
    expect(await screen.findByRole('button', { name: 'Dicter du texte' })).toBeTruthy();
  });

  it('n’affiche pas de micro dans une fenêtre sans zone de texte', async () => {
    withSpeech();
    render(
      <Dialog open>
        <DialogContent>
          <DialogTitle>Confirmer</DialogTitle>
          <DialogDescription>x</DialogDescription>
          <button type="button">Oui</button>
        </DialogContent>
      </Dialog>,
    );
    await screen.findByText('Confirmer');
    expect(screen.queryByRole('button', { name: 'Dicter du texte' })).toBeNull();
  });
});
