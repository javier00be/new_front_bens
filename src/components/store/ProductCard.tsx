import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingCart } from "lucide-react";
import type { Product } from "@/features/erp/products/types/Products.type";
import { useCart } from "@/contexts/CartContext";
import { useFavorites } from "@/contexts/FavoritesContext";
import { resolveImage } from "@/lib/image";
import { getPrecioFinal, getPrecioVariante, tieneDescuento, varianteConStock } from "@/lib/pricing";

/**
 * Tarjeta de producto de la tienda: foto grande, segunda foto al pasar el mouse
 * y botón de agregar rápido. Se usa en el inicio y en el catálogo.
 */
export const ProductCard = ({ product, showColors = false }: { product: Product; showColors?: boolean }) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const wished = isFavorite(product.id);
  const { addItem } = useCart();
  const navigate = useNavigate();
  const precioFinal = getPrecioFinal(product);
  const conDescuento = tieneDescuento(product);
  const pctDescuento = conDescuento && product.tipoDescuento === "PORCENTAJE" ? Number(product.valorDescuento) : null;
  const imagen = resolveImage(product.imagenes?.[0], 600);
  // Segunda foto: se muestra al pasar el mouse, como en las tiendas de moda.
  const imagenAlt = resolveImage(product.imagenes?.[1], 600);
  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    // Sin stock en ninguna talla: se abre la ficha en vez de agregar algo que no se puede comprar
    const variante = varianteConStock(product);
    if (!variante) { navigate(`/product/${product.id}`); return; }
    addItem({
      productId: product.id, nombre: product.nombre, precio: getPrecioVariante(product, variante), imagenUrl: imagen,
      tallaId: variante.tallaId, tallaNombre: variante.talla.nombre,
      colorId: variante.colorId, colorNombre: variante.color.nombre, cantidad: 1,
    });
  };
  return (
    <Link to={`/product/${product.id}`} className="group relative flex flex-col no-underline">
      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-stone-100">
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
          <div className="flex h-full w-full items-center justify-center text-5xl" aria-hidden="true">👔</div>
        )}
        {conDescuento && (
          <span className="absolute left-2.5 top-2.5 rounded-sm bg-red-600 px-2 py-1 text-[11px] font-bold text-white">
            {pctDescuento ? `-${pctDescuento}%` : "Oferta"}
          </span>
        )}
        <button type="button" onClick={(e) => { e.preventDefault(); toggleFavorite(product.id); }}
          aria-label={wished ? `Quitar ${product.nombre} de favoritos` : `Guardar ${product.nombre} en favoritos`} aria-pressed={wished}
          className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 backdrop-blur transition hover:bg-white">
          <Heart size={16} className={wished ? "fill-red-600 text-red-600" : "text-slate-700"} />
        </button>
        {/* Agregar rápido: aparece al pasar el mouse; en celulares queda siempre visible */}
        <button type="button" onClick={handleAddToCart}
          className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-center gap-2 rounded-md bg-white/95 py-2.5 text-xs font-semibold text-slate-900 shadow-sm backdrop-blur transition duration-300 hover:bg-slate-900 hover:text-white [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:focus-visible:translate-y-0 [@media(hover:hover)]:focus-visible:opacity-100">
          <ShoppingCart size={14} /> Agregar al carrito
        </button>
      </div>
      <div className="flex flex-col gap-1 pt-3">
        {product.categoria && <p className="m-0 text-[11px] text-slate-500">{product.categoria.nombre}</p>}
        <h3 className="m-0 line-clamp-2 text-sm font-medium leading-snug text-slate-900">{product.nombre}</h3>
        {showColors && product.colores && product.colores.length > 1 && (
          <div className="flex items-center gap-1 py-0.5" aria-label={`${product.colores.length} colores`}>
            {product.colores.slice(0, 5).map((c) => (
              <span key={c.id} title={c.nombre} className="h-3 w-3 rounded-full border border-slate-300" style={{ backgroundColor: c.nombre }} />
            ))}
            {product.colores.length > 5 && <span className="text-[10px] text-slate-500">+{product.colores.length - 5}</span>}
          </div>
        )}
        <div className="flex items-baseline gap-2">
          <span className={`text-sm font-semibold ${conDescuento ? "text-red-600" : "text-slate-900"}`}>S/ {precioFinal.toFixed(2)}</span>
          {conDescuento && <span className="text-xs text-slate-400 line-through">S/ {Number(product.precio).toFixed(2)}</span>}
        </div>
      </div>
    </Link>
  );
};
