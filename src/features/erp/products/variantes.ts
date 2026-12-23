import type { Product } from "./types/Products.type";

type Opcion = { id: number; nombre: string };

const unicas = (opciones: Opcion[]) => [...new Map(opciones.map(o => [o.id, o])).values()];

/** Tallas del producto que existen en Inventario. */
export const tallasDe = (product?: Product): Opcion[] =>
    unicas((product?.inventarios ?? []).map(i => i.talla));

/** Colores del producto que existen en Inventario para esa talla. */
export const coloresDe = (product: Product | undefined, tallaId: number | null): Opcion[] =>
    unicas((product?.inventarios ?? []).filter(i => i.tallaId === tallaId).map(i => i.color));
