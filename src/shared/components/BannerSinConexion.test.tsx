import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { BannerSinConexion } from './BannerSinConexion';

const poner = (enLinea: boolean) =>
  Object.defineProperty(navigator, 'onLine', { value: enLinea, configurable: true });

describe('BannerSinConexion', () => {
  afterEach(() => poner(true));

  it('no se muestra con conexión', () => {
    render(<BannerSinConexion />);
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('aparece al disparar offline y desaparece con online', () => {
    render(<BannerSinConexion />);
    act(() => {
      poner(false);
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByRole('status').textContent).toContain('Sin conexión');
    act(() => {
      poner(true);
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.queryByRole('status')).toBeNull();
  });
});
