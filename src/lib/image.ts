const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? "http://localhost:3000/api";

/**
 * Pide a Cloudinary la imagen ya optimizada: formato moderno (WebP/AVIF),
 * calidad automática y, si se indica, el ancho en el que se va a mostrar.
 * Las URLs que no son de Cloudinary se devuelven tal cual.
 */
export const optimizeImage = (url: string, width?: number): string => {
    const marker = "/image/upload/";
    const i = url.indexOf(marker);
    if (!url.includes("res.cloudinary.com") || i === -1) return url;
    const rest = url.slice(i + marker.length);
    // Si ya trae transformaciones (p. ej. "w_400,c_fill/"), no se tocan.
    if (/^[a-z]{1,2}_[^/]+\//.test(rest)) return url;
    const t = ["f_auto", "q_auto", ...(width ? [`w_${width}`, "c_limit"] : [])].join(",");
    return `${url.slice(0, i + marker.length)}${t}/${rest}`;
};

/** Convierte la ruta guardada en el back en una URL de imagen lista para usar. */
export const resolveImage = (src?: string, width?: number): string | undefined => {
    if (!src) return undefined;
    if (src.startsWith("data:") || src.startsWith("blob:")) return src;
    if (src.startsWith("http")) return optimizeImage(src, width);
    return `${API_BASE.replace("/api", "")}/${src.replace(/^\//, "")}`;
};
