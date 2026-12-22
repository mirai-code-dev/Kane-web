import type { ReactNode } from 'react';

export type EstadoVazioProps = {
  titulo: string;
  children?: ReactNode;
};

export function EstadoVazio({ titulo, children }: EstadoVazioProps) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-dashed border-border px-6 py-10 text-center">
      <p className="font-semibold">{titulo}</p>
      {children ? <p className="text-sm text-fg-muted">{children}</p> : null}
    </div>
  );
}
