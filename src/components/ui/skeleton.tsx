import { cn } from "@/lib/utils";

/** Bloque gris que late mientras llega el contenido. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="skeleton" aria-hidden="true" className={cn("animate-pulse rounded-md bg-muted", className)} {...props} />;
}

/** Filas de tabla de mentira, con el mismo ritmo que las filas reales. */
function TableSkeleton({ rows = 6, cols = 5, className }: { rows?: number; cols?: number; className?: string }) {
  return (
    <div role="status" aria-label="Cargando" className={cn("w-full", className)}>
      <div className="flex items-center gap-4 border-b bg-muted/50 px-4 py-2.5">
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className={cn("h-3", i === 0 ? "w-32" : "w-20", i === cols - 1 && "ml-auto w-12")} />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex items-center gap-4 border-b border-border/50 px-4 py-3.5 last:border-0">
          <div className="flex w-32 items-center gap-2.5">
            <Skeleton className="h-8 w-8 shrink-0 rounded-md" />
            <Skeleton className="h-3.5 flex-1" />
          </div>
          {Array.from({ length: cols - 2 }).map((_, c) => (
            <Skeleton key={c} className="h-3.5 w-20" style={{ opacity: 1 - c * 0.12 }} />
          ))}
          <Skeleton className="ml-auto h-7 w-16" />
        </div>
      ))}
      <span className="sr-only">Cargando…</span>
    </div>
  );
}

/** Tarjetas de cifras de mentira para los encabezados de cada módulo. */
function StatsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border bg-card p-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-2.5 h-6 w-16" />
        </div>
      ))}
    </div>
  );
}

export { Skeleton, TableSkeleton, StatsSkeleton };

/** Formulario de mentira para modales que cargan datos antes de mostrarse. */
function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div role="status" aria-label="Cargando" className="space-y-4 py-2">
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
      <div className="flex justify-end gap-2 pt-2">
        <Skeleton className="h-9 w-24" />
        <Skeleton className="h-9 w-28" />
      </div>
      <span className="sr-only">Cargando…</span>
    </div>
  );
}

/** Pantalla de módulo de mentira: encabezado, cifras y tabla. */
function PageSkeleton() {
  return (
    <div role="status" aria-label="Cargando" className="space-y-5">
      <div className="space-y-2">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-3.5 w-72" />
      </div>
      <StatsSkeleton />
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b p-3.5"><Skeleton className="h-8 w-72" /></div>
        <TableSkeleton rows={6} />
      </div>
      <span className="sr-only">Cargando…</span>
    </div>
  );
}

export { FormSkeleton, PageSkeleton };
