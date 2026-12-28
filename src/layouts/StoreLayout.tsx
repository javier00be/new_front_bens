import { Suspense, useState, useEffect, useRef, useMemo } from "react";
import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { ShoppingCart, Heart, X, Minus, Plus, Trash2, User, LogOut, Menu, Search, ArrowRight, Tag } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { useAuth } from "@/contexts/AuthContext";
import { getAllProducts } from "@/features/erp/products/services/products.service";
import type { Product } from "@/features/erp/products/types/Products.type";
import logo from "../assets/images/logos/logoTienda.webp";
import { resolveImage } from "@/lib/image";
import { getCategories } from "@/features/erp/products/services/categories.service";
import { nombreLegible } from "@/lib/categorias";
import { SkeletonCatalogo, SkeletonFavoritos, SkeletonInicio, SkeletonPago, SkeletonPerfil, SkeletonProducto } from "@/components/store/Skeletons";

// ─── Cart Drawer ───────────────────────────────────────────────────────────────

const CartDrawer = () => {
    const { items, removeItem, updateQuantity, total, count, isOpen, setIsOpen } = useCart();
    const navigate = useNavigate();
    const { user } = useAuth();

    const handleCheckout = () => {
        setIsOpen(false);
        if (user) navigate("/checkout");
        else navigate("/login?redirect=/checkout");
    };

    return (
        <>
            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Drawer */}
            <div className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white z-50 flex flex-col transition-[translate,visibility] duration-300 ${isOpen ? "translate-x-0 shadow-2xl" : "invisible translate-x-full"}`}>
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
                    <div>
                        <h2 className="font-bold text-slate-900 text-lg">Tu carrito</h2>
                        <p className="text-xs text-slate-500">{count} {count === 1 ? "producto" : "productos"}</p>
                    </div>
                    <button onClick={() => setIsOpen(false)} className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                        <X className="w-4 h-4 text-slate-600" />
                    </button>
                </div>

                {/* Items */}
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-center py-12">
                            <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center mb-4">
                                <ShoppingCart className="w-7 h-7 text-slate-300" />
                            </div>
                            <p className="font-semibold text-slate-500 text-sm">Tu carrito está vacío</p>
                            <p className="text-xs text-slate-400 mt-1">Agrega productos para continuar.</p>
                            <button
                                onClick={() => { setIsOpen(false); navigate("/catalog"); }}
                                className="mt-4 text-sm font-semibold text-indigo-600 hover:underline"
                            >
                                Ver catálogo
                            </button>
                        </div>
                    ) : (
                        items.map(item => (
                            <div key={`${item.productId}-${item.tallaId}-${item.colorId}`} className="flex gap-3">
                                {/* Imagen */}
                                <div className="w-16 h-16 rounded-xl bg-slate-100 shrink-0 overflow-hidden">
                                    {item.imagenUrl ? (
                                        <img src={item.imagenUrl} alt={item.nombre} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-2xl">👕</div>
                                    )}
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-800 truncate">{item.nombre}</p>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        {item.tallaNombre && <span className="text-[11px] bg-slate-100 text-slate-600 px-1.5 py-0.5">{item.tallaNombre}</span>}
                                        {item.colorNombre && <span className="text-[11px] bg-slate-100 text-slate-600 px-1.5 py-0.5">{item.colorNombre}</span>}
                                    </div>
                                    <div className="flex items-center justify-between mt-2">
                                        <div className="flex items-center gap-1">
                                            <button onClick={() => updateQuantity(item.productId, item.tallaId, item.colorId, -1)} className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                                                <Minus className="w-3 h-3" />
                                            </button>
                                            <span className="w-6 text-center text-sm font-semibold">{item.cantidad}</span>
                                            <button onClick={() => updateQuantity(item.productId, item.tallaId, item.colorId, 1)} className="w-6 h-6 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors">
                                                <Plus className="w-3 h-3" />
                                            </button>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-bold text-slate-900">S/ {(item.precio * item.cantidad).toFixed(2)}</span>
                                            <button onClick={() => removeItem(item.productId, item.tallaId, item.colorId)} className="w-6 h-6 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 flex items-center justify-center transition-colors">
                                                <Trash2 className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer */}
                {items.length > 0 && (
                    <div className="px-6 py-5 border-t border-slate-100 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-slate-600 text-sm">Subtotal</span>
                            <span className="font-bold text-lg text-slate-900">S/ {total.toFixed(2)}</span>
                        </div>
                        <p className="text-xs text-slate-400">Envío y descuentos se calculan al finalizar.</p>
                        <button
                            onClick={handleCheckout}
                            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-3 transition-colors text-sm"
                        >
                            Finalizar compra
                        </button>
                        <button
                            onClick={() => { setIsOpen(false); navigate("/catalog"); }}
                            className="w-full text-sm text-slate-500 hover:text-slate-700 font-medium text-center transition-colors"
                        >
                            Seguir comprando
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

// ─── Helpers ──────────────────────────────────────────────────────────────────



const getPrecioFinal = (p: Product): number => {
    const precio = Number(p.precio);
    const descuento = Number(p.valorDescuento);
    if (p.tipoDescuento === "PORCENTAJE") return precio * (1 - descuento / 100);
    if (p.tipoDescuento === "VALOR_FIJO") return Math.max(0, precio - descuento);
    return precio;
};

// ─── GlobalSearchBar ──────────────────────────────────────────────────────────

const GlobalSearchBar = ({ mobile = false, claro = false, onCloseMobile }: { mobile?: boolean; claro?: boolean; onCloseMobile?: () => void }) => {
    const [query, setQuery] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const [products, setProducts] = useState<Product[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    useEffect(() => {
        getAllProducts()
            .then((prods) => setProducts(prods.filter((p) => p.estado === "ACTIVO")))
            .catch(() => {});
    }, []);

    // Cerrar al hacer clic afuera
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const trimmed = query.trim().toLowerCase();

    const { matchingProducts, matchingCategories, totalMatches } = useMemo(() => {
        if (!trimmed) return { matchingProducts: [], matchingCategories: [], totalMatches: 0 };

        const matched = products.filter(
            (p) =>
                p.nombre.toLowerCase().includes(trimmed) ||
                p.descripcion?.toLowerCase().includes(trimmed) ||
                p.categoria?.nombre.toLowerCase().includes(trimmed)
        );

        // Categorías únicas que coinciden
        const catsMap = new Map<number, string>();
        products.forEach((p) => {
            if (p.categoria && p.categoria.nombre.toLowerCase().includes(trimmed)) {
                catsMap.set(p.categoria.id, p.categoria.nombre);
            }
        });

        return {
            matchingProducts: matched.slice(0, 5),
            matchingCategories: Array.from(catsMap.entries()).slice(0, 3),
            totalMatches: matched.length,
        };
    }, [products, trimmed]);

    const handleSelectProduct = (id: number) => {
        setIsOpen(false);
        setQuery("");
        if (onCloseMobile) onCloseMobile();
        navigate(`/product/${id}`);
    };

    const handleSelectCategory = (catId: number) => {
        setIsOpen(false);
        setQuery("");
        if (onCloseMobile) onCloseMobile();
        navigate(`/catalog?categoria=${catId}`);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            setIsOpen(false);
            if (onCloseMobile) onCloseMobile();
            navigate(`/catalog?q=${encodeURIComponent(query.trim())}`);
        }
    };

    return (
        <div ref={containerRef} className={`relative ${mobile ? "w-full" : "w-full"}`}>
            <form onSubmit={handleSubmit} className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                    }}
                    onFocus={() => {
                        if (query.trim()) setIsOpen(true);
                    }}
                    placeholder="Buscar prendas, categorías..."
                    aria-label="Buscar prendas"
                    className={`w-full pl-9 pr-8 py-2 text-sm transition-colors ${claro ? "bg-white/20 text-white placeholder:text-white/80" : "bg-slate-100 text-slate-900 placeholder:text-slate-500"}`}
                />
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                {query && (
                    <button
                        type="button"
                        onClick={() => {
                            setQuery("");
                            setIsOpen(false);
                        }}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 p-0.5"
                    >
                        <X size={12} />
                    </button>
                )}
            </form>

            {/* Dropdown con sugerencias en vivo */}
            {isOpen && trimmed.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden z-50 animate-in fade-in-50 zoom-in-95 duration-150">
                    {/* Categorías sugeridas si hay coincidencia */}
                    {matchingCategories.length > 0 && (
                        <div className="p-3 bg-slate-50/80 border-b border-slate-100">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                                Categorías sugeridas
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {matchingCategories.map(([catId, catName]) => (
                                    <button
                                        key={catId}
                                        type="button"
                                        onClick={() => handleSelectCategory(catId)}
                                        className="text-[11px] font-medium bg-white hover:bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 transition-colors flex items-center gap-1"
                                    >
                                        <Tag size={11} className="text-slate-400" />
                                        {catName}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Lista de productos */}
                    <div className="py-2">
                        {totalMatches === 0 ? (
                            <div className="p-5 text-center">
                                <p className="text-xs text-slate-500 mb-2">
                                    No encontramos prendas para <span className="font-bold text-slate-800">"{query}"</span>
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsOpen(false);
                                        navigate("/catalog");
                                    }}
                                    className="text-xs font-semibold text-slate-900 underline hover:text-slate-700"
                                >
                                    Explorar todo el catálogo
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="px-3 pb-1">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Prendas encontradas ({totalMatches})
                                    </span>
                                </div>
                                <div className="divide-y divide-slate-50">
                                    {matchingProducts.map((p) => {
                                        const finalPrice = getPrecioFinal(p);
                                        const hasDiscount =
                                            p.tipoDescuento !== "SIN_DESCUENTO" && Number(p.valorDescuento) > 0;
                                        const img = resolveImage(p.imagenes?.[0]);

                                        return (
                                            <button
                                                key={p.id}
                                                type="button"
                                                onClick={() => handleSelectProduct(p.id)}
                                                className="w-full text-left px-3.5 py-2.5 hover:bg-slate-50/80 flex items-center gap-3 transition-colors group"
                                            >
                                                <div className="w-10 h-10 rounded-lg bg-slate-100 shrink-0 overflow-hidden flex items-center justify-center border border-slate-100">
                                                    {img ? (
                                                        <img
                                                            src={img}
                                                            alt={p.nombre}
                                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                                        />
                                                    ) : (
                                                        <span className="text-base select-none">👕</span>
                                                    )}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-xs font-semibold text-slate-800 group-hover:text-slate-950 truncate">
                                                        {p.nombre}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        {p.categoria && (
                                                            <span className="text-[10px] text-slate-400 uppercase font-medium">
                                                                {p.categoria.nombre}
                                                            </span>
                                                        )}
                                                        <span className="text-[11px] font-bold text-slate-900">
                                                            S/ {finalPrice.toFixed(2)}
                                                        </span>
                                                        {hasDiscount && (
                                                            <span className="text-[10px] text-slate-400 line-through">
                                                                S/ {Number(p.precio).toFixed(2)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                {/* Botón ver todos los resultados */}
                                <div className="p-2 border-t border-slate-100 bg-slate-50/50">
                                    <button
                                        type="button"
                                        onClick={handleSubmit}
                                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold text-slate-900 hover:bg-slate-100 transition-colors"
                                    >
                                        <span>Ver todos los resultados ({totalMatches})</span>
                                        <ArrowRight size={13} />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

// ─── Navbar ───────────────────────────────────────────────────────────────────

const Navbar = () => {
    const { count, setIsOpen } = useCart();
    const { count: favCount } = useFavorites();
    const { user, logout } = useAuth();
    const location = useLocation();
    const [scrolled,  setScrolled]  = useState(false);
    const [menuOpen,  setMenuOpen]  = useState(false);
    const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
    const [categorias, setCategorias] = useState<{ id: number; nombre: string }[] | null>(null);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => { getCategories().then(setCategorias).catch(() => setCategorias([])); }, []);

    // Sobre la portada el encabezado es transparente con texto blanco
    const claro = location.pathname === "/" && !scrolled && !menuOpen && !mobileSearchOpen;

    const enCatalogo = location.pathname === "/catalog";
    const params = new URLSearchParams(location.search);
    const secciones = [
        { label: "Novedades", to: "/catalog?sort=newest", activo: enCatalogo && params.get("sort") === "newest" },
        ...(categorias ?? []).map(c => ({
            label: nombreLegible(c.nombre),
            to: `/catalog?categoria=${c.id}`,
            activo: enCatalogo && params.get("categoria") === String(c.id),
        })),
        { label: "Ofertas", to: "/catalog?ofertas=true", activo: enCatalogo && params.get("ofertas") === "true" },
    ];

    const icono = "relative w-10 h-10 flex items-center justify-center transition-opacity hover:opacity-60";
    const contador = `absolute top-0.5 right-0 min-w-4 h-4 px-1 text-[10px] font-medium flex items-center justify-center ${claro ? "bg-white text-slate-900" : "bg-slate-900 text-white"}`;

    return (
        <header className={`fixed top-0 left-0 right-0 z-30 transition-colors duration-300 ${claro ? "text-white" : "bg-white text-slate-900 border-b border-slate-300"}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-4 lg:gap-8">
                <Link to="/" className="shrink-0" aria-label="Bensam, ir al inicio">
                    <img src={logo} alt="Bensam" className={`h-9 w-auto ${claro ? "invert" : ""}`} />
                </Link>

                <nav className="hidden md:flex items-center gap-6 text-sm">
                    <Link to="/" className={location.pathname === "/" ? "font-medium" : "opacity-70 hover:opacity-100"}>Inicio</Link>
                    <Link to="/catalog" className={enCatalogo ? "font-medium" : "opacity-70 hover:opacity-100"}>Catálogo</Link>
                </nav>

                <div className="hidden md:block flex-1 max-w-sm">
                    <GlobalSearchBar claro={claro} />
                </div>

                <div className="ml-auto flex items-center gap-1">
                    <button type="button" onClick={() => setMobileSearchOpen(v => !v)} aria-label="Buscar prendas" aria-expanded={mobileSearchOpen} className={`md:hidden ${icono}`}>
                        <Search size={20} strokeWidth={1.5} />
                    </button>
                    <Link to="/favorites" aria-label={`Favoritos (${favCount})`} title="Favoritos" className={icono}>
                        <Heart size={20} strokeWidth={1.5} />
                        {favCount > 0 && <span className={contador}>{favCount > 9 ? "9+" : favCount}</span>}
                    </Link>
                    <button type="button" onClick={() => setIsOpen(true)} aria-label={`Carrito (${count})`} title="Carrito" className={icono}>
                        <ShoppingCart size={20} strokeWidth={1.5} />
                        {count > 0 && <span className={contador}>{count > 9 ? "9+" : count}</span>}
                    </button>

                    {user ? (
                        <>
                            <Link to="/profile" title={user.correo} className="hidden sm:flex items-center gap-2 ml-2 px-4 h-9 border border-current text-sm transition-opacity hover:opacity-60 btn-tienda">
                                <User size={16} strokeWidth={1.5} /> Mi cuenta
                            </Link>
                            <button type="button" onClick={logout} aria-label="Cerrar sesión" title="Cerrar sesión" className={`hidden sm:flex ${icono}`}>
                                <LogOut size={18} strokeWidth={1.5} />
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="hidden sm:flex items-center ml-2 px-5 h-9 border border-current text-sm transition-opacity hover:opacity-60 btn-tienda">
                            Ingresar
                        </Link>
                    )}

                    <button type="button" onClick={() => setMenuOpen(v => !v)} aria-label="Menú" aria-expanded={menuOpen} className={`md:hidden ${icono}`}>
                        {menuOpen ? <X size={20} strokeWidth={1.5} /> : <Menu size={20} strokeWidth={1.5} />}
                    </button>
                </div>
            </div>

            {/* Segunda fila: categorías */}
            <nav aria-label="Categorías" className="hidden md:block max-w-7xl mx-auto px-6">
                <ul className="h-11 flex items-center gap-7 overflow-x-auto whitespace-nowrap text-sm [scrollbar-width:none]">
                    {categorias === null ? Array.from({ length: 7 }, (_, i) => (
                        <li key={i} aria-hidden="true" className="h-3 w-16 animate-pulse bg-current opacity-20" />
                    )) : secciones.map(s => (
                        <li key={s.to}>
                            <Link to={s.to} aria-current={s.activo ? "page" : undefined} className={s.activo ? "font-medium underline underline-offset-8" : "opacity-70 hover:opacity-100"}>{s.label}</Link>
                        </li>
                    ))}
                </ul>
            </nav>

            {mobileSearchOpen && (
                <div className="md:hidden border-t border-slate-200 px-4 py-3">
                    <GlobalSearchBar mobile onCloseMobile={() => setMobileSearchOpen(false)} />
                </div>
            )}

            {menuOpen && (
                <nav className="md:hidden border-t border-slate-200 px-4 py-2 max-h-[calc(100vh-4rem)] overflow-y-auto" onClick={() => setMenuOpen(false)}>
                    {[{ label: "Todo el catálogo", to: "/catalog" }, ...secciones].map(s => (
                        <Link key={s.to} to={s.to} className="block py-3 text-base border-b border-slate-200">{s.label}</Link>
                    ))}
                    {user ? (
                        <>
                            <Link to="/profile" className="block py-3 text-base border-b border-slate-200">Mi cuenta</Link>
                            <button type="button" onClick={logout} className="block w-full text-left py-3 text-base text-slate-600">Cerrar sesión</button>
                        </>
                    ) : (
                        <Link to="/login" className="block py-3 text-base font-medium">Ingresar</Link>
                    )}
                </nav>
            )}
        </header>
    );
};

// ─── Footer ───────────────────────────────────────────────────────────────────

const COLUMNAS_PIE = [
    { titulo: "Tienda", enlaces: [["Catálogo", "/catalog"], ["Novedades", "/catalog?sort=newest"], ["Ofertas", "/catalog?ofertas=true"]] },
    { titulo: "Mi cuenta", enlaces: [["Mis pedidos", "/profile"], ["Favoritos", "/favorites"]] },
];

const Footer = () => (
    <footer className="bg-white text-slate-900 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
                <div className="col-span-2">
                    <img src={logo} alt="Bensam" className="h-11 w-auto mb-5" />
                    <p className="text-slate-600 text-sm leading-relaxed max-w-xs">
                        Moda textil de calidad con propósito. Diseñada para quienes buscan expresar lo que llevan dentro.
                    </p>
                </div>
                {COLUMNAS_PIE.map(({ titulo, enlaces }) => (
                    <div key={titulo}>
                        <p className="text-sm font-semibold mb-4">{titulo}</p>
                        <ul className="space-y-2.5 text-sm text-slate-600">
                            {enlaces.map(([texto, to]) => (
                                <li key={to}><Link to={to} className="hover:text-slate-900 hover:underline underline-offset-4">{texto}</Link></li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
            <p className="border-t border-slate-200 pt-6 text-center text-xs text-slate-600">
                &copy; {new Date().getFullYear()} Bensam. Todos los derechos reservados. Hecho en Perú.
            </p>
        </div>
    </footer>
);

// Skeleton de cada pantalla mientras se descarga su código
const skeletonDe = (ruta: string) => {
    if (ruta === "/") return <SkeletonInicio />;
    if (ruta.startsWith("/product/")) return <SkeletonProducto />;
    if (ruta === "/checkout") return <SkeletonPago />;
    if (ruta === "/profile" || ruta === "/perfil") return <SkeletonPerfil />;
    if (ruta === "/favorites" || ruta === "/favoritos") return <SkeletonFavoritos />;
    return <SkeletonCatalogo />;
};

// ─── Layout ───────────────────────────────────────────────────────────────────

export const StoreLayout = () => {
    const { pathname } = useLocation();

    // Con la página ya visible, adelanta la descarga de las siguientes más probables
    useEffect(() => {
        const t = setTimeout(() => {
            Promise.all([
                import("@/pages/ecommerce/CatalogPage"),
                import("@/pages/ecommerce/ProductPage"),
                import("@/pages/ecommerce/FavoritesPage"),
                import("@/pages/ecommerce/CheckoutPage"),
            ]).catch(() => {});
        }, 1500);
        return () => clearTimeout(t);
    }, []);

    return (
        <div className="store min-h-screen flex flex-col bg-white">
            <Navbar />
            <CartDrawer />
            {/* La portada va debajo del encabezado; el resto deja sitio a la fila de categorías */}
            <main className={`flex-1 ${pathname === "/" ? "" : "md:pt-11"}`}>
                <Suspense fallback={skeletonDe(pathname)}>
                    <Outlet />
                </Suspense>
            </main>
            <Footer />
        </div>
    );
};
