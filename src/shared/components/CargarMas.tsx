import { Button } from '@/shared/ui/button';

export function CargarMas({
  hasNextPage,
  isFetching,
  onClick,
}: {
  hasNextPage: boolean;
  isFetching: boolean;
  onClick: () => void;
}) {
  if (!hasNextPage) return null;
  return (
    <div className="mt-4 flex justify-center">
      <Button variant="outline" onClick={onClick} disabled={isFetching}>
        {isFetching ? 'Cargando…' : 'Cargar más'}
      </Button>
    </div>
  );
}
