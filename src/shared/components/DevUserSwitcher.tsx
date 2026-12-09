import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { devLogin } from '@/features/auth/api/auth';
import { useMe } from '@/features/auth/hooks/useMe';
import { errorMessage } from '@/shared/api/client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';

const USUARIOS = [
  { email: 'admin@leche.local', label: 'Administrador', corto: 'Admin' },
  { email: 'ventas@leche.local', label: 'Ventas', corto: 'Ventas' },
  { email: 'bodega@leche.local', label: 'Bodega', corto: 'Bodega' },
];

/** Solo en desarrollo: cambia de sesión con `dev-login` (cookie) para probar otro rol. */
export function DevUserSwitcher() {
  const qc = useQueryClient();
  const { data: me } = useMe();
  if (!import.meta.env.DEV) return null;
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs text-muted-foreground lg:inline">Ver como</span>
      <Select
        value={me?.email ?? ''}
        onValueChange={async (email) => {
          try {
            await devLogin(email);
            // Los datos eran del usuario anterior: se descartan y `me` se vuelve a cargar.
            await qc.resetQueries();
          } catch (err) {
            toast.error(errorMessage(err));
          }
        }}
      >
        <SelectTrigger aria-label="Ver como" className="w-28 sm:w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {USUARIOS.map((u) => (
            <SelectItem key={u.email} value={u.email}>
              <span className="sm:hidden">{u.corto}</span>
              <span className="hidden sm:inline">{u.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
