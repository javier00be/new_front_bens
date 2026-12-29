import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Popover } from "radix-ui";
import { Check, ChevronDown, Plus, Search } from "lucide-react";
import { GenericModal } from "@/components/shared/GenericModal";
import { cn } from "@/lib/utils";

export interface OpcionSelector {
    value: string;
    label: string;
    /** Dato secundario; también se puede buscar por él */
    detalle?: string;
    /** Muestra de color */
    color?: string;
}

interface FormularioCrear {
    /** Lo que se escribió en el buscador, para no volver a escribirlo */
    texto: string;
    cerrar: () => void;
}

interface SelectorCrearProps {
    id?: string;
    "aria-label"?: string;
    value: string;
    onChange: (value: string) => void;
    opciones: OpcionSelector[];
    placeholder: string;
    /** Texto del botón de crear, por ejemplo "Nuevo cliente" */
    textoCrear?: string;
    /** Registro con varios datos: abre este formulario encima, sin perder lo que ya se llenó */
    formulario?: (datos: FormularioCrear) => ReactNode;
    descripcionCrear?: string;
    /** Registro que solo necesita un nombre: se crea al momento. Devuelve false si falla */
    crearDirecto?: (nombre: string) => Promise<boolean>;
    disabled?: boolean;
    invalido?: boolean;
    className?: string;
}

const normalizar = (texto: string) =>
    texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

/** Selector con buscador que permite registrar la opción que falta sin salir del formulario. */
export const SelectorCrear = ({
    id, "aria-label": ariaLabel, value, onChange, opciones, placeholder, textoCrear, formulario,
    descripcionCrear, crearDirecto, disabled, invalido, className,
}: SelectorCrearProps) => {
    const listaId = useId();
    const buscador = useRef<HTMLInputElement>(null);
    const [abierto, setAbierto] = useState(false);
    const [texto, setTexto] = useState("");
    const [activa, setActiva] = useState(0);
    const [creando, setCreando] = useState(false);
    const [guardando, setGuardando] = useState(false);

    const elegida = opciones.find(o => o.value === value);
    const palabras = normalizar(texto).split(/\s+/).filter(Boolean);
    const visibles = opciones.filter(o => {
        const contenido = normalizar(`${o.label} ${o.detalle ?? ""}`);
        return palabras.every(p => contenido.includes(p));
    });
    const yaExiste = opciones.some(o => normalizar(o.label) === normalizar(texto));
    const puedeCrear = !!textoCrear && !(crearDirecto && yaExiste);
    // La opción de crear es la última fila, así también se llega a ella con el teclado
    const filas = visibles.length + (puedeCrear ? 1 : 0);

    const alternar = (abrir: boolean) => {
        setAbierto(abrir);
        if (abrir) {
            setTexto("");
            setActiva(Math.max(0, opciones.findIndex(o => o.value === value)));
        }
    };

    const elegir = (opcion: OpcionSelector) => {
        onChange(opcion.value);
        setAbierto(false);
    };

    const crear = async () => {
        if (formulario) {
            setAbierto(false);
            setCreando(true);
            return;
        }
        if (!crearDirecto || guardando) return;
        if (!texto.trim()) {
            buscador.current?.focus();
            return;
        }
        setGuardando(true);
        const ok = await crearDirecto(texto.trim());
        setGuardando(false);
        if (ok) setAbierto(false);
    };

    const teclado = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (filas === 0) return;
            const siguiente = (activa + (e.key === "ArrowDown" ? 1 : -1) + filas) % filas;
            setActiva(siguiente);
            document.getElementById(`${listaId}-${siguiente}`)?.scrollIntoView({ block: "nearest" });
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (activa < visibles.length) elegir(visibles[activa]);
            else if (puedeCrear) void crear();
        }
    };

    const pideNombre = !!crearDirecto && !texto.trim();

    return (
        <>
            {/* modal: sin esto, la lista no se puede desplazar con la rueda dentro de otro modal */}
            <Popover.Root open={abierto} onOpenChange={alternar} modal>
                <Popover.Trigger
                    id={id}
                    type="button"
                    aria-label={ariaLabel ? `${ariaLabel}: ${elegida?.label ?? placeholder}` : undefined}
                    aria-invalid={invalido || undefined}
                    disabled={disabled}
                    className={cn(
                        "flex h-9 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-input bg-white px-3 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
                        className,
                    )}
                >
                    <span className={cn("flex min-w-0 items-center gap-2", !elegida && "text-muted-foreground")}>
                        {elegida?.color && <span className="size-3 shrink-0 rounded-sm border border-slate-300" style={{ backgroundColor: elegida.color }} />}
                        <span className="truncate">{elegida?.label ?? placeholder}</span>
                    </span>
                    <ChevronDown className="size-4 shrink-0 opacity-50" />
                </Popover.Trigger>

                <Popover.Portal>
                    <Popover.Content
                        align="start"
                        sideOffset={4}
                        collisionPadding={8}
                        className="z-50 flex w-(--radix-popover-trigger-width) min-w-64 max-w-[calc(100vw-1rem)] flex-col overflow-hidden rounded-md border bg-white shadow-md outline-none"
                    >
                        <div className="flex items-center gap-2 border-b px-3">
                            <Search className="size-4 shrink-0 text-slate-400" />
                            <input
                                ref={buscador}
                                role="combobox"
                                aria-expanded
                                aria-controls={listaId}
                                aria-activedescendant={filas > 0 ? `${listaId}-${activa}` : undefined}
                                aria-label={crearDirecto ? "Buscar o escribir un nombre nuevo" : "Buscar"}
                                value={texto}
                                onChange={e => { setTexto(e.target.value); setActiva(0); }}
                                onKeyDown={teclado}
                                placeholder={crearDirecto ? "Buscar o escribir uno nuevo..." : "Buscar..."}
                                className="h-9 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-slate-400"
                            />
                        </div>

                        <div role="listbox" id={listaId} className="flex min-h-0 flex-col">
                            <div className="max-h-52 overflow-y-auto p-1">
                                {visibles.map((o, i) => (
                                    <div
                                        key={o.value}
                                        id={`${listaId}-${i}`}
                                        role="option"
                                        aria-selected={o.value === value}
                                        onClick={() => elegir(o)}
                                        onMouseMove={() => setActiva(i)}
                                        className={cn("flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm", i === activa && "bg-slate-100")}
                                    >
                                        {o.color && <span className="size-3 shrink-0 rounded-sm border border-slate-300" style={{ backgroundColor: o.color }} />}
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate">{o.label}</span>
                                            {o.detalle && <span className="block truncate text-xs text-slate-500">{o.detalle}</span>}
                                        </span>
                                        {o.value === value && <Check className="size-4 shrink-0 text-indigo-600" />}
                                    </div>
                                ))}
                                {visibles.length === 0 && (
                                    <p className="px-2 py-3 text-sm text-slate-500">
                                        {opciones.length === 0 ? "Todavía no hay registros." : "No hay coincidencias."}
                                    </p>
                                )}
                            </div>

                            {puedeCrear && (
                                <div
                                    id={`${listaId}-${visibles.length}`}
                                    role="option"
                                    aria-selected={false}
                                    aria-disabled={guardando || undefined}
                                    onClick={() => void crear()}
                                    onMouseMove={() => setActiva(visibles.length)}
                                    className={cn(
                                        "flex cursor-pointer items-center gap-2 border-t px-3 py-2.5 text-sm font-medium text-indigo-600",
                                        activa === visibles.length && "bg-indigo-50",
                                    )}
                                >
                                    <Plus className="size-4 shrink-0" />
                                    <span className="truncate">
                                        {guardando ? "Guardando..." : texto.trim() ? `${textoCrear}: “${texto.trim()}”` : textoCrear}
                                    </span>
                                    {pideNombre && <span className="ml-auto shrink-0 text-xs font-normal text-slate-500">Escribe el nombre</span>}
                                </div>
                            )}
                        </div>
                    </Popover.Content>
                </Popover.Portal>
            </Popover.Root>

            {formulario && (
                <GenericModal
                    isOpen={creando}
                    onOpenChange={setCreando}
                    title={textoCrear ?? "Nuevo registro"}
                    description={descripcionCrear ?? "Al guardar quedará seleccionado en el formulario."}
                    scrollable
                >
                    {/* React propaga el submit al formulario de atrás aunque el modal esté en otro lugar del DOM */}
                    <div onSubmit={e => e.stopPropagation()}>
                        {formulario({ texto: texto.trim(), cerrar: () => setCreando(false) })}
                    </div>
                </GenericModal>
            )}
        </>
    );
};
