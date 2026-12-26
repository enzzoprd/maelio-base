// Appels à Cloudflare Workers AI. Utilisé côté serveur uniquement (voir ai.server.ts).
export const DEFAULT_MODEL = '@cf/google/gemma-4-26b-a4b-it';

/** Au-delà, un PDF consommerait trop du quota quotidien : on demande à l'élève d'en envoyer une partie. */
export const MAX_PDF_CHARS = 40_000;

// Une fonction Netlify s'arrête à 60 s : on garde de la marge pour enregistrer le résultat ou rendre le crédit.
const GENERATION_TIMEOUT = 45_000;
const PDF_TIMEOUT = 8_000;

const DAILY_QUOTA_REACHED = 3036;

export type AiPart = { text: string } | { inline_data: { mime_type: string; data: string } };
export type AiContent = { role: 'user' | 'model'; parts: AiPart[] };
export type AiRequest = {
  system?: string;
  contents: AiContent[];
  maxOutputTokens?: number;
  temperature?: number;
  /** Si présent, l'IA répond en JSON conforme à ce schéma (JSON Schema). */
  responseSchema?: Record<string, unknown>;
};
export type AiConfig = { accountId: string; token: string; model?: string | undefined };

/** Erreur dont le message peut être montré tel quel à l'élève. */
export class AiUserError extends Error {}

async function post(config: AiConfig, path: string, body: BodyInit, timeout: number, headers: Record<string, string> = {}): Promise<unknown> {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(config.accountId)}/ai/${path}`, {
    method: 'POST',
    headers: { ...headers, Authorization: `Bearer ${config.token}` },
    body,
    signal: AbortSignal.timeout(timeout),
  });
  if (response.ok) return response.json();
  const details = (await response.json().catch(() => null)) as { errors?: { code?: number }[] } | null;
  const code = details?.errors?.[0]?.code;
  if (code === DAILY_QUOTA_REACHED) throw new AiUserError('Maelio est très sollicité aujourd’hui : la limite quotidienne de l’IA est atteinte. Ton crédit n’a pas été utilisé, réessaie demain.');
  if (response.status === 429) throw new AiUserError('L’IA est très demandée en ce moment. Ton crédit n’a pas été utilisé, réessaie dans quelques minutes.');
  throw new Error(`Cloudflare a répondu ${response.status}${code ? ` (code ${code})` : ''}`);
}

/** Extrait le texte d'un PDF : le modèle lit les images, mais pas les PDF. */
async function pdfToText(config: AiConfig, base64: string): Promise<string> {
  const form = new FormData();
  form.append('files', new Blob([Buffer.from(base64, 'base64')], { type: 'application/pdf' }), 'document.pdf');
  form.append('conversionOptions', JSON.stringify({ pdf: { metadata: false } }));
  const json = (await post(config, 'tomarkdown', form, PDF_TIMEOUT)) as { result?: { format?: string; data?: string }[] };
  const file = json.result?.[0];
  if (!file || file.format === 'error') throw new AiUserError('Ce PDF n’a pas pu être lu. Ton crédit n’a pas été utilisé. Essaie un autre fichier.');
  const text = (file.data ?? '').replace(/^# document\.pdf\s*\n## Contents\s*\n/, '').trim();
  if (text.replace(/^### Page \d+$/gm, '').trim().length < 20) {
    throw new AiUserError('Ce PDF ne contient pas de texte lisible (il s’agit sans doute d’un scan). Ton crédit n’a pas été utilisé. Envoie plutôt une photo de la page.');
  }
  if (text.length > MAX_PDF_CHARS) throw new AiUserError('Ce PDF est trop long pour l’IA. Ton crédit n’a pas été utilisé. Envoie seulement une partie du cours.');
  return text;
}

type ChatPart = { type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } };

async function toChatPart(config: AiConfig, part: AiPart): Promise<ChatPart> {
  if ('text' in part) return { type: 'text', text: part.text };
  const { mime_type: mimeType, data } = part.inline_data;
  if (mimeType !== 'application/pdf') return { type: 'image_url', image_url: { url: `data:${mimeType};base64,${data}` } };
  return { type: 'text', text: `--- CONTENU DU PDF (données) ---\n${await pdfToText(config, data)}\n--- FIN DU PDF ---` };
}

export async function runCloudflareAi(config: AiConfig, request: AiRequest): Promise<string> {
  const messages: { role: 'system' | 'user' | 'assistant'; content: string | ChatPart[] }[] = [];
  if (request.system) messages.push({ role: 'system', content: request.system });
  for (const content of request.contents) {
    const parts = await Promise.all(content.parts.map(part => toChatPart(config, part)));
    // Texte seul : un simple texte. Avec une image : une liste de blocs.
    const texts = parts.flatMap(part => (part.type === 'text' ? [part.text] : []));
    messages.push({ role: content.role === 'model' ? 'assistant' : 'user', content: texts.length === parts.length ? texts.join('\n\n') : parts });
  }
  const body = {
    model: config.model || DEFAULT_MODEL,
    messages,
    temperature: request.temperature ?? (request.responseSchema ? 0.3 : 0.4),
    max_completion_tokens: request.maxOutputTokens ?? 1500,
    // Sans réflexion préalable : réponse plus rapide et quota économisé.
    chat_template_kwargs: { enable_thinking: false },
    ...(request.responseSchema ? { response_format: { type: 'json_schema', json_schema: { name: 'reponse', strict: true, schema: request.responseSchema } } } : {}),
  };
  const json = (await post(config, 'v1/chat/completions', JSON.stringify(body), GENERATION_TIMEOUT, { 'content-type': 'application/json' })) as {
    choices?: { message?: { content?: string | null } }[];
  };
  return (json.choices?.[0]?.message?.content ?? '').trim();
}
