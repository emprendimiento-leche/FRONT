import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { NuevaVentaPage } from '@/features/ventas/components/NuevaVentaPage';

// `?entrega=` preselecciona la entrega; `ahora` y `retiro` se mantienen por compatibilidad
// (recojo con "Se lo lleva ahora" activado o no) y los usan las rutas antiguas al redirigir.
const search = z.object({
  entrega: z.enum(['recojo', 'delivery', 'ahora', 'retiro']).optional().catch(undefined),
});

export const Route = createFileRoute('/ventas/nueva')({
  validateSearch: search,
  component: function NuevaVenta() {
    const { entrega } = Route.useSearch();
    return <NuevaVentaPage entrega={entrega} />;
  },
});
