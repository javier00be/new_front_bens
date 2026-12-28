import { useState, useEffect, useCallback } from "react";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
    Plus,
    Pencil,
    Trash2,
    Eye,
    EyeOff,
    ArrowUp,
    ArrowDown,
    Image as ImageIcon,
    Layers,
    Sparkles,
    Upload,
    X,
    Truck,
    Flame,
    Scissors,
    Star,
    Percent,
    ShoppingBag,
} from "lucide-react";
import { sileo } from "sileo";
import {
    getAllBannersAdmin,
    createBanner,
    updateBanner,
    deleteBanner,
    getSectionsConfig,
    updateSectionsConfig,
} from "../services/banners.service";
import type { BannerItem, SectionsConfig } from "../types/Banner.type";
import { ContenidoInicioPanel } from "./ContenidoInicioPanel";
import { HomeBlocksPanel } from "./HomeBlocksPanel";

export const BannersDashboard = () => {
  const [activeTab, setActiveTab] = useState<"banners" | "sections" | "blocks" | "contenido">(
    () => (new URLSearchParams(window.location.search).get("tab") === "contenido" ? "contenido" : "banners"),
  );

  // Banners state
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [loadingBanners, setLoadingBanners] = useState(true);

  // Sections config state
  const [sections, setSections] = useState<SectionsConfig>({
    hero: true,
    beneficios: true,
    categorias: true,
    descuentos: true,
    topVentas: true,
    masVendidos: true,
    look: true,
    taller: true,
    resenas: true,
  });
  const [savingSections, setSavingSections] = useState(false);

  // Modal Crear / Editar Banner
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<BannerItem | null>(null);
  const [savingBanner, setSavingBanner] = useState(false);

  // Form fields
  const [titulo, setTitulo] = useState("");
  const [subtitulo, setSubtitulo] = useState("");
  const [tag, setTag] = useState("COLECCIÓN 2026");
  const [imagenUrl, setImagenUrl] = useState("");
  const [linkUrl, setLinkUrl] = useState("/catalog");
  const [botonTexto, setBotonTexto] = useState("Ver colección");
  const [orden, setOrden] = useState(1);
  const [activo, setActivo] = useState(true);

  // Cargar datos
  const loadData = useCallback(async () => {
    setLoadingBanners(true);
    try {
      const [bannersRes, sectionsRes] = await Promise.all([
        getAllBannersAdmin(),
        getSectionsConfig(),
      ]);
      setBanners(bannersRes);
      setSections(sectionsRes);
    } catch {
      sileo.error({
        title: "Error al cargar",
        description: "No se pudieron obtener los datos de inicio.",
      });
    } finally {
      setLoadingBanners(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Abrir modal para crear
  const handleOpenCreate = () => {
    setEditingBanner(null);
    setTitulo("");
    setSubtitulo("");
    setTag("NUEVA TEMPORADA 2026");
    setImagenUrl("");
    setLinkUrl("/catalog");
    setBotonTexto("Ver colección");
    setOrden(banners.length + 1);
    setActivo(true);
    setIsModalOpen(true);
  };

  // Abrir modal para editar
  const handleOpenEdit = (b: BannerItem) => {
    setEditingBanner(b);
    setTitulo(b.titulo);
    setSubtitulo(b.subtitulo ?? "");
    setTag(b.tag ?? "COLECCIÓN");
    setImagenUrl(b.imagenUrl);
    setLinkUrl(b.linkUrl ?? "/catalog");
    setBotonTexto(b.botonTexto ?? "Ver colección");
    setOrden(b.orden ?? 1);
    setActivo(b.activo !== false);
    setIsModalOpen(true);
  };

  // Subir imagen local a base64
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagenUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Guardar Banner
  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !imagenUrl.trim()) {
      sileo.warning({
        title: "Campos requeridos",
        description: "El título y la imagen del banner son obligatorios.",
      });
      return;
    }

    setSavingBanner(true);
    try {
      const payload = {
        titulo: titulo.trim(),
        subtitulo: subtitulo.trim() || undefined,
        tag: tag.trim() || undefined,
        imagenUrl: imagenUrl.trim(),
        linkUrl: linkUrl.trim() || "/catalog",
        botonTexto: botonTexto.trim() || "Ver colección",
        orden: Number(orden) || 0,
        activo,
      };

      if (editingBanner) {
        const updated = await updateBanner(editingBanner.id, payload);
        setBanners((prev) =>
          prev.map((b) => (b.id === updated.id ? updated : b))
        );
        sileo.success({
          title: "Banner actualizado",
          description: `Se actualizó "${updated.titulo}" correctamente.`,
        });
      } else {
        const created = await createBanner(payload);
        setBanners((prev) => [...prev, created]);
        sileo.success({
          title: "Banner creado",
          description: `El nuevo banner "${created.titulo}" ya está activo.`,
        });
      }
      setIsModalOpen(false);
    } catch {
      sileo.error({
        title: "Error al guardar",
        description: "Ocurrió un problema al guardar el banner.",
      });
    } finally {
      setSavingBanner(false);
    }
  };

  // Toggle rápido de activo / inactivo
  const handleToggleActive = async (b: BannerItem) => {
    const nuevoEstado = !b.activo;
    try {
      const updated = await updateBanner(b.id, { activo: nuevoEstado });
      setBanners((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      sileo.success({
        title: nuevoEstado ? "Banner Activado" : "Banner Desactivado",
        description: `El banner "${b.titulo}" ahora está ${
          nuevoEstado ? "visible" : "oculto"
        } en la tienda.`,
      });
    } catch {
      sileo.error({
        title: "Error",
        description: "No se pudo cambiar el estado del banner.",
      });
    }
  };

  // Eliminar Banner
  const handleDeleteBanner = async (id: number, nombre: string) => {
    if (!window.confirm(`¿Estás seguro de eliminar el banner "${nombre}"?`)) {
      return;
    }
    try {
      await deleteBanner(id);
      setBanners((prev) => prev.filter((b) => b.id !== id));
      sileo.success({
        title: "Banner eliminado",
        description: `"${nombre}" fue removido de la pantalla principal.`,
      });
    } catch {
      sileo.error({
        title: "Error al eliminar",
        description: "No se pudo eliminar el banner.",
      });
    }
  };

  // Mover orden
  const handleMoveOrder = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= banners.length) return;

    const newBanners = [...banners];
    const current = newBanners[index];
    const target = newBanners[targetIndex];

    const currentOrden = current.orden ?? index + 1;
    const targetOrden = target.orden ?? targetIndex + 1;

    // Intercambiar en interfaz
    newBanners[index] = { ...target, orden: currentOrden };
    newBanners[targetIndex] = { ...current, orden: targetOrden };
    setBanners(newBanners);

    try {
      await Promise.all([
        updateBanner(current.id, { orden: targetOrden }),
        updateBanner(target.id, { orden: currentOrden }),
      ]);
    } catch {
      loadData();
    }
  };

  // Guardar configuración de secciones
  const handleSaveSections = async () => {
    setSavingSections(true);
    try {
      const updated = await updateSectionsConfig(sections);
      setSections(updated);
      sileo.success({
        title: "Secciones actualizadas",
        description: "Los cambios en la pantalla principal se han aplicado.",
      });
    } catch {
      sileo.error({
        title: "Error",
        description: "No se pudo guardar la configuración de secciones.",
      });
    } finally {
      setSavingSections(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* ── Encabezado Principal ── */}
      <PageHeader
        title="Banners e inicio"
        description="Administra el carrusel, los anuncios y las secciones que ven tus clientes en la tienda."
        action={
          activeTab === "banners" && (
            <Button onClick={handleOpenCreate}>
              <Plus size={16} />
              Nuevo banner
            </Button>
          )
        }
      />

      {/* ── Pestañas de Navegación ── */}
      <div className="flex border-b border-slate-200 gap-4 overflow-x-auto whitespace-nowrap">
        <button
          type="button"
          onClick={() => setActiveTab("banners")}
          className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all border-b-2 cursor-pointer ${
            activeTab === "banners"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ImageIcon size={16} />
          Carrusel de Banners
          <span className="ml-1 text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-extrabold">
            {banners.filter((b) => b.activo).length} activos
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("sections")}
          className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all border-b-2 cursor-pointer ${
            activeTab === "sections"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Layers size={16} />
          Secciones de la Pantalla Principal
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("blocks")}
          className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all border-b-2 cursor-pointer ${
            activeTab === "blocks"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Truck size={16} />
          Anuncios y Beneficios
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("contenido")}
          className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all border-b-2 cursor-pointer ${
            activeTab === "contenido"
              ? "border-indigo-600 text-indigo-600"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Scissors size={16} />
          Look y taller
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* ── TAB 1: CARRUSEL DE BANNERS ──                                        */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "banners" && (
        <div className="space-y-4">
          {loadingBanners ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-64 bg-slate-100 rounded-2xl animate-pulse"
                />
              ))}
            </div>
          ) : banners.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
              <ImageIcon className="mx-auto h-12 w-12 text-slate-300 mb-3" />
              <h3 className="text-base font-bold text-slate-800 mb-1">
                No hay banners configurados
              </h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
                Agrega banners de alta resolución para que tu tienda luzca atractiva como las grandes marcas de moda.
              </p>
              <Button
                onClick={handleOpenCreate}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-4 py-2 rounded-xl inline-flex items-center gap-2"
              >
                <Plus size={15} />
                Crear primer banner
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {banners.map((b, index) => (
                <Card
                  key={b.id}
                  className={`overflow-hidden rounded-2xl border transition-all duration-200 hover:shadow-md ${
                    b.activo ? "border-slate-200" : "border-slate-200/60 opacity-60 bg-slate-50/50"
                  }`}
                >
                  {/* Vista previa de imagen del banner */}
                  <div className="relative aspect-[16/9] w-full bg-slate-900 overflow-hidden group">
                    <img
                      src={b.imagenUrl}
                      alt={b.titulo}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-4 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-bold text-white tracking-widest uppercase border border-white/10">
                          {b.tag || "COLECCIÓN"}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            b.activo
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-500 text-white"
                          }`}
                        >
                          {b.activo ? "Activo" : "Inactivo"}
                        </span>
                      </div>

                      <div>
                        <h3 className="text-white text-base font-extrabold line-clamp-1 drop-shadow">
                          {b.titulo}
                        </h3>
                        {b.subtitulo && (
                          <p className="text-slate-200 text-xs line-clamp-2 drop-shadow-sm mt-0.5">
                            {b.subtitulo}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Acciones e info */}
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-100 pb-2">
                      <span className="flex items-center gap-1">
                        Botón: <strong className="text-slate-700">{b.botonTexto || "Ver colección"}</strong>
                      </span>
                      <span className="flex items-center gap-1 font-mono text-[11px] truncate max-w-[140px]" title={b.linkUrl}>
                        {b.linkUrl || "/catalog"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      {/* Controles de orden */}
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(index, "up")}
                          disabled={index === 0}
                          className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          title="Mover arriba"
                        >
                          <ArrowUp size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMoveOrder(index, "down")}
                          disabled={index === banners.length - 1}
                          className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                          title="Mover abajo"
                        >
                          <ArrowDown size={13} />
                        </button>
                        <span className="text-[11px] font-bold text-slate-400 ml-1">
                          #{index + 1}
                        </span>
                      </div>

                      {/* Botones de acción */}
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(b)}
                          className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                            b.activo
                              ? "border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                              : "border-slate-200 text-slate-400 hover:bg-slate-100"
                          }`}
                          title={b.activo ? "Desactivar banner" : "Activar banner"}
                        >
                          {b.activo ? <Eye size={14} /> : <EyeOff size={14} />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(b)}
                          className="w-8 h-8 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
                          title="Editar banner"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteBanner(b.id, b.titulo)}
                          className="w-8 h-8 rounded-lg border border-rose-200 text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                          title="Eliminar banner"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* ── TAB 2: GESTOR DE SECCIONES DE INICIO ──                             */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {activeTab === "blocks" && <HomeBlocksPanel />}
      {activeTab === "contenido" && <ContenidoInicioPanel />}

      {activeTab === "sections" && (
        <Card className="rounded-2xl border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-slate-900">
              Visibilidad de Secciones en la Pantalla Principal
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Activa o desactiva qué bloques aparecen para tus clientes cuando ingresan a tu tienda online.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 divide-y divide-slate-100">
            {/* 1. Carrusel Hero */}
            <div className="flex items-center justify-between pt-3 first:pt-0">
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 mt-0.5">
                  <Sparkles size={18} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Carrusel Hero Principal
                  </h4>
                  <p className="text-xs text-slate-500">
                    Slider dinámico con imágenes de gran impacto, títulos y botones de compra directa.
                  </p>
                </div>
              </div>
              <Switch
                checked={sections.hero}
                onCheckedChange={(val) =>
                  setSections((prev) => ({ ...prev, hero: val }))
                }
              />
            </div>

            {/* 2. Beneficios */}
            <div className="flex items-center justify-between pt-4">
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 mt-0.5">
                  <Truck size={18} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Barra de Beneficios y Garantías
                  </h4>
                  <p className="text-xs text-slate-500">
                    Muestra los 4 pilares de confianza: Envío gratis, compra segura, 30 días de cambios y soporte.
                  </p>
                </div>
              </div>
              <Switch
                checked={sections.beneficios}
                onCheckedChange={(val) =>
                  setSections((prev) => ({ ...prev, beneficios: val }))
                }
              />
            </div>

            {/* 3. Categorías */}
            <div className="flex items-center justify-between pt-4">
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-purple-50 text-purple-600 mt-0.5">
                  <ShoppingBag size={18} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Cuadrícula de Categorías Destacadas
                  </h4>
                  <p className="text-xs text-slate-500">
                    Tarjetas visuales con accesos rápidos a Ternos, Camisas, Pantalones, Polos y Accesorios.
                  </p>
                </div>
              </div>
              <Switch
                checked={sections.categorias}
                onCheckedChange={(val) =>
                  setSections((prev) => ({ ...prev, categorias: val }))
                }
              />
            </div>

            {/* 4. Mejores descuentos */}
            <div className="flex items-center justify-between pt-4">
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-rose-50 text-rose-600 mt-0.5">
                  <Percent size={18} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Mejores descuentos
                  </h4>
                  <p className="text-xs text-slate-500">
                    Prendas con descuento, de la mayor rebaja a la menor.
                  </p>
                </div>
              </div>
              <Switch
                checked={sections.descuentos}
                onCheckedChange={(val) =>
                  setSections((prev) => ({ ...prev, descuentos: val }))
                }
              />
            </div>

            {/* 5. Más vendidos */}
            <div className="flex items-center justify-between pt-4">
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-rose-50 text-rose-600 mt-0.5">
                  <Flame size={18} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Más vendidos
                  </h4>
                  <p className="text-xs text-slate-500">
                    Prendas con más unidades pedidas, sin contar pedidos cancelados.
                  </p>
                </div>
              </div>
              <Switch
                checked={sections.topVentas}
                onCheckedChange={(val) =>
                  setSections((prev) => ({ ...prev, topVentas: val }))
                }
              />
            </div>

            {/* 6. Nueva colección */}
            <div className="flex items-center justify-between pt-4">
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-rose-50 text-rose-600 mt-0.5">
                  <Flame size={18} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Nueva colección
                  </h4>
                  <p className="text-xs text-slate-500">
                    Galería con las pestañas Destacados y Nuevos.
                  </p>
                </div>
              </div>
              <Switch
                checked={sections.masVendidos}
                onCheckedChange={(val) =>
                  setSections((prev) => ({ ...prev, masVendidos: val }))
                }
              />
            </div>

            {/* Completa tu look */}
            <div className="flex items-center justify-between pt-4">
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-amber-50 text-amber-600 mt-0.5">
                  <ShoppingBag size={18} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Completa tu look
                  </h4>
                  <p className="text-xs text-slate-500">
                    Foto de un conjunto con sus prendas. Se edita en la pestaña Look y taller.
                  </p>
                </div>
              </div>
              <Switch
                checked={sections.look}
                onCheckedChange={(val) =>
                  setSections((prev) => ({ ...prev, look: val }))
                }
              />
            </div>

            {/* Hecho en nuestro taller */}
            <div className="flex items-center justify-between pt-4">
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-amber-50 text-amber-600 mt-0.5">
                  <Scissors size={18} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Hecho en nuestro taller
                  </h4>
                  <p className="text-xs text-slate-500">
                    Foto o video de tu confección. Se edita en la pestaña Look y taller.
                  </p>
                </div>
              </div>
              <Switch
                checked={sections.taller}
                onCheckedChange={(val) =>
                  setSections((prev) => ({ ...prev, taller: val }))
                }
              />
            </div>

            {/* Lo que dicen nuestros clientes */}
            <div className="flex items-center justify-between pt-4">
              <div className="flex items-start gap-3">
                <span className="p-2.5 rounded-xl bg-amber-50 text-amber-600 mt-0.5">
                  <Star size={18} />
                </span>
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Lo que dicen nuestros clientes
                  </h4>
                  <p className="text-xs text-slate-500">
                    Últimas reseñas de clientes que compraron. Aparece cuando hay al menos una.
                  </p>
                </div>
              </div>
              <Switch
                checked={sections.resenas}
                onCheckedChange={(val) =>
                  setSections((prev) => ({ ...prev, resenas: val }))
                }
              />
            </div>

            <div className="pt-6 flex justify-end">
              <Button
                onClick={handleSaveSections}
                disabled={savingSections}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs px-6 py-2.5 rounded-xl shadow-xs cursor-pointer"
              >
                {savingSections ? "Guardando..." : "Guardar Configuración de Secciones"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {/* ── MODAL: CREAR / EDITAR BANNER ──                                      */}
      {/* ═══════════════════════════════════════════════════════════════════════ */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-100 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {editingBanner ? "Editar Banner de Campaña" : "Crear Nuevo Banner"}
                </h3>
                <p className="text-xs text-slate-500">
                  Completa los datos del banner que se mostrará en el carrusel de la tienda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveBanner} className="space-y-4">
              {/* Imagen (URL o Subir archivo) */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-slate-700">
                  Imagen del Banner (Recomendado 1600x900 o 1920x1080)
                </Label>
                <div className="flex items-center gap-3">
                  <Input
                    placeholder="https://images.unsplash.com/... o enlace de imagen"
                    value={imagenUrl}
                    onChange={(e) => setImagenUrl(e.target.value)}
                    className="text-xs flex-1"
                  />
                  <label className="shrink-0 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors border border-slate-200">
                    <Upload size={14} />
                    Subir foto
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {imagenUrl && (
                  <div className="mt-2 aspect-[16/9] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-900 relative">
                    <img
                      src={imagenUrl}
                      alt="Vista previa"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2 px-2 py-1 rounded bg-black/70 text-white text-[10px] font-bold">
                      Vista Previa
                    </div>
                  </div>
                )}
              </div>

              {/* Tag / Insignia */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Insignia / Etiqueta superior
                  </Label>
                  <Input
                    placeholder="Ej. NUEVA COLECCIÓN 2026, OFERTAS"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Orden en el carrusel
                  </Label>
                  <Input
                    type="number"
                    min={1}
                    value={orden}
                    onChange={(e) => setOrden(parseInt(e.target.value) || 1)}
                    className="text-xs"
                  />
                </div>
              </div>

              {/* Título Principal */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Título Principal del Banner *
                </Label>
                <Input
                  placeholder="Ej. SASTRERÍA & TERNOS DE GALA"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  required
                  className="text-xs font-bold"
                />
              </div>

              {/* Subtítulo / Descripción */}
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700">
                  Subtítulo / Breve descripción
                </Label>
                <Textarea
                  placeholder="Presentamos nuestra nueva colección diseñada con los más altos estándares textiles..."
                  value={subtitulo}
                  onChange={(e) => setSubtitulo(e.target.value)}
                  rows={2}
                  className="text-xs resize-none"
                />
              </div>

              {/* Botón CTA y Enlace */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Texto del botón de compra
                  </Label>
                  <Input
                    placeholder="Ej. Ver colección, Explorar catálogo"
                    value={botonTexto}
                    onChange={(e) => setBotonTexto(e.target.value)}
                    className="text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700">
                    Enlace de destino (Link)
                  </Label>
                  <Input
                    placeholder="Ej. /catalog o /catalog?categoria=7"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    className="text-xs font-mono"
                  />
                </div>
              </div>

              {/* Switch Activo */}
              <div className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                <div>
                  <h4 className="text-xs font-bold text-slate-800">
                    Publicar de inmediato
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    El banner rotará en la pantalla principal de la tienda.
                  </p>
                </div>
                <Switch checked={activo} onCheckedChange={setActivo} />
              </div>

              {/* Botones de acción */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs rounded-xl cursor-pointer"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  disabled={savingBanner}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-5 rounded-xl cursor-pointer"
                >
                  {savingBanner
                    ? "Guardando..."
                    : editingBanner
                    ? "Actualizar Banner"
                    : "Crear Banner"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
