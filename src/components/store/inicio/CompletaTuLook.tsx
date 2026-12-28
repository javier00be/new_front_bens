import { Link } from "react-router-dom";
import { Shirt } from "lucide-react";
import type { LookContenido } from "@/features/erp/banners/types/Contenido.type";
import type { Product } from "@/features/erp/products/types/Products.type";
import { resolveImage } from "@/lib/image";
import { getPrecioFinal, getPrecioVariante, tieneDescuento, varianteConStock } from "@/lib/pricing";
import { useAgregarRapido } from "../useAgregarRapido";

export const CompletaTuLook = ({ look, prendas }: { look: LookContenido; prendas: Product[] }) => {
    const agregar = useAgregarRapido();
    const disponibles = prendas.flatMap((p) => { const v = varianteConStock(p); return v ? [{ p, precio: getPrecioVariante(p, v) }] : []; });
    const total = disponibles.reduce((s, d) => s + d.precio, 0);

    return (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
            <div className="grid bg-slate-100 lg:grid-cols-2">
                <img src={resolveImage(look.imagenUrl, 1200)} alt={look.titulo} loading="lazy" decoding="async" className="aspect-[4/5] h-full w-full object-cover lg:aspect-auto lg:min-h-[600px]" />
                <div className="flex flex-col justify-center p-5 sm:p-10">
                    <h2 className="display m-0 text-3xl font-bold sm:text-4xl">{look.titulo}</h2>
                    {look.descripcion && <p className="m-0 mt-3 max-w-[48ch] text-sm leading-relaxed text-slate-600">{look.descripcion}</p>}
                    <ul className="m-0 mt-6 list-none divide-y divide-slate-300 p-0">
                        {prendas.map((p) => {
                            const imagen = resolveImage(p.imagenes?.[0], 300);
                            return (
                                <li key={p.id} className="flex items-center gap-4 py-4">
                                    <Link to={`/product/${p.id}`} className="flex min-w-0 flex-1 items-center gap-4">
                                        <span className="flex h-24 w-18 shrink-0 items-center justify-center bg-slate-200 text-slate-400">
                                            {imagen ? <img src={imagen} alt="" loading="lazy" className="h-full w-full object-cover" /> : <Shirt size={24} strokeWidth={1} />}
                                        </span>
                                        <span className="min-w-0">
                                            <span className="line-clamp-2 text-sm font-medium">{p.nombre}</span>
                                            <span className="mt-1 flex flex-wrap items-baseline gap-x-2 whitespace-nowrap">
                                                <span className={`text-sm font-semibold ${tieneDescuento(p) ? "text-red-600" : ""}`}>S/ {getPrecioFinal(p).toFixed(2)}</span>
                                                {tieneDescuento(p) && <s className="text-xs text-slate-500">S/ {Number(p.precio).toFixed(2)}</s>}
                                            </span>
                                        </span>
                                    </Link>
                                    <button type="button" onClick={() => agregar(p)} aria-label={`${varianteConStock(p) ? "Agregar" : "Ver"} ${p.nombre}`} className="shrink-0 border border-slate-900 px-4 py-2 text-xs font-medium transition-colors hover:bg-black hover:text-white">
                                        {varianteConStock(p) ? "Agregar" : "Ver"}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                    {disponibles.length > 1 && (
                        <button type="button" onClick={() => disponibles.forEach((d) => agregar(d.p))} className="mt-4 bg-slate-900 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-slate-700">
                            {disponibles.length === prendas.length ? "Agregar el look completo" : `Agregar las ${disponibles.length} disponibles`}: S/ {total.toFixed(2)}
                        </button>
                    )}
                </div>
            </div>
        </section>
    );
};
