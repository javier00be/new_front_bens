import { round2 } from "@/lib/pricing";

export type TipoCupon = "PORCENTAJE" | "VALOR_FIJO";

export interface Coupon {
    id:              number;
    codigo:          string;
    descripcion:     string | null;
    valor:           number | string; // Prisma envía los decimales como texto
    tipo:            TipoCupon;
    usosMaximos:     number | null;   // null = ilimitados
    usosActuales:    number;
    fechaExpiracion: string | null;
    activo:          boolean;
}

/** Lo que devuelve la validación pública de un código. */
export type CuponValidado = Pick<Coupon, "id" | "codigo" | "valor" | "tipo">;

export interface CreateCouponDto {
    codigo:           string;
    descripcion?:     string;
    valor:            number;
    tipo:             TipoCupon;
    usosMaximos:      number | null;
    fechaExpiracion?: string;
}

/** Mismo cálculo que el backend; el total definitivo siempre lo fija el servidor. */
export const calcularDescuentoCupon = (c: CuponValidado, subtotal: number): number => {
    const valor = Number(c.valor);
    return round2(c.tipo === "PORCENTAJE" ? subtotal * (Math.min(valor, 100) / 100) : Math.min(valor, subtotal));
};
