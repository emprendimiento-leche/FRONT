import { Download } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { type CeldaCsv, descargarCsv, toCsv } from '../lib/csv';

/** Genera el CSV en el navegador con los datos de la tabla visible. */
export function DescargarCsv({
  nombre,
  encabezados,
  filas,
}: {
  nombre: string;
  encabezados: string[];
  filas: CeldaCsv[][];
}) {
  return (
    <Button
      type="button"
      variant="outline"
      className="min-h-11"
      disabled={filas.length === 0}
      onClick={() => descargarCsv(nombre, toCsv(encabezados, filas))}
    >
      <Download aria-hidden /> Descargar CSV
    </Button>
  );
}
