import { Bloco } from '@/components/primitives/bloco';

export type CartoesSkeletonProps = { quantidade?: number };

export function CartoesSkeleton({ quantidade = 6 }: CartoesSkeletonProps) {
  return (
    <ul role="status" aria-label="Carregando leilões" className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),1fr))] gap-4">
      {Array.from({ length: quantidade }, (_, i) => (
        <li key={i} className="flex h-64 flex-col overflow-hidden rounded-lg border border-border bg-surface">
          <Bloco className="h-28 rounded-none" />
          <div className="flex flex-1 flex-col justify-between p-4">
            <Bloco className="h-5 w-3/4" />
            <div className="flex items-end justify-between">
              <Bloco className="h-8 w-20" />
              <Bloco className="h-5 w-24" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
