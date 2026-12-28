export interface LookContenido {
  titulo: string;
  descripcion?: string;
  imagenUrl: string;
  productoIds: number[];
}

export interface TallerContenido {
  titulo: string;
  descripcion?: string;
  imagenUrl: string;
  videoUrl?: string;
  datos: { titulo: string; detalle: string }[];
}

export interface ContenidoInicio {
  look: LookContenido | null;
  taller: TallerContenido | null;
  /** Unidades de las órdenes de producción completadas. */
  prendasProducidas: number;
}
