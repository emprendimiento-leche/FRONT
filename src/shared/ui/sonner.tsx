import { Toaster as Sonner, type ToasterProps } from 'sonner';

// Los colores salen de los tokens del tema.
const Toaster = (props: ToasterProps) => (
  <Sonner
    style={
      {
        '--normal-bg': 'var(--popover)',
        '--normal-text': 'var(--popover-foreground)',
        '--normal-border': 'var(--border)',
      } as React.CSSProperties
    }
    {...props}
  />
);

export { Toaster };
