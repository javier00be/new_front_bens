import { useState, useEffect, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { GenericModal } from "@/components/shared/GenericModal";
import { HexColorPicker } from "react-colorful";
import { X, Plus, Upload, Trash2, RefreshCw, ArrowLeft, Video } from "lucide-react";
import { sileo } from "sileo";

import { useCategories } from "../hooks/useCategories";
import { useBrands } from "../hooks/useBrands";
import { useSizes } from "../hooks/useSizes";
import { mensajeError } from "@/lib/errors";
import { tallasDe } from "../variantes";
import { getProductById, createProduct, updateProduct } from "../services/products.service";
import type { Product, CreateProductDto } from "../types/Products.type";

type ModalType = "categoria" | "marca" | "talla" | null;

const Seccion = ({ titulo, detalle, children }: { titulo: string; detalle?: string; children: ReactNode }) => (
    <section className="py-6 space-y-4">
        <div className="flex items-baseline gap-2">
            <h3 className="text-base font-semibold">{titulo}</h3>
            {detalle && <span className="text-xs text-slate-500">{detalle}</span>}
        </div>
        {children}
    </section>
);

export const ProductsDashboard = () => {
    const location = useLocation();
    const navigate  = useNavigate();
    const editProductId: number | undefined = (location.state as { editProductId?: number })?.editProductId;
    const isEdit = !!editProductId;

    // ── Hooks de datos ────────────────────────────────────────────────────────
    const { categories, isLoadingCategories, addCategoryToAPI } = useCategories();
    const { brands, isLoadingBrands, addBrandToAPI }             = useBrands();
    const { sizes, isLoadingSizes, addSizeToAPI }                 = useSizes();

    // ── Estado del formulario ─────────────────────────────────────────────────
    const [isSaving, setIsSaving]         = useState(false);
    const [isLoadingProduct, setIsLoadingProduct] = useState(isEdit);

    const [nombre, setNombre]             = useState("");
    const [precio, setPrecio]             = useState("");
    const [sku, setSku]                   = useState("");
    const [descripcion, setDescripcion]   = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedBrand, setSelectedBrand]       = useState("");
    const [aplicaDescuento, setAplicaDescuento]   = useState(false);
    const [tipoDesc, setTipoDesc]         = useState<"PORCENTAJE" | "VALOR_FIJO">("PORCENTAJE");
    const [valorDesc, setValorDesc]       = useState("");
    const [selectedColors, setSelectedColors] = useState<string[]>([]);
    const [currentColor, setCurrentColor] = useState("#6366f1");
    const [selectedTallas, setSelectedTallas] = useState<string[]>([]);
    // Tallas y colores que el producto ya tiene en Inventario: aquí solo se agregan nuevos
    const [guardados, setGuardados] = useState<string[]>([]);
    const [imagenes, setImagenes]         = useState<(string | null)[]>([null, null, null, null]);
    // Ficha técnica & Multimedia
    const [modelo, setModelo]             = useState("");
    const [entalle, setEntalle]           = useState("MODERN FIT");
    const [composicion, setComposicion]   = useState("100% ALGODÓN");
    const [hechoEn, setHechoEn]           = useState("PERÚ");
    const [cuidado, setCuidado]           = useState("LAVAR SOLO A MANO, NO USAR BLANQUEADOR, SECAR TENDIDO SIN ESCURRIR, PLANCHA TEMPERATURA MÁX. 110 °C, NO LAVAR EN SECO.");
    const [videoUrl, setVideoUrl]         = useState("");

    // ── Quick-add modal ───────────────────────────────────────────────────────
    const [modalType, setModalType]       = useState<ModalType>(null);
    const [newItemName, setNewItemName]   = useState("");
    const [isSavingItem, setIsSavingItem] = useState(false);

    // ── Cargar producto en modo edición ───────────────────────────────────────
    useEffect(() => {
        if (!editProductId) return;
        const load = async () => {
            setIsLoadingProduct(true);
            try {
                const p: Product = await getProductById(editProductId);
                setNombre(p.nombre);
                setPrecio(String(p.precio));
                setSku(p.sku ?? "");
                setDescripcion(p.descripcion ?? "");
                setSelectedCategory(p.categoria ? String(p.categoria.id) : "");
                setSelectedBrand(p.marca ? String(p.marca.id) : "");
                if (p.tipoDescuento !== "SIN_DESCUENTO") {
                    setAplicaDescuento(true);
                    setTipoDesc(p.tipoDescuento === "VALOR_FIJO" ? "VALOR_FIJO" : "PORCENTAJE");
                    setValorDesc(String(p.valorDescuento));
                }
                setSelectedColors(p.colores?.map(c => c.nombre) ?? []);
                setSelectedTallas(tallasDe(p).map(t => t.nombre));
                setGuardados([...p.colores.map(c => c.nombre), ...tallasDe(p).map(t => t.nombre)]);
                const slots: (string | null)[] = [null, null, null, null];
                (p.imagenes ?? []).slice(0, 4).forEach((url, i) => { slots[i] = url; });
                setImagenes(slots);
                setModelo(p.modelo ?? "");
                setEntalle(p.entalle ?? "MODERN FIT");
                setComposicion(p.composicion ?? "100% ALGODÓN");
                setHechoEn(p.hechoEn ?? "PERÚ");
                setCuidado(p.cuidado ?? "LAVAR SOLO A MANO, NO USAR BLANQUEADOR, SECAR TENDIDO SIN ESCURRIR, PLANCHA TEMPERATURA MÁX. 110 °C, NO LAVAR EN SECO.");
                setVideoUrl(p.videoUrl ?? "");
            } catch {
                sileo.error({ title: "Error", description: "No se pudo cargar el producto." });
                navigate("/admin/inventory");
            } finally {
                setIsLoadingProduct(false);
            }
        };
        load();
    }, [editProductId, navigate]);

    // ── Handlers ──────────────────────────────────────────────────────────────
    const resetForm = () => {
        setNombre(""); setPrecio(""); setSku(""); setDescripcion("");
        setSelectedCategory(""); setSelectedBrand("");
        setAplicaDescuento(false); setTipoDesc("PORCENTAJE"); setValorDesc("");
        setSelectedColors([]); setSelectedTallas([]);
        setImagenes([null, null, null, null]);
        setModelo(""); setEntalle("MODERN FIT"); setComposicion("100% ALGODÓN");
        setHechoEn("PERÚ"); setCuidado("LAVAR SOLO A MANO, NO USAR BLANQUEADOR, SECAR TENDIDO SIN ESCURRIR, PLANCHA TEMPERATURA MÁX. 110 °C, NO LAVAR EN SECO.");
        setVideoUrl("");
    };

    const openModal = (type: ModalType) => { setNewItemName(""); setModalType(type); };

    const handleAddNew = async () => {
        if (!newItemName.trim()) return;
        setIsSavingItem(true);
        const label = newItemName.trim();
        if (modalType === "categoria") {
            const opt = await addCategoryToAPI(label);
            if (opt) { setSelectedCategory(opt.value); setModalType(null); sileo.success({ title: "Éxito", description: "Categoría guardada." }); }
            else sileo.error({ title: "Error", description: "No se pudo guardar la categoría." });
        } else if (modalType === "marca") {
            const opt = await addBrandToAPI(label);
            if (opt) { setSelectedBrand(opt.value); setModalType(null); sileo.success({ title: "Éxito", description: "Marca guardada." }); }
            else sileo.error({ title: "Error", description: "No se pudo guardar la marca." });
        } else if (modalType === "talla") {
            const opt = await addSizeToAPI(label);
            if (opt) {
                if (!selectedTallas.includes(opt.label)) setSelectedTallas(prev => [...prev, opt.label]);
                setModalType(null);
                sileo.success({ title: "Éxito", description: "Talla guardada." });
            } else sileo.error({ title: "Error", description: "No se pudo guardar la talla." });
        }
        setIsSavingItem(false);
    };

    const handleSelectChange = (value: string, type: "categoria" | "marca" | "talla") => {
        if (value === "nueva") { openModal(type); return; }
        if (type === "categoria") setSelectedCategory(value);
        else if (type === "marca") setSelectedBrand(value);
        else if (type === "talla" && !selectedTallas.includes(value))
            setSelectedTallas(prev => [...prev, value]);
    };

    const yaGuardado = (valor: string) => {
        if (!guardados.includes(valor)) return false;
        sileo.warning({ title: "Ya está en Inventario", description: "Para quitar una talla o color, elimina la variante desde Inventario." });
        return true;
    };

    const toggleTalla = (label: string) => {
        if (selectedTallas.includes(label) && yaGuardado(label)) return;
        setSelectedTallas(prev => prev.includes(label) ? prev.filter(x => x !== label) : [...prev, label]);
    };

    const quitarColor = (color: string) => {
        if (!yaGuardado(color)) setSelectedColors(prev => prev.filter(c => c !== color));
    };

    const addColor = () => {
        if (!selectedColors.includes(currentColor)) setSelectedColors(prev => [...prev, currentColor]);
    };

    const handleImageChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            setImagenes(prev => { const next = [...prev]; next[index] = reader.result as string; return next; });
        };
        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!nombre.trim() || !precio || !selectedCategory || !selectedBrand) {
            sileo.warning({ title: "Completar datos", description: "Nombre, precio, categoría y marca son obligatorios." });
            return;
        }
        const dto: CreateProductDto = {
            nombre:         nombre.trim(),
            precio:         parseFloat(precio),
            categoriaId:    parseInt(selectedCategory, 10),
            marcaId:        parseInt(selectedBrand, 10),
            estado:         "ACTIVO",
            color:          selectedColors.length > 0 ? selectedColors : undefined,
            tallas:         selectedTallas.length > 0 ? selectedTallas : undefined,
            imagenes:       imagenes.filter(Boolean) as string[],
            sku:            sku.trim() || undefined,
            descripcion:    descripcion.trim() || undefined,
            tipoDescuento:  aplicaDescuento ? tipoDesc : "SIN_DESCUENTO",
            valorDescuento: aplicaDescuento ? parseFloat(valorDesc) || 0 : 0,
            modelo:         modelo.trim() || undefined,
            entalle:        entalle.trim() || undefined,
            composicion:    composicion.trim() || undefined,
            hechoEn:        hechoEn.trim() || undefined,
            cuidado:        cuidado.trim() || undefined,
            videoUrl:       videoUrl.trim() || undefined,
        };
        setIsSaving(true);
        try {
            if (isEdit && editProductId) {
                await updateProduct(editProductId, dto);
                sileo.success({ title: "Éxito", description: `"${dto.nombre}" actualizado correctamente.` });
                navigate("/admin/inventory");
            } else {
                await createProduct(dto);
                sileo.success({ title: "Éxito", description: `"${dto.nombre}" creado exitosamente.` });
                resetForm();
            }
        } catch (error) {
            sileo.error({ title: "Error", description: mensajeError(error, isEdit ? "No se pudo actualizar el producto." : "No se pudo crear el producto.") });
        } finally {
            setIsSaving(false);
        }
    };

    // ── Spinner mientras carga producto en edición ────────────────────────────
    if (isLoadingProduct) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-slate-500">Cargando producto...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            {/* ── Quick-add modal ── */}
            <GenericModal
                isOpen={modalType !== null}
                onOpenChange={open => !open && setModalType(null)}
                title={modalType === "categoria" ? "Nueva Categoría" : modalType === "marca" ? "Nueva Marca" : "Nueva Talla"}
                description="Se añadirá al listado de opciones disponibles."
                footer={
                    <>
                        <Button variant="outline" onClick={() => setModalType(null)} disabled={isSavingItem}>Cancelar</Button>
                        <Button onClick={handleAddNew} disabled={!newItemName.trim() || isSavingItem}>
                            {isSavingItem ? "Guardando..." : "Añadir"}
                        </Button>
                    </>
                }
            >
                <div className="space-y-2">
                    <Label htmlFor="new-item">
                        {modalType === "categoria" ? "Nombre de la categoría" : modalType === "marca" ? "Nombre de la marca" : "Nombre o número (ej. XL, 42)"}
                    </Label>
                    <Input
                        id="new-item"
                        placeholder={modalType === "categoria" ? "Ej. Ropa Interior" : modalType === "marca" ? "Ej. Puma" : "Ej. XL"}
                        value={newItemName}
                        onChange={e => setNewItemName(e.target.value)}
                        onKeyDown={e => e.key === "Enter" && handleAddNew()}
                        autoFocus
                    />
                </div>
            </GenericModal>

            {/* Sin contenedor: las secciones van sobre el fondo de la página. La cabecera queda fija y hay un
                solo scroll, que llega hasta el borde (los márgenes negativos compensan el padding de ERPLayout). */}
            <form
                onSubmit={handleSubmit}
                className="flex flex-col h-[calc(100%+1rem)] sm:h-[calc(100%+1.5rem)] lg:h-[calc(100%+2rem)] -mb-4 sm:-mb-6 lg:-mb-8 -mr-4 sm:-mr-6 lg:-mr-8 [&_[data-slot=input]]:bg-white [&_[data-slot=textarea]]:bg-white [&_[data-slot=select-trigger]]:bg-white"
            >
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 pb-4 mr-4 sm:mr-6 lg:mr-8 border-b border-slate-300/70">
                    <div className="flex items-center gap-2 min-w-0">
                        {isEdit && (
                            <Button
                                type="button" variant="ghost" size="icon"
                                onClick={() => navigate("/admin/inventory")}
                                title="Volver a Inventario"
                                aria-label="Volver a Inventario"
                            >
                                <ArrowLeft className="w-4 h-4" />
                            </Button>
                        )}
                        <h1 className="text-2xl font-semibold tracking-tight truncate">{isEdit ? "Editar producto" : "Nuevo producto"}</h1>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={isSaving}
                            onClick={isEdit ? () => navigate("/admin/inventory") : resetForm}
                        >
                            {isEdit ? "Cancelar" : "Limpiar"}
                        </Button>
                        <Button type="submit" disabled={isSaving}>
                            {isSaving ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear producto"}
                        </Button>
                    </div>
                </div>

                <div className="relative flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin] pr-4 sm:pr-6 lg:pr-8 -ml-1 pl-1">
                    <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] xl:gap-x-10 pb-6">
                        <div className="min-w-0 divide-y divide-slate-300/70">
                            <Seccion titulo="Información general">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Nombre del producto *</Label>
                                    <Input
                                        id="name"
                                        placeholder="Ej. Terno de Lino Fino"
                                        value={nombre}
                                        onChange={e => setNombre(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="sku">SKU</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="sku"
                                            placeholder="Ej. 10361229"
                                            value={sku}
                                            onChange={e => setSku(e.target.value)}
                                        />
                                        <Button
                                            type="button" variant="outline" size="icon"
                                            onClick={() => setSku(String(Math.floor(10000000 + Math.random() * 90000000)))}
                                            title="Generar SKU"
                                            aria-label="Generar SKU"
                                        >
                                            <RefreshCw className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="description">Descripción</Label>
                                <Textarea
                                    id="description"
                                    placeholder="Detalla materiales, estilo, corte y características..."
                                    className="resize-none min-h-24"
                                    value={descripcion}
                                    onChange={e => setDescripcion(e.target.value)}
                                />
                            </div>
                            </Seccion>

                            <Seccion titulo="Imágenes" detalle="Hasta 4">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl">
                                {imagenes.map((imagen, index) => (
                                    <div key={index} className="relative aspect-square">
                                        {imagen ? (
                                            <>
                                                <img
                                                    src={imagen}
                                                    alt={`Imagen ${index + 1} del producto`}
                                                    className="w-full h-full object-cover rounded-lg border border-slate-200"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setImagenes(prev => prev.map((img, i) => (i === index ? null : img)))}
                                                    aria-label={`Quitar imagen ${index + 1}`}
                                                    className="absolute top-1.5 right-1.5 p-1.5 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-destructive"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </>
                                        ) : (
                                            <label className="w-full h-full flex flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-300 bg-white text-slate-500 hover:border-primary hover:text-primary focus-within:border-primary focus-within:ring-2 focus-within:ring-ring/50 transition-colors cursor-pointer">
                                                <Upload className="w-4 h-4" />
                                                <span className="text-xs font-medium">Subir</span>
                                                <input
                                                    type="file"
                                                    className="sr-only"
                                                    accept="image/*"
                                                    aria-label={`Subir imagen ${index + 1}`}
                                                    onChange={e => handleImageChange(index, e)}
                                                />
                                            </label>
                                        )}
                                    </div>
                                ))}
                            </div>
                            </Seccion>

                            <Seccion titulo="Ficha técnica y video">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="modelo">Modelo / Código de Línea</Label>
                                        <Input
                                            id="modelo"
                                            placeholder="Ej. 9CY734"
                                            value={modelo}
                                            onChange={e => setModelo(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="entalle">Entalle</Label>
                                        <Input
                                            id="entalle"
                                            placeholder="Ej. MODERN FIT, SLIM FIT, REGULAR FIT..."
                                            value={entalle}
                                            onChange={e => setEntalle(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="composicion">Composición</Label>
                                        <Input
                                            id="composicion"
                                            placeholder="Ej. 100% ALGODÓN"
                                            value={composicion}
                                            onChange={e => setComposicion(e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="hechoEn">Hecho en / Origen</Label>
                                        <Input
                                            id="hechoEn"
                                            placeholder="Ej. PERÚ, R.P.C."
                                            value={hechoEn}
                                            onChange={e => setHechoEn(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="cuidado">Instrucciones de Cuidado / Lavado</Label>
                                    <Textarea
                                        id="cuidado"
                                        placeholder="Ej. LAVAR SOLO A MANO, NO USAR BLANQUEADOR, SECAR TENDIDO SIN ESCURRIR..."
                                        className="resize-none"
                                        value={cuidado}
                                        onChange={e => setCuidado(e.target.value)}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1.5">
                                            <Video className="w-3.5 h-3.5 text-primary" />
                                            <Label htmlFor="videoUrl">Video (TikTok, YouTube o MP4)</Label>
                                        </div>
                                        {videoUrl.includes("tiktok.com") ? (
                                            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                                TikTok detectado
                                            </span>
                                        ) : videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be") ? (
                                            <span className="text-xs font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                                                YouTube detectado
                                            </span>
                                        ) : null}
                                    </div>
                                    <Input
                                        id="videoUrl"
                                        placeholder="Ej: https://www.tiktok.com/@usuario/video/12345... o enlace MP4"
                                        value={videoUrl}
                                        onChange={e => setVideoUrl(e.target.value)}
                                    />
                                    <p className="text-xs text-slate-500">
                                        Se muestra en la ficha técnica del producto.
                                    </p>
                                </div>
                            </Seccion>
                        </div>

                        <div className="min-w-0 divide-y divide-slate-300/70 border-t border-slate-300/70 xl:border-t-0">
                            <Seccion titulo="Precio">
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="price">Precio base (S/) *</Label>
                                    <Input
                                        id="price"
                                        type="number" min="0" step="0.01"
                                        placeholder="Ej. 99.99"
                                        value={precio}
                                        onChange={e => setPrecio(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="descuento">Descuento</Label>
                                    <div className="flex items-center gap-3 h-10">
                                        <Switch id="descuento" checked={aplicaDescuento} onCheckedChange={setAplicaDescuento} />
                                        {!aplicaDescuento && <span className="text-sm text-slate-500">Sin descuento</span>}
                                        {aplicaDescuento && (
                                            <div className="flex items-center gap-2">
                                                <Select value={tipoDesc} onValueChange={v => setTipoDesc(v as "PORCENTAJE" | "VALOR_FIJO")}>
                                                    <SelectTrigger className="h-10 w-36 text-sm"><SelectValue /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="PORCENTAJE">Porcentaje (%)</SelectItem>
                                                        <SelectItem value="VALOR_FIJO">Valor fijo (S/)</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <div className="relative w-24">
                                                    {tipoDesc === "VALOR_FIJO" && (
                                                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">S/</span>
                                                    )}
                                                    <Input
                                                        type="number" min="0"
                                                        max={tipoDesc === "PORCENTAJE" ? 100 : undefined}
                                                        placeholder="0"
                                                        value={valorDesc}
                                                        onChange={e => setValorDesc(e.target.value)}
                                                        className={`h-10 text-sm ${tipoDesc === "PORCENTAJE" ? "pr-6" : "pl-7"}`}
                                                    />
                                                    {tipoDesc === "PORCENTAJE" && (
                                                        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-slate-400">%</span>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            </Seccion>

                            <Seccion titulo="Clasificación">
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-1 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="categoria">Categoría *</Label>
                                    <Select value={selectedCategory} onValueChange={v => handleSelectChange(v, "categoria")} disabled={isLoadingCategories}>
                                        <SelectTrigger id="categoria" className="w-full">
                                            <SelectValue placeholder={isLoadingCategories ? "Cargando..." : "Selecciona una..."} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {categories.map(cat => (
                                                <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                                            ))}
                                            <SelectItem value="nueva" className="text-primary font-semibold border-t mt-1">+ Añadir nueva...</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="marca">Marca *</Label>
                                    <Select value={selectedBrand} onValueChange={v => handleSelectChange(v, "marca")} disabled={isLoadingBrands}>
                                        <SelectTrigger id="marca" className="w-full">
                                            <SelectValue placeholder={isLoadingBrands ? "Cargando..." : "Selecciona una..."} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {brands.map(b => (
                                                <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>
                                            ))}
                                            <SelectItem value="nueva" className="text-primary font-semibold border-t mt-1">+ Añadir nueva...</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            </Seccion>

                            <Seccion titulo="Tallas">
                                {isLoadingSizes ? (
                                    <p className="text-sm text-slate-500">Cargando tallas...</p>
                                ) : (
                                    <div className="flex flex-wrap gap-2">
                                        {sizes.map(s => {
                                            const isSelected = selectedTallas.includes(s.label);
                                            return (
                                                <button
                                                    key={s.value}
                                                    type="button"
                                                    aria-pressed={isSelected}
                                                    onClick={() => toggleTalla(s.label)}
                                                    className={`min-w-11 px-3 py-1.5 rounded-md border text-sm font-semibold transition-colors ${
                                                        isSelected
                                                            ? "bg-primary text-primary-foreground border-primary"
                                                            : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                                                    }`}
                                                >
                                                    {s.label}
                                                </button>
                                            );
                                        })}
                                        <button
                                            type="button"
                                            onClick={() => openModal("talla")}
                                            className="min-w-11 px-3 py-1.5 rounded-md border border-dashed border-slate-300 text-sm font-semibold text-slate-500 hover:border-primary hover:text-primary transition-colors flex items-center"
                                        >
                                            <Plus className="w-4 h-4 mr-1" /> Nueva
                                        </button>
                                    </div>
                                )}
                            </Seccion>

                            <Seccion titulo="Colores" detalle={`${selectedColors.length} seleccionados`}>
                                <div className="flex flex-col sm:flex-row xl:flex-col items-start gap-4">
                                    <div className="space-y-2 shrink-0">
                                        <HexColorPicker color={currentColor} onChange={setCurrentColor} style={{ width: "160px", height: "130px" }} />
                                        <Button type="button" variant="outline" size="sm" className="w-40" onClick={addColor}>
                                            <span className="w-4 h-4 rounded-sm border border-slate-200" style={{ backgroundColor: currentColor }} />
                                            Añadir {currentColor.toUpperCase()}
                                        </Button>
                                    </div>
                                    {selectedColors.length === 0 ? (
                                        <p className="text-sm text-slate-500">Elige un tono y pulsa Añadir.</p>
                                    ) : (
                                        <ul className="flex flex-wrap gap-2 min-w-0">
                                            {selectedColors.map(color => (
                                                <li key={color} className="flex items-center gap-2 bg-white border border-slate-200 rounded-md pl-2 pr-1 py-1">
                                                    <span className="w-4 h-4 rounded-sm border border-slate-200" style={{ backgroundColor: color }} />
                                                    <span className="text-xs">{color.toUpperCase()}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => quitarColor(color)}
                                                        aria-label={`Quitar color ${color}`}
                                                        className="p-1 rounded text-slate-500 hover:text-destructive"
                                                    >
                                                        <X className="w-3.5 h-3.5" />
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </Seccion>
                        </div>
                    </div>
                </div>
            </form>
        </>
    );
};
