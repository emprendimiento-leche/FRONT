import { Copy, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import { Campo } from '@/shared/components/Campo';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { generarPasswordTemporal } from '../lib/passwordTemporal';

/** Contraseña temporal visible, con botones para generarla y copiarla. */
export function PasswordTemporalCampo({
  id,
  value,
  onChange,
  error,
}: {
  id: string;
  value: string;
  onChange: (valor: string) => void;
  error?: string | undefined;
}) {
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success('Contraseña copiada');
    } catch {
      toast.error('No se pudo copiar; selecciónala y cópiala a mano');
    }
  };
  return (
    <Campo id={id} label="Contraseña temporal" error={error}>
      <div className="flex gap-2">
        <Input
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="font-mono"
        />
        <Button type="button" variant="outline" onClick={() => onChange(generarPasswordTemporal())}>
          <RefreshCw aria-hidden /> Generar
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Copiar contraseña"
          disabled={!value}
          onClick={() => void copiar()}
        >
          <Copy aria-hidden />
        </Button>
      </div>
    </Campo>
  );
}
