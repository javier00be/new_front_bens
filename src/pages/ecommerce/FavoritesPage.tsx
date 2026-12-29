import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, ArrowRight } from "lucide-react";
import { useFavorites } from "@/contexts/FavoritesContext";
import { ProductCard } from "@/components/store/ProductCard";
import { SkeletonCard } from "@/components/store/Skeletons";
import { useAuth } from "@/contexts/AuthContext";
import { getAllProducts } from "@/features/erp/products/services/products.service";
import type { Product } from "@/features/erp/products/types/Products.type";

export const FavoritesPage = () => {
    const { favorites, favoriteIds, loading } = useFavorites();
    const { user } = useAuth();

    // En caso de invitado o fallback, necesitamos los productos correspondientes a favoriteIds
    const [allCatalogProducts, setAllCatalogProducts] = useState<Product[]>([]);
    const [fetchingProducts, setFetchingProducts] = useState(false);

    useEffect(() => {
        // Si el usuario no está autenticado o la lista de favorites en el context viene vacía pero hay favoriteIds
        if (!user && favoriteIds.size > 0) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- indicador de carga de esta petición
            setFetchingProducts(true);
            getAllProducts()
                .then(products => setAllCatalogProducts(products))
                .catch(err => console.error("Error al cargar catálogo para favoritos:", err))
                .finally(() => setFetchingProducts(false));
        }
    }, [user, favoriteIds]);

    // Combinar los productos que son favoritos
    const favoriteProducts: Product[] = user
        ? favorites.map(f => f.producto).filter(Boolean) as Product[]
        : allCatalogProducts.filter(p => favoriteIds.has(p.id));

    return (
        <div className="min-h-screen bg-white pt-24 pb-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-slate-200/80">
                    <div>
                        <h1 className="display text-3xl sm:text-4xl font-bold text-slate-900">
                            Favoritos
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            {favoriteIds.size === 1
                                ? "Tienes 1 prenda guardada en tu lista."
                                : `Tienes ${favoriteIds.size} prendas guardadas en tu lista.`}
                        </p>
                    </div>

                    <Link
                        to="/catalog"
                        className="inline-flex items-center gap-2 text-sm font-medium border border-slate-900 px-6 py-2.5 transition-colors hover:bg-black hover:text-white self-start md:self-auto btn-tienda"
                    >
                        Ver todo el catálogo
                        <ArrowRight size={16} />
                    </Link>
                </div>

                {/* Banner de sincronización para invitados */}
                {!user && favoriteIds.size > 0 && (
                    <div className="mt-6 p-5 bg-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <h2 className="text-sm font-semibold">Guarda tus favoritos en tu cuenta</h2>
                            <p className="text-sm text-slate-600 mt-0.5">Inicia sesión o regístrate para verlos en todos tus dispositivos.</p>
                        </div>
                        <Link to="/login" className="text-sm font-medium text-white bg-slate-900 hover:bg-slate-700 px-6 py-2.5 transition-colors shrink-0 btn-tienda">Iniciar sesión</Link>
                    </div>
                )}

                {/* Contenido */}
                {(loading || fetchingProducts) && favoriteProducts.length === 0 ? (
                    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
                        {Array.from({ length: 4 }, (_, i) => <SkeletonCard key={i} />)}
                    </div>
                ) : favoriteIds.size === 0 || favoriteProducts.length === 0 ? (
                    /* Estado vacío */
                    <div className="py-20 text-center max-w-md mx-auto">
                        <Heart size={32} strokeWidth={1.25} className="mx-auto mb-5 text-slate-500" />
                        <h3 className="text-xl font-bold text-slate-800 mb-2">Tu lista de favoritos está vacía</h3>
                        <p className="text-sm text-slate-500 mb-8 leading-relaxed">
                            Guarda las prendas que más te gusten haciendo clic en el corazón mientras exploras nuestra tienda.
                        </p>
                        <Link
                            to="/catalog"
                            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm transition-colors btn-tienda"
                        >
                            Explorar catálogo ahora
                            <ArrowRight size={16} />
                        </Link>
                    </div>
                ) : (
                    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
                        {favoriteProducts.map(p => <ProductCard key={p.id} product={p} />)}
                    </div>
                )}
            </div>
        </div>
    );
};
