/** Envoi par Brevo (serveurs européens). Clé et expéditeur se règlent dans Netlify : BREVO_API_KEY et EMAIL_FROM. */
export const emailReady = () => Boolean(process.env['BREVO_API_KEY'] && process.env['EMAIL_FROM']);

/** Une version du message : ses paragraphes et le texte de son bouton. */
export type EmailText = { paragraphs: string[]; label: string };

/** Le site ne connaît pas la langue du destinataire : le message part en français, puis en anglais. */
export async function sendEmail(to: string, subject: string, url: { fr: string; en: string }, text: { fr: EmailText; en: EmailText }): Promise<void> {
  const key = process.env['BREVO_API_KEY'];
  const from = process.env['EMAIL_FROM'];
  if (!key || !from) throw new Error('BREVO_API_KEY ou EMAIL_FROM manquante');
  const escape = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const block = (lang: 'fr' | 'en', help: string) => `<div lang="${lang}">${text[lang].paragraphs
    .map(p => `<p>${escape(p)}</p>`)
    .join('')}<p><a href="${escape(url[lang])}" style="display:inline-block;background:#005840;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none">${escape(text[lang].label)}</a></p><p style="font-size:14px;color:#55625d">${help}<br>${escape(url[lang])}</p></div>`;
  const htmlContent = `<!DOCTYPE html><html lang="fr"><body style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1f2a26;max-width:560px;margin:0 auto;padding:24px">${block('fr', 'Si le bouton ne marche pas, copiez cette adresse dans votre navigateur :')}<hr style="border:none;border-top:1px solid #d9e2de;margin:28px 0">${block('en', 'If the button does not work, copy this address into your browser:')}</body></html>`;
  const plain = (lang: 'fr' | 'en') => [...text[lang].paragraphs, `${text[lang].label} : ${url[lang]}`].join('\n\n');
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Maelio', email: from },
      to: [{ email: to }],
      subject,
      htmlContent,
      textContent: `${plain('fr')}\n\n---\n\n${plain('en')}`,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Brevo a répondu ${response.status}`);
}
