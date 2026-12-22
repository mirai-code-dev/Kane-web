import { Bloco } from '@/components/primitives/bloco';

export function LancesSkeleton() {
  return (
    <div role="status" aria-label="Carregando lances" className="flex flex-col gap-2">
      {Array.from({ length: 4 }, (_, i) => <Bloco key={i} className="h-11 w-full" />)}
    </div>
  );
}

export function LeilaoSkeleton() {
  return (
    <div role="status" aria-label="Carregando leilão" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Bloco className="h-10 w-2/3" />
          <Bloco className="h-4 w-40" />
        </div>
        <div className="flex flex-col gap-6 rounded-lg border border-border bg-surface p-6">
          <div className="flex items-end justify-between">
            <Bloco className="h-16 w-40" />
            <Bloco className="h-12 w-36" />
          </div>
          <Bloco className="h-12 w-full" />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <Bloco className="h-6 w-20" />
        {Array.from({ length: 5 }, (_, i) => <Bloco key={i} className="h-11 w-full" />)}
      </div>
    </div>
  );
}
