import { createRootRoute, Outlet } from '@tanstack/react-router';
import { AppShell } from '@/shared/components/AppShell';

export const Route = createRootRoute({
  component: () => (
    <AppShell>
      <Outlet />
    </AppShell>
  ),
});
