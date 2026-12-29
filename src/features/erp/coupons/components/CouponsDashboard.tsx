import { useEffect, useState } from "react";
import { TableSkeleton } from "@/components/ui/skeleton";
import { Plus } from "lucide-react";
import { sileo } from "sileo";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GenericModal } from "@/components/shared/GenericModal";
import { FormField, FormRow, FormMore, FormActions } from "@/components/shared/FormLayout";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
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
    const [abierto, setAbierto] = useState(false);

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
            setAbierto(false);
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
            <PageHeader
                title="Cupones"
                description="Códigos de descuento que el cliente aplica al finalizar su compra."
                action={<Button size="sm" className="gap-1.5" onClick={() => setAbierto(true)}><Plus className="h-4 w-4" /> Nuevo cupón</Button>}
            />

            <GenericModal
                isOpen={abierto}
                onOpenChange={(o) => { setAbierto(o); if (!o) setForm(VACIO); }}
                title="Nuevo cupón"
                description="El cliente lo escribe al pagar su compra."
                size="sm"
            >
                <form onSubmit={crear} className="space-y-4">
                    <FormField label="Código" htmlFor="cupon-codigo" required hint="Sin espacios. Ej. VERANO10">
                        <Input id="cupon-codigo" required autoFocus value={form.codigo} placeholder="VERANO10" onChange={(e) => set("codigo", e.target.value.toUpperCase().replace(/[\s/]/g, ""))} />
                    </FormField>
                    <FormRow>
                        <FormField label="Tipo">
                            <Select value={form.tipo} onValueChange={(v) => set("tipo", v)}>
                                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="PORCENTAJE">Porcentaje (%)</SelectItem>
                                    <SelectItem value="VALOR_FIJO">Monto fijo (S/)</SelectItem>
                                </SelectContent>
                            </Select>
                        </FormField>
                        <FormField label={form.tipo === "PORCENTAJE" ? "Descuento (%)" : "Descuento (S/)"} htmlFor="cupon-valor" required>
                            <Input id="cupon-valor" type="number" inputMode="decimal" required min={0.01} max={form.tipo === "PORCENTAJE" ? 100 : undefined} step={0.01} value={form.valor} onChange={(e) => set("valor", e.target.value)} />
                        </FormField>
                    </FormRow>
                    <FormMore title="Límites y descripción">
                        <FormRow>
                            <FormField label="Usos máximos" htmlFor="cupon-usos" optional>
                                <Input id="cupon-usos" type="number" min={1} step={1} value={form.usosMaximos} placeholder="Sin límite" onChange={(e) => set("usosMaximos", e.target.value)} />
                            </FormField>
                            <FormField label="Válido hasta" htmlFor="cupon-fecha" optional>
                                <Input id="cupon-fecha" type="date" value={form.fechaExpiracion} onChange={(e) => set("fechaExpiracion", e.target.value)} />
                            </FormField>
                        </FormRow>
                        <FormField label="Descripción" htmlFor="cupon-desc" optional>
                            <Input id="cupon-desc" value={form.descripcion} maxLength={191} placeholder="Para qué es el cupón" onChange={(e) => set("descripcion", e.target.value)} />
                        </FormField>
                    </FormMore>
                    <FormActions>
                        <Button type="button" variant="outline" onClick={() => { setAbierto(false); setForm(VACIO); }} disabled={busy}>Cancelar</Button>
                        <Button type="submit" disabled={busy}>{busy ? "Guardando..." : "Crear cupón"}</Button>
                    </FormActions>
                </form>
            </GenericModal>

            <Card className="overflow-hidden">
                <CardContent className="overflow-x-auto p-0">
                    {loading ? (
                        <TableSkeleton rows={4} cols={6} />
                    ) : coupons.length === 0 ? (
                        <p className="py-8 text-center text-sm text-slate-500">Todavía no hay cupones. Crea el primero con Nuevo cupón.</p>
                    ) : (
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-left text-xs text-slate-500">
                                    {["Código", "Descuento", "Usos", "Válido hasta", "Estado", "Activo"].map((h) => <th key={h} className="px-4 py-2.5 font-medium">{h}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {coupons.map((c) => {
                                    const estado = estadoCupon(c);
                                    return (
                                        <tr key={c.id} className="border-b border-slate-50">
                                            <td className="px-4 py-3">
                                                <p className="font-semibold text-slate-800">{c.codigo}</p>
                                                {c.descripcion && <p className="text-xs text-slate-500">{c.descripcion}</p>}
                                            </td>
                                            <td className="px-4 py-3 tabular-nums">{c.tipo === "PORCENTAJE" ? `${Number(c.valor)} %` : `S/ ${Number(c.valor).toFixed(2)}`}</td>
                                            <td className="px-4 py-3 tabular-nums">{c.usosActuales} / {c.usosMaximos ?? "∞"}</td>
                                            <td className="px-4 py-3">{c.fechaExpiracion ? new Date(c.fechaExpiracion).toLocaleDateString("es-PE") : "Sin fecha"}</td>
                                            <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${estado.clase}`}>{estado.texto}</span></td>
                                            <td className="px-4 py-3"><Switch checked={c.activo} disabled={busy} onCheckedChange={() => alternar(c)} aria-label={`Activar o desactivar ${c.codigo}`} /></td>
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
