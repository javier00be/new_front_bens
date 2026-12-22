import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, Heart, Star, Zap, Shield, Truck, RefreshCw, ChevronRight, ChevronLeft, ArrowRight, Pause, Play, Sparkles, Tag, TrendingUp, Flame } from "lucide-react";
import { getAllProducts } from "@/features/erp/products/services/products.service";
import { getCategories } from "@/features/erp/products/services/categories.service";
import { getActiveBanners, getSectionsConfig } from "@/features/erp/banners/services/banners.service";
import type { Product } from "@/features/erp/products/types/Products.type";
import type { BannerItem, SectionsConfig } from "@/features/erp/banners/types/Banner.type";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";

const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:3000/api";
const resolveImage = (src?: string) => {
  if (!src) return undefined;
  if (src.startsWith("http") || src.startsWith("data:") || src.startsWith("blob:")) return src;
  return `${API_BASE.replace("/api", "")}/${src.replace(/^\//, "")}`;
};
const getPrecioFinal = (p: Product): number => { const precio = Number(p.precio); const descuento = Number(p.valorDescuento); if (p.tipoDescuento === "PORCENTAJE") return precio * (1 - descuento / 100); if (p.tipoDescuento === "VALOR_FIJO") return Math.max(0, precio - descuento); return precio; };

const CATEGORY_IMAGES: Record<string, string> = {
  CAMISAS: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&auto=format&fit=crop&q=80",
  PANTALONES: "https://images.unsplash.com/photo-1542272604-780c96856592?w=600&auto=format&fit=crop&q=80",
  VESTIDOS: "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&auto=format&fit=crop&q=80",
  POLOS: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=600&auto=format&fit=crop&q=80",
  CHAQUETAS: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&auto=format&fit=crop&q=80",
  ACCESORIOS: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=600&auto=format&fit=crop&q=80",
  TERNO: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80",
  default: "https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=600&auto=format&fit=crop&q=80",
};

const perks = [
  { icon: Truck, title: "Envio gratis", desc: "En pedidos +S/150", color: "#10b981" },
  { icon: Shield, title: "Compra segura", desc: "Pagos 100% protegidos", color: "#0ea5e9" },
  { icon: RefreshCw, title: "30 dias de cambios", desc: "Sin preguntas", color: "#8b5cf6" },
  { icon: Zap, title: "Soporte 24/7", desc: "Siempre disponibles", color: "#f59e0b" },
];

const StarRating = ({ rating }: { rating: number }) => (
  <div style={{ display: "flex", alignItems: "center", gap: "2px" }}>
    {[1, 2, 3, 4, 5].map((s) => (<Star key={s} size={11} style={{ fill: s <= Math.round(rating) ? "#fbbf24" : "#e2e8f0", color: s <= Math.round(rating) ? "#fbbf24" : "#e2e8f0" }} />))}
  </div>
);

const ProductCard = ({ product }: { product: Product }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const wished = isFavorite(product.id);
  const { addItem } = useCart();
  const precioFinal = getPrecioFinal(product);
  const tieneDescuento = product.tipoDescuento !== "SIN_DESCUENTO" && product.valorDescuento > 0;
  const pctDescuento = tieneDescuento && product.tipoDescuento === "PORCENTAJE" ? product.valorDescuento : null;
  const imagen = resolveImage(product.imagenes?.[0]);
  const handleAddToCart = (e: React.MouseEvent) => { e.preventDefault(); addItem({ productId: product.id, nombre: product.nombre, precio: precioFinal, imagenUrl: imagen, tallaId: product.tallas?.[0]?.id ?? null, tallaNombre: product.tallas?.[0]?.nombre, colorId: product.colores?.[0]?.id ?? null, colorNombre: product.colores?.[0]?.nombre, cantidad: 1 }); };
  return (
    <Link to={`/product/${product.id}`}
      style={{ display: "flex", flexDirection: "column", background: "#fff", borderRadius: "12px", border: "1px solid #f1f5f9", overflow: "hidden", textDecoration: "none", transition: "all 0.25s ease", boxShadow: "0 1px 3px rgba(0,0,0,0.06)", position: "relative" }}
      onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 8px 24px rgba(0,0,0,0.12)"; (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-4px)"; }}
      onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 1px 3px rgba(0,0,0,0.06)"; (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)"; }}
    >
      {tieneDescuento && (<span style={{ position: "absolute", top: "10px", left: "10px", zIndex: 10, background: "#ef4444", color: "#fff", fontSize: "11px", fontWeight: 700, padding: "3px 8px", borderRadius: "6px" }}>{pctDescuento ? `-${pctDescuento}%` : "Oferta"}</span>)}
      <button onClick={(e) => { e.preventDefault(); toggleFavorite(product.id); }} style={{ position: "absolute", top: "10px", right: "10px", zIndex: 10, width: "32px", height: "32px", borderRadius: "50%", border: "none", background: wished ? "#fff1f2" : "rgba(255,255,255,0.9)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
        <Heart size={15} style={{ fill: wished ? "#ef4444" : "none", color: wished ? "#ef4444" : "#94a3b8" }} />
      </button>
      <div style={{ aspectRatio: "3/4", overflow: "hidden", background: "#f8fafc", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {imagen ? (<img src={imagen} alt={product.nombre} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }} onMouseEnter={(e) => ((e.currentTarget as HTMLImageElement).style.transform = "scale(1.06)")} onMouseLeave={(e) => ((e.currentTarget as HTMLImageElement).style.transform = "scale(1)")} />) : (<span style={{ fontSize: "3rem" }}>👔</span>)}
      </div>
      <div style={{ padding: "12px 14px", flex: 1, display: "flex", flexDirection: "column", gap: "6px" }}>
        {product.categoria && (<p style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.1em", margin: 0 }}>{product.categoria.nombre}</p>)}
        <h3 style={{ fontSize: "13px", fontWeight: 600, color: "#1e293b", margin: 0, lineHeight: 1.4, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical" }}>{product.nombre}</h3>
        <StarRating rating={4.8} />
        <div style={{ display: "flex", alignItems: "baseline", gap: "8px", marginTop: "2px" }}>
          <span style={{ fontSize: "15px", fontWeight: 700, color: "#0f172a" }}>S/ {precioFinal.toFixed(2)}</span>
          {tieneDescuento && (<span style={{ fontSize: "12px", color: "#94a3b8", textDecoration: "line-through" }}>S/ {Number(product.precio).toFixed(2)}</span>)}
        </div>
        <button onClick={handleAddToCart}
          style={{ marginTop: "8px", width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", background: "#0f172a", color: "#fff", fontSize: "12px", fontWeight: 600, padding: "10px", borderRadius: "999px", border: "none", cursor: "pointer" }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "#334155")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.background = "#0f172a")}
        >
          <ShoppingCart size={13} /> Agregar al carrito
        </button>
      </div>
    </Link>
  );
};

const SkeletonCard = () => (
  <div style={{ borderRadius: "12px", border: "1px solid #f1f5f9", overflow: "hidden", background: "#fff" }}>
    <div style={{ aspectRatio: "3/4", background: "linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%)", backgroundSize: "200% 100%", animation: "shimmer 1.5s infinite" }} />
    <div style={{ padding: "12px 14px", display: "flex", flexDirection: "column", gap: "8px" }}>
      <div style={{ height: "10px", width: "60px", background: "#f1f5f9", borderRadius: "4px" }} />
      <div style={{ height: "13px", width: "100%", background: "#f1f5f9", borderRadius: "4px" }} />
      <div style={{ height: "36px", width: "100%", background: "#f1f5f9", borderRadius: "8px", marginTop: "4px" }} />
    </div>
  </div>
);

const SectionHeader = ({ label, title, linkTo, linkText = "Ver todo", icon: Icon }: { label: string; title: string; linkTo: string; linkText?: string; icon?: React.ElementType }) => (
  <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "20px" }}>
    <div>
      <p style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: "#94a3b8", margin: "0 0 4px", display: "flex", alignItems: "center", gap: "5px" }}>{Icon && <Icon size={12} />}{label}</p>
      <h2 style={{ fontSize: "clamp(1.25rem,2vw,1.75rem)", fontWeight: 800, color: "#0f172a", margin: 0, letterSpacing: "-0.02em" }}>{title}</h2>
    </div>
    <Link to={linkTo} style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "13px", fontWeight: 600, color: "#475569", textDecoration: "none" }} onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "#0f172a")} onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.color = "#475569")}>{linkText} <ChevronRight size={15} /></Link>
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
  const [sections, setSections] = useState<SectionsConfig>({ hero: true, beneficios: true, categorias: true, masVendidos: true, bannerPromo: true });

  useEffect(() => {
    getAllProducts().then((d) => setProducts(d.filter((p) => p.estado === "ACTIVO"))).catch(() => {}).finally(() => setLoadingProds(false));
    getCategories().then((d) => setCategories(d.slice(0, 8))).catch(() => {});
    getActiveBanners().then((d) => { if (d && d.length > 0) setBanners(d); }).catch(() => {});
    getSectionsConfig().then((c) => { if (c) setSections(c); }).catch(() => {});
  }, []);

  const nextSlide = useCallback(() => { if (!banners.length) return; setCurrentSlide((p) => (p + 1) % banners.length); }, [banners.length]);
  const prevSlide = useCallback(() => { if (!banners.length) return; setCurrentSlide((p) => (p - 1 + banners.length) % banners.length); }, [banners.length]);

  useEffect(() => { if (banners.length <= 1 || isPaused) return; const t = setInterval(nextSlide, 5500); return () => clearInterval(t); }, [banners.length, isPaused, nextSlide]);

  const activeProducts = (() => {
    const a = products.filter((p) => p.estado === "ACTIVO");
    if (activeTab === "ofertas") return a.filter((p) => p.tipoDescuento !== "SIN_DESCUENTO" && p.valorDescuento > 0).slice(0, 8);
    if (activeTab === "nuevos") return a.slice(-8).reverse();
    return a.slice(0, 8);
  })();

  const promoTiles = [
    { title: "Camisas Casuales", disc: "hasta 50%", img: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400&auto=format&fit=crop&q=80", accent: "#0ea5e9" },
    { title: "Pantalones Drill", disc: "desde S/ 89", img: "https://images.unsplash.com/photo-1542272604-780c96856592?w=400&auto=format&fit=crop&q=80", accent: "#10b981" },
    { title: "Sacos y Blazers", disc: "hasta 40%", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80", accent: "#8b5cf6" },
    { title: "Polos Premium", disc: "2 x S/ 79", img: "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400&auto=format&fit=crop&q=80", accent: "#f59e0b" },
  ];

  const promoBanners = [
    { label: "SASTRERIA", title: "Colección Formal", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&auto=format&fit=crop&q=80" },
    { label: "ACCESORIOS", title: "Edición Cuero", img: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1200&auto=format&fit=crop&q=80" },
    { label: "TEMPORADA", title: "Colección Casual", img: "https://images.unsplash.com/photo-1542272604-780c96856592?w=1200&auto=format&fit=crop&q=80" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#fff", fontFamily: "inherit" }}>
      {/* 0. ANUNCIO */}
      <div style={{ background: "#0f172a", color: "#e2e8f0", fontSize: "12px", padding: "8px 0", textAlign: "center", fontWeight: 500 }}>
        🚚 Envío gratis en pedidos mayores a <strong style={{ color: "#fbbf24" }}>S/150</strong> &nbsp;|&nbsp; 📦 Despacho en 24-48 horas &nbsp;|&nbsp; 💳 Hasta <strong style={{ color: "#fbbf24" }}>12 cuotas</strong> sin intereses
      </div>

      {/* 1. HERO SLIDER */}
      {sections.hero && (
        <section style={{ position: "relative", width: "100%", height: "clamp(420px,72vh,780px)", background: "#1e293b", overflow: "hidden", userSelect: "none" }}
          onMouseEnter={() => setIsPaused(true)} onMouseLeave={() => setIsPaused(false)}>
          {banners.length > 0 ? banners.map((b, idx) => {
            const isActive = idx === currentSlide;
            return (
              <div key={b.id} style={{ position: "absolute", inset: 0, opacity: isActive ? 1 : 0, transition: "opacity 1s ease-in-out", zIndex: isActive ? 10 : 0, pointerEvents: isActive ? "auto" : "none" }}>
                <img src={b.imagenUrl} alt={b.titulo} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right,rgba(0,0,0,0.8) 0%,rgba(0,0,0,0.4) 55%,transparent 100%)" }} />
                <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to top,rgba(0,0,0,0.5) 0%,transparent 60%)" }} />
                <div style={{ position: "absolute", inset: 0, maxWidth: "1280px", margin: "0 auto", padding: "0 clamp(20px,6vw,48px)", display: "flex", flexDirection: "column", justifyContent: "center", color: "#fff" }}>
                  <div style={{ maxWidth: "520px" }}>
                    {b.tag && (<div style={{ display: "inline-flex", alignItems: "center", gap: "6px", padding: "5px 14px", borderRadius: "999px", background: "rgba(255,255,255,0.12)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.2)", fontSize: "10px", fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "18px" }}><Sparkles size={11} style={{ color: "#fbbf24" }} />{b.tag}</div>)}
                    <h1 style={{ fontSize: "clamp(2.2rem,5vw,4.5rem)", fontWeight: 900, lineHeight: 0.95, letterSpacing: "-0.03em", textTransform: "uppercase", margin: "0 0 16px" }}>{b.titulo}</h1>
                    {b.subtitulo && (<p style={{ fontSize: "14px", color: "rgba(255,255,255,0.85)", lineHeight: 1.6, margin: "0 0 28px", fontWeight: 300 }}>{b.subtitulo}</p>)}
                    <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
                      <Link to={b.linkUrl || "/catalog"} style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "#fff", color: "#0f172a", fontWeight: 700, fontSize: "13px", padding: "14px 28px", borderRadius: "999px", textDecoration: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}>{b.botonTexto || "Ver coleccion"}<ArrowRight size={15} /></Link>
                      <Link to="/catalog" style={{ fontSize: "13px", fontWeight: 600, color: "rgba(255,255,255,0.75)", textDecoration: "none" }}>Explorar todo</Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          }) : (
            <div style={{ display: "flex", alignItems: "center", height: "100%", background: "#1e1b18", padding: "0 clamp(20px,6vw,64px)" }}>
              <div style={{ maxWidth: "480px", color: "#fff" }}>
                <span style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.3em", color: "#fbbf24", textTransform: "uppercase" }}>COLECCION EXCLUSIVA BENS</span>
                <h1 style={{ fontSize: "clamp(2.4rem,9vw,4rem)", fontWeight: 900, lineHeight: 0.9, margin: "16px 0 20px", textTransform: "uppercase" }}>PURPOSE<br /><span style={{ color: "#94a3b8" }}>EDITION</span></h1>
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
      {sections.beneficios && (
        <section style={{ background: "#fff", borderBottom: "1px solid #f1f5f9" }}>
          <div style={{ maxWidth: "1280px", margin: "0 auto", padding: "20px 24px", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: "16px" }}>
            {perks.map((p) => (
              <div key={p.title} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", borderRadius: "10px", background: "#f8fafc" }}>
                <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.08)" }}><p.icon size={18} style={{ color: p.color }} /></div>
                <div><p style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b", margin: 0 }}>{p.title}</p><p style={{ fontSize: "11px", color: "#64748b", margin: 0 }}>{p.desc}</p></div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 3. CATEGORIAS CON FOTO REAL estilo Falabella */}
      {sections.categorias && categories.length > 0 && (
        <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "56px 24px" }}>
          <SectionHeader label="Explorar catalogo" title="Categorias Destacadas" linkTo="/catalog" linkText="Ver todas" icon={Tag} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: "12px" }}>
            {categories.map((cat) => {
              const imgUrl = CATEGORY_IMAGES[cat.nombre.toUpperCase()] ?? CATEGORY_IMAGES.default;
              return (
                <Link key={cat.id} to={`/catalog?categoria=${cat.id}`}
                  style={{ position: "relative", display: "block", borderRadius: "12px", overflow: "hidden", aspectRatio: "3/4", textDecoration: "none", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", transition: "transform 0.25s ease,box-shadow 0.25s ease" }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-6px)"; (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 12px 28px rgba(0,0,0,0.18)"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)"; }}
                >
                  <img src={imgUrl} alt={cat.nombre} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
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
      {sections.bannerPromo && (
        <section style={{ display: "flex", flexDirection: "column" }}>
          {promoBanners.map((banner) => (
            <Link
              key={banner.title}
              to="/catalog"
              style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center", height: "clamp(260px,32vw,400px)", overflow: "hidden", textDecoration: "none" }}
            >
              <img src={banner.img} alt={banner.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", inset: 0, background: "linear-gradient(0deg,rgba(0,0,0,0.55) 0%,rgba(0,0,0,0.15) 60%)" }} />
              <div style={{ position: "relative", zIndex: 1, textAlign: "center", color: "#fff", padding: "0 24px" }}>
                <span style={{ display: "block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(255,255,255,0.8)", marginBottom: "10px" }}>{banner.label}</span>
                <h3 style={{ fontSize: "clamp(1.6rem,3.2vw,2.5rem)", fontWeight: 900, margin: "0 0 18px", letterSpacing: "-0.01em" }}>{banner.title}</h3>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "#fff", color: "#0f172a", fontWeight: 700, fontSize: "12px", padding: "11px 26px", borderRadius: "999px" }}>Ver más <ArrowRight size={13} /></span>
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* 5. PRODUCTOS CON TABS */}
      {sections.masVendidos && (
        <section style={{ maxWidth: "1280px", margin: "0 auto", padding: "0 24px 64px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: "24px", flexWrap: "wrap", gap: "16px" }}>
            <div>
              <p style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: "#94a3b8", margin: "0 0 4px", display: "flex", alignItems: "center", gap: "5px" }}><TrendingUp size={12} /> Seleccion de temporada</p>
              <h2 style={{ fontSize: "clamp(1.25rem,2vw,1.75rem)", fontWeight: 800, color: "#0f172a", margin: 0, letterSpacing: "-0.02em" }}>Nuestra Coleccion</h2>
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {([
                { key: "destacados" as const, label: "Destacados", icon: Sparkles },
                { key: "nuevos" as const, label: "Nuevos", icon: Flame },
                { key: "ofertas" as const, label: "Ofertas", icon: Tag },
              ]).map(({ key, label, icon: Icon }) => (
                <button key={key} type="button" onClick={() => setActiveTab(key)}
                  style={{ display: "flex", alignItems: "center", gap: "5px", padding: "8px 16px", borderRadius: "999px", border: "none", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: activeTab === key ? "#0f172a" : "#f1f5f9", color: activeTab === key ? "#fff" : "#475569" }}>
                  <Icon size={12} />{label}
                </button>
              ))}
            </div>
            <Link to="/catalog" style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "13px", fontWeight: 600, color: "#475569", textDecoration: "none" }}>Ver todos <ChevronRight size={15} /></Link>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: "16px" }}>
            {loadingProds ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />) : activeProducts.length > 0 ? activeProducts.map((p) => <ProductCard key={p.id} product={p} />) : <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "48px", color: "#94a3b8", fontSize: "14px" }}>No hay productos por el momento.</div>}
          </div>
        </section>
      )}

      {/* 6. STRIP OFERTAS ESPECIALES tipo Tiendas El */}
      <section style={{ background: "#f8fafc", borderTop: "1px solid #e2e8f0", borderBottom: "1px solid #e2e8f0", padding: "48px 24px" }}>
        <div style={{ maxWidth: "1280px", margin: "0 auto" }}>
          <SectionHeader label="Lo que no puedes perder" title="Ofertas Especiales" linkTo="/catalog" linkText="Ver todo" icon={Flame} />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: "12px" }}>
            {promoTiles.map((item) => (
              <Link key={item.title} to="/catalog"
                style={{ display: "block", borderRadius: "14px", overflow: "hidden", textDecoration: "none", background: "#fff", boxShadow: "0 2px 8px rgba(0,0,0,0.07)", transition: "transform 0.25s,box-shadow 0.25s" }}
                onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(-4px)"; (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 10px 24px rgba(0,0,0,0.12)"; }}
                onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.transform = "translateY(0)"; (e.currentTarget as HTMLAnchorElement).style.boxShadow = "0 2px 8px rgba(0,0,0,0.07)"; }}
              >
                <div style={{ position: "relative", height: "180px", overflow: "hidden" }}>
                  <img src={item.img} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
          <span style={{ display: "inline-block", fontSize: "11px", fontWeight: 700, letterSpacing: "0.2em", color: "#fbbf24", textTransform: "uppercase", marginBottom: "12px" }}>NEWSLETTER EXCLUSIVO</span>
          <h2 style={{ fontSize: "clamp(1.4rem,3vw,2.2rem)", fontWeight: 800, margin: "0 0 12px", lineHeight: 1.2 }}>Se el primero en conocer nuestras novedades</h2>
          <p style={{ color: "#94a3b8", fontSize: "14px", marginBottom: "32px", lineHeight: 1.6 }}>Suscribete y recibe lanzamientos exclusivos y descuentos especiales en tu correo.</p>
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