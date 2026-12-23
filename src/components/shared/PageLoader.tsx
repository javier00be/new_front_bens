/** Indicador discreto mientras se descarga una pantalla. */
export const PageLoader = () => (
    <div className="flex min-h-[50vh] w-full items-center justify-center" role="status" aria-live="polite">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-300 border-t-slate-900 motion-reduce:animate-none" />
        <span className="sr-only">Cargando…</span>
    </div>
);
