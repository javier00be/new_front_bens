import type { TallerContenido } from "@/features/erp/banners/types/Contenido.type";
import { resolveImage } from "@/lib/image";
import { parseVideoUrl } from "@/lib/video";

export const NuestroTaller = ({ taller, prendasProducidas }: { taller: TallerContenido; prendasProducidas: number }) => {
    const video = parseVideoUrl(taller.videoUrl);
    const foto = resolveImage(taller.imagenUrl, 1200);
    const medio = "h-full w-full object-cover";
    return (
        <section className="mt-16 bg-black text-white">
            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:py-20">
                <div>
                    <h2 className="display m-0 text-3xl font-bold sm:text-5xl">{taller.titulo}</h2>
                    {taller.descripcion && <p className="m-0 mt-4 max-w-[52ch] text-base leading-relaxed text-slate-300">{taller.descripcion}</p>}
                    {taller.datos.length > 0 && (
                        <dl className="m-0 mt-8 divide-y divide-slate-700 border-y border-slate-700">
                            {taller.datos.map((d) => (
                                <div key={d.titulo} className="grid gap-1 py-4 sm:grid-cols-[120px_1fr] sm:gap-6">
                                    <dt className="text-sm font-semibold">{d.titulo}</dt>
                                    <dd className="m-0 text-sm leading-relaxed text-slate-300">{d.detalle}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                    {prendasProducidas > 0 && (
                        <p className="m-0 mt-8 text-sm text-slate-300">
                            <strong className="mr-2 text-3xl font-bold text-white">{prendasProducidas.toLocaleString("es-PE")}</strong>
                            {prendasProducidas === 1 ? "prenda confeccionada" : "prendas confeccionadas"} en nuestro taller
                        </p>
                    )}
                </div>
                <div className="aspect-[4/5] overflow-hidden bg-slate-800 sm:aspect-[4/3] lg:aspect-[4/5] lg:max-h-[640px] lg:w-full">
                    {video?.embedUrl
                        ? <iframe src={video.embedUrl} title={taller.titulo} loading="lazy" allow="autoplay; encrypted-media; fullscreen" className="h-full w-full border-0" />
                        : video?.fileUrl
                            ? <video src={video.fileUrl} poster={foto} controls muted loop playsInline preload="none" className={medio} />
                            : <img src={foto} alt={taller.titulo} loading="lazy" decoding="async" className={medio} />}
                </div>
            </div>
        </section>
    );
};
