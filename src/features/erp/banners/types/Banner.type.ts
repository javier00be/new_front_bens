/** CARRUSEL: carrusel grande del inicio. FRANJA: franjas promocionales a pantalla completa. */
export type BannerUbicacion = "CARRUSEL" | "FRANJA";

export interface BannerItem {
  id: number;
  tag?: string;
  titulo: string;
  subtitulo?: string;
  imagenUrl: string;
  linkUrl?: string;
  botonTexto?: string;
  orden?: number;
  activo?: boolean;
  ubicacion?: BannerUbicacion;
  createdAt?: string;
  updatedAt?: string;
}

export interface SectionsConfig {
  hero: boolean;
  beneficios: boolean;
  categorias: boolean;
  masVendidos: boolean;
  bannerPromo: boolean;
}
