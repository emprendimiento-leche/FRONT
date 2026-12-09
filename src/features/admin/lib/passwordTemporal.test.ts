import { PASSWORD_MIN } from '@leche/back/contract';
import { describe, expect, it } from 'vitest';
import {
  ALFABETO_PASSWORD,
  generarPasswordTemporal,
  LARGO_PASSWORD_TEMPORAL,
} from './passwordTemporal';

describe('generarPasswordTemporal', () => {
  it('tiene 14 caracteres, cumple el mínimo de BACK y solo usa el alfabeto legible', () => {
    const p = generarPasswordTemporal();
    expect(p).toHaveLength(LARGO_PASSWORD_TEMPORAL);
    expect(p.length).toBeGreaterThanOrEqual(PASSWORD_MIN);
    for (const c of p) expect(ALFABETO_PASSWORD).toContain(c);
  });

  it('excluye los caracteres ambiguos', () => {
    expect(ALFABETO_PASSWORD).not.toMatch(/[0O1lI]/);
  });

  it('genera valores distintos', () => {
    expect(generarPasswordTemporal()).not.toBe(generarPasswordTemporal());
  });

  it('descarta bytes que sesgarían el reparto y sigue pidiendo hasta completar', () => {
    const tandas = [new Uint8Array(28).fill(255), new Uint8Array(28).fill(0)];
    let i = 0;
    const p = generarPasswordTemporal(() => tandas[i++] ?? new Uint8Array(28));
    expect(p).toBe((ALFABETO_PASSWORD[0] ?? '').repeat(LARGO_PASSWORD_TEMPORAL));
  });
});
