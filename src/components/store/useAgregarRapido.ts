import { useNavigate } from "react-router-dom";
import { useCart } from "@/contexts/CartContext";
import type { Product } from "@/features/erp/products/types/Products.type";
import { resolveImage } from "@/lib/image";
import { getPrecioVariante, varianteConStock } from "@/lib/pricing";

/** Agrega al carrito la primera talla con stock; si no hay ninguna, abre la ficha. */
export const useAgregarRapido = () => {
    const { addItem } = useCart();
    const navigate = useNavigate();
    return (p: Product) => {
        const v = varianteConStock(p);
        if (!v) { navigate(`/product/${p.id}`); return; }
        addItem({
            productId: p.id, nombre: p.nombre, precio: getPrecioVariante(p, v), imagenUrl: resolveImage(p.imagenes?.[0], 600),
            tallaId: v.tallaId, tallaNombre: v.talla.nombre,
            colorId: v.colorId, colorNombre: v.color.nombre, cantidad: 1,
        });
    };
};
