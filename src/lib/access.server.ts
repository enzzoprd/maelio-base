// Âge et accord parental, côté serveur uniquement.
import { createHash, randomBytes } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { supabaseAdmin } from '@/integrations/supabase/client.server';
import { ageGroup, isBirthMonth, sameMailbox } from '@/lib/age';
import { isActive, type AccessRow } from '@/lib/access';
import { emailReady, sendEmail } from '@/lib/email.server';

const db = supabaseAdmin as unknown as SupabaseClient;

export const LINK_DAYS = 7;
export const MAX_EMAILS = 3;
export const RESEND_MINUTES = 10;
/** Demandes en attente possibles pour une même adresse de parent : empêche de la bombarder depuis plusieurs comptes. */
export const MAX_PENDING_PER_PARENT = 5;

export type FullRow = AccessRow & { user_id: string; token_hash: string | null; parent_decided_at: string | null };

const hash = (token: string) => createHash('sha256').update(token).digest('hex');
const siteUrl = () => (process.env['URL'] || 'https://maelio.netlify.app').replace(/\/$/, '');
// Le jeton est placé après « # » : il n'est jamais envoyé dans les journaux du serveur.
const parentLink = (token: string) => ({ fr: `${siteUrl()}/accord-parent#${token}`, en: `${siteUrl()}/accord-parent?langue=en#${token}` });

async function readRow(userId: string): Promise<FullRow | null> {
  const { data, error } = await db.from('account_access').select('*').eq('user_id', userId).maybeSingle();
  if (error) {
    console.error('[acces] lecture impossible', error.message);
    throw new Error('Ton compte n’a pas pu être vérifié. Réessaie plus tard.');
  }
  return (data ?? null) as FullRow | null;
}

const isAutonomous = (row: FullRow) => ageGroup(row.birth_month.slice(0, 7)) === 'autonomous';

/** Refuse l'action si le compte n'est pas actif, ou si le parent n'a pas autorisé cette fonction. */
export async function assertAccess(userId: string, feature?: 'ai' | 'premium'): Promise<void> {
  const row = await readRow(userId);
  if (!row || !isActive(row)) throw new Error('Ton compte n’est pas encore activé. Recharge la page pour voir ce qu’il manque.');
  if (!feature || isAutonomous(row)) return;
  if (feature === 'ai' && !row.ai_allowed) throw new Error('Ton parent n’a pas autorisé l’assistant IA. Il peut changer ce choix avec le lien reçu par e-mail.');
  if (feature === 'premium' && !row.premium_allowed) throw new Error('Ton parent n’a pas autorisé l’abonnement Premium. Il peut changer ce choix avec le lien reçu par e-mail.');
}

/** Le prénom vient de l'élève : on ne garde que des lettres, pour qu'il ne puisse pas glisser un message ou un lien dans l'e-mail. */
const NO_NAME = 'Votre enfant';
export function safeFirstName(value: unknown): string {
  const clean = typeof value === 'string' ? value.replace(/[^\p{L}\p{M}' -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 30) : '';
  return clean || NO_NAME;
}
const englishName = (name: string) => (name === NO_NAME ? 'Your child' : name);

async function firstName(userId: string): Promise<string> {
  const { data } = await db.from('profiles').select('first_name').eq('user_id', userId).maybeSingle();
  return safeFirstName((data as { first_name: string | null } | null)?.first_name);
}

async function askParent(userId: string, parentEmail: string): Promise<void> {
  if (!emailReady()) throw new Error('L’envoi des e-mails n’est pas encore prêt. Réessaie plus tard.');
  const token = randomBytes(32).toString('base64url');
  const row = await readRow(userId);
  if (!row || row.status !== 'pending') throw new Error('Aucune demande en attente.');
  if (row.emails_sent >= MAX_EMAILS) throw new Error('Tu as déjà envoyé 3 demandes. Demande à ton parent de regarder aussi dans ses courriers indésirables.');
  if (row.last_email_at && Date.now() - new Date(row.last_email_at).getTime() < RESEND_MINUTES * 60_000) throw new Error(`Attends ${RESEND_MINUTES} minutes avant de renvoyer une demande.`);
  const { count, error: countError } = await db.from('account_access').select('user_id', { count: 'exact', head: true }).eq('parent_email', parentEmail).eq('status', 'pending').neq('user_id', userId);
  if (countError) throw new Error('La demande n’a pas pu être envoyée. Réessaie.');
  if ((count ?? 0) >= MAX_PENDING_PER_PARENT) throw new Error('Cette adresse a déjà reçu trop de demandes. Réessaie dans quelques jours.');
  // La condition sur emails_sent empêche deux envois simultanés de dépasser la limite.
  const { data, error } = await db.from('account_access')
    .update({
      parent_email: parentEmail, token_hash: hash(token), token_expires_at: new Date(Date.now() + LINK_DAYS * 86_400_000).toISOString(),
      emails_sent: row.emails_sent + 1, last_email_at: new Date().toISOString(),
    })
    .eq('user_id', userId).eq('status', 'pending').eq('emails_sent', row.emails_sent).select('user_id');
  if (error || !data?.length) throw new Error('La demande n’a pas pu être envoyée. Réessaie.');
  const name = await firstName(userId);
  try {
    await sendEmail(parentEmail, `${name} vous demande votre accord pour utiliser Maelio / Your approval is needed`, parentLink(token), {
      fr: { label: 'Voir la demande', paragraphs: [
      'Bonjour,',
      `${name} veut créer un compte sur Maelio, un site pour organiser ses cours et réviser, et a indiqué votre adresse comme étant celle d’un parent.`,
      'Avant 15 ans, un compte ne peut pas être ouvert sans l’accord d’un parent. La page ci-dessous explique ce que fait Maelio et quelles données sont utilisées. Vous y choisissez d’accepter ou de refuser.',
      `Sans réponse de votre part sous ${LINK_DAYS} jours, la demande est effacée. Si vous ne connaissez pas cet enfant, vous pouvez refuser ou ignorer ce message.`,
      ] },
      en: { label: 'View the request', paragraphs: [
        'Hello,',
        `${englishName(name)} wants to create an account on Maelio, a website for organising lessons and revising, and gave your address as a parent’s address.`,
        'Under 15, an account cannot be opened without a parent’s approval. The page below explains what Maelio does and which data is used. There you choose to accept or refuse.',
        `If you do not reply within ${LINK_DAYS} days, the request is deleted. If you do not know this child, you can refuse or ignore this message.`,
      ] },
    });
  } catch (cause) {
    console.error('[acces] e-mail non envoyé', cause instanceof Error ? cause.message : 'erreur inconnue');
    // L'envoi raté ne compte pas : l'élève peut réessayer tout de suite.
    await db.from('account_access').update({ emails_sent: row.emails_sent, last_email_at: row.last_email_at }).eq('user_id', userId);
    throw new Error('L’e-mail n’a pas pu être envoyé. Vérifie l’adresse et réessaie.');
  }
}

/** Enregistre l'âge (une seule fois) et, avant 15 ans, écrit au parent. */
export async function declareAge(userId: string, studentEmail: string, birthMonth: string, parentEmail: string | null): Promise<void> {
  if (!isBirthMonth(birthMonth)) throw new Error('Vérifie ton mois et ton année de naissance.');
  if (await readRow(userId)) throw new Error('Ton âge est déjà enregistré.');
  const group = ageGroup(birthMonth);
  if (group === 'needs_parent') {
    if (!parentEmail) throw new Error('Indique l’adresse e-mail d’un parent.');
    if (sameMailbox(parentEmail, studentEmail)) throw new Error('Indique l’adresse de ton parent, pas la tienne.');
    if (!emailReady()) throw new Error('L’envoi des e-mails n’est pas encore prêt. Réessaie plus tard.');
  }
  const { error } = await db.from('account_access').insert({
    user_id: userId, birth_month: `${birthMonth}-01`,
    status: group === 'autonomous' ? 'active' : group === 'needs_parent' ? 'pending' : 'too_young',
    ...(group === 'needs_parent' ? { parent_email: parentEmail, token_expires_at: new Date(Date.now() + LINK_DAYS * 86_400_000).toISOString() } : {}),
  });
  if (error) throw new Error('Ton âge n’a pas pu être enregistré. Réessaie.');
  if (group === 'needs_parent') await askParent(userId, parentEmail!);
}

export async function resendToParent(userId: string, studentEmail: string, parentEmail: string): Promise<void> {
  if (sameMailbox(parentEmail, studentEmail)) throw new Error('Indique l’adresse de ton parent, pas la tienne.');
  await askParent(userId, parentEmail);
}

export type ParentView =
  | { state: 'invalid' }
  | { state: 'autonomous' }
  | { state: 'pending' | 'active'; firstName: string; ai: boolean; premium: boolean };

async function rowByToken(token: string): Promise<FullRow | null> {
  const { data, error } = await db.from('account_access').select('*').eq('token_hash', hash(token)).maybeSingle();
  if (error) throw new Error('La demande n’a pas pu être lue. Réessayez plus tard.');
  const row = (data ?? null) as FullRow | null;
  // Le lien expire tant qu'il n'y a pas de réponse ; après l'accord, le parent le garde pour changer d'avis.
  if (row?.status === 'pending' && (!row.token_expires_at || new Date(row.token_expires_at) < new Date())) return null;
  return row;
}

export async function readParentView(token: string): Promise<ParentView> {
  const row = await rowByToken(token);
  if (!row || row.status === 'too_young') return { state: 'invalid' };
  if (isAutonomous(row)) return { state: 'autonomous' };
  return { state: row.status, firstName: await firstName(row.user_id), ai: row.ai_allowed, premium: row.premium_allowed };
}

/** Accord du parent, ou changement de ses choix. */
export async function saveParentChoice(token: string, choice: { ai: boolean; premium: boolean }): Promise<void> {
  const row = await rowByToken(token);
  if (!row || row.status === 'too_young' || isAutonomous(row)) throw new Error('Ce lien n’est plus valable.');
  const first = row.status === 'pending';
  const { data, error } = await db.from('account_access')
    .update({ status: 'active', ai_allowed: choice.ai, premium_allowed: choice.premium, ...(first ? { parent_decided_at: new Date().toISOString() } : {}) })
    .eq('user_id', row.user_id).eq('token_hash', hash(token)).select('user_id');
  if (error || !data?.length) throw new Error('Votre choix n’a pas pu être enregistré. Réessayez.');
  if (!first || !row.parent_email) return;
  const name = await firstName(row.user_id);
  await sendEmail(row.parent_email, `Vous avez accepté le compte Maelio de ${name} / Your approval is saved`, parentLink(token), {
    fr: { label: 'Gérer mon accord', paragraphs: [
    'Bonjour,',
    `Votre accord est enregistré. ${name} peut maintenant utiliser Maelio.`,
    `Assistant IA : ${choice.ai ? 'autorisé' : 'non autorisé'}. Abonnement Premium payant : ${choice.premium ? 'autorisé' : 'non autorisé'}.`,
    'Gardez cet e-mail : le lien ci-dessous vous permet de changer ces choix ou de supprimer le compte. Si vous n’êtes pas à l’origine de cet accord, utilisez-le pour supprimer le compte.',
    ] },
    en: { label: 'Manage my approval', paragraphs: [
      'Hello,',
      `Your approval is saved. ${englishName(name)} can now use Maelio.`,
      `AI assistant: ${choice.ai ? 'allowed' : 'not allowed'}. Paid Premium subscription: ${choice.premium ? 'allowed' : 'not allowed'}.`,
      'Keep this email: the link below lets you change these choices or delete the account. If you did not give this approval, use it to delete the account.',
    ] },
  }).catch(cause => console.error('[acces] confirmation non envoyée', cause instanceof Error ? cause.message : 'erreur inconnue'));
}

/** Refus ou retrait de l'accord : le compte et ses données sont supprimés. */
export async function refuseAsParent(token: string): Promise<void> {
  const row = await rowByToken(token);
  if (!row || isAutonomous(row)) throw new Error('Ce lien n’est plus valable.');
  const { deleteAccount } = await import('@/lib/account-delete.server');
  try { await deleteAccount(row.user_id); } catch { throw new Error('La suppression a échoué. Rien n’est perdu : réessayez dans quelques minutes.'); }
}
