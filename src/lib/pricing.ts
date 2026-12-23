import type { Product, ProductInventario } from "@/features/erp/products/types/Products.type";

const IGV = 0.18;
export const round2 = (n: number): number => Math.round((n + Number.EPSILON) * 100) / 100;

/** Parte del total que corresponde al IGV. Los precios ya lo incluyen: no se suma. */
export const igvIncluido = (total: number): number => round2(total - total / (1 + IGV));

/** Aplica el descuento del producto a un precio, con el mismo redondeo que el backend. */
export const aplicarDescuento = (precio: number, p: Pick<Product, "tipoDescuento" | "valorDescuento">): number => {
    const valor = Number(p.valorDescuento);
    const descuento = p.tipoDescuento === "PORCENTAJE" ? precio * (valor / 100) : p.tipoDescuento === "VALOR_FIJO" ? valor : 0;
    return round2(precio - round2(Math.min(descuento, precio)));
};

/** Primera talla/color con stock, para los botones de "agregar" rápidos. */
export const varianteConStock = (p: Product): ProductInventario | undefined =>
    p.inventarios?.find((i) => i.stock > 0);

/** Precio final de una variante; si no tiene precio propio usa el del producto. */
export const getPrecioVariante = (p: Product, v: ProductInventario): number =>
    aplicarDescuento(Number(v.precio) > 0 ? Number(v.precio) : Number(p.precio), p);

/** Precio que paga el cliente, con el descuento del producto ya aplicado. */
export const getPrecioFinal = (p: Product): number => aplicarDescuento(Number(p.precio), p);

export const tieneDescuento = (p: Product): boolean =>
    p.tipoDescuento !== "SIN_DESCUENTO" && Number(p.valorDescuento) > 0;
