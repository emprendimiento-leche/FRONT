import type { ReactNode } from 'react';
import { Card, CardContent } from '@/shared/ui/card';

export function KpiCard({
  titulo,
  valor,
  children,
}: {
  titulo: string;
  valor: string;
  children?: ReactNode;
}) {
  return (
    <Card className="gap-2 py-4">
      <CardContent className="px-4">
        <p className="text-sm text-muted-foreground">{titulo}</p>
        <p className="text-2xl font-semibold tabular-nums">{valor}</p>
        {children}
      </CardContent>
    </Card>
  );
}
