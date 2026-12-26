import { afterEach, expect, it, vi } from 'vitest';
import { sendEmail } from './email.server';

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

it('écrit en français puis en anglais, avec le lien dans les deux langues et sans HTML injecté', async () => {
  vi.stubEnv('BREVO_API_KEY', 'test');
  vi.stubEnv('EMAIL_FROM', 'maelio@example.com');
  const send = vi.fn(async (_url: string, _init: { body: string }) => new Response('{}', { status: 201 }));
  vi.stubGlobal('fetch', send);
  const url = { fr: 'https://maelio.test/accord-parent#abc', en: 'https://maelio.test/accord-parent?langue=en#abc' };
  await sendEmail('parent@example.com', 'Objet', url, {
    fr: { label: 'Voir la demande', paragraphs: ['Bonjour <b>Léa</b>'] },
    en: { label: 'View the request', paragraphs: ['Hello <b>Léa</b>'] },
  });
  const body = JSON.parse(send.mock.calls[0]![1].body);
  expect(body.htmlContent.indexOf('Bonjour')).toBeLessThan(body.htmlContent.indexOf('Hello'));
  expect(body.htmlContent).not.toContain('<b>');
  expect(body.htmlContent).toContain(`href="${url.fr}"`);
  expect(body.htmlContent).toContain(`href="${url.en}"`);
  expect(body.textContent).toContain(`Voir la demande : ${url.fr}`);
  expect(body.textContent).toContain(`View the request : ${url.en}`);
});
