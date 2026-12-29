import { Link } from "react-router-dom";
import { Shirt, Star } from "lucide-react";
import type { ResenasRecientes } from "@/features/ecommerce/reviews/services/reviews.service";
import { resolveImage } from "@/lib/image";

const CINCO = [1, 2, 3, 4, 5];

// Dos filas superpuestas: la llena se recorta según el valor, así 4.5 muestra media estrella
const Estrellas = ({ valor }: { valor: number }) => (
    <span role="img" aria-label={`${valor} de 5 estrellas`} className="relative inline-flex w-max">
        {CINCO.map((n) => <Star key={n} size={16} strokeWidth={1.5} className="shrink-0 text-slate-400" />)}
        <span className="absolute inset-y-0 left-0 flex overflow-hidden" style={{ width: `${(valor / 5) * 100}%` }}>
            {CINCO.map((n) => <Star key={n} size={16} strokeWidth={1.5} className="shrink-0 fill-slate-900" />)}
        </span>
    </span>
);

export const ResenasClientes = ({ datos }: { datos: ResenasRecientes }) => (
    <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 className="display m-0 text-3xl font-bold sm:text-4xl">Lo que dicen nuestros clientes</h2>
            {datos.promedio !== null && (
                <p className="m-0 flex items-center gap-3 text-sm text-slate-600">
                    <strong className="text-2xl text-slate-900">{datos.promedio.toFixed(1)}</strong>
                    <Estrellas valor={datos.promedio} />
                    {datos.total} {datos.total === 1 ? "reseña" : "reseñas"}
                </p>
            )}
        </div>
        <ul className="m-0 flex list-none snap-x gap-4 overflow-x-auto p-0 pb-2 [scrollbar-width:thin]">
            {datos.resenas.map((r) => {
                const imagen = resolveImage(r.producto.imagen ?? undefined, 200);
                return (
                    <li key={r.id} className="flex w-[82%] shrink-0 snap-start flex-col bg-slate-100 p-6 sm:w-[calc((100%-2rem)/3)] sm:min-w-72">
                        <Estrellas valor={r.calificacion} />
                        <blockquote className="m-0 mt-4 line-clamp-6 text-base leading-relaxed">{r.comentario}</blockquote>
                        <p className="m-0 mt-4 text-sm font-semibold">{r.autor}</p>
                        <Link to={`/product/${r.producto.id}`} className="mt-auto flex items-center gap-3 pt-6 text-sm text-slate-600 hover:text-slate-900">
                            <span className="flex h-14 w-11 shrink-0 items-center justify-center bg-slate-200">
                                {imagen ? <img src={imagen} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Shirt size={18} strokeWidth={1} />}
                            </span>
                            <span className="line-clamp-2">Compró {r.producto.nombre}</span>
                        </Link>
                    </li>
                );
            })}
        </ul>
    </section>
);
