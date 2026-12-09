import { Navigate } from '@tanstack/react-router';
import { Activity, Building2, MessageCircle, Users } from 'lucide-react';
import { useMe } from '@/features/auth/hooks/useMe';
import { ModuleLayout } from '@/shared/components/ModuleNav';
import { Skeleton } from '@/shared/ui/skeleton';

const ITEMS = [
  { to: '/admin/usuarios', label: 'Usuarios', icon: Users },
  { to: '/admin/negocio', label: 'Negocio', icon: Building2 },
  { to: '/admin/whatsapp', label: 'Mensajes', icon: MessageCircle },
  { to: '/admin/actividad', label: 'Actividad', icon: Activity },
] as const;

/** Módulo solo para administradores: cualquier otro rol que entre por URL vuelve a Inicio. */
export function AdminLayout() {
  const { data: me, isPending } = useMe();
  if (isPending) return <Skeleton className="h-24 w-full" aria-label="Cargando" />;
  if (me?.rol !== 'admin') return <Navigate to="/" replace />;
  return (
    <ModuleLayout
      title="Administración"
      description="Usuarios, datos del negocio, mensajes de WhatsApp y actividad."
      items={[...ITEMS]}
    />
  );
}
