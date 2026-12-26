import { tr } from '@/lib/i18n';
import { useEffect, useState, type FormEvent } from 'react';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { PageSkeleton } from '@/components/maelio/visuals';
import { LegalLinks } from '@/components/maelio/legal-layout';
import { PlanCard } from '@/components/maelio/plan-card';
import { pageHead } from '@/lib/maelio';
import { frenchAuthError, profileQuery } from '@/lib/profile';
import { useAvatarUrl } from '@/lib/workspace';
import { Camera, Download, Trash2, UserRound } from 'lucide-react';
import { deleteMyAccount } from '@/lib/account.functions';
import { exportMyData } from '@/lib/account-export.functions';
import { humanError } from '@/lib/human-error';

export const Route = createFileRoute('/_authenticated/parametres')({ head: () => pageHead(tr('Paramètres'), tr('Ton compte et tes préférences.')), component: SettingsPage, pendingComponent: PageSkeleton });

function SettingsPage() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: profile } = useQuery(profileQuery(user.id));
  const [firstName, setFirstName] = useState('');
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const isEmailAccount = user.app_metadata?.provider === 'email';
  const avatarSignedUrl = useAvatarUrl(profile?.avatarUrl);

  async function uploadAvatar(file: File) {
    if (!file.type.startsWith('image/')) { toast.error(tr('Choisis une image (PNG, JPG…).')); return; }
    if (file.size > 5 * 1024 * 1024) { toast.error(tr('L’image doit faire moins de 5 Mo.')); return; }
    setBusy('avatar');
    const path = `${user.id}/avatar`;
    const { error: uploadError } = await supabase.storage.from('avatars').upload(path, file, { upsert: true, contentType: file.type });
    if (uploadError) { setBusy(null); toast.error(tr('L’envoi de la photo a échoué. Réessaie.')); return; }
    const { error } = await supabase.from('profiles').update({ avatar_url: path }).eq('user_id', user.id);
    setBusy(null);
    if (error) { toast.error(tr('Impossible d’enregistrer la photo. Réessaie.')); return; }
    toast.success(tr('Photo de profil enregistrée.'));
    queryClient.invalidateQueries({ queryKey: ['profile', user.id] });
    queryClient.invalidateQueries({ queryKey: ['avatar-url'] });
  }

  async function removeAvatar() {
    setBusy('avatar');
    if (profile?.avatarUrl) await supabase.storage.from('avatars').remove([profile.avatarUrl]);
    const { error } = await supabase.from('profiles').update({ avatar_url: null }).eq('user_id', user.id);
    setBusy(null);
    if (error) { toast.error(tr('Impossible de retirer la photo. Réessaie.')); return; }
    toast.success(tr('Photo de profil retirée.'));
    queryClient.invalidateQueries({ queryKey: ['profile', user.id] });
    queryClient.invalidateQueries({ queryKey: ['avatar-url'] });
  }

  useEffect(() => { setFirstName(profile?.firstName ?? ''); }, [profile?.firstName]);

  async function saveName(e: FormEvent) {
    e.preventDefault();
    const value = firstName.trim();
    if (!value) { toast.error(tr('Indique ton prénom.')); return; }
    setBusy('name');
    const { error } = await supabase.from('profiles').update({ first_name: value }).eq('user_id', user.id);
    setBusy(null);
    if (error) toast.error(tr('Impossible d’enregistrer ton prénom. Réessaie.'));
    else { toast.success(tr('Prénom enregistré.')); queryClient.invalidateQueries({ queryKey: ['profile', user.id] }); }
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    if (newPwd.length < 8) { toast.error(tr('Le nouveau mot de passe doit contenir au moins 8 caractères.')); return; }
    setBusy('pwd');
    const { error } = await supabase.auth.updateUser({ password: newPwd, current_password: currentPwd } as { password: string });
    setBusy(null);
    if (error) toast.error(frenchAuthError(error.message));
    else { toast.success(tr('Mot de passe modifié.')); setCurrentPwd(''); setNewPwd(''); }
  }

  async function downloadData() {
    setBusy('export');
    try {
      const result = await exportMyData();
      const payload = { compte: { id: user.id, email: user.email }, ...result };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `maelio-mes-donnees-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success(tr('Tes données ont été téléchargées.'));
    } catch {
      toast.error(tr('Impossible de télécharger tes données. Réessaie plus tard.'));
    } finally {
      setBusy(null);
    }
  }

  async function removeAccount() {
    setBusy('delete');
    try {
      await deleteMyAccount();
      await queryClient.cancelQueries();
      queryClient.clear();
      await supabase.auth.signOut();
      navigate({ to: '/', replace: true });
    } catch (e) {
      toast.error(humanError(e, tr('La suppression a échoué. Réessaie plus tard.')));
      setBusy(null);
    }
  }

  return (
    <div className="page">
      <div className="page-intro"><div><div className="eyebrow">{tr('MON ESPACE MAELIO')}</div><h1>{tr('Paramètres')}</h1><p className="intro-sub">{tr('Ton compte et tes préférences.')}</p></div></div>
      <div className="grid max-w-2xl gap-6">
        <section className="rounded-lg border bg-card p-6">
          <h2 className="text-lg font-semibold">{tr('Profil')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{tr('Connecté avec ')}{user.email}</p>
          <div className="mt-4 flex items-center gap-4">
            {avatarSignedUrl
              ? <img src={avatarSignedUrl} alt={tr('Ta photo de profil')} className="h-16 w-16 rounded-full object-cover" />
              : <span className="flex h-16 w-16 items-center justify-center rounded-full border bg-muted" aria-hidden="true">{profile?.firstName?.trim()?.[0]?.toUpperCase() ?? <UserRound size={24}/>}</span>}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={busy === 'avatar'} asChild>
                <label className="cursor-pointer"><Camera/>{profile?.avatarUrl ? tr('Changer la photo') : tr('Ajouter une photo')}
                  <input type="file" accept="image/*" className="sr-only" onChange={e => { const f = e.target.files?.[0]; if (f) uploadAvatar(f); e.target.value = ''; }}/>
                </label>
              </Button>
              {profile?.avatarUrl && <Button variant="ghost" disabled={busy === 'avatar'} onClick={removeAvatar}><Trash2/>{tr('Retirer')}</Button>}
            </div>
          </div>
          <form className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end" onSubmit={saveName}>
            <div className="flex-1 space-y-1.5"><Label htmlFor="first-name">{tr('Prénom')}</Label><Input id="first-name" value={firstName} onChange={e => setFirstName(e.target.value)} maxLength={60} autoComplete="given-name" /></div>
            <Button type="submit" disabled={busy === 'name'}>{tr('Enregistrer')}</Button>
          </form>
        </section>

        {isEmailAccount && (
          <section className="rounded-lg border bg-card p-6">
            <h2 className="text-lg font-semibold">{tr('Mot de passe')}</h2>
            <form className="mt-4 space-y-3" onSubmit={changePassword}>
              <div className="space-y-1.5"><Label htmlFor="current-password">{tr('Mot de passe actuel')}</Label><Input id="current-password" type="password" autoComplete="current-password" value={currentPwd} onChange={e => setCurrentPwd(e.target.value)} required /></div>
              <div className="space-y-1.5"><Label htmlFor="new-password">{tr('Nouveau mot de passe')}</Label><Input id="new-password" type="password" autoComplete="new-password" value={newPwd} onChange={e => setNewPwd(e.target.value)} minLength={8} required /></div>
              <Button type="submit" disabled={busy === 'pwd'}>{tr('Changer le mot de passe')}</Button>
            </form>
          </section>
        )}

        <PlanCard userId={user.id} />

        <section className="rounded-lg border bg-card p-6">
          <h2 className="text-lg font-semibold">{tr('Mes données')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{tr('Télécharge une copie de tes données (profil, matières, notes, mémos, devoirs, conversations et résultats d’IA) dans un fichier lisible. Les fichiers que tu as importés restent téléchargeables depuis chaque matière.')}</p>
          <Button variant="outline" className="mt-4" disabled={busy === 'export'} onClick={() => void downloadData()}><Download/>{busy === 'export' ? tr('Préparation…') : tr('Télécharger mes données')}</Button>
        </section>

        <section className="rounded-lg border border-destructive/40 bg-card p-6">
          <h2 className="text-lg font-semibold">{tr('Supprimer mon compte')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{tr('Ton compte et toutes tes données seront supprimés définitivement. Si tu as Premium, ton abonnement est arrêté tout de suite et n’est plus prélevé. Cette action est irréversible.')}</p>
          <Button variant="destructive" className="mt-4" onClick={() => { setConfirmText(''); setConfirmOpen(true); }}>{tr('Supprimer mon compte')}</Button>
        </section>

        <LegalLinks className="pb-4" />
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogTitle>{tr('Supprimer définitivement ton compte ?')}</AlertDialogTitle>
          <AlertDialogDescription>{tr('Toutes tes données seront effacées et ton éventuel abonnement Premium s’arrêtera immédiatement. Écris SUPPRIMER pour confirmer.')}</AlertDialogDescription>
          <Label htmlFor="confirm-delete" className="sr-only">{tr('Confirmation')}</Label>
          <Input id="confirm-delete" value={confirmText} onChange={e => setConfirmText(e.target.value)} autoComplete="off" />
          <AlertDialogFooter>
            <AlertDialogCancel>{tr('Annuler')}</AlertDialogCancel>
            <AlertDialogAction disabled={!['SUPPRIMER', 'DELETE'].includes(confirmText.trim()) || busy === 'delete'} onClick={e => { e.preventDefault(); removeAccount(); }} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{tr('Supprimer')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
