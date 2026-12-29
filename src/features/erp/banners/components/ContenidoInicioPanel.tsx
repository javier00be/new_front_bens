import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Search, Upload, X } from "lucide-react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getAllProducts } from "@/features/erp/products/services/products.service";
import type { Product } from "@/features/erp/products/types/Products.type";
import { mensajeError } from "@/lib/errors";
import { resolveImage } from "@/lib/image";
import { getContenidoInicio, updateLook, updateTaller } from "../services/banners.service";
import type { LookContenido, TallerContenido } from "../types/Contenido.type";

const MAX_PRENDAS = 4;
const LOOK_VACIO: LookContenido = { titulo: "Completa tu look", descripcion: "", imagenUrl: "", productoIds: [] };
const TALLER_VACIO: TallerContenido = {
    titulo: "Hecho en nuestro taller", descripcion: "", imagenUrl: "", videoUrl: "",
    datos: [{ titulo: "Tela", detalle: "" }, { titulo: "Corte", detalle: "" }, { titulo: "Acabado", detalle: "" }],
};
const EJEMPLOS = ["Ej. Algodón pima peruano de 180 g", "Ej. Cortado pieza por pieza a mano", "Ej. Costuras reforzadas y revisión final"];

const Campo = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => (
    <div className="space-y-1.5"><Label htmlFor={id}>{label}</Label>{children}</div>
);

const Foto = ({ id, valor, onChange }: { id: string; valor: string; onChange: (v: string) => void }) => {
    const leer = (archivo?: File) => {
        if (!archivo) return;
        const lector = new FileReader();
        lector.onload = () => onChange(lector.result as string);
        lector.readAsDataURL(archivo);
    };
    return (
        <label htmlFor={id} className="relative flex aspect-[4/5] w-full max-w-56 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border border-dashed border-slate-300 bg-white text-xs text-slate-600 focus-within:ring-2 focus-within:ring-indigo-500 hover:border-indigo-500">
            {valor && <img src={resolveImage(valor, 500)} alt="Foto elegida" className="absolute inset-0 h-full w-full object-cover" />}
            <span className={valor ? "absolute inset-x-0 bottom-0 bg-black/65 py-2 text-center text-white" : "flex flex-col items-center gap-2"}>
                {!valor && <Upload size={18} />}{valor ? "Cambiar foto" : "Subir foto *"}
            </span>
            <input id={id} type="file" accept="image/*" className="sr-only" onChange={(e) => leer(e.target.files?.[0])} />
        </label>
    );
};

/** Editor de "Completa tu look" y "Hecho en nuestro taller". */
export const ContenidoInicioPanel = () => {
    const [look, setLook] = useState(LOOK_VACIO);
    const [taller, setTaller] = useState(TALLER_VACIO);
    const [productos, setProductos] = useState<Product[]>([]);
    const [estado, setEstado] = useState<"cargando" | "listo" | "error">("cargando");
    const [guardando, setGuardando] = useState<"look" | "taller" | null>(null);
    const [busqueda, setBusqueda] = useState("");

    useEffect(() => {
        Promise.all([getContenidoInicio(), getAllProducts()])
            .then(([c, prods]) => {
                const activos = prods.filter((p) => p.estado === "ACTIVO");
                setProductos(activos);
                // Descarta prendas que se desactivaron después de guardar el look
                if (c.look) setLook({ ...LOOK_VACIO, ...c.look, productoIds: c.look.productoIds.filter((id) => activos.some((p) => p.id === id)) });
                if (c.taller) setTaller({ ...TALLER_VACIO, ...c.taller, datos: TALLER_VACIO.datos.map((d, i) => c.taller?.datos[i] ?? d) });
                setEstado("listo");
            })
            .catch(() => setEstado("error"));
    }, []);

    const guardar = async (cual: "look" | "taller") => {
        setGuardando(cual);
        try {
            if (cual === "look") setLook({ ...LOOK_VACIO, ...await updateLook({ ...look, titulo: look.titulo.trim() }) });
            else {
                const datos = taller.datos.filter((d) => d.titulo.trim() && d.detalle.trim());
                const res = await updateTaller({ ...taller, titulo: taller.titulo.trim(), videoUrl: taller.videoUrl?.trim() || undefined, datos });
                setTaller((t) => ({ ...t, imagenUrl: res.imagenUrl }));
            }
            const borrador = cual === "look" && look.productoIds.length < 2;
            sileo.success(borrador
                ? { title: "Borrador guardado", description: "Los clientes lo verán cuando elijas al menos dos prendas." }
                : { title: "Sección guardada", description: "Ya se muestra en el inicio de la tienda." });
        } catch (err) {
            sileo.error({ title: "No se pudo guardar", description: mensajeError(err, "Revisa tu conexión e inténtalo otra vez.") });
        } finally {
            setGuardando(null);
        }
    };

    if (estado === "cargando") return <div role="status" aria-label="Cargando" className="space-y-6"><div className="h-80 animate-pulse rounded-lg bg-slate-100" /><div className="h-80 animate-pulse rounded-lg bg-slate-100" /></div>;
    if (estado === "error") return <p className="text-sm text-slate-600">No se pudo cargar el contenido. Recarga la página para intentarlo otra vez.</p>;

    const elegidas = look.productoIds.flatMap((id) => productos.find((p) => p.id === id) ?? []);
    const q = busqueda.trim().toLowerCase();
    const opciones = productos.filter((p) => !look.productoIds.includes(p.id) && (!q || p.nombre.toLowerCase().includes(q))).slice(0, 6);
    const lookListo = look.titulo.trim() && look.imagenUrl;
    const faltan = 2 - elegidas.length;
    const tallerListo = taller.titulo.trim() && taller.imagenUrl;

    return (
        <div className="space-y-6">
            <section className="border-t pt-6 first:border-t-0 first:pt-0">
                <div className="mb-4">
                    <h3 className="text-base font-semibold">Completa tu look</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Una foto del conjunto y de 2 a 4 prendas que lo forman. El cliente puede agregarlas juntas al carrito.</p>
                </div>
                <div className="grid gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
                    <Foto id="look-foto" valor={look.imagenUrl} onChange={(imagenUrl) => setLook((l) => ({ ...l, imagenUrl }))} />
                    <div className="space-y-4">
                        <Campo id="look-titulo" label="Título *"><Input id="look-titulo" maxLength={80} value={look.titulo} onChange={(e) => setLook({ ...look, titulo: e.target.value })} /></Campo>
                        <Campo id="look-desc" label="Descripción"><Input id="look-desc" maxLength={200} placeholder="Ej. Un conjunto fresco para la oficina" value={look.descripcion} onChange={(e) => setLook({ ...look, descripcion: e.target.value })} /></Campo>
                        <Campo id="look-buscar" label={`Prendas * (${elegidas.length} de ${MAX_PRENDAS})`}>
                            {elegidas.length > 0 && (
                                <ul className="space-y-2">
                                    {elegidas.map((p) => (
                                        <li key={p.id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-2 text-sm">
                                            <span className="h-10 w-8 shrink-0 overflow-hidden rounded bg-slate-100">{p.imagenes?.[0] && <img src={resolveImage(p.imagenes[0], 100)} alt="" className="h-full w-full object-cover" />}</span>
                                            <span className="min-w-0 flex-1 truncate">{p.nombre}</span>
                                            <Button type="button" size="icon" variant="ghost" aria-label={`Quitar ${p.nombre}`} onClick={() => setLook({ ...look, productoIds: look.productoIds.filter((id) => id !== p.id) })}><X size={15} /></Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {productos.length === 0 ? (
                                <p className="text-sm text-slate-600">Todavía no tienes productos activos. <Link to="/admin/products" className="font-medium text-indigo-600 underline underline-offset-4">Crear producto</Link></p>
                            ) : elegidas.length < MAX_PRENDAS && (
                                <>
                                    <div className="relative">
                                        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                        <Input id="look-buscar" className="pl-9" placeholder="Buscar una prenda" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} />
                                    </div>
                                    <div className="flex flex-wrap gap-2 pt-1">
                                        {opciones.map((p) => <Button key={p.id} type="button" size="sm" variant="outline" onClick={() => { setLook({ ...look, productoIds: [...look.productoIds, p.id] }); setBusqueda(""); }}>+ {p.nombre}</Button>)}
                                        {opciones.length === 0 && <p className="text-sm text-slate-600">Ninguna prenda coincide.</p>}
                                    </div>
                                </>
                            )}
                        </Campo>
                        <div className="flex flex-wrap items-center gap-3">
                            <Button type="button" disabled={!lookListo || guardando !== null} onClick={() => guardar("look")}>{guardando === "look" ? "Guardando..." : faltan > 0 ? "Guardar borrador" : "Guardar look"}</Button>
                            {(!lookListo || faltan > 0) && (
                                <p className="text-sm text-slate-600">
                                    {!look.imagenUrl ? "Sube una foto para poder guardar." : !look.titulo.trim() ? "Escribe un título para poder guardar." : `Para mostrarlo en la tienda ${faltan === 1 ? "falta 1 prenda" : "faltan 2 prendas"}.`}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <section className="border-t pt-6 first:border-t-0 first:pt-0">
                <div className="mb-4">
                    <h3 className="text-base font-semibold">Hecho en nuestro taller</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Muestra cómo confeccionas. También aparece el total de prendas de tus órdenes de producción completadas.</p>
                </div>
                <div className="grid gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
                    <Foto id="taller-foto" valor={taller.imagenUrl} onChange={(imagenUrl) => setTaller((t) => ({ ...t, imagenUrl }))} />
                    <div className="space-y-4">
                        <Campo id="taller-titulo" label="Título *"><Input id="taller-titulo" maxLength={80} value={taller.titulo} onChange={(e) => setTaller({ ...taller, titulo: e.target.value })} /></Campo>
                        <Campo id="taller-desc" label="Descripción"><Textarea id="taller-desc" maxLength={300} rows={2} value={taller.descripcion} onChange={(e) => setTaller({ ...taller, descripcion: e.target.value })} /></Campo>
                        <Campo id="taller-video" label="Enlace de video (YouTube, TikTok o MP4)"><Input id="taller-video" type="url" placeholder="https://" value={taller.videoUrl} onChange={(e) => setTaller({ ...taller, videoUrl: e.target.value })} /></Campo>
                        {taller.datos.map((d, i) => (
                            <div key={i} className="grid gap-2 sm:grid-cols-[9rem_minmax(0,1fr)]">
                                <Input aria-label={`Dato ${i + 1}: nombre`} maxLength={40} value={d.titulo} onChange={(e) => setTaller({ ...taller, datos: taller.datos.map((x, j) => j === i ? { ...x, titulo: e.target.value } : x) })} />
                                <Input aria-label={`Dato ${i + 1}: detalle`} maxLength={160} placeholder={EJEMPLOS[i]} value={d.detalle} onChange={(e) => setTaller({ ...taller, datos: taller.datos.map((x, j) => j === i ? { ...x, detalle: e.target.value } : x) })} />
                            </div>
                        ))}
                        <div className="flex flex-wrap items-center gap-3">
                            <Button type="button" disabled={!tallerListo || guardando !== null} onClick={() => guardar("taller")}>{guardando === "taller" ? "Guardando..." : "Guardar taller"}</Button>
                            {!tallerListo && <p className="text-sm text-slate-600">{!taller.imagenUrl ? "Sube una foto para poder guardar." : "Escribe un título para poder guardar."}</p>}
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};
