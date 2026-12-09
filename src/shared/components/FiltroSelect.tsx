import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';

const TODOS = '__todos__';

/** Select de filtro con opción "todos" (Radix no admite valor vacío). */
export function FiltroSelect({
  label,
  todosLabel,
  value,
  onChange,
  options,
  className,
}: {
  label: string;
  todosLabel: string;
  value: string | undefined;
  onChange: (v: string | undefined) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <Select value={value ?? TODOS} onValueChange={(v) => onChange(v === TODOS ? undefined : v)}>
      <SelectTrigger aria-label={label} className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={TODOS}>{todosLabel}</SelectItem>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
