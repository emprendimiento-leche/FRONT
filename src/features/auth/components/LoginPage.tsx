import { zodResolver } from '@hookform/resolvers/zod';
import { type LoginInput, loginSchema } from '@leche/back/contract';
import { useQueryClient } from '@tanstack/react-query';
import { getRouteApi, useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import '@/shared/lib/zod';
import { errorMessage } from '@/shared/api/client';
import { qk } from '@/shared/api/keys';
import { Campo } from '@/shared/components/Campo';
import { PasswordInput } from '@/shared/components/PasswordInput';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { devLogin, login } from '../api/auth';
import { AccesoLayout } from './AccesoLayout';

const route = getRouteApi('/login');

const USUARIOS_DEV = [
  { email: 'admin@leche.local', label: 'Admin' },
  { email: 'ventas@leche.local', label: 'Ventas' },
  { email: 'bodega@leche.local', label: 'Bodega' },
];

export function LoginPage() {
  const { redirect } = route.useSearch();
  const router = useRouter();
  const qc = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  const { errors, isSubmitting } = formState;

  /** Guarda al usuario recién autenticado y entra a la pantalla pedida. */
  const entrar = async (pendiente: Promise<{ user: unknown }>) => {
    setError(null);
    try {
      const { user } = await pendiente;
      qc.clear();
      qc.setQueryData(qk.me, user);
      router.history.push(redirect ?? '/');
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <AccesoLayout titulo="Iniciar sesión">
      <form onSubmit={handleSubmit((v) => entrar(login(v)))} noValidate className="space-y-4">
        <Campo id="login-email" label="Correo" error={errors.email?.message}>
          <Input
            id="login-email"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            autoFocus
            {...register('email')}
          />
        </Campo>
        <Campo id="login-password" label="Contraseña" error={errors.password?.message}>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            {...register('password')}
          />
        </Campo>
        {error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {error}
          </p>
        )}
        <SubmitButton pendiente={isSubmitting} textoPendiente="Entrando…" className="w-full">
          Entrar
        </SubmitButton>
      </form>

      {import.meta.env.DEV && (
        <div className="space-y-2 border-t pt-4">
          <p className="text-sm text-muted-foreground">Desarrollo: entrar como</p>
          <div className="grid grid-cols-3 gap-2">
            {USUARIOS_DEV.map((u) => (
              <Button
                key={u.email}
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={() => void entrar(devLogin(u.email))}
              >
                {u.label}
              </Button>
            ))}
          </div>
        </div>
      )}
    </AccesoLayout>
  );
}
