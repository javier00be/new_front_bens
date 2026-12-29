import type { ReactNode } from "react";

// Cada skeleton copia las medidas de su pantalla real para que nada salte al terminar la carga.

const Bloque = ({ className = "" }: { className?: string }) => (
    <div className={`animate-pulse bg-slate-200 ${className}`} />
);

const Cargando = ({ className, children }: { className?: string; children: ReactNode }) => (
    <div role="status" className={className}>
        <span className="sr-only">Cargando</span>
        <div aria-hidden="true">{children}</div>
    </div>
);

export const SkeletonCard = () => (
    <div aria-hidden="true">
        <Bloque className="aspect-[3/4]" />
        <Bloque className="mt-3 h-4 w-20" />
        <Bloque className="mt-1.5 h-4 w-4/5" />
    </div>
);

export const SkeletonLineas = ({ cantidad = 6 }: { cantidad?: number }) => (
    <div aria-hidden="true">
        {Array.from({ length: cantidad }, (_, i) => <Bloque key={i} className="my-2.5 h-3 w-3/4" />)}
    </div>
);

export const SkeletonInicio = () => (
    <Cargando className="min-h-screen">
        <div className="h-[clamp(480px,78vh,720px)] bg-slate-800">
            <div className="mx-auto flex h-full max-w-7xl flex-col justify-center px-4 pt-16 sm:px-6 md:pt-24">
                <Bloque className="mb-4 h-4 w-40 bg-slate-600!" />
                <Bloque className="h-14 w-4/5 max-w-lg bg-slate-600!" />
                <Bloque className="mt-6 h-4 w-3/4 max-w-sm bg-slate-600!" />
                <Bloque className="mt-8 h-12 w-40 bg-slate-600!" />
            </div>
        </div>
        <div className="h-10 bg-black" />
        <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
            <Bloque className="mb-8 h-10 w-48" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
                {Array.from({ length: 6 }, (_, i) => <Bloque key={i} className="aspect-[3/4]" />)}
            </div>
        </div>
    </Cargando>
);

export const SkeletonCatalogo = () => (
    <Cargando className="min-h-screen pb-20 pt-16">
        <Bloque className="h-[clamp(200px,30vw,340px)]" />
        <div className="mx-auto grid max-w-7xl gap-x-14 px-4 pt-10 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)]">
            <div className="hidden lg:block"><SkeletonLineas cantidad={10} /></div>
            <div>
                <Bloque className="mb-6 h-5 w-24" />
                <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3">
                    {Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />)}
                </div>
            </div>
        </div>
    </Cargando>
);

export const SkeletonProducto = () => (
    <Cargando className="min-h-screen pt-20">
        <div className="mx-auto max-w-6xl px-6 py-10">
            <Bloque className="mb-8 h-4 w-56" />
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
                <Bloque className="aspect-[4/5]" />
                <div>
                    <Bloque className="h-4 w-28" />
                    <Bloque className="mt-3 h-9 w-3/4" />
                    <Bloque className="mt-3 h-4 w-40" />
                    <Bloque className="mt-7 h-9 w-32" />
                    <Bloque className="mt-7 h-4 w-full" />
                    <Bloque className="mt-2 h-4 w-2/3" />
                    <div className="mt-8 flex gap-2">{Array.from({ length: 4 }, (_, i) => <Bloque key={i} className="h-9 w-12" />)}</div>
                    <Bloque className="mt-8 h-10 w-32" />
                    <Bloque className="mt-8 h-14 w-full" />
                </div>
            </div>
        </div>
    </Cargando>
);

export const SkeletonFavoritos = () => (
    <Cargando className="min-h-screen pt-24 pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <Bloque className="h-10 w-48" />
            <Bloque className="mt-3 h-4 w-60" />
            <div className="mt-16 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
                {Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)}
            </div>
        </div>
    </Cargando>
);

export const SkeletonPago = () => (
    <Cargando className="min-h-screen bg-slate-50 pt-20">
        <div className="mx-auto max-w-5xl px-6 py-10">
            <Bloque className="mb-8 h-4 w-48" />
            <Bloque className="mb-8 h-8 w-56" />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
                <div className="space-y-6 lg:col-span-3">
                    <Bloque className="h-56" /><Bloque className="h-56" /><Bloque className="h-36" />
                </div>
                <Bloque className="h-80 lg:col-span-2" />
            </div>
        </div>
    </Cargando>
);

export const SkeletonPerfil = () => (
    <Cargando className="min-h-screen bg-slate-50 pt-24 pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <Bloque className="mb-6 h-6 w-36" />
            <div className="mb-8 flex items-center gap-5 border border-slate-200 bg-white p-6 sm:p-8">
                <Bloque className="h-20 w-20 shrink-0 sm:h-24 sm:w-24" />
                <div className="flex-1"><Bloque className="h-7 w-1/2 max-w-56" /><Bloque className="mt-3 h-4 w-2/3 max-w-72" /></div>
            </div>
            <div className="grid gap-6 border border-slate-200 bg-white p-6 sm:grid-cols-2 sm:p-8">
                {Array.from({ length: 4 }, (_, i) => <div key={i}><Bloque className="mb-2 h-3 w-24" /><Bloque className="h-11" /></div>)}
            </div>
        </div>
    </Cargando>
);

export const SkeletonFilas = () => (
    <Cargando className="space-y-3">
        {Array.from({ length: 3 }, (_, i) => <Bloque key={i} className="mb-3 h-20" />)}
    </Cargando>
);

export const SkeletonAcceso = () => (
    <Cargando className="store min-h-screen bg-white">
        <div className="flex min-h-screen">
            <div className="flex w-full flex-col items-center justify-center px-8 lg:w-1/2">
                <div className="w-full max-w-md">
                    <Bloque className="mx-auto mb-10 h-12 w-32" />
                    <Bloque className="mb-8 h-8 w-56" />
                    <Bloque className="mb-5 h-11" /><Bloque className="mb-5 h-11" /><Bloque className="h-11" />
                </div>
            </div>
            <div className="hidden w-1/2 p-3 lg:block"><Bloque className="h-full" /></div>
        </div>
    </Cargando>
);
