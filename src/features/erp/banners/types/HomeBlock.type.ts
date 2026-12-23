export type TipoBloque = "ANUNCIO" | "BENEFICIO";

export interface HomeBlock {
    id: number;
    tipo: TipoBloque;
    titulo: string;
    descripcion?: string | null;
    icono?: string | null;
    orden: number;
    activo: boolean;
}

export type HomeBlockInput = Partial<Omit<HomeBlock, "id">>;
