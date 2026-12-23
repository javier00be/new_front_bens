import { Link, useLocation } from "react-router-dom";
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
    X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/contexts/SidebarContext";

export const menuItems = [
    { path: "/admin",            icon: LayoutDashboard, label: "Dashboard",   group: null       },
    // Catálogo
    { path: "/admin/products",   icon: Package,         label: "Productos",   group: "Catálogo" },
    { path: "/admin/inventory",  icon: PackageSearch,   label: "Inventario",  group: "Catálogo" },
    { path: "/admin/banners",    icon: LayoutTemplate,  label: "Banners & Inicio", group: "Catálogo" },
    // Ventas
    { path: "/admin/orders",     icon: ClipboardList,   label: "Pedidos",     group: "Ventas"   },
    { path: "/admin/sales",      icon: TrendingUp,      label: "Ventas",      group: "Ventas"   },
    { path: "/admin/logistics",  icon: Truck,           label: "Logística",   group: "Ventas"   },
    { path: "/admin/coupons",    icon: Tag,             label: "Cupones",     group: "Ventas"   },
    // Compras
    { path: "/admin/purchases",  icon: ShoppingBag,     label: "Compras",     group: "Compras"  },
    { path: "/admin/suppliers",  icon: UserCircle,      label: "Proveedores", group: "Compras"  },
    { path: "/admin/items",      icon: PackagePlus,     label: "Insumos",     group: "Compras"  },
    // Producción
    { path: "/admin/production", icon: Factory,         label: "Producción",  group: "Fabrica." },
    { path: "/admin/recipes",    icon: BookOpen,        label: "Recetas",     group: "Fabrica." },
    // Personas
    { path: "/admin/customers",  icon: ShoppingCart,    label: "Clientes",    group: "Personas" },
    { path: "/admin/users",      icon: Users,           label: "Usuarios",    group: "Personas" },
    // Config
    { path: "/admin/settings",   icon: Settings,        label: "Config.",     group: "Sistema"  },
];

export const Sidebar = () => {
    const location = useLocation();
    const { isCollapsed, isMobileOpen, closeMobileSidebar } = useSidebar();

    const { user } = useAuth();

    // La gestión de usuarios es solo para administradores (el backend también lo exige).
    const visibles = menuItems.filter((i) => i.path !== "/admin/users" || user?.rol === "ADMINISTRADOR");
    const groups = visibles.reduce<Record<string, typeof menuItems>>((acc, item) => {
        const g = item.group ?? "__top__";
        if (!acc[g]) acc[g] = [];
        acc[g].push(item);
        return acc;
    }, {});

    const renderItem = (item: typeof menuItems[0]) => {
        const Icon = item.icon;
        const isActive =
            location.pathname === item.path ||
            (location.pathname.startsWith(item.path) && item.path !== "/admin");

        return (
            <li key={item.path}>
                <Link
                    to={item.path}
                    onClick={closeMobileSidebar}
                    title={isCollapsed ? item.label : ""}
                    className={`flex rounded-xl items-center transition-all duration-200 ${
                        isCollapsed ? "lg:justify-center lg:px-0 lg:py-3 px-4 py-2.5" : "px-4 py-2.5"
                    } ${
                        isActive
                            ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                            : "text-slate-600 hover:bg-slate-100 hover:text-indigo-600"
                    }`}
                >
                    <Icon className={`w-5 h-5 shrink-0 ${isCollapsed ? "lg:mr-0 mr-3" : "mr-3"}`} />
                    <span
                        className={`transition-all duration-300 origin-left text-sm ${
                            isCollapsed ? "lg:w-0 lg:scale-0 lg:opacity-0 w-auto scale-100 opacity-100" : "w-auto scale-100 opacity-100"
                        }`}
                    >
                        {item.label}
                    </span>
                </Link>
            </li>
        );
    };

    return (
        <>
            {/* Overlay oscuro detrás del drawer en móvil */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                    onClick={closeMobileSidebar}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 w-64 ${
                    isCollapsed ? "lg:w-20" : "lg:w-64"
                } bg-white text-black flex flex-col transition-all duration-300 ease-in-out border-r border-slate-200 shrink-0 lg:static lg:z-auto ${
                    isMobileOpen ? "translate-x-0" : "-translate-x-full"
                } lg:translate-x-0`}
            >
                {/* Logo */}
                <div className="h-16 flex items-center justify-between lg:justify-center overflow-hidden whitespace-nowrap px-4 border-b border-slate-100">
                    {isCollapsed ? (
                        <>
                            <span className="lg:hidden text-xl font-bold tracking-wider text-slate-800">Bens ERP</span>
                            <span className="hidden lg:inline font-bold text-indigo-600 text-lg">ERP</span>
                        </>
                    ) : (
                        <span className="text-xl font-bold tracking-wider text-slate-800">Bens ERP</span>
                    )}
                    <button
                        type="button"
                        onClick={closeMobileSidebar}
                        className="lg:hidden w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <nav className="flex-1 py-4 overflow-y-auto overflow-x-hidden">
                    {/* Dashboard (top, no group) */}
                    {groups["__top__"] && (
                        <ul className={`${isCollapsed ? "lg:px-2 px-4" : "px-4"} mb-2`}>
                            {groups["__top__"].map(renderItem)}
                        </ul>
                    )}

                    {/* Grupos con separador */}
                    {Object.entries(groups)
                        .filter(([key]) => key !== "__top__")
                        .map(([group, items]) => (
                            <div key={group} className="mt-1">
                                <p
                                    className={`px-4 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-400 ${
                                        isCollapsed ? "lg:hidden" : ""
                                    }`}
                                >
                                    {group}
                                </p>
                                {isCollapsed && <div className="hidden lg:block mx-3 border-t border-slate-100 my-2" />}
                                <ul className={`${isCollapsed ? "lg:px-2 px-4" : "px-4"} space-y-0.5`}>
                                    {items.map(renderItem)}
                                </ul>
                            </div>
                        ))}
                </nav>
            </aside>
        </>
    );
};
