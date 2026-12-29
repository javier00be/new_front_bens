import { useState, type FormEvent } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SelectorCrear } from "@/components/shared/SelectorCrear";
import { mensajeError } from "@/lib/errors";
import { useBrands } from "../hooks/useBrands";
import { useCategories } from "../hooks/useCategories";
import { createProduct } from "../services/products.service";
import type { Product } from "../types/Products.type";
import { TallasColores } from "./TallasColores";

interface Props {
    nombreInicial?: string;
    onCreado: (producto: Product) => void;
    onCancel: () => void;
}

/** Alta mínima de un producto. Queda inactivo: la tienda no lo muestra hasta completarlo con fotos. */
export const ProductoRapidoForm = ({ nombreInicial = "", onCreado, onCancel }: Props) => {
    const { categories, isLoadingCategories, addCategoryToAPI } = useCategories();
    const { brands, isLoadingBrands, addBrandToAPI } = useBrands();
    const [nombre, setNombre] = useState(nombreInicial);
    const [precio, setPrecio] = useState("");
    const [categoriaId, setCategoriaId] = useState("");
    const [marcaId, setMarcaId] = useState("");
    const [tallas, setTallas] = useState<string[]>([]);
    const [colores, setColores] = useState<string[]>([]);
    const [guardando, setGuardando] = useState(false);

    const falta = !nombre.trim() ? "el nombre"
        : !(Number(precio) > 0) ? "el precio de venta"
        : !categoriaId ? "la categoría"
        : !marcaId ? "la marca"
        : tallas.length === 0 ? "al menos una talla"
        : colores.length === 0 ? "al menos un color"
        : null;

    const guardar = async (e: FormEvent) => {
        e.preventDefault();
        if (falta) return;
        setGuardando(true);
        try {
            const creado = await createProduct({
                nombre: nombre.trim(),
                precio: Number(precio),
                categoriaId: Number(categoriaId),
                marcaId: Number(marcaId),
                tallas,
                color: colores,
                estado: "INACTIVO",
                tipoDescuento: "SIN_DESCUENTO",
                valorDescuento: 0,
            });
            sileo.success({ title: "Producto creado", description: "Aún no se ve en la tienda. Complétalo con fotos desde Inventario." });
            onCreado(creado);
        } catch (err) {
            sileo.error({ title: "Error", description: mensajeError(err, "No se pudo crear el producto.") });
        } finally {
            setGuardando(false);
        }
    };

    return (
        <form onSubmit={guardar} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr]">
                <div className="space-y-1.5">
                    <Label htmlFor="rapido-nombre">Nombre *</Label>
                    <Input id="rapido-nombre" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Ej. Polo básico" />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="rapido-precio">Precio de venta (S/) *</Label>
                    <Input id="rapido-precio" type="number" min={0.01} step={0.01} value={precio} onChange={e => setPrecio(e.target.value)} placeholder="0.00" />
                </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label htmlFor="rapido-categoria">Categoría *</Label>
                    <SelectorCrear
                        id="rapido-categoria" value={categoriaId} onChange={setCategoriaId} opciones={categories}
                        placeholder={isLoadingCategories ? "Cargando..." : "Seleccionar"} disabled={isLoadingCategories}
                        textoCrear="Nueva categoría"
                        crearDirecto={async n => {
                            const o = await addCategoryToAPI(n);
                            if (o) setCategoriaId(o.value);
                            else sileo.error({ title: "Error", description: "No se pudo guardar la categoría." });
                            return !!o;
                        }}
                    />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="rapido-marca">Marca *</Label>
                    <SelectorCrear
                        id="rapido-marca" value={marcaId} onChange={setMarcaId} opciones={brands}
                        placeholder={isLoadingBrands ? "Cargando..." : "Seleccionar"} disabled={isLoadingBrands}
                        textoCrear="Nueva marca"
                        crearDirecto={async n => {
                            const o = await addBrandToAPI(n);
                            if (o) setMarcaId(o.value);
                            else sileo.error({ title: "Error", description: "No se pudo guardar la marca." });
                            return !!o;
                        }}
                    />
                </div>
            </div>

            <TallasColores tallas={tallas} onTallas={setTallas} colores={colores} onColores={setColores} />

            <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-4">
                {falta && <p className="mr-auto text-sm text-slate-500">Falta {falta}.</p>}
                <Button type="button" variant="outline" onClick={onCancel} disabled={guardando}>Cancelar</Button>
                <Button type="submit" disabled={!!falta || guardando}>{guardando ? "Guardando..." : "Guardar producto"}</Button>
            </div>
        </form>
    );
};
