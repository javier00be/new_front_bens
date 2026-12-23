import type { Product } from "@/features/erp/products/types/Products.type";

/** Precio que paga el cliente, con el descuento del producto ya aplicado. */
export const getPrecioFinal = (p: Product): number => {
    const precio = Number(p.precio);
    const descuento = Number(p.valorDescuento);
    if (p.tipoDescuento === "PORCENTAJE") return precio * (1 - descuento / 100);
    if (p.tipoDescuento === "VALOR_FIJO") return Math.max(0, precio - descuento);
    return precio;
};

export const tieneDescuento = (p: Product): boolean =>
    p.tipoDescuento !== "SIN_DESCUENTO" && Number(p.valorDescuento) > 0;
