const FOTOS: Record<string, string> = {
    CAMISAS:    "photo-1602810318383-e386cc2a3ccf",
    PANTALONES: "photo-1473966968600-fa801b869a1a",
    VESTIDOS:   "photo-1572804013309-59a88b7e92f1",
    POLOS:      "photo-1581655353564-df123a1eb820",
    CHAQUETAS:  "photo-1551028719-00167b16eac5",
    ACCESORIOS: "photo-1627123424574-724758594e93",
    TERNO:      "photo-1507679799987-c73779587ccf",
};
const FOTO_GENERAL = "photo-1489987707025-afc232f7ea0f";

/** Foto de una categoría; sin nombre o sin foto propia, devuelve una general. */
export const fotoCategoria = (nombre = "", ancho = 600) =>
    `https://images.unsplash.com/${FOTOS[nombre.toUpperCase()] ?? FOTO_GENERAL}?w=${ancho}&auto=format&fit=crop&q=80`;

/** "CAMISAS" -> "Camisas" */
export const nombreLegible = (nombre: string) => nombre.charAt(0).toUpperCase() + nombre.slice(1).toLowerCase();
