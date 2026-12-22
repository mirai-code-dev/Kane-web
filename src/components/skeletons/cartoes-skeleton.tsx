import { Bloco } from '@/components/primitives/bloco';

export type CartoesSkeletonProps = { quantidade?: number };

/** Mesmo formato e mesma grade da lista: o conteúdo real entra sem a tela pular. */
export function CartoesSkeleton({ quantidade = 6 }: CartoesSkeletonProps) {
  return (
    <ul role="status" aria-label="Carregando leilões" className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
      {Array.from({ length: quantidade }, (_, i) => (
        <li key={i} className="flex h-36 flex-col justify-between rounded-lg border border-border bg-surface p-4">
          <Bloco className="h-5 w-3/4" />
          <div className="flex items-end justify-between">
            <Bloco className="h-8 w-20" />
            <Bloco className="h-5 w-24" />
          </div>
        </li>
      ))}
    </ul>
  );
}
