import { useState } from "react";
import { HexColorPicker } from "react-colorful";
import { X } from "lucide-react";
import { sileo } from "sileo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSizes } from "../hooks/useSizes";

interface Props {
    tallas: string[];
    onTallas: (tallas: string[]) => void;
    colores: string[];
    onColores: (colores: string[]) => void;
    /** Tallas que el producto ya tiene: no se ofrecen */
    ocultar?: string[];
}

/** Elección de tallas y colores para los registros rápidos. Una talla escrita se crea al guardar. */
export const TallasColores = ({ tallas, onTallas, colores, onColores, ocultar = [] }: Props) => {
    const { sizes, isLoadingSizes } = useSizes();
    const [otra, setOtra] = useState("");
    const [color, setColor] = useState("#1e293b");

    const opciones = [...new Set([...sizes.map(s => s.label), ...tallas])].filter(t => !ocultar.includes(t));

    const agregarTalla = () => {
        const nombre = otra.trim().toUpperCase();
        if (!nombre) return;
        if (ocultar.includes(nombre)) {
            sileo.warning({ title: "Talla repetida", description: `El producto ya tiene la talla ${nombre}.` });
            return;
        }
        if (!tallas.includes(nombre)) onTallas([...tallas, nombre]);
        setOtra("");
    };

    return (
        <>
            <div className="space-y-2">
                <Label htmlFor="talla-nueva">Tallas</Label>
                <div className="flex flex-wrap gap-2">
                    {isLoadingSizes && <span className="text-sm text-slate-500">Cargando tallas...</span>}
                    {opciones.map(t => (
                        <button
                            key={t}
                            type="button"
                            aria-pressed={tallas.includes(t)}
                            onClick={() => onTallas(tallas.includes(t) ? tallas.filter(x => x !== t) : [...tallas, t])}
                            className={`min-w-10 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
                                tallas.includes(t)
                                    ? "border-indigo-600 bg-indigo-600 text-white"
                                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-400"
                            }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
                <div className="flex gap-2">
                    <Input
                        id="talla-nueva"
                        value={otra}
                        onChange={e => setOtra(e.target.value)}
                        onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); agregarTalla(); } }}
                        placeholder="Otra talla, ej. 42"
                        className="max-w-44"
                    />
                    <Button type="button" variant="outline" onClick={agregarTalla} disabled={!otra.trim()}>Agregar</Button>
                </div>
            </div>

            <div className="space-y-2">
                <Label>Colores</Label>
                <div className="flex flex-wrap items-start gap-4">
                    <div className="space-y-2">
                        <HexColorPicker color={color} onChange={setColor} style={{ width: "160px", height: "110px" }} />
                        <Button
                            type="button" variant="outline" size="sm" className="w-40"
                            onClick={() => { if (!colores.includes(color)) onColores([...colores, color]); }}
                        >
                            <span className="size-4 rounded-sm border border-slate-200" style={{ backgroundColor: color }} />
                            Añadir {color.toUpperCase()}
                        </Button>
                    </div>
                    <ul className="flex min-w-0 flex-1 flex-wrap gap-2">
                        {colores.map(c => (
                            <li key={c} className="flex items-center gap-2 rounded-md border border-slate-200 py-1 pl-2 pr-1 text-xs">
                                <span className="size-4 rounded-sm border border-slate-200" style={{ backgroundColor: c }} />
                                {c.toUpperCase()}
                                <button type="button" aria-label={`Quitar color ${c}`} onClick={() => onColores(colores.filter(x => x !== c))} className="rounded p-1 text-slate-500 hover:text-rose-600">
                                    <X className="size-3.5" />
                                </button>
                            </li>
                        ))}
                        {colores.length === 0 && <li className="text-sm text-slate-500">Elige un tono y pulsa Añadir.</li>}
                    </ul>
                </div>
            </div>
        </>
    );
};
