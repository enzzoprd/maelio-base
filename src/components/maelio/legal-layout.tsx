import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Brand } from '@/components/maelio/visuals';

export function LegalLinks({ className = '' }: { className?: string }) {
  return (
    <nav aria-label="Informations légales" className={`flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground ${className}`}>
      <Link to="/mentions-legales" className="underline-offset-2 hover:underline">Mentions légales</Link>
      <Link to="/confidentialite" className="underline-offset-2 hover:underline">Politique de confidentialité</Link>
      <Link to="/conditions" className="underline-offset-2 hover:underline">Conditions d’utilisation</Link>
    </nav>
  );
}

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <Brand />
        <Link to="/" className="text-sm text-primary underline-offset-2 hover:underline">Retour à Maelio</Link>
      </div>
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-1 text-sm text-muted-foreground">Dernière mise à jour : {updated}</p>
      <div className="mt-8 space-y-8 text-sm leading-relaxed">{children}</div>
      <LegalLinks className="mt-12 border-t pt-4" />
    </main>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export const listClass = 'list-disc space-y-1 pl-5';
