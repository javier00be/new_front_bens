import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { sileo } from "sileo";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { HOME_BLOCK_ICONS, iconFor } from "@/lib/homeBlockIcons";
import {
    createHomeBlock,
    deleteHomeBlock,
    getAllHomeBlocks,
    reorderHomeBlocks,
    updateHomeBlock,
} from "../services/homeBlocks.service";
import type { HomeBlock, TipoBloque } from "../types/HomeBlock.type";

type Draft = { titulo: string; descripcion: string; icono: string };
const emptyDraft: Draft = { titulo: "", descripcion: "", icono: "truck" };

const SECCIONES: { tipo: TipoBloque; titulo: string; ayuda: string; placeholder: string }[] = [
    {
        tipo: "ANUNCIO",
        titulo: "Barra de anuncios",
        ayuda: "Mensajes cortos en la franja oscura de arriba del inicio.",
        placeholder: "Ej. Envío gratis en pedidos mayores a S/150",
    },
    {
        tipo: "BENEFICIO",
        titulo: "Beneficios",
        ayuda: "Tarjetas con ícono debajo del banner principal.",
        placeholder: "Ej. 30 días de cambios",
    },
];

/**
 * Editor de los bloques del inicio: agregar, editar, ocultar, ordenar y borrar
 * anuncios y beneficios. Los cambios se ven en la tienda al recargar.
 */
export const HomeBlocksPanel = () => {
    const [blocks, setBlocks] = useState<HomeBlock[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editDraft, setEditDraft] = useState<Draft>(emptyDraft);
    const [newDrafts, setNewDrafts] = useState<Record<TipoBloque, Draft>>({ ANUNCIO: emptyDraft, BENEFICIO: emptyDraft });
    const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

    const load = useCallback(async () => {
        try {
            setBlocks(await getAllHomeBlocks());
        } catch {
            sileo.error({ title: "No se pudieron cargar los bloques", description: "Revisa tu conexión o tu sesión de administrador." });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const byTipo = (tipo: TipoBloque) => blocks.filter((b) => b.tipo === tipo).sort((a, b) => a.orden - b.orden || a.id - b.id);

    const run = async (action: () => Promise<void>, error: string) => {
        setBusy(true);
        try {
            await action();
        } catch {
            sileo.error({ title: error, description: "Solo un administrador puede cambiar el inicio de la tienda." });
        } finally {
            setBusy(false);
        }
    };

    const add = (tipo: TipoBloque) =>
        run(async () => {
            const d = newDrafts[tipo];
            if (!d.titulo.trim()) return;
            const created = await createHomeBlock({
                tipo,
                titulo: d.titulo.trim(),
                ...(tipo === "BENEFICIO" ? { descripcion: d.descripcion.trim() || undefined, icono: d.icono } : {}),
            });
            setBlocks((prev) => [...prev, created]);
            setNewDrafts((prev) => ({ ...prev, [tipo]: emptyDraft }));
            sileo.success({ title: "Bloque agregado", description: `"${created.titulo}" ya se muestra en la tienda.` });
        }, "No se pudo agregar el bloque");

    const startEdit = (b: HomeBlock) => {
        setEditingId(b.id);
        setEditDraft({ titulo: b.titulo, descripcion: b.descripcion ?? "", icono: b.icono ?? "truck" });
    };

    const saveEdit = (b: HomeBlock) =>
        run(async () => {
            if (!editDraft.titulo.trim()) return;
            const updated = await updateHomeBlock(b.id, {
                titulo: editDraft.titulo.trim(),
                ...(b.tipo === "BENEFICIO" ? { descripcion: editDraft.descripcion.trim() || null, icono: editDraft.icono } : {}),
            });
            setBlocks((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
            setEditingId(null);
        }, "No se pudo guardar el cambio");

    const toggle = (b: HomeBlock) =>
        run(async () => {
            const updated = await updateHomeBlock(b.id, { activo: !b.activo });
            setBlocks((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
        }, "No se pudo cambiar la visibilidad");

    const move = (b: HomeBlock, dir: -1 | 1) =>
        run(async () => {
            const list = byTipo(b.tipo);
            const i = list.findIndex((x) => x.id === b.id);
            const j = i + dir;
            if (j < 0 || j >= list.length) return;
            const ids = list.map((x) => x.id);
            [ids[i], ids[j]] = [ids[j], ids[i]];
            setBlocks(await reorderHomeBlocks(ids));
        }, "No se pudo cambiar el orden");

    const remove = (b: HomeBlock) =>
        run(async () => {
            await deleteHomeBlock(b.id);
            setBlocks((prev) => prev.filter((x) => x.id !== b.id));
            setConfirmDeleteId(null);
            sileo.success({ title: "Bloque borrado", description: `"${b.titulo}" ya no aparece en la tienda.` });
        }, "No se pudo borrar el bloque");

    const anunciosActivos = byTipo("ANUNCIO").filter((b) => b.activo);
    const beneficiosActivos = byTipo("BENEFICIO").filter((b) => b.activo);

    return (
        <div className="space-y-6">
            {/* Vista previa: así se ve en la tienda */}
            <Card className="rounded-2xl border-slate-200 overflow-hidden">
                <CardHeader className="pb-3">
                    <CardTitle className="text-base font-bold text-slate-900">Vista previa</CardTitle>
                    <CardDescription className="text-xs text-slate-500">Así se ven hoy los bloques activos en el inicio de la tienda.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                    <div className="rounded-lg bg-slate-900 px-4 py-2 text-center text-xs text-slate-200">
                        {anunciosActivos.length ? anunciosActivos.map((b) => b.titulo).join("   /   ") : <span className="text-slate-500">Sin anuncios activos: la barra no se muestra.</span>}
                    </div>
                    {beneficiosActivos.length ? (
                        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
                            {beneficiosActivos.map((b) => {
                                const Icon = iconFor(b.icono);
                                return (
                                    <div key={b.id} className="flex items-center gap-2.5 rounded-lg bg-slate-50 p-3">
                                        <Icon size={18} className="shrink-0 text-slate-700" />
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-bold text-slate-900">{b.titulo}</p>
                                            {b.descripcion && <p className="truncate text-[11px] text-slate-500">{b.descripcion}</p>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-xs text-slate-500">Sin beneficios activos: esa sección no se muestra.</p>
                    )}
                </CardContent>
            </Card>

            {SECCIONES.map((sec) => {
                const list = byTipo(sec.tipo);
                const draft = newDrafts[sec.tipo];
                const esBeneficio = sec.tipo === "BENEFICIO";
                return (
                    <Card key={sec.tipo} className="rounded-2xl border-slate-200">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base font-bold text-slate-900">{sec.titulo}</CardTitle>
                            <CardDescription className="text-xs text-slate-500">{sec.ayuda}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {loading ? (
                                <div className="h-12 animate-pulse rounded-lg bg-slate-100" />
                            ) : list.length === 0 ? (
                                <p className="text-xs text-slate-500">Todavía no hay bloques de este tipo.</p>
                            ) : (
                                list.map((b, idx) => {
                                    const Icon = iconFor(b.icono);
                                    const editing = editingId === b.id;
                                    return (
                                        <div key={b.id} className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 ${b.activo ? "border-slate-200 bg-white" : "border-dashed border-slate-200 bg-slate-50 opacity-70"}`}>
                                            {esBeneficio && !editing && <Icon size={18} className="shrink-0 text-slate-700" />}
                                            {editing ? (
                                                <div className="flex flex-1 flex-wrap items-center gap-2">
                                                    {esBeneficio && <IconSelect value={editDraft.icono} onChange={(icono) => setEditDraft((d) => ({ ...d, icono }))} />}
                                                    <Input aria-label="Texto" value={editDraft.titulo} maxLength={120} onChange={(e) => setEditDraft((d) => ({ ...d, titulo: e.target.value }))} className="h-9 min-w-48 flex-1 text-sm" />
                                                    {esBeneficio && (
                                                        <Input aria-label="Detalle" placeholder="Detalle (opcional)" value={editDraft.descripcion} maxLength={200} onChange={(e) => setEditDraft((d) => ({ ...d, descripcion: e.target.value }))} className="h-9 min-w-40 flex-1 text-sm" />
                                                    )}
                                                    <Button type="button" size="sm" disabled={busy || !editDraft.titulo.trim()} onClick={() => saveEdit(b)}><Check size={14} /> Guardar</Button>
                                                    <Button type="button" size="sm" variant="ghost" onClick={() => setEditingId(null)}><X size={14} /> Cancelar</Button>
                                                </div>
                                            ) : (
                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-semibold text-slate-900">{b.titulo}</p>
                                                    {b.descripcion && <p className="truncate text-xs text-slate-500">{b.descripcion}</p>}
                                                </div>
                                            )}
                                            {!editing && (
                                                <div className="flex items-center gap-1">
                                                    <label className="mr-2 flex items-center gap-2 text-xs text-slate-500">
                                                        <Switch checked={b.activo} disabled={busy} onCheckedChange={() => toggle(b)} aria-label={b.activo ? "Ocultar en la tienda" : "Mostrar en la tienda"} />
                                                        {b.activo ? "Visible" : "Oculto"}
                                                    </label>
                                                    <Button type="button" size="icon" variant="ghost" disabled={busy || idx === 0} onClick={() => move(b, -1)} aria-label="Subir"><ArrowUp size={15} /></Button>
                                                    <Button type="button" size="icon" variant="ghost" disabled={busy || idx === list.length - 1} onClick={() => move(b, 1)} aria-label="Bajar"><ArrowDown size={15} /></Button>
                                                    <Button type="button" size="icon" variant="ghost" onClick={() => startEdit(b)} aria-label="Editar"><Pencil size={15} /></Button>
                                                    {confirmDeleteId === b.id ? (
                                                        <span className="flex items-center gap-1 text-xs">
                                                            <Button type="button" size="sm" variant="destructive" disabled={busy} onClick={() => remove(b)}>Borrar</Button>
                                                            <Button type="button" size="sm" variant="ghost" onClick={() => setConfirmDeleteId(null)}>No</Button>
                                                        </span>
                                                    ) : (
                                                        <Button type="button" size="icon" variant="ghost" onClick={() => setConfirmDeleteId(b.id)} aria-label="Borrar"><Trash2 size={15} className="text-red-600" /></Button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}

                            {/* Agregar bloque nuevo */}
                            <form
                                className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    add(sec.tipo);
                                }}
                            >
                                {esBeneficio && <IconSelect value={draft.icono} onChange={(icono) => setNewDrafts((p) => ({ ...p, [sec.tipo]: { ...p[sec.tipo], icono } }))} />}
                                <Input aria-label={`Texto del nuevo bloque de ${sec.titulo}`} placeholder={sec.placeholder} value={draft.titulo} maxLength={120} onChange={(e) => setNewDrafts((p) => ({ ...p, [sec.tipo]: { ...p[sec.tipo], titulo: e.target.value } }))} className="h-9 min-w-48 flex-1 text-sm" />
                                {esBeneficio && (
                                    <Input aria-label="Detalle del nuevo beneficio" placeholder="Detalle (opcional)" value={draft.descripcion} maxLength={200} onChange={(e) => setNewDrafts((p) => ({ ...p, [sec.tipo]: { ...p[sec.tipo], descripcion: e.target.value } }))} className="h-9 min-w-40 flex-1 text-sm" />
                                )}
                                <Button type="submit" size="sm" disabled={busy || !draft.titulo.trim()}><Plus size={14} /> Agregar</Button>
                            </form>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
};

const IconSelect = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => (
    <select
        aria-label="Ícono"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700"
    >
        {Object.entries(HOME_BLOCK_ICONS).map(([key, { label }]) => (
            <option key={key} value={key}>{label}</option>
        ))}
    </select>
);
