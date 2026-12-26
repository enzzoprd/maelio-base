/** Envoi par Brevo (serveurs européens). Clé et expéditeur se règlent dans Netlify : BREVO_API_KEY et EMAIL_FROM. */
export const emailReady = () => Boolean(process.env['BREVO_API_KEY'] && process.env['EMAIL_FROM']);

export async function sendEmail(to: string, subject: string, paragraphs: string[], link: { url: string; label: string }): Promise<void> {
  const key = process.env['BREVO_API_KEY'];
  const from = process.env['EMAIL_FROM'];
  if (!key || !from) throw new Error('BREVO_API_KEY ou EMAIL_FROM manquante');
  const escape = (s: string) => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const htmlContent = `<!DOCTYPE html><html lang="fr"><body style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1f2a26;max-width:560px;margin:0 auto;padding:24px">${paragraphs
    .map(p => `<p>${escape(p)}</p>`)
    .join('')}<p><a href="${escape(link.url)}" style="display:inline-block;background:#005840;color:#ffffff;padding:12px 20px;border-radius:6px;text-decoration:none">${escape(link.label)}</a></p><p style="font-size:14px;color:#55625d">Si le bouton ne marche pas, copiez cette adresse dans votre navigateur :<br>${escape(link.url)}</p></body></html>`;
  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': key, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Maelio', email: from },
      to: [{ email: to }],
      subject,
      htmlContent,
      textContent: [...paragraphs, `${link.label} : ${link.url}`].join('\n\n'),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Brevo a répondu ${response.status}`);
}
