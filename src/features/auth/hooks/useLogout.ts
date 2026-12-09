import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { logout } from '../api/auth';

/** Cierra la sesión, vacía la caché (no deben quedar datos del usuario anterior) y va a /login. */
export function useLogout() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    try {
      await logout();
    } finally {
      qc.clear();
      await navigate({ to: '/login', search: {} });
    }
  };
}
