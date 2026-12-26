import { createFileRoute, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/maelio/app-shell';
import { ToolsPanel } from '@/components/maelio/tools-panel';
import { AccessibilityPanel } from '@/components/maelio/accessibility-panel';
import { DictationButton } from '@/components/maelio/dictation-button';
import { CookieNotice } from '@/components/maelio/cookie-notice';
import { accessQuery, isActive } from '@/lib/access';

function AuthenticatedLayout() {
  return (
    <>
      <AppShell />
      <ToolsPanel />
      <AccessibilityPanel />
      <DictationButton />
      <CookieNotice />
    </>
  );
}

export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
  beforeLoad: async ({ location, context }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: '/connexion', search: { redirect: location.href } });
    // Âge déclaré, et accord d'un parent avant 15 ans. La base applique la même règle de son côté.
    const access = await context.queryClient.ensureQueryData(accessQuery(data.user.id));
    if (!isActive(access)) throw redirect({ to: '/acces', search: { redirect: location.href } });
    return { user: data.user };
  },
  component: AuthenticatedLayout,
});
