import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SelectorCrear } from "@/components/shared/SelectorCrear";
import type { CreateOrdenProduccionDto } from "../types/production.type";
import type { Product } from "@/features/erp/products/types/Products.type";
import { getAllProducts } from "@/features/erp/products/services/products.service";
import { coloresDe, tallasDe } from "@/features/erp/products/variantes";
import { ProductoRapidoForm } from "@/features/erp/products/components/ProductoRapidoForm";
import { VarianteRapidaForm } from "@/features/erp/products/components/VarianteRapidaForm";

interface Props {
    onSuccess: (dto: CreateOrdenProduccionDto) => Promise<void>;
    onCancel: () => void;
}

export const AddProductionOrderForm = ({ onSuccess, onCancel }: Props) => {
    const [products, setProducts] = useState<Product[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loadingData, setLoadingData] = useState(true);

    const [productoId, setProductoId] = useState<number | null>(null);
    const [tallaId, setTallaId] = useState<number | null>(null);
    const [colorId, setColorId] = useState<number | null>(null);
    const [cantidadPlanificada, setCantidadPlanificada] = useState(1);
    const [observaciones, setObservaciones] = useState("");

    useEffect(() => {
        getAllProducts()
            .then(setProducts)
            .catch(console.error)
            .finally(() => setLoadingData(false));
    }, []);

    const selectedProduct = products.find(p => p.id === productoId);
    const tallas = tallasDe(selectedProduct);
    const colores = coloresDe(selectedProduct, tallaId);

    const elegirProducto = (id: number) => { setProductoId(id); setTallaId(null); setColorId(null); };

    const variante = {
        textoCrear: "Agregar talla o color",
        descripcionCrear: selectedProduct?.nombre,
        formulario: ({ cerrar }: { cerrar: () => void }) => selectedProduct && (
            <VarianteRapidaForm
                producto={selectedProduct}
                onCancel={cerrar}
                onGuardado={p => { setProducts(prev => prev.map(x => x.id === p.id ? p : x)); cerrar(); }}
            />
        ),
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!productoId || !tallaId || !colorId || cantidadPlanificada < 1) return;
        setIsSubmitting(true);
        try {
            await onSuccess({
                productoId,
                tallaId,
                colorId,
                cantidadPlanificada,
                observaciones: observaciones || undefined,
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loadingData) return (
        <div className="py-12 flex items-center justify-center gap-3 text-slate-400">
            <div className="w-6 h-6 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
            <span className="text-sm">Cargando datos...</span>
        </div>
    );

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <Label className="text-xs text-slate-600 mb-1.5 block">Producto a Fabricar <span className="text-rose-500">*</span></Label>
                <SelectorCrear
                    aria-label="Producto a fabricar"
                    value={productoId ? String(productoId) : ""}
                    onChange={v => elegirProducto(Number(v))}
                    placeholder="Seleccionar producto"
                    opciones={products.map(p => ({ value: String(p.id), label: p.nombre, detalle: p.sku }))}
                    textoCrear="Nuevo producto"
                    descripcionCrear="Lo básico para fabricarlo. Recuerda definir luego su receta."
                    formulario={({ texto, cerrar }) => (
                        <ProductoRapidoForm
                            nombreInicial={texto}
                            onCancel={cerrar}
                            onCreado={nuevo => { setProducts(prev => [nuevo, ...prev]); elegirProducto(nuevo.id); cerrar(); }}
                        />
                    )}
                />
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div>
                    <Label className="text-xs text-slate-600 mb-1.5 block">Talla <span className="text-rose-500">*</span></Label>
                    <SelectorCrear
                        aria-label="Talla"
                        value={tallaId ? String(tallaId) : ""}
                        onChange={v => { setTallaId(Number(v)); setColorId(null); }}
                        disabled={!selectedProduct}
                        placeholder="Talla"
                        opciones={tallas.map(t => ({ value: String(t.id), label: t.nombre }))}
                        {...variante}
                    />
                </div>
                <div>
                    <Label className="text-xs text-slate-600 mb-1.5 block">Color <span className="text-rose-500">*</span></Label>
                    <SelectorCrear
                        aria-label="Color"
                        value={colorId ? String(colorId) : ""}
                        onChange={v => setColorId(Number(v))}
                        disabled={!tallaId}
                        placeholder="Color"
                        opciones={colores.map(c => ({ value: String(c.id), label: c.nombre, color: c.nombre }))}
                        {...variante}
                    />
                </div>
                <div>
                    <Label className="text-xs text-slate-600 mb-1.5 block">Cantidad <span className="text-rose-500">*</span></Label>
                    <Input
                        type="number"
                        min={1}
                        value={cantidadPlanificada}
                        onChange={e => setCantidadPlanificada(Number(e.target.value))}
                    />
                </div>
            </div>

            {selectedProduct && tallas.length === 0 && (
                <p className="text-xs text-rose-500">Este producto no tiene tallas ni colores. Agrégalos desde el selector de talla.</p>
            )}

            <div>
                <Label className="text-xs text-slate-600 mb-1.5 block">Observaciones</Label>
                <Textarea
                    placeholder="Notas sobre la fabricación..."
                    rows={2}
                    className="resize-none text-sm"
                    value={observaciones}
                    onChange={e => setObservaciones(e.target.value)}
                />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
                <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>Cancelar</Button>
                <Button
                    type="submit"
                    disabled={isSubmitting || !productoId || !tallaId || !colorId}
                    className="bg-indigo-600 hover:bg-indigo-700"
                >
                    {isSubmitting ? "Guardando..." : "Crear Orden"}
                </Button>
            </div>
        </form>
    );
};
