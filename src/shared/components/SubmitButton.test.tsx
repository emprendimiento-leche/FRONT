import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SubmitButton } from './SubmitButton';

describe('<SubmitButton>', () => {
  it('queda habilitado y muestra su texto en reposo', () => {
    render(<SubmitButton pendiente={false}>Guardar</SubmitButton>);
    const boton = screen.getByRole('button', { name: 'Guardar' });
    expect(boton.hasAttribute('disabled')).toBe(false);
    expect(boton.getAttribute('type')).toBe('submit');
  });

  it('se deshabilita y muestra el texto de espera mientras carga', () => {
    render(<SubmitButton pendiente>Guardar</SubmitButton>);
    const boton = screen.getByRole('button', { name: 'Guardando…' });
    expect(boton.hasAttribute('disabled')).toBe(true);
    expect(boton.getAttribute('aria-busy')).toBe('true');
    expect(boton.querySelector('svg.animate-spin')).not.toBeNull();
  });

  it('acepta un texto de espera propio', () => {
    render(
      <SubmitButton pendiente textoPendiente="Anulando…">
        Anular
      </SubmitButton>,
    );
    expect(screen.getByRole('button', { name: 'Anulando…' })).toBeTruthy();
  });
});
