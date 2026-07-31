interface SkeletonProps {
  className?: string;
  rounded?: boolean;
}

export function Skeleton({ className = '', rounded = false }: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-slate-200 ${rounded ? 'rounded-full' : 'rounded-lg'} ${className}`}
    />
  );
}

export function MetricCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 space-y-3">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-8" rounded />
      </div>
      <Skeleton className="h-8 w-20" />
      <Skeleton className="h-3 w-32" />
    </div>
  );
}

export function TableRowSkeleton() {
  return (
    <tr>
      {[40, 100, 80, 60, 50, 40].map((w, i) => (
        <td key={i} className="px-4 py-3.5">
          <Skeleton className={`h-3.5 w-${w === 40 ? '10' : w === 100 ? 'full' : w === 80 ? '4/5' : w === 60 ? '3/5' : w === 50 ? '1/2' : '2/5'}`} />
        </td>
      ))}
    </tr>
  );
}
