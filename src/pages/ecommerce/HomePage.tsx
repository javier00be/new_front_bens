import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, ChevronLeft, ArrowRight, Pause, Play } from "lucide-react";
import { getAllProducts } from "@/features/erp/products/services/products.service";
import { getCategories } from "@/features/erp/products/services/categories.service";
import { getActiveBanners, getSectionsConfig } from "@/features/erp/banners/services/banners.service";
import type { Product } from "@/features/erp/products/types/Products.type";
import type { BannerItem, SectionsConfig } from "@/features/erp/banners/types/Banner.type";
import { ProductCard } from "@/components/store/ProductCard";
import { getActiveHomeBlocks } from "@/features/erp/banners/services/homeBlocks.service";
import type { HomeBlock } from "@/features/erp/banners/types/HomeBlock.type";
import { iconFor } from "@/lib/homeBlockIcons";
import { resolveImage } from "@/lib/image";


const CATEGORY_IMAGES: Record<string, string> = {
  CAMISAS: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&auto=format&fit=crop&q=80",
  PANTALONES: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&auto=format&fit=crop&q=80",
  VESTIDOS: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&auto=format&fit=crop&q=80",
  POLOS: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=600&auto=format&fit=crop&q=80",
  CHAQUETAS: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80",
  ACCESORIOS: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
  TERNO: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80",
  default: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&auto=format&fit=crop&q=80",
};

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

// Solo se usan si el back todavía no tiene franjas (versión anterior).
// Las reales se editan en el ERP, en Banners & Inicio > Franjas promocionales.
type Franja = { id: number; tag?: string; titulo: string; imagenUrl: string; linkUrl?: string; botonTexto?: string };
const FALLBACK_FRANJAS: Franja[] = [
  { id: -1, tag: "SASTRERÍA", titulo: "Colección Formal", imagenUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&auto=format&fit=crop&q=80" },
  { id: -2, tag: "ACCESORIOS", titulo: "Edición Cuero", imagenUrl: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1600&auto=format&fit=crop&q=80" },
  { id: -3, tag: "TEMPORADA", titulo: "Colección Casual", imagenUrl: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=1600&auto=format&fit=crop&q=80" },
];

const SkeletonCard = () => (
  <div className="flex flex-col" aria-hidden="true">
    <div className="aspect-[3/4] animate-pulse rounded-md bg-stone-100" />
    <div className="mt-3 h-2.5 w-16 rounded bg-stone-100" />
    <div className="mt-2 h-3.5 w-4/5 rounded bg-stone-100" />
    <div className="mt-2 h-3.5 w-1/3 rounded bg-stone-100" />
  </div>
);

const SectionHeader = ({ title, linkTo, linkText = "Ver todo" }: { label?: string; title: string; linkTo: string; linkText?: string; icon?: React.ElementType }) => (
  <div className="mb-6 flex items-end justify-between gap-4">
    <h2 className="display m-0 text-[clamp(1.6rem,3vw,2.4rem)] font-bold leading-none text-slate-900">{title}</h2>
    <Link to={linkTo} className="flex shrink-0 items-center gap-1 text-sm font-medium text-slate-600 underline-offset-4 hover:text-slate-900 hover:underline">{linkText} <ChevronRight size={15} /></Link>
  </div>
);

export function HomePage() {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<{ id: number; nombre: string }[]>([]);
  const [loadingProds, setLoadingProds] = useState(true);
  const [activeTab, setActiveTab] = useState<"destacados" | "nuevos" | "ofertas">("destacados");
  const [blocks, setBlocks] = useState<HomeBlock[]>([]);
  const anuncios = blocks.filter((b) => b.tipo === "ANUNCIO").sort((a, b) => a.orden - b.orden);
  const beneficios = blocks.filter((b) => b.tipo === "BENEFICIO").sort((a, b) => a.orden - b.orden);
  const [franjas, setFranjas] = useState<Franja[]>([]);
  const [sections, setSections] = useState<SectionsConfig>({ hero: true, beneficios: true, categorias: true, masVendidos: true, bannerPromo: true });

  useEffect(() => {
    getAllProducts().then((d) => setProducts(d.filter((p) => p.estado === "ACTIVO"))).catch(() => {}).finally(() => setLoadingProds(false));
    getCategories().then((d) => setCategories(d.slice(0, 8))).catch(() => {});
    getActiveBanners().then((d) => { if (d && d.length > 0) setBanners(d); }).catch(() => {});
    getSectionsConfig().then((c) => { if (c) setSections(c); }).catch(() => {});
    getActiveHomeBlocks().then(setBlocks).catch(() => setBlocks(FALLBACK_BLOCKS));
    getActiveBanners("FRANJA")
      .then((d) => {
        // Un back anterior no conoce las franjas y devuelve el carrusel sin "ubicacion".
        if (!d.some((b) => b.ubicacion)) return setFranjas(FALLBACK_FRANJAS);
        setFranjas(d.filter((b) => b.ubicacion === "FRANJA"));
      })
      .catch(() => setFranjas(FALLBACK_FRANJAS));
  }, []);

  const nextSlide = useCallback(() => { if (!banners.length) return; setCurrentSlide((p) => (p + 1) % banners.length); }, [banners.length]);
  const prevSlide = useCallback(() => { if (!banners.length) return; setCurrentSlide((p) => (p - 1 + banners.length) % banners.length); }, [banners.length]);

  useEffect(() => { if (banners.length <= 1 || isPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; const t = setInterval(nextSlide, 5500); return () => clearInterval(t); }, [banners.length, isPaused, nextSlide]);

  const activeProducts = (() => {
    const a = products.filter((p) => p.estado === "ACTIVO");
    if (activeTab === "ofertas") return a.filter((p) => p.tipoDescuento !== "SIN_DESCUENTO" && p.valorDescuento > 0).slice(0, 8);
    if (activeTab === "nuevos") return a.slice(-8).reverse();
    return a.slice(0, 8);
  })();

  const promoTiles = [
    { title: "Camisas Casuales", disc: "hasta 50%", img: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400&auto=format&fit=crop&q=80", accent: "#0ea5e9" },
    { title: "Pantalones Drill", disc: "desde S/ 89", img: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&auto=format&fit=crop&q=80", accent: "#10b981" },
    { title: "Sacos y Blazers", disc: "hasta 40%", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80", accent: "#8b5cf6" },
    { title: "Polos Premium", disc: "2 x S/ 79", img: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400&auto=format&fit=crop&q=80", accent: "#f59e0b" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#fff", fontFamily: "inherit" }}>
      {/* 0. ANUNCIO */}
      {anuncios.length > 0 && (
        <div style={{ background: "#0f172a", color: "#e2e8f0", fontSize: "12px", padding: "8px 16px", textAlign: "center", fontWeight: 500 }}>
          {anuncios.map((a, i) => (
            <span key={a.id}>
              {i > 0 && <span aria-hidden="true" style={{ margin: "0 12px", opacity: 0.4 }}>/</span>}
              {a.titulo}
            </span>
          ))}
        </div>
      )}

      {/* 1. HERO SLIDER */}
      {sections.hero && (
        <section style={{ position: "relative", width: "100%", height: "clamp(420px,72vh,780px)", background: "#1e293b", overflow: "hidden", userSelect: "none" }}
          onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
          {banners.length > 0 ? banners.map((b, idx) => {
            const isActive = idx === currentSlide;
            return (
              <div key={b.id} style={{ position: "absolute", inset: 0, opacity: isActive ? 1 : 0, transition: "opacity 1s ease-in-out", zIndex: isActive ? 10 : 0, pointerEvents: isActive ? "auto" : "none" }}>
                <img src={b.imagenUrl} alt="" loading={idx === 0 ? "eager" : "lazy"} fetchPriority={idx === 0 ? "high" : "low"} decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right,rgba(0,0,0,0.8) 0%,rgba(0,0,0,0.4) 55%,transparent 100%)" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(0,0,0,0.5) 0%,transparent 60%)" }} />
                <div style={{ position: "absolute", inset: 0, maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px,6vw,48px)", display: "flex", flexDirection: "column", justifyContent: "center", color: "#fff" }}>
                  <div style={{ maxWidth: "520px" }}>
                    {b.tag && (<p style={{ fontSize: "13px", fontWeight: 600, color: "#fbbf24", margin: "0 0 14px" }}>{b.tag}</p>)}
                    <h1 className="display" style={{ fontSize: "clamp(2.8rem,7vw,6rem)", fontWeight: 800, lineHeight: 0.88, margin: "0 0 18px" }}>{b.titulo}</h1>
                    {b.subtitulo && (<p style={{ fontSize: "16px", color: "rgba(255,255,255,0.85)", lineHeight: 1.55, margin: "0 0 28px", maxWidth: "42ch" }}>{b.subtitulo}</p>)}
                    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                      <Link to={b.linkUrl || "/catalog"} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#0f172a", fontWeight: 600, fontSize: "14px", padding: "14px 30px", borderRadius: "4px", textDecoration: "none" }}>{b.botonTexto || "Ver colección"}</Link>
                      <Link to="/catalog" style={{ fontSize: "14px", fontWeight: 500, color: "#fff", textDecoration: "underline", textUnderlineOffset: "5px" }}>Explorar todo</Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          }) : (
            <div style={{ display: "flex", alignItems: "center", height: "100%", background: "#1e1b18", padding: "0 clamp(20px,6vw,64px)" }}>
              <div style={{ maxWidth: "480px", color: "#fff" }}>
                <span style={{ fontSize: "13px", fontWeight: 600, color: "#fbbf24" }}>Colección exclusiva Bens</span>
                <h1 className="display" style={{ fontSize: "clamp(3rem,10vw,6rem)", fontWeight: 800, lineHeight: 0.88, margin: "16px 0 24px" }}>PURPOSE<br /><span style={{ color: "#94a3b8" }}>EDITION</span></h1>
                <Link to="/catalog" style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#0f172a", fontWeight: 700, fontSize: "13px", padding: "12px 24px", borderRadius: "999px", textDecoration: "none" }}>Ver catalogo <ArrowRight size={14} /></Link>
              </div>
            </div>
          )}
          {banners.length > 1 && (<>
            <button type="button" onClick={prevSlide} style={{ position: "absolute", left: "20px", top: "50%", transform: "translateY(-50%)", zIndex: 20, width: "44px", height: "44px", borderRadius: "50%", background: "rgba(0,0,0,0.45)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", backdropFilter: "blur(8px)" }}><ChevronLeft size={22} /></button>
            <button type="button" onClick={nextSlide} style={{ position: "absolute", right: "20px", top: "50%", transform: "translateY(-50%)", zIndex: 20, width: "44px", height: "44px", borderRadius: "50%", background: "rgba(0,0,0,0.45)", border: "1px solid rgba(255,255,255,0.15)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", backdropFilter: "blur(8px)" }}><ChevronRight size={22} /></button>
          </>)}
          {banners.length > 1 && (
            <div style={{ position: "absolute", bottom: "20px", left: "50%", transform: "translateX(-50%)", zIndex: 20, display: "flex", alignItems: "center", gap: "8px", background: "rgba(0,0,0,0.35)", backdropFilter: "blur(6px)", padding: "8px 16px", borderRadius: "999px", border: "1px solid rgba(255,255,255,0.1)" }}>
              {banners.map((_, i) => (<button key={i} type="button" onClick={() => setCurrentSlide(i)} style={{ height: "7px", width: i === currentSlide ? "28px" : "7px", borderRadius: "999px", background: i === currentSlide ? "#fff" : "rgba(255,255,255,0.4)", border: "none", cursor: "pointer", transition: "all 0.3s ease", padding: 0 }} />))}
              <button type="button" onClick={() => setIsPaused(!isPaused)} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.6)", cursor: "pointer", display: "flex", alignItems: "center", padding: "0 0 0 4px" }}>{isPaused ? <Play size={10} /> : <Pause size={10} />}</button>
            </div>
          )}
        </section>
      )}

      {/* 2. BENEFICIOS */}
      {sections.beneficios && beneficios.length > 0 && (
        <section style={{ background: "#fff", borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "20px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "16px" }}>
            {beneficios.map((p) => {
              const Icon = iconFor(p.icono);
              return (
                <div key={p.id} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", borderRadius: "10px", background: "#f8fafc" }}>
                  <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}><Icon size={18} style={{ color: "#0f172a" }} /></div>
                  <div><p style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b", margin: 0 }}>{p.titulo}</p>{p.descripcion && <p style={{ fontSize: "11px", color: "#64748b", margin: 0 }}>{p.descripcion}</p>}</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. CATEGORIAS CON FOTO REAL estilo Falabella */}
      {sections.categorias && categories.length > 0 && (
        <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "56px 24px" }}>
          <SectionHeader title="Categorías" linkTo="/catalog" linkText="Ver todas" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: "12px" }}>
            {categories.map((cat) => {
              const imgUrl = CATEGORY_IMAGES[cat.nombre.toUpperCase()] ?? CATEGORY_IMAGES.default;
              return (
                <Link key={cat.id} to={`/catalog?categoria=${cat.id}`}
                  style={{ position: "relative", display: "block", borderRadius: "12px", overflow: "hidden", aspectRatio: "3/4", textDecoration: "none", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", transition: "transform 0.25s ease,box-shadow 0.25s ease" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-6px)"; (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 12px 28px rgba(0,0,0,0.18)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)"; }}
                >
                  <img src={imgUrl} alt={cat.nombre} loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, background: "linear-gradient(to top,rgba(0,0,0,0.75) 0%,rgba(0,0,0,0) 60%)", padding: "32px 12px 14px" }}>
                    <p style={{ color: "#fff", fontWeight: 800, fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.04em", margin: 0, textAlign: "center" }}>{cat.nombre}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. BANNERS PROMOCIONALES — franjas a pantalla completa apiladas */}
      {sections.bannerPromo && franjas.length > 0 && (
        <section style={{ display: "flex", flexDirection: "column" }}>
          {franjas.map((banner) => (
            <Link
              key={banner.id}
              to={banner.linkUrl || "/catalog"}
              style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", height: "clamp(260px,32vw,400px)", overflow: "hidden", textDecoration: "none" }}
            >
              <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg,#0a0a0a,#262626)" }} />
              <img src={resolveImage(banner.imagenUrl, 1600)} alt="" loading="lazy" decoding="async" onError={(e) => { e.currentTarget.style.display = "none"; }} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg,rgba(0,0,0,0.55) 0%,rgba(0,0,0,0.15) 60%)" }} />
              <div style={{ position: "relative", zIndex: 1, textAlign: "center", color: "#fff", padding: "0 24px" }}>
                
                {banner.tag && <p style={{ fontSize: "12px", fontWeight: 600, letterSpacing: "0.2em", textTransform: "uppercase", margin: "0 0 12px", opacity: 0.85 }}>{banner.tag}</p>}
                <h3 className="display" style={{ fontSize: "clamp(2.2rem,5vw,4rem)", fontWeight: 800, lineHeight: 0.9, margin: "0 0 20px" }}>{banner.titulo}</h3>
                <span style={{ display: "inline-flex", alignItems: "center", background: "#fff", color: "#0a0a0a", fontWeight: 600, fontSize: "14px", padding: "12px 28px", borderRadius: "4px" }}>{banner.botonTexto || "Ver colección"}</span>
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* 5. PRODUCTOS CON TABS */}
      {sections.masVendidos && (
        <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 24px 64px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "24px", flexWrap: "wrap", gap: "16px" }}>
            <h2 className="display m-0 text-[clamp(1.6rem,3vw,2.4rem)] font-bold leading-none text-slate-900">Nuestra colección</h2>
            <div style={{ display: "flex", gap: "20px", flexWrap: "wrap" }}>
              {([
                { key: "destacados" as const, label: "Destacados" },
                { key: "nuevos" as const, label: "Nuevos" },
                { key: "ofertas" as const, label: "Ofertas" },
              ]).map(({ key, label }) => (
                <button key={key} type="button" onClick={() => setActiveTab(key)} aria-pressed={activeTab === key}
                  className={`border-b-2 px-1 pb-1 text-sm font-medium transition-colors ${activeTab === key ? "border-slate-900 text-slate-900" : "border-transparent text-slate-500 hover:text-slate-900"}`}>
                  {label}
                </button>
              ))}
            </div>
            <Link to="/catalog" style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "13px", fontWeight: 600, color: "#475569", textDecoration: "none" }}>Ver todos <ChevronRight size={15} /></Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
            {loadingProds ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />) : activeProducts.length > 0 ? activeProducts.map((p) => <ProductCard key={p.id} product={p} />) : <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "48px", color: "#94a3b8", fontSize: "14px" }}>No hay productos por el momento.</div>}
          </div>
        </section>
      )}

      {/* 6. STRIP OFERTAS ESPECIALES tipo Tiendas El */}
      <section style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0", borderBottom: "1px solid #e2e8f0", padding: "48px 24px" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <SectionHeader title="Ofertas especiales" linkTo="/catalog" linkText="Ver todo" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "12px" }}>
            {promoTiles.map((item) => (
              <Link key={item.title} to="/catalog"
                style={{ display: "block", borderRadius: "14px", overflow: "hidden", textDecoration: "none", background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.07)", transition: "transform 0.25s,box-shadow 0.25s" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 10px 24px rgba(0,0,0,0.12)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.07)"; }}
              >
                <div style={{ position: "relative", height: "180px", overflow: "hidden" }}>
                  <img src={item.img} alt="" loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <div style={{ position: "absolute", top: "12px", left: "12px", background: item.accent, color: "#fff", fontSize: "11px", fontWeight: 800, padding: "4px 10px", borderRadius: "6px", textTransform: "uppercase" }}>{item.disc}</div>
                </div>
                <div style={{ padding: "16px" }}>
                  <h4 style={{ fontSize: "14px", fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>{item.title}</h4>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px", fontWeight: 600, color: item.accent }}>Ver oferta <ArrowRight size={12} /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. NEWSLETTER */}
      <section style={{ background: "#0f172a", color: "#fff" }}>
        <div style={{ maxWidth: "640px", margin: "0 auto", padding: "72px 24px", textAlign: "center" }}>
                    <h2 className="display" style={{ fontSize: "clamp(2rem,4vw,3rem)", fontWeight: 800, margin: "0 0 12px", lineHeight: 0.95 }}>Sé el primero en ver lo nuevo</h2>
          <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "32px", lineHeight: 1.6 }}>Suscríbete y recibe lanzamientos exclusivos y descuentos especiales en tu correo.</p>
          <div style={{ display: "flex", gap: "8px", maxWidth: "440px", margin: "0 auto", flexWrap: "wrap", justifyContent: "center" }}>
            <input type="email" placeholder="tu@email.com" style={{ flex: 1, minWidth: "200px", padding: "14px 18px", borderRadius: "999px", border: "1px solid #334155", background: "#1e293b", color: "#f1f5f9", fontSize: "13px", outline: "none" }} />
            <button style={{ background: "#fbbf24", color: "#78350f", fontWeight: 700, fontSize: "13px", padding: "14px 24px", borderRadius: "999px", border: "none", cursor: "pointer" }}>Suscribirme</button>
          </div>
          <p style={{ fontSize: "11px", color: "#475569", marginTop: "14px" }}>Sin spam. Puedes darte de baja en cualquier momento.</p>
        </div>
      </section>

      <style>{`@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}`}</style>
    </div>
  );
}