/**
 * Si el texto parece un teléfono (solo dígitos, espacios, guiones, paréntesis o prefijo +),
 * lo deja en dígitos para que coincida con lo guardado; si no, lo devuelve igual.
 * El prefijo 51 se quita solo cuando quedan 11 dígitos (51 + celular de 9).
 */
export function normalizarBusqueda(texto: string): string {
  if (!/^\+?[\d\s\-()]+$/.test(texto) || !/\d/.test(texto)) return texto;
  const digitos = texto.replace(/\D/g, '');
  return digitos.length === 11 && digitos.startsWith('51') ? digitos.slice(2) : digitos;
}
