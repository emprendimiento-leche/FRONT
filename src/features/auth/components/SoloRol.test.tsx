import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { qk } from '@/shared/api/keys';
import { SoloRol } from './SoloRol';

function renderCon(rol: 'admin' | 'ventas' | 'bodega') {
  const qc = new QueryClient();
  qc.setQueryData(qk.me, { id: 1, email: 'x@leche.local', nombre: 'X', rol });
  return render(
    <QueryClientProvider client={qc}>
      <SoloRol roles={['admin']}>
        <button type="button">Nuevo producto</button>
      </SoloRol>
    </QueryClientProvider>,
  );
}

describe('<SoloRol>', () => {
  it('oculta el contenido para ventas', () => {
    renderCon('ventas');
    expect(screen.queryByText('Nuevo producto')).toBeNull();
  });

  it('muestra el contenido para admin', () => {
    renderCon('admin');
    expect(screen.getByText('Nuevo producto')).toBeTruthy();
  });
});
