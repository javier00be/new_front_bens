import {
    LayoutDashboard,
    Users,
    ShoppingCart,
    PackageSearch,
    Settings,
    Package,
    ShoppingBag,
    ClipboardList,
    Truck,
    UserCircle,
    PackagePlus,
    Factory,
    BookOpen,
    TrendingUp,
    LayoutTemplate,
    Tag,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export const menuItems = [
    { path: "/admin",            icon: LayoutDashboard, label: "Dashboard",        group: null,          keywords: "inicio resumen panel" },
    // Catálogo
    { path: "/admin/products",   icon: Package,         label: "Productos",        group: "Catálogo",    keywords: "prendas articulos catalogo" },
    { path: "/admin/inventory",  icon: PackageSearch,   label: "Inventario",       group: "Catálogo",    keywords: "stock tallas colores kardex" },
    { path: "/admin/banners",    icon: LayoutTemplate,  label: "Banners & Inicio", group: "Catálogo",    keywords: "carrusel franjas anuncios beneficios portada" },
    // Ventas
    { path: "/admin/orders",     icon: ClipboardList,   label: "Pedidos",          group: "Ventas",      keywords: "ordenes clientes" },
    { path: "/admin/sales",      icon: TrendingUp,      label: "Ventas",           group: "Ventas",      keywords: "comprobantes boletas facturas" },
    { path: "/admin/logistics",  icon: Truck,           label: "Logística",        group: "Ventas",      keywords: "despacho envios entregas" },
    { path: "/admin/coupons",    icon: Tag,             label: "Cupones",          group: "Ventas",      keywords: "descuentos promociones codigos" },
    // Compras
    { path: "/admin/purchases",  icon: ShoppingBag,     label: "Compras",          group: "Compras",     keywords: "abastecimiento ordenes de compra" },
    { path: "/admin/suppliers",  icon: UserCircle,      label: "Proveedores",      group: "Compras",     keywords: "ruc abastecedores" },
    { path: "/admin/items",      icon: PackagePlus,     label: "Insumos",          group: "Compras",     keywords: "materia prima telas hilos" },
    // Producción
    { path: "/admin/production", icon: Factory,         label: "Producción",       group: "Fabricación", keywords: "fabricacion ordenes taller" },
    { path: "/admin/recipes",    icon: BookOpen,        label: "Recetas",          group: "Fabricación", keywords: "materiales lista de insumos" },
    // Personas
    { path: "/admin/customers",  icon: ShoppingCart,    label: "Clientes",         group: "Personas",    keywords: "compradores dni" },
    { path: "/admin/users",      icon: Users,           label: "Usuarios",         group: "Personas",    keywords: "accesos roles administradores vendedores" },
    // Config
    { path: "/admin/settings",   icon: Settings,        label: "Configuración",    group: "Sistema",     keywords: "categorias marcas tallas colores documentos" },
];

export type MenuItem = (typeof menuItems)[number];

export const isMenuItemActive = (pathname: string, path: string) =>
    pathname === path || (path !== "/admin" && pathname.startsWith(path));

/** Opciones del menú que el usuario actual puede ver. */
export const useVisibleMenu = () => {
    const { user } = useAuth();
    // La gestión de usuarios es solo para administradores (el backend también lo exige).
    return menuItems.filter((i) => i.path !== "/admin/users" || user?.rol === "ADMINISTRADOR");
};
