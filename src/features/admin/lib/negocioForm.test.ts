import { describe, expect, it } from 'vitest';
import '@/shared/lib/zod';
import { negocioFormSchema } from './negocioForm';

const base = {
  nombre_negocio: 'Lácteos del Valle',
  telefono_negocio: '987654321',
  direccion_negocio: 'Jr. Lima 123',
  dias_por_vencer: '7',
};

const falla = (dias: string) => {
  const r = negocioFormSchema.safeParse({ ...base, dias_por_vencer: dias });
  return r.success ? [] : r.error.issues.map((i) => i.path.join('.'));
};

describe('negocioFormSchema', () => {
  it('convierte dias_por_vencer de texto a número', () => {
    const r = negocioFormSchema.safeParse(base);
    expect(r.success && r.data.dias_por_vencer).toBe(7);
  });
  it.each(['0', '31', '-1', '2.5', 'abc', ''])('rechaza dias_por_vencer = "%s"', (v) => {
    expect(falla(v)).toContain('dias_por_vencer');
  });
  it.each(['1', '30'])('acepta el límite %s', (v) => {
    expect(falla(v)).toEqual([]);
  });
});
