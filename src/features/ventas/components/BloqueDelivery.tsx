import { OTRA_DIRECCION } from '@/features/pedidos/pedidoFormSchema';
import { Checkbox } from '@/shared/ui/checkbox';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import type { EntregaDelivery } from '../hooks/useEntregaDelivery';

/** Dirección de entrega (guardada o nueva) y costo de envío manual. */
export function BloqueDelivery({ entrega: e }: { entrega: EntregaDelivery }) {
  return (
    <div className="space-y-3 border-t pt-3">
      <div className="space-y-1.5">
        <Label htmlFor="direccion-venta">Dirección de entrega</Label>
        <Select value={e.seleccion} onValueChange={e.elegir}>
          <SelectTrigger id="direccion-venta" className="h-12 w-full">
            <SelectValue placeholder="Selecciona una dirección" />
          </SelectTrigger>
          <SelectContent>
            {e.direcciones.map((d) => (
              <SelectItem key={d.id} value={String(d.id)}>
                {d.direccion}
                {d.distrito ? `, ${d.distrito}` : ''}
                {d.principal ? ' (principal)' : ''}
              </SelectItem>
            ))}
            <SelectItem value={OTRA_DIRECCION}>Otra dirección</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {e.seleccion === OTRA_DIRECCION && (
        <>
          <div className="space-y-1.5">
            <Label htmlFor="direccion-texto">Dirección</Label>
            <Input
              id="direccion-texto"
              autoComplete="off"
              value={e.texto}
              maxLength={400}
              onChange={(ev) => e.setTexto(ev.target.value)}
              className="h-12"
            />
          </div>
          <div className="flex min-h-11 items-center gap-3">
            <Checkbox
              id="guardar-direccion"
              checked={e.guardar}
              onCheckedChange={(c) => e.setGuardar(c === true)}
            />
            <Label htmlFor="guardar-direccion">Guardar en el cliente</Label>
          </div>
        </>
      )}
      <div className="space-y-1.5">
        <Label htmlFor="costo-envio">Costo de envío (S/)</Label>
        <Input
          id="costo-envio"
          inputMode="decimal"
          placeholder="0.00"
          autoComplete="off"
          value={e.envio}
          aria-invalid={e.envioInvalido}
          onChange={(ev) => e.setEnvio(ev.target.value)}
          className="h-12 tabular-nums"
        />
        {e.envioInvalido && (
          <p role="alert" className="text-sm text-destructive">
            Ingresa un monto válido, con máximo 2 decimales
          </p>
        )}
      </div>
    </div>
  );
}
