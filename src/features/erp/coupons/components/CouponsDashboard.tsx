import { useEffect, useState } from "react";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { sileo } from "sileo";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { mensajeError } from "@/lib/errors";
import { createCoupon, getCoupons, setCouponActive } from "../services/coupons.service";
import type { Coupon, TipoCupon } from "../types/Coupon.type";

const VACIO = { codigo: "", descripcion: "", tipo: "PORCENTAJE" as TipoCupon, valor: "", usosMaximos: "", fechaExpiracion: "" };

const estadoCupon = (c: Coupon): { texto: string; clase: string } => {
    if (!c.activo) return { texto: "Inactivo", clase: "bg-slate-100 text-slate-600" };
    if (c.fechaExpiracion && new Date(c.fechaExpiracion) < new Date()) return { texto: "Expirado", clase: "bg-rose-50 text-rose-700" };
    if (c.usosMaximos !== null && c.usosActuales >= c.usosMaximos) return { texto: "Agotado", clase: "bg-amber-50 text-amber-700" };
    return { texto: "Disponible", clase: "bg-emerald-50 text-emerald-700" };
};

export const CouponsDashboard = () => {
    const [coupons, setCoupons] = useState<Coupon[]>([]);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [form, setForm] = useState(VACIO);

    useEffect(() => {
        getCoupons()
            .then(setCoupons)
            .catch((err) => sileo.error({ title: "Error", description: mensajeError(err, "No se pudieron cargar los cupones.") }))
            .finally(() => setLoading(false));
    }, []);

    const set = (campo: keyof typeof VACIO, valor: string) => setForm((f) => ({ ...f, [campo]: valor }));

    const crear = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        try {
            const nuevo = await createCoupon({
                codigo: form.codigo.trim(),
                descripcion: form.descripcion.trim() || undefined,
                tipo: form.tipo,
                valor: Number(form.valor),
                usosMaximos: form.usosMaximos ? Number(form.usosMaximos) : null,
                // Vale hasta el final del día elegido, en la hora local.
                fechaExpiracion: form.fechaExpiracion ? new Date(`${form.fechaExpiracion}T23:59:59`).toISOString() : undefined,
            });
            setCoupons((prev) => [nuevo, ...prev]);
            setForm(VACIO);
            sileo.success({ title: "Cupón creado", description: `${nuevo.codigo} ya se puede usar en la tienda.` });
        } catch (err) {
            sileo.error({ title: "Error", description: mensajeError(err, "No se pudo crear el cupón.") });
        } finally {
            setBusy(false);
        }
    };

    const alternar = async (c: Coupon) => {
        setBusy(true);
        try {
            const actualizado = await setCouponActive(c.id, !c.activo);
            setCoupons((prev) => prev.map((x) => (x.id === c.id ? actualizado : x)));
        } catch (err) {
            sileo.error({ title: "Error", description: mensajeError(err, "No se pudo cambiar el cupón.") });
        } finally {
            setBusy(false);
        }
    };

    return (
        <div>
            <PageHeader title="Cupones" description="Códigos de descuento que el cliente aplica al finalizar su compra." />

            <Card className="mb-6">
                <CardHeader><CardTitle className="text-base">Nuevo cupón</CardTitle></CardHeader>
                <CardContent>
                    <form onSubmit={crear} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="space-y-1.5">
                            <Label htmlFor="cupon-codigo">Código</Label>
                            <Input id="cupon-codigo" required value={form.codigo} placeholder="VERANO10" onChange={(e) => set("codigo", e.target.value.toUpperCase().replace(/[\s/]/g, ""))} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="cupon-tipo">Tipo</Label>
                            <select id="cupon-tipo" value={form.tipo} onChange={(e) => set("tipo", e.target.value)} className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm">
                                <option value="PORCENTAJE">Porcentaje (%)</option>
                                <option value="VALOR_FIJO">Monto fijo (S/)</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="cupon-valor">{form.tipo === "PORCENTAJE" ? "Descuento (%)" : "Descuento (S/)"}</Label>
                            <Input id="cupon-valor" type="number" required min={0.01} max={form.tipo === "PORCENTAJE" ? 100 : undefined} step={0.01} value={form.valor} onChange={(e) => set("valor", e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="cupon-usos">Usos máximos</Label>
                            <Input id="cupon-usos" type="number" min={1} step={1} value={form.usosMaximos} placeholder="Sin límite" onChange={(e) => set("usosMaximos", e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="cupon-fecha">Válido hasta</Label>
                            <Input id="cupon-fecha" type="date" value={form.fechaExpiracion} onChange={(e) => set("fechaExpiracion", e.target.value)} />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="cupon-desc">Descripción</Label>
                            <Input id="cupon-desc" value={form.descripcion} maxLength={191} placeholder="Opcional" onChange={(e) => set("descripcion", e.target.value)} />
                        </div>
                        <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
                            <Button type="submit" disabled={busy}><Plus size={16} /> Crear cupón</Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            <Card>
                <CardContent className="overflow-x-auto">
                    {loading ? (
                        <TableSkeleton rows={4} cols={6} />
                    ) : coupons.length === 0 ? (
                        <p className="py-8 text-center text-sm text-slate-500">Todavía no hay cupones. Crea el primero arriba.</p>
                    ) : (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                                    {["Código", "Descuento", "Usos", "Válido hasta", "Estado", "Activo"].map((h) => <th key={h} className="py-2 pr-4 font-medium">{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {coupons.map((c) => {
                                    const estado = estadoCupon(c);
                                    return (
                                        <tr key={c.id} className="border-b border-slate-50">
                                            <td className="py-3 pr-4">
                                                <p className="font-semibold text-slate-800">{c.codigo}</p>
                                                {c.descripcion && <p className="text-xs text-slate-500">{c.descripcion}</p>}
                                            </td>
                                            <td className="py-3 pr-4 tabular-nums">{c.tipo === "PORCENTAJE" ? `${Number(c.valor)} %` : `S/ ${Number(c.valor).toFixed(2)}`}</td>
                                            <td className="py-3 pr-4 tabular-nums">{c.usosActuales} / {c.usosMaximos ?? "∞"}</td>
                                            <td className="py-3 pr-4">{c.fechaExpiracion ? new Date(c.fechaExpiracion).toLocaleDateString("es-PE") : "Sin fecha"}</td>
                                            <td className="py-3 pr-4"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${estado.clase}`}>{estado.texto}</span></td>
                                            <td className="py-3 pr-4"><Switch checked={c.activo} disabled={busy} onCheckedChange={() => alternar(c)} aria-label={`Activar o desactivar ${c.codigo}`} /></td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};
