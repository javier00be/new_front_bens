import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ChevronLeft, Pause, Play } from "lucide-react";
import { getAllProducts, getBestSellers } from "@/features/erp/products/services/products.service";
import { getCategories } from "@/features/erp/products/services/categories.service";
import { getBrands } from "@/features/erp/products/services/brands.service";
import { useAuth } from "@/contexts/AuthContext";
import { CarruselProductos } from "@/components/store/CarruselProductos";
import { getPrecioFinal, tieneDescuento } from "@/lib/pricing";
import { SkeletonCard, SkeletonInicio } from "@/components/store/Skeletons";
import { fotoCategoria, nombreLegible } from "@/lib/categorias";
import { AvisoAdmin } from "@/components/store/inicio/AvisoAdmin";
import { CompletaTuLook } from "@/components/store/inicio/CompletaTuLook";
import { NuestroTaller } from "@/components/store/inicio/NuestroTaller";
import { ResenasClientes } from "@/components/store/inicio/ResenasClientes";
import { getResenasRecientes, type ResenasRecientes } from "@/features/ecommerce/reviews/services/reviews.service";
import type { ContenidoInicio } from "@/features/erp/banners/types/Contenido.type";
import { getActiveBanners, getContenidoInicio, getSectionsConfig } from "@/features/erp/banners/services/banners.service";
import type { Product } from "@/features/erp/products/types/Products.type";
import type { BannerItem, SectionsConfig } from "@/features/erp/banners/types/Banner.type";
import { ProductCard } from "@/components/store/ProductCard";
import { getActiveHomeBlocks } from "@/features/erp/banners/services/homeBlocks.service";
import type { HomeBlock } from "@/features/erp/banners/types/HomeBlock.type";
import { iconFor } from "@/lib/homeBlockIcons";


// Solo se usan si el back todavía no tiene la tabla de bloques (versión anterior).
// Los textos reales se editan en el ERP, en Banners & Inicio > Anuncios y Beneficios.
const FALLBACK_BLOCKS: HomeBlock[] = [
  { id: -1, tipo: "ANUNCIO", titulo: "Envío gratis en pedidos mayores a S/150", orden: 1, activo: true },
  { id: -2, tipo: "ANUNCIO", titulo: "Despacho en 24 a 48 horas", orden: 2, activo: true },
  { id: -3, tipo: "ANUNCIO", titulo: "Hasta 12 cuotas sin intereses", orden: 3, activo: true },
  { id: -4, tipo: "BENEFICIO", titulo: "Envío gratis", descripcion: "En pedidos desde S/150", icono: "truck", orden: 1, activo: true },
  { id: -5, tipo: "BENEFICIO", titulo: "Compra segura", descripcion: "Pagos 100% protegidos", icono: "shield", orden: 2, activo: true },
  { id: -6, tipo: "BENEFICIO", titulo: "30 días de cambios", descripcion: "Sin preguntas", icono: "refresh", orden: 3, activo: true },
  { id: -7, tipo: "BENEFICIO", titulo: "Soporte 24/7", descripcion: "Siempre disponibles", icono: "zap", orden: 4, activo: true },
];

export function HomePage() {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ id: number; nombre: string }[]>([]);
  const [marcas, setMarcas] = useState<string[]>([]);
  const { user } = useAuth();
  const [contenido, setContenido] = useState<ContenidoInicio>({ look: null, taller: null, prendasProducidas: 0 });
  const [resenas, setResenas] = useState<ResenasRecientes | null>(null);
  const [cargando, setCargando] = useState(true);
  const [vendidos, setVendidos] = useState<Product[] | null>(null);
  const [loadingProds, setLoadingProds] = useState(true);
  const [activeTab, setActiveTab] = useState<"destacados" | "nuevos">("destacados");
  const [blocks, setBlocks] = useState<HomeBlock[]>([]);
  const anuncios = blocks.filter((b) => b.tipo === "ANUNCIO").sort((a, b) => a.orden - b.orden);
  const beneficios = blocks.filter((b) => b.tipo === "BENEFICIO").sort((a, b) => a.orden - b.orden);
  const [sections, setSections] = useState<SectionsConfig>({ hero: true, beneficios: true, categorias: true, descuentos: true, topVentas: true, masVendidos: true, look: true, taller: true, resenas: true });

  useEffect(() => {
    getAllProducts().then((d) => setProducts(d.filter((p) => p.estado === "ACTIVO"))).catch(() => {}).finally(() => setLoadingProds(false));
    getBestSellers(10).then(setVendidos).catch(() => setVendidos([]));
    // La portada se muestra cuando ya se sabe qué banners y secciones lleva, para que nada aparezca a saltos
    Promise.all([
      getCategories().then((d) => setCategories(d.slice(0, 8))).catch(() => {}),
      getBrands().then((d) => setMarcas(d.map((m) => m.nombre).slice(0, 4))).catch(() => {}),
      getActiveBanners().then((d) => { if (d && d.length > 0) setBanners(d); }).catch(() => {}),
      getSectionsConfig().then((c) => { if (c) setSections(c); }).catch(() => {}),
      getContenidoInicio().then(setContenido).catch(() => {}),
      getResenasRecientes().then(setResenas).catch(() => {}),
      getActiveHomeBlocks().then(setBlocks).catch(() => setBlocks(FALLBACK_BLOCKS)),
    ]).finally(() => setCargando(false));
  }, []);

  const nextSlide = useCallback(() => { if (!banners.length) return; setCurrentSlide((p) => (p + 1) % banners.length); }, [banners.length]);
  const prevSlide = useCallback(() => { if (!banners.length) return; setCurrentSlide((p) => (p - 1 + banners.length) % banners.length); }, [banners.length]);

  useEffect(() => { if (banners.length <= 1 || isPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; const t = setInterval(nextSlide, 5500); return () => clearInterval(t); }, [banners.length, isPaused, nextSlide]);

  const activeProducts = (() => {
    const a = products.filter((p) => p.estado === "ACTIVO");
    if (activeTab === "nuevos") return a.slice(-8).reverse();
    return a.slice(0, 8);
  })();

  // De la mayor rebaja a la menor, comparando porcentajes aunque el descuento sea un monto fijo
  const rebaja = (p: Product) => 1 - getPrecioFinal(p) / Number(p.precio);
  const conDescuento = products.filter((p) => tieneDescuento(p) && Number(p.precio) > 0).sort((a, b) => rebaja(b) - rebaja(a)).slice(0, 10);

  const esAdmin = user?.rol === "ADMINISTRADOR";
  const { look, taller, prendasProducidas } = contenido;
  const prendasLook = (look?.productoIds ?? []).flatMap((id) => products.find((p) => p.id === id) ?? []);

  const slides: Pick<BannerItem, "id" | "imagenUrl" | "titulo" | "subtitulo" | "tag" | "linkUrl" | "botonTexto">[] = banners.length > 0
    ? banners
    : [{ id: 0, imagenUrl: fotoCategoria("TERNO", 1600), titulo: "El mejor estilo para ti" }];

  const boton = "btn-tienda inline-flex items-center justify-center border border-current px-6 py-2.5 text-sm font-medium transition-colors";
  const flecha = "absolute top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center bg-white/50 text-white transition-colors hover:bg-white hover:text-slate-900 sm:flex";

  if (cargando) return <SkeletonInicio />;

  return (
    <div className="min-h-screen bg-white">
      {/* 1. PORTADA */}
      {sections.hero ? (
        <section className="relative h-[clamp(480px,78vh,720px)] w-full overflow-hidden bg-slate-800 text-white"
          onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
          {slides.map((b, idx) => {
            const isActive = idx === currentSlide;
            const Titulo = idx === 0 ? "h1" : "h2";
            return (
              <div key={b.id} aria-hidden={!isActive} inert={!isActive} className={`absolute inset-0 transition-opacity duration-1000 ${isActive ? "z-10 opacity-100" : "opacity-0"}`}>
                <img src={b.imagenUrl} alt="" loading={idx === 0 ? "eager" : "lazy"} fetchPriority={idx === 0 ? "high" : "low"} decoding="async" className="h-full w-full object-cover object-top" />
                <div className="absolute inset-0 bg-linear-to-r from-black/65 via-black/35 to-black/10" />
                <div className="absolute inset-0 mx-auto flex max-w-7xl flex-col justify-center px-4 pt-16 sm:px-6 md:pt-24">
                  {b.tag && <p className="mb-3 text-sm font-medium">{nombreLegible(b.tag)}</p>}
                  <Titulo className="display m-0 max-w-[13ch] text-[clamp(2.5rem,6vw,4.75rem)] font-bold leading-[1.02]">{nombreLegible(b.titulo)}</Titulo>
                  {b.subtitulo && <p className="m-0 mt-5 max-w-[42ch] text-sm leading-relaxed sm:text-base">{b.subtitulo}</p>}
                  <Link to={b.linkUrl || "/catalog"} className="mt-8 inline-flex min-h-12 items-center self-start bg-black px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-white hover:text-black btn-tienda">
                    {b.botonTexto || "Ver catálogo"}
                  </Link>
                </div>
              </div>
            );
          })}

          {marcas.length > 1 && (
            <ul aria-label="Marcas" className="absolute inset-x-0 bottom-14 z-10 mx-auto hidden max-w-7xl justify-between px-6 text-2xl font-semibold tracking-tight lg:flex">
              {marcas.map((m) => <li key={m}>{m}</li>)}
            </ul>
          )}

          {banners.length > 1 && (<>
            <button type="button" onClick={prevSlide} aria-label="Anterior" className={`left-4 ${flecha}`}><ChevronLeft size={20} /></button>
            <button type="button" onClick={nextSlide} aria-label="Siguiente" className={`right-4 ${flecha}`}><ChevronRight size={20} /></button>
            <div className="absolute inset-x-0 bottom-4 z-20 flex items-center justify-center">
              {banners.map((b, i) => (
                <button key={b.id} type="button" onClick={() => setCurrentSlide(i)} aria-label={`Ver portada ${i + 1}`} aria-current={i === currentSlide} className="px-1 py-3">
                  <span className={`block h-1 w-6 ${i === currentSlide ? "bg-white" : "bg-white/45"}`} />
                </button>
              ))}
              <button type="button" onClick={() => setIsPaused(!isPaused)} aria-label={isPaused ? "Reanudar" : "Pausar"} className="ml-1 p-2">{isPaused ? <Play size={12} /> : <Pause size={12} />}</button>
            </div>
          </>)}
        </section>
      ) : (
        // Sin portada, el encabezado transparente necesita un fondo oscuro
        <div className="h-16 bg-black md:h-27" />
      )}

      {/* 2. ANUNCIOS */}
      {anuncios.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-x-10 gap-y-1 bg-black px-4 py-3 text-xs text-white">
          {anuncios.map((a) => <li key={a.id}>{a.titulo}</li>)}
        </ul>
      )}

      {/* 3. CATEGORÍAS */}
      {sections.categorias && categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
          <h2 className="display m-0 mb-8 text-3xl font-bold sm:text-4xl">Categorías</h2>
          <div className={`grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 ${categories.length > 4 && categories.length !== 8 ? "lg:grid-cols-6" : "lg:grid-cols-4"}`}>
            {categories.map((cat) => (
              <Link key={cat.id} to={`/catalog?categoria=${cat.id}`} className="group relative block aspect-[3/4] overflow-hidden bg-slate-100">
                <img src={fotoCategoria(cat.nombre)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent px-4 pb-4 pt-12 text-sm font-semibold text-white">{nombreLegible(cat.nombre)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 4. MEJORES DESCUENTOS Y MÁS VENDIDOS */}
      {(sections.descuentos || sections.topVentas) && (
        <div className={`mx-auto grid max-w-7xl gap-4 px-4 pt-14 sm:px-6 ${sections.descuentos && sections.topVentas ? "lg:grid-cols-2" : ""}`}>
          {sections.descuentos && <CarruselProductos titulo="Mejores descuentos" verTodo="/catalog?ofertas=true" productos={conDescuento} cargando={loadingProds} vacio="Pronto habrá descuentos en prendas seleccionadas." />}
          {sections.topVentas && <CarruselProductos titulo="Más vendidos" verTodo="/catalog?sort=best-sellers" productos={vendidos ?? []} cargando={vendidos === null} vacio="Pronto verás aquí las prendas favoritas de nuestros clientes." />}
        </div>
      )}

      {/* 5. PRODUCTOS */}
      {sections.masVendidos && (
        <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
          <h2 className="display m-0 text-3xl font-bold sm:text-4xl">Nueva colección</h2>
          <div className="mb-8 mt-5 flex gap-8">
            {([
              { key: "destacados" as const, label: "Destacados" },
              { key: "nuevos" as const, label: "Nuevos" },
            ]).map(({ key, label }) => (
              <button key={key} type="button" onClick={() => setActiveTab(key)} aria-pressed={activeTab === key}
                className={`py-1 text-sm transition-colors ${activeTab === key ? "font-medium text-slate-900" : "text-slate-500 hover:text-slate-900"}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {loadingProds
              ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
              : activeProducts.length > 0
                ? activeProducts.map((p) => <ProductCard key={p.id} product={p} />)
                : <p className="col-span-full m-0 bg-slate-50 px-6 py-12 text-center text-sm text-slate-600">Pronto verás aquí nuestras prendas.</p>}
          </div>
          <div className="mt-10 text-center">
            <Link to="/catalog" className={`${boton} hover:bg-black hover:text-white`}>Ver más</Link>
          </div>
        </section>
      )}

      {/* 6. COMPLETA TU LOOK */}
      {sections.look && (look && prendasLook.length > 1
        ? <CompletaTuLook look={look} prendas={prendasLook} />
        : esAdmin && !loadingProds && <AvisoAdmin titulo="Completa tu look" texto="Necesita una foto y al menos dos prendas activas." accion="Armar el look" />)}

      {/* 7. NUESTRO TALLER */}
      {sections.taller && (taller
        ? <NuestroTaller taller={taller} prendasProducidas={prendasProducidas} />
        : esAdmin && <AvisoAdmin titulo="Hecho en nuestro taller" texto="Falta subir una foto o un video de tu confección." accion="Agregar mi taller" />)}

      {/* 8. RESEÑAS */}
      {sections.resenas && (resenas && resenas.total > 0
        ? <ResenasClientes datos={resenas} />
        : esAdmin && <AvisoAdmin titulo="Lo que dicen nuestros clientes" texto="Aparecerá cuando un cliente con un pedido pagado deje su primera reseña." />)}

      {/* 9. BENEFICIOS */}
      {sections.beneficios && beneficios.length > 0 && (
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-4">
          {beneficios.map((p) => {
            const Icon = iconFor(p.icono);
            return (
              <li key={p.id} className="flex flex-col gap-1">
                <Icon size={22} strokeWidth={1.5} className="mb-2" />
                <p className="m-0 text-sm font-semibold">{p.titulo}</p>
                {p.descripcion && <p className="m-0 text-sm text-slate-600">{p.descripcion}</p>}
              </li>
            );
          })}
        </ul>
      )}

      {/* 10. REGISTRO */}
      {!user && (
        <section className="bg-[#d91616] text-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-10 sm:px-6">
            <div>
              <h2 className="display m-0 text-2xl font-bold sm:text-3xl">Crea tu cuenta</h2>
              <p className="m-0 mt-2 text-sm">Guarda tus favoritos y sigue el estado de tus pedidos.</p>
            </div>
            <Link to="/register" className={`${boton} hover:bg-white hover:text-black`}>Registrarme</Link>
          </div>
        </section>
      )}
    </div>
  );
}
