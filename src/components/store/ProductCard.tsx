import { Link } from "react-router-dom";
import { Heart, Shirt, ShoppingCart } from "lucide-react";
import type { Product } from "@/features/erp/products/types/Products.type";
import { useFavorites } from "@/contexts/FavoritesContext";
import { resolveImage } from "@/lib/image";
import { getPrecioFinal, tieneDescuento } from "@/lib/pricing";
import { useAgregarRapido } from "./useAgregarRapido";

/**
 * Tarjeta de producto de la tienda: foto grande, segunda foto al pasar el mouse
 * y botón de agregar rápido. Se usa en el inicio y en el catálogo.
 */
export const ProductCard = ({ product, showColors = false }: { product: Product; showColors?: boolean }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const wished = isFavorite(product.id);
  const agregar = useAgregarRapido();
  const precioFinal = getPrecioFinal(product);
  const conDescuento = tieneDescuento(product);
  const pctDescuento = conDescuento && product.tipoDescuento === "PORCENTAJE" ? Number(product.valorDescuento) : null;
  const imagen = resolveImage(product.imagenes?.[0], 600);
  // Segunda foto: se muestra al pasar el mouse, como en las tiendas de moda.
  const imagenAlt = resolveImage(product.imagenes?.[1], 600);
  return (
    <Link to={`/product/${product.id}`} className="group relative flex flex-col no-underline">
      <div className="relative aspect-[3/4] overflow-hidden bg-[#e9e9e9]">
        {imagen ? (
          <>
            <img src={imagen} alt={product.nombre} loading="lazy" decoding="async"
              className={`h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.03] ${imagenAlt ? "group-hover:opacity-0" : ""}`} />
            {imagenAlt && (
              <img src={imagenAlt} alt="" aria-hidden="true" loading="lazy" decoding="async"
                className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-100" />
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-400" aria-hidden="true"><Shirt size={56} strokeWidth={1} /></div>
        )}
        {conDescuento && (
          <span className="absolute left-0 top-3 bg-red-600 px-2 py-1 text-xs font-semibold text-white">
            {pctDescuento ? `-${pctDescuento}%` : "Oferta"}
          </span>
        )}
        <button type="button" onClick={(e) => { e.preventDefault(); toggleFavorite(product.id); }}
          aria-label={wished ? `Quitar ${product.nombre} de favoritos` : `Guardar ${product.nombre} en favoritos`} aria-pressed={wished}
          className="absolute right-1.5 top-1.5 flex h-10 w-10 items-center justify-center transition-transform hover:scale-110">
          <Heart size={20} strokeWidth={1.5} className={wished ? "fill-red-600 text-red-600" : "fill-white/60 text-slate-900"} />
        </button>
        {/* Agregar rápido: aparece al pasar el mouse; en celulares queda siempre visible */}
        <button type="button" onClick={(e) => { e.preventDefault(); agregar(product); }}
          className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-center gap-2 bg-white py-2.5 text-xs font-medium text-slate-900 transition duration-300 hover:bg-slate-900 hover:text-white [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:translate-y-0 [@media(hover:hover)]:focus-visible:opacity-100">
          <ShoppingCart size={14} /> Agregar al carrito
        </button>
      </div>
      <div className="flex flex-col gap-0.5 pt-3">
        <div className="flex items-baseline gap-2">
          <span className={`text-sm font-semibold ${conDescuento ? "text-red-600" : "text-slate-900"}`}>S/ {precioFinal.toFixed(2)}</span>
          {conDescuento && <span className="text-xs text-slate-500 line-through">S/ {Number(product.precio).toFixed(2)}</span>}
        </div>
        <h3 className="m-0 line-clamp-2 text-sm font-medium leading-snug text-slate-600">{product.nombre}</h3>
        {showColors && product.colores && product.colores.length > 1 && (
          <p className="m-0 text-xs text-slate-500">{product.colores.length} colores</p>
        )}
      </div>
    </Link>
  );
};
