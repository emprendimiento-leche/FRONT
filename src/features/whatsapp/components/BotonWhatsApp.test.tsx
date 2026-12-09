import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { qk } from '@/shared/api/keys';
import type { PedidoWhatsApp } from '../lib/mensaje';
import { BotonWhatsApp } from './BotonWhatsApp';

const pedido: PedidoWhatsApp = {
  numero: 4,
  clienteNombre: 'Rosa Díaz',
  clienteTelefono: '999 111 222',
  resumen: '2 L Leche',
  total: 5600,
  saldo: 1000,
  fechaCompromiso: null,
  token: 'abc123',
};

function renderBoton(config: Record<string, string>, p: PedidoWhatsApp = pedido) {
  const qc = new QueryClient();
  qc.setQueryData(qk.config, config);
  return render(
    <QueryClientProvider client={qc}>
      <BotonWhatsApp pedido={p} clave="wa_confirmado" />
    </QueryClientProvider>,
  );
}

const textoDe = (href: string) => decodeURIComponent(new URL(href).searchParams.get('text') ?? '');

describe('<BotonWhatsApp>', () => {
  it('arma la URL con la plantilla configurada', () => {
    renderBoton({
      nombre_negocio: 'Lácteos',
      wa_confirmado: 'Hola {cliente}, pedido #{pedido} por {total}. {enlace} — {negocio}',
    });
    const a = screen.getByRole('link', { name: /Avisar por WhatsApp/ });
    const href = a.getAttribute('href') ?? '';
    expect(href.startsWith('https://wa.me/51999111222?text=')).toBe(true);
    expect(textoDe(href)).toBe(
      `Hola Rosa, pedido #4 por ${new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(56)}. ${window.location.origin}/seguimiento/abc123 — Lácteos`,
    );
    expect(a.getAttribute('target')).toBe('_blank');
    expect(a.getAttribute('rel')).toContain('noopener');
  });

  it('usa la predeterminada si la plantilla está vacía', () => {
    renderBoton({ nombre_negocio: 'Lácteos', wa_confirmado: '' });
    const href = screen.getByRole('link').getAttribute('href') ?? '';
    expect(textoDe(href)).toContain('Hola Rosa, confirmamos tu pedido #4 (2 L Leche)');
  });

  it('queda deshabilitado sin celular válido', () => {
    renderBoton({ nombre_negocio: 'Lácteos' }, { ...pedido, clienteTelefono: '12345' });
    expect(screen.queryByRole('link')).toBeNull();
    expect(screen.getByRole('button', { name: /Avisar por WhatsApp/ })).toHaveProperty(
      'disabled',
      true,
    );
    expect(screen.getByText('Sin celular válido')).toBeTruthy();
  });
});
