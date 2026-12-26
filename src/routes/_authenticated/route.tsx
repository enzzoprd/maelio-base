import { createFileRoute, redirect } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { AppShell } from '@/components/maelio/app-shell';
import { ToolsPanel } from '@/components/maelio/tools-panel';

function AuthenticatedLayout() {
  return (
    <>
      <AppShell />
      <ToolsPanel />
    </>
  );
}

export const Route = createFileRoute('/_authenticated')({
  ssr: false,
  head: () => ({ meta: [{ name: 'robots', content: 'noindex' }] }),
  beforeLoad: async ({ location }) => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: '/connexion', search: { redirect: location.href } });
    return { user: data.user };
  },
  component: AuthenticatedLayout,
});
