import { useNavigate, useSearch } from '@tanstack/react-router';
import { PageHeader } from '@/shared/components/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import { KardexTab } from './KardexTab';
import { LotesTab } from './LotesTab';
import { StockTab } from './StockTab';

type Tab = 'stock' | 'lotes' | 'kardex';

export function InventarioPage() {
  const { tab, producto } = useSearch({ from: '/inventario' });
  const navigate = useNavigate({ from: '/inventario' });
  const irA = (t: string) =>
    void navigate({
      search: (prev) => ({ ...prev, tab: t as Tab }),
      replace: true,
    });

  return (
    <>
      <PageHeader titulo="Inventario" descripcion="Existencias, lotes y movimientos." />
      <Tabs value={tab} onValueChange={irA}>
        <TabsList aria-label="Secciones de inventario">
          <TabsTrigger value="stock">Stock</TabsTrigger>
          <TabsTrigger value="lotes">Lotes</TabsTrigger>
          <TabsTrigger value="kardex">Kardex</TabsTrigger>
        </TabsList>
        <TabsContent value="stock">
          <StockTab />
        </TabsContent>
        <TabsContent value="lotes">
          <LotesTab />
        </TabsContent>
        <TabsContent value="kardex">
          <KardexTab
            productoId={producto}
            onProducto={(id) =>
              void navigate({
                search: (prev) => ({ ...prev, producto: id }),
                replace: true,
              })
            }
          />
        </TabsContent>
      </Tabs>
    </>
  );
}
