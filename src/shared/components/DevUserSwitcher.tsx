import { useQueryClient } from '@tanstack/react-query';
import { DEV_USER_KEY } from '@/shared/api/client';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';

const USUARIOS = [
  { email: 'admin@leche.local', label: 'Administrador', corto: 'Admin' },
  { email: 'ventas@leche.local', label: 'Ventas', corto: 'Ventas' },
  { email: 'bodega@leche.local', label: 'Bodega', corto: 'Bodega' },
];

/** Solo en desarrollo: actuar como otro usuario (cabecera X-Dev-User). */
export function DevUserSwitcher() {
  const qc = useQueryClient();
  if (!import.meta.env.DEV) return null;
  const actual = localStorage.getItem(DEV_USER_KEY) ?? USUARIOS[0]?.email;
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-xs text-muted-foreground lg:inline">Ver como</span>
      <Select
        value={actual}
        onValueChange={(email) => {
          localStorage.setItem(DEV_USER_KEY, email);
          void qc.resetQueries();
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
