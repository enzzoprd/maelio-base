// Outils côté serveur uniquement (le suffixe .server.ts empêche l'envoi au navigateur).
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import type { SupabaseClient } from '@supabase/supabase-js';
import { DAILY_FREE_CREDITS, DAILY_PREMIUM_CREDITS, type CreditPool } from '@/lib/credits';

const DEFAULT_MODEL = 'gemini-3.1-flash-lite';

type RpcClient = {
  rpc(fn: string, args: Record<string, unknown>): Promise<{ data: unknown; error: { message: string } | null }>;
};
const admin = supabaseAdmin as unknown as RpcClient;
const adminDb = supabaseAdmin as unknown as SupabaseClient;

/** Crédits quotidiens de l'utilisateur : 10 avec un abonnement Premium actif, 5 sinon. */
export async function dailyLimit(userId: string): Promise<number> {
  const { data, error } = await adminDb.from('subscriptions').select('status, current_period_end').eq('user_id', userId).maybeSingle();
  if (error || !data) return DAILY_FREE_CREDITS;
  const row = data as { status: string; current_period_end: string | null };
  const active = (row.status === 'active' || row.status === 'trialing') && (!row.current_period_end || new Date(row.current_period_end) > new Date());
  return active ? DAILY_PREMIUM_CREDITS : DAILY_FREE_CREDITS;
}

/** Réserve 1 crédit pour la journée. Retourne les crédits restants, ou lève une erreur lisible. */
export async function reserveCredit(userId: string, pool: CreditPool = 'ai'): Promise<number> {
  const limit = await dailyLimit(userId);
  const { data, error } = await admin.rpc('consume_ai_credit', { p_user_id: userId, p_limit: limit, p_pool: pool });
  if (error || typeof data !== 'number') {
    console.error('[gemini] crédits indisponibles', error?.message ?? 'réponse inattendue');
    throw new Error('L’assistant est indisponible pour le moment. Réessaie plus tard.');
  }
  if (data === -2) throw new Error('Maelio est très sollicité aujourd’hui : la limite quotidienne de l’IA est atteinte. Ton crédit n’a pas été utilisé, réessaie demain.');
  if (data < 0) {
    const usage = pool === 'transform' ? 'pour les Révisions' : 'pour l’assistant et le scanner';
    throw new Error(`Tu as utilisé tes ${limit} crédits du jour ${usage}. Ils reviennent demain.`);
  }
  return data;
}

export async function refundCredit(userId: string, pool: CreditPool = 'ai'): Promise<void> {
  const { error } = await admin.rpc('refund_ai_credit', { p_user_id: userId, p_pool: pool });
  if (error) console.error('[gemini] remboursement du crédit impossible', error.message);
}

export type GeminiPart = { text: string } | { inline_data: { mime_type: string; data: string } };
export type GeminiContent = { role: 'user' | 'model'; parts: GeminiPart[] };

export async function generateText(options: {
  system: string;
  contents: GeminiContent[];
  maxOutputTokens?: number;
  /** Si présent, Gemini répond en JSON conforme à ce schéma. */
  responseSchema?: Record<string, unknown>;
}): Promise<string> {
  const apiKey = process.env['GEMINI_API_KEY'];
  if (!apiKey) throw new Error('GEMINI_API_KEY manquante');
  const model = process.env['GEMINI_MODEL'] || DEFAULT_MODEL;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: options.system }] },
      contents: options.contents,
      generationConfig: {
        temperature: options.responseSchema ? 0.3 : 0.4,
        maxOutputTokens: options.maxOutputTokens ?? 1500,
        ...(options.responseSchema ? { responseMimeType: 'application/json', responseSchema: options.responseSchema } : {}),
      },
    }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok) throw new Error(`Gemini a répondu ${response.status}`);
  const json = (await response.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  return (json.candidates?.[0]?.content?.parts ?? []).map(part => part.text ?? '').join('').trim();
}
