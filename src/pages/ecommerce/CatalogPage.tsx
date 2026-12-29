import { useState, useEffect, useMemo, type ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X, Plus, SlidersHorizontal } from "lucide-react";
import { getAllProducts, getBestSellers } from "@/features/erp/products/services/products.service";
import { getCategories } from "@/features/erp/products/services/categories.service";
import type { Product } from "@/features/erp/products/types/Products.type";
import { SkeletonCard, SkeletonLineas } from "@/components/store/Skeletons";
import { fotoCategoria, nombreLegible } from "@/lib/categorias";
import { ProductCard } from "@/components/store/ProductCard";

// ─── Helpers ──────────────────────────────────────────────────────────────────



const getPrecioFinal = (p: Product): number => {
    const precio = Number(p.precio);
    const descuento = Number(p.valorDescuento);
    if (p.tipoDescuento === "PORCENTAJE") return precio * (1 - descuento / 100);
    if (p.tipoDescuento === "VALOR_FIJO") return Math.max(0, precio - descuento);
    return precio;
};

type SortOption = "relevance" | "best-sellers" | "price-asc" | "price-desc" | "newest";

const SORT_LABELS: Record<SortOption, string> = {
    relevance:    "Relevancia",
    "best-sellers": "Más vendidos",
    "price-asc":  "Precio: menor a mayor",
    "price-desc": "Precio: mayor a menor",
    newest:       "Más recientes",
};

// Grupo plegable del panel de filtros
const Filtro = ({ titulo, abierto = false, children }: { titulo: string; abierto?: boolean; children: ReactNode }) => (
    <details open={abierto} className="group border-b border-slate-900">
        <summary className="flex cursor-pointer list-none items-center justify-between py-5 text-sm font-medium [&::-webkit-details-marker]:hidden">
            {titulo}
            <Plus size={20} strokeWidth={1.5} className="transition-transform group-open:rotate-45" />
        </summary>
        <div className="pb-5">{children}</div>
    </details>
);

// ─── CatalogPage ──────────────────────────────────────────────────────────────

export function CatalogPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [allProducts,  setAllProducts]  = useState<Product[]>([]);
    const [categories,   setCategories]   = useState<{ id: number; nombre: string }[]>([]);
    const [loading,      setLoading]      = useState(true);
    const [ranking,      setRanking]      = useState<number[]>([]);
    const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

    // Parámetros de URL
    const qParam        = searchParams.get("q") ?? "";
    const catParam      = searchParams.get("categoria") ?? "";
    const sortParam     = (searchParams.get("sort") ?? "relevance") as SortOption;
    const priceMinParam = searchParams.get("minPrice") ?? "";
    const priceMaxParam = searchParams.get("maxPrice") ?? "";
    const discountParam = searchParams.get("ofertas") === "true";

    // Estados locales para inputs
    const [minPriceInput, setMinPriceInput] = useState(priceMinParam);
    const [maxPriceInput, setMaxPriceInput] = useState(priceMaxParam);

    useEffect(() => {
        Promise.all([getAllProducts(), getCategories(), getBestSellers(100).catch(() => [])])
            .then(([prods, cats, vendidos]) => {
                setRanking(vendidos.map((p) => p.id));
                setAllProducts(prods.filter((p) => p.estado === "ACTIVO"));
                setCategories(cats);
            })
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        // La URL manda: al volver atrás o limpiar filtros, los campos muestran sus valores
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setMinPriceInput(priceMinParam);
        setMaxPriceInput(priceMaxParam);
    }, [priceMinParam, priceMaxParam]);

    const activeCategory = categories.find((c) => String(c.id) === catParam);

    // Conteo de productos por categoría
    const categoryCounts = useMemo(() => {
        const counts: Record<string, number> = {};
        allProducts.forEach((p) => {
            if (p.categoria) {
                const id = String(p.categoria.id);
                counts[id] = (counts[id] || 0) + 1;
            }
        });
        return counts;
    }, [allProducts]);

    // Filtrado de productos
    const filtered = useMemo(() => {
        let list = [...allProducts];

        // Filtro por categoría
        if (catParam) {
            list = list.filter((p) => String(p.categoria?.id) === catParam);
        }

        // Filtro por texto
        if (qParam) {
            const q = qParam.toLowerCase();
            list = list.filter(
                (p) =>
                    p.nombre.toLowerCase().includes(q) ||
                    p.descripcion?.toLowerCase().includes(q) ||
                    p.categoria?.nombre.toLowerCase().includes(q)
            );
        }

        // Filtro por precio mínimo
        if (priceMinParam) {
            const min = parseFloat(priceMinParam);
            if (!isNaN(min)) list = list.filter((p) => getPrecioFinal(p) >= min);
        }

        // Filtro por precio máximo
        if (priceMaxParam) {
            const max = parseFloat(priceMaxParam);
            if (!isNaN(max)) list = list.filter((p) => getPrecioFinal(p) <= max);
        }

        // Filtro solo ofertas
        if (discountParam) {
            list = list.filter(
                (p) => p.tipoDescuento !== "SIN_DESCUENTO" && Number(p.valorDescuento) > 0
            );
        }

        // Ordenamiento
        switch (sortParam) {
            case "best-sellers": {
                // Las prendas sin ventas quedan al final
                const puesto = (p: Product) => { const i = ranking.indexOf(p.id); return i < 0 ? Infinity : i; };
                list.sort((a, b) => (puesto(a) === puesto(b) ? 0 : puesto(a) - puesto(b)));
                break;
            }
            case "price-asc":
                list.sort((a, b) => getPrecioFinal(a) - getPrecioFinal(b));
                break;
            case "price-desc":
                list.sort((a, b) => getPrecioFinal(b) - getPrecioFinal(a));
                break;
            case "newest":
                list.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
                break;
        }

        return list;
    }, [allProducts, catParam, qParam, priceMinParam, priceMaxParam, discountParam, sortParam, ranking]);

    const setParam = (key: string, value: string) => {
        const next = new URLSearchParams(searchParams);
        if (value) next.set(key, value);
        else next.delete(key);
        setSearchParams(next);
    };

    const handleApplyPriceFilter = () => {
        const next = new URLSearchParams(searchParams);
        if (minPriceInput.trim()) next.set("minPrice", minPriceInput.trim());
        else next.delete("minPrice");
        if (maxPriceInput.trim()) next.set("maxPrice", maxPriceInput.trim());
        else next.delete("maxPrice");
        setSearchParams(next);
    };

    const handleQuickPrice = (min: string, max: string) => {
        setMinPriceInput(min);
        setMaxPriceInput(max);
        const next = new URLSearchParams(searchParams);
        if (min) next.set("minPrice", min); else next.delete("minPrice");
        if (max) next.set("maxPrice", max); else next.delete("maxPrice");
        setSearchParams(next);
    };

    const clearFilters = () => {
        setSearchParams(new URLSearchParams());
        setMinPriceInput("");
        setMaxPriceInput("");
    };

    const hasFilters = !!qParam || !!catParam || !!priceMinParam || !!priceMaxParam || discountParam;

    const esperandoCategoria = loading && !!catParam;
    const titulo = activeCategory ? nombreLegible(activeCategory.nombre) : discountParam ? "Ofertas" : sortParam === "newest" ? "Novedades" : sortParam === "best-sellers" ? "Más vendidos" : "Catálogo";
    const opcion = (activa: boolean) => `flex w-full items-center justify-between py-1.5 text-left text-sm ${activa ? "font-semibold text-slate-900" : "text-slate-600 hover:text-slate-900"}`;
    const campo = "w-full min-w-0 border border-slate-300 bg-white px-3 py-2 text-sm";

    const quitarPrecio = () => handleQuickPrice("", "");
    const chips = [
        qParam && { texto: `"${qParam}"`, quitar: () => setParam("q", "") },
        activeCategory && { texto: nombreLegible(activeCategory.nombre), quitar: () => setParam("categoria", "") },
        (priceMinParam || priceMaxParam) && {
            texto: priceMaxParam ? `S/ ${priceMinParam || "0"} a S/ ${priceMaxParam}` : `Desde S/ ${priceMinParam}`,
            quitar: quitarPrecio,
        },
        discountParam && { texto: "Con descuento", quitar: () => setParam("ofertas", "") },
    ].filter((c) => !!c);

    // Se usa igual en la columna de escritorio y en el panel de celular
    const filtros = (
        <>
            <Filtro titulo="Ordenar por">
                {(Object.keys(SORT_LABELS) as SortOption[]).map((opt) => (
                    <button key={opt} type="button" aria-pressed={sortParam === opt} onClick={() => setParam("sort", opt === "relevance" ? "" : opt)} className={opcion(sortParam === opt)}>
                        {SORT_LABELS[opt]}
                    </button>
                ))}
            </Filtro>
            <Filtro titulo="Categoría" abierto>
                <button type="button" aria-pressed={!catParam} onClick={() => setParam("categoria", "")} className={opcion(!catParam)}>
                    Todas {!loading && <span className="font-normal text-slate-500">{allProducts.length}</span>}
                </button>
                {loading ? <SkeletonLineas /> : categories.map((c) => (
                    <button key={c.id} type="button" aria-pressed={catParam === String(c.id)} onClick={() => setParam("categoria", String(c.id))} className={opcion(catParam === String(c.id))}>
                        {nombreLegible(c.nombre)} <span className="font-normal text-slate-500">{categoryCounts[String(c.id)] ?? 0}</span>
                    </button>
                ))}
            </Filtro>
            <Filtro titulo="Precio">
                <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); handleApplyPriceFilter(); }}>
                    <input type="number" min="0" aria-label="Precio mínimo" placeholder="Mín." value={minPriceInput} onChange={(e) => setMinPriceInput(e.target.value)} className={campo} />
                    <input type="number" min="0" aria-label="Precio máximo" placeholder="Máx." value={maxPriceInput} onChange={(e) => setMaxPriceInput(e.target.value)} className={campo} />
                    <button type="submit" className="shrink-0 bg-slate-900 px-4 py-2 text-sm text-white hover:bg-slate-700">Aplicar</button>
                </form>
                <div className="mt-3">
                    {[
                        { label: "Hasta S/ 30", min: "", max: "30" },
                        { label: "De S/ 30 a S/ 60", min: "30", max: "60" },
                        { label: "Desde S/ 60", min: "60", max: "" },
                    ].map((r) => {
                        const activa = priceMinParam === r.min && priceMaxParam === r.max;
                        return <button key={r.label} type="button" aria-pressed={activa} onClick={() => handleQuickPrice(r.min, r.max)} className={opcion(activa)}>{r.label}</button>;
                    })}
                </div>
            </Filtro>
            <label className="flex cursor-pointer items-center justify-between border-b border-slate-900 py-5 text-sm font-medium">
                Solo con descuento
                <input type="checkbox" checked={discountParam} onChange={(e) => setParam("ofertas", e.target.checked ? "true" : "")} className="h-4 w-4 accent-black" />
            </label>
        </>
    );

    return (
        <div className="min-h-screen bg-white pb-20 pt-16">
            {/* ── Portada ── */}
            <div className="relative flex h-[clamp(200px,30vw,340px)] items-center justify-center overflow-hidden bg-slate-800 text-center text-white">
                {!esperandoCategoria && <img src={fotoCategoria(activeCategory?.nombre, 1600)} alt="" className="absolute inset-0 h-full w-full object-cover" />}
                <div className="absolute inset-0 bg-black/45" />
                <h1 className="display relative m-0 px-6 text-[clamp(2.5rem,6vw,4.5rem)] font-bold leading-none">{esperandoCategoria ? <span className="inline-block h-[0.8em] w-[4em] animate-pulse bg-slate-500"><span className="sr-only">Cargando</span></span> : titulo}</h1>
            </div>

            <div className="mx-auto grid max-w-7xl gap-x-14 px-4 pt-10 sm:px-6 lg:grid-cols-[240px_minmax(0,1fr)]">
                <aside className="hidden lg:block">
                    <div className="sticky top-32 max-h-[calc(100vh-9rem)] overflow-y-auto pr-1 [scrollbar-width:thin]">
                        <h2 className="m-0 pb-2 text-base font-normal text-slate-600">Filtrar</h2>
                        {filtros}
                    </div>
                </aside>

                <div>
                    <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-3">
                        <p className="m-0 mr-auto text-sm text-slate-600" aria-live="polite">
                            {loading ? <span className="inline-block h-4 w-20 animate-pulse bg-slate-200 align-middle"><span className="sr-only">Cargando prendas</span></span> : `${filtered.length} ${filtered.length === 1 ? "prenda" : "prendas"}`}
                        </p>
                        {chips.map((c) => (
                            <span key={c.texto} className="btn-tienda inline-flex items-center gap-1 border border-slate-900 py-1 pl-3 pr-1.5 text-xs">
                                {c.texto}
                                <button type="button" onClick={c.quitar} aria-label={`Quitar filtro ${c.texto}`} className="p-1"><X size={12} /></button>
                            </span>
                        ))}
                        {hasFilters && <button type="button" onClick={clearFilters} className="text-xs underline underline-offset-4">Limpiar</button>}
                        <button type="button" onClick={() => setMobileFilterOpen(true)} className="flex items-center gap-2 border border-slate-900 px-4 py-2 text-sm lg:hidden">
                            <SlidersHorizontal size={14} /> Filtrar
                        </button>
                    </div>

                    {!loading && filtered.length === 0 ? (
                        <div className="bg-slate-50 px-6 py-16 text-center">
                            <Search size={28} strokeWidth={1.25} className="mx-auto mb-4 text-slate-500" />
                            <h3 className="m-0 text-base font-semibold">{hasFilters ? "Ninguna prenda coincide" : "Aún no hay prendas publicadas"}</h3>
                            <p className="mx-auto mb-6 mt-1 max-w-sm text-sm text-slate-600">{hasFilters ? "Quita algún filtro para ver más resultados." : "Vuelve pronto para ver la colección."}</p>
                            {hasFilters && <button type="button" onClick={clearFilters} className=" border border-slate-900 px-6 py-2.5 text-sm font-medium hover:bg-black hover:text-white">Ver todo el catálogo</button>}
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10 md:grid-cols-3">
                            {loading
                                ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
                                : filtered.map((p) => <ProductCard key={p.id} product={p} showColors />)}
                        </div>
                    )}
                </div>
            </div>

            {/* ── Filtros en celular ── */}
            {mobileFilterOpen && (
                <div className="fixed inset-0 z-50 flex justify-end bg-black/50 lg:hidden" onClick={() => setMobileFilterOpen(false)}>
                    <div role="dialog" aria-modal="true" aria-label="Filtros" className="flex h-full w-full max-w-xs flex-col bg-white" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between px-5 pt-5">
                            <h2 className="m-0 text-base font-normal text-slate-600">Filtrar</h2>
                            <button type="button" onClick={() => setMobileFilterOpen(false)} aria-label="Cerrar filtros" className="p-2"><X size={20} strokeWidth={1.5} /></button>
                        </div>
                        <div className="flex-1 overflow-y-auto px-5">{filtros}</div>
                        <div className="flex gap-3 p-5">
                            <button type="button" onClick={clearFilters} className="flex-1 border border-slate-900 py-2.5 text-sm">Limpiar</button>
                            <button type="button" onClick={() => setMobileFilterOpen(false)} className="flex-1 bg-slate-900 py-2.5 text-sm text-white">Ver {filtered.length}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
