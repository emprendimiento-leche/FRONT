/** `costo` y `margen` solo llegan si el usuario es admin; para otros roles las claves no existen. */
const numero = (x: object, clave: 'costo' | 'margen'): number | undefined => {
  if (!(clave in x)) return undefined;
  const v = (x as Record<string, unknown>)[clave];
  return typeof v === 'number' ? v : undefined;
};

export const costoDe = (x: object) => numero(x, 'costo');
export const margenDe = (x: object) => numero(x, 'margen');
