import { Skeleton, Card } from '@mirai-code-dev/ui';

export function LancesSkeleton() {
  return (
    <div role="status" aria-label="Carregando lances" className="flex flex-col gap-2">
      {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-11 w-full" />)}
    </div>
  );
}

export function LeilaoSkeleton() {
  return (
    <div role="status" aria-label="Carregando leilão" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-4 w-40" />
        </div>
        <Card className="flex flex-col gap-6 p-6">
          <div className="flex items-end justify-between">
            <Skeleton className="h-16 w-40" />
            <Skeleton className="h-12 w-36" />
          </div>
          <Skeleton className="h-12 w-full" />
        </Card>
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-6 w-20" />
        {Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-11 w-full" />)}
      </div>
    </div>
  );
}
