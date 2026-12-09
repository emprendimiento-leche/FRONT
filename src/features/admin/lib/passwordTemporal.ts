// Sin caracteres ambiguos (0/O, 1/l/I) para que se pueda dictar o leer sin errores.
export const ALFABETO_PASSWORD = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
export const LARGO_PASSWORD_TEMPORAL = 14;

const bytesAleatorios = (n: number) => crypto.getRandomValues(new Uint8Array(n));

/**
 * Contraseña temporal legible. Descarta los bytes que sesgarían el reparto (rechazo)
 * y pide más hasta completar el largo.
 */
export function generarPasswordTemporal(
  aleatorio: (n: number) => Uint8Array = bytesAleatorios,
): string {
  const limite = 256 - (256 % ALFABETO_PASSWORD.length);
  let resultado = '';
  while (resultado.length < LARGO_PASSWORD_TEMPORAL) {
    for (const byte of aleatorio(LARGO_PASSWORD_TEMPORAL * 2)) {
      if (byte >= limite) continue;
      resultado += ALFABETO_PASSWORD.charAt(byte % ALFABETO_PASSWORD.length);
      if (resultado.length === LARGO_PASSWORD_TEMPORAL) break;
    }
  }
  return resultado;
}
