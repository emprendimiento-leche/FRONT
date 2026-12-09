import { Link } from '@tanstack/react-router';
import { ArrowRight, Package, Tags, Truck } from 'lucide-react';
import { PageHeader } from '@/shared/components/PageHeader';
import { Card, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card';
import { useConfig, useMe } from '../hooks/useMe';

const ACCESOS = [
  { to: '/productos', titulo: 'Productos', texto: 'Catálogo, precios y estado.', icon: Package },
  { to: '/categorias', titulo: 'Categorías', texto: 'Organiza el catálogo.', icon: Tags },
  { to: '/proveedores', titulo: 'Proveedores', texto: 'Contactos y RUC.', icon: Truck },
] as const;

export function InicioPage() {
  const { data: config } = useConfig();
  const { data: me } = useMe();
  const negocio = config?.nombre_negocio;

  return (
    <>
      <PageHeader
        titulo={negocio ? `Bienvenido a ${negocio}` : 'Bienvenido'}
        descripcion={me ? `Hola, ${me.nombre}. ¿Qué quieres hacer hoy?` : undefined}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ACCESOS.map(({ to, titulo, texto, icon: Icon }) => (
          <Link key={to} to={to} className="group rounded-xl focus-visible:outline-offset-4">
            <Card className="h-full min-h-28 transition-colors group-hover:bg-accent">
              <CardHeader>
                <Icon className="mb-2 size-6 text-primary" aria-hidden />
                <CardTitle className="flex items-center justify-between">
                  {titulo}
                  <ArrowRight className="size-4" aria-hidden />
                </CardTitle>
                <CardDescription>{texto}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </>
  );
}
