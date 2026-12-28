import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/features/erp/products/types/Products.type";
import { ProductCard } from "./ProductCard";
import { SkeletonCard } from "./Skeletons";

interface Props {
    titulo: string;
    verTodo: string;
    productos: Product[];
    cargando: boolean;
    vacio: string;
}

/** Panel con título, enlace "Ver todo" y una fila de prendas que se desliza. */
export const CarruselProductos = ({ titulo, verTodo, productos, cargando, vacio }: Props) => {
    const fila = useRef<HTMLUListElement>(null);
    const [puede, setPuede] = useState({ atras: false, adelante: false });

    const medir = useCallback(() => {
        const el = fila.current;
        if (!el) return;
        setPuede({ atras: el.scrollLeft > 4, adelante: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
    }, []);

    useEffect(() => {
        const el = fila.current;
        if (!el) return;
        const observador = new ResizeObserver(medir);
        observador.observe(el);
        return () => observador.disconnect();
    }, [medir, productos, cargando]);

    const mover = (sentido: 1 | -1) =>
        fila.current?.scrollBy({ left: sentido * fila.current.clientWidth, behavior: "smooth" });

    const flecha = "flex h-10 w-10 items-center justify-center border border-slate-900 transition-colors enabled:hover:bg-black enabled:hover:text-white disabled:border-slate-300 disabled:text-slate-300";
    const item = "w-[calc((100%-1rem)/2)] shrink-0 snap-start";

    return (
        <section aria-label={titulo} className="min-w-0 bg-slate-100 p-5 sm:p-7">
            <div className="mb-6 flex items-center justify-between gap-4">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                    <h2 className="display m-0 text-2xl font-bold sm:text-3xl">{titulo}</h2>
                    <Link to={verTodo} aria-label={`Ver todo: ${titulo}`} className="inline-flex items-center gap-1.5 text-sm hover:underline underline-offset-4">
                        Ver todo <ArrowRight size={14} />
                    </Link>
                </div>
                {(puede.atras || puede.adelante) && (
                    <div className="flex shrink-0 gap-2">
                        <button type="button" onClick={() => mover(-1)} disabled={!puede.atras} aria-label={`${titulo}: anteriores`} className={flecha}><ChevronLeft size={18} /></button>
                        <button type="button" onClick={() => mover(1)} disabled={!puede.adelante} aria-label={`${titulo}: siguientes`} className={flecha}><ChevronRight size={18} /></button>
                    </div>
                )}
            </div>

            {!cargando && productos.length === 0 ? (
                <p className="m-0 py-10 text-sm text-slate-600">{vacio}</p>
            ) : (
                <ul ref={fila} onScroll={medir} className="m-0 flex list-none snap-x snap-mandatory gap-4 overflow-x-auto p-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {cargando
                        ? [0, 1].map((i) => <li key={i} className={item}><SkeletonCard /></li>)
                        : productos.map((p) => <li key={p.id} className={item}><ProductCard product={p} /></li>)}
                </ul>
            )}
        </section>
    );
};
