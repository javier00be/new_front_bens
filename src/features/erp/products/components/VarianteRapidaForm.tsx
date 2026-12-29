import { useState, type FormEvent } from "react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { mensajeError } from "@/lib/errors";
import { getProductById, updateProduct } from "../services/products.service";
import type { Product } from "../types/Products.type";
import { tallasDe } from "../variantes";
import { TallasColores } from "./TallasColores";

interface Props {
    producto: Product;
    onGuardado: (producto: Product) => void;
    onCancel: () => void;
}

/** Agrega tallas o colores a un producto que ya existe. Se registran en Inventario con stock 0. */
export const VarianteRapidaForm = ({ producto, onGuardado, onCancel }: Props) => {
    const [tallas, setTallas] = useState<string[]>([]);
    const [colores, setColores] = useState<string[]>([]);
    const [guardando, setGuardando] = useState(false);

    const actuales = tallasDe(producto).map(t => t.nombre);
    const faltaTalla = actuales.length === 0 && tallas.length === 0;
    const faltaColor = producto.colores.length === 0 && colores.length === 0;
    const falta = faltaTalla ? "Elige al menos una talla."
        : faltaColor ? "Añade al menos un color."
        : tallas.length + colores.length === 0 ? "Elige una talla o añade un color."
        : null;

    const guardar = async (e: FormEvent) => {
        e.preventDefault();
        if (falta) return;
        setGuardando(true);
        try {
            await updateProduct(producto.id, {
                ...(tallas.length > 0 && { tallas }),
                ...(colores.length > 0 && { color: colores }),
            });
            const actualizado = await getProductById(producto.id);
            sileo.success({ title: "Guardado", description: "Ya puedes elegir la nueva talla o color." });
            onGuardado(actualizado);
        } catch (err) {
            sileo.error({ title: "Error", description: mensajeError(err, "No se pudo guardar.") });
        } finally {
            setGuardando(false);
        }
    };

    return (
        <form onSubmit={guardar} className="space-y-4">
            <TallasColores tallas={tallas} onTallas={setTallas} colores={colores} onColores={setColores} ocultar={actuales} />
            <p className="text-sm text-slate-500">Una talla nueva se combina con todos los colores del producto, y un color nuevo con todas sus tallas.</p>
            <div className="flex flex-wrap items-center justify-end gap-3 border-t pt-4">
                {falta && <p className="mr-auto text-sm text-slate-500">{falta}</p>}
                <Button type="button" variant="outline" onClick={onCancel} disabled={guardando}>Cancelar</Button>
                <Button type="submit" disabled={!!falta || guardando}>{guardando ? "Guardando..." : "Guardar"}</Button>
            </div>
        </form>
    );
};
