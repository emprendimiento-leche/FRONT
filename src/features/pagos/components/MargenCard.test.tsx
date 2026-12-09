import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MargenCard } from './MargenCard';

describe('MargenCard', () => {
  it('muestra costo, margen y porcentaje cuando la API los envía', () => {
    render(<MargenCard pedido={{ subtotal: 10000, descuento: 0, costo: 6000, margen: 4000 }} />);
    expect(screen.getByText('Margen', { selector: 'div,h3,h2' })).toBeTruthy();
    expect(screen.getByText(/40\s?%/)).toBeTruthy();
  });

  it('no renderiza nada si no vienen (otro rol o sin lotes)', () => {
    const { container } = render(<MargenCard pedido={{ subtotal: 10000, descuento: 0 }} />);
    expect(container.textContent).toBe('');
  });
});
