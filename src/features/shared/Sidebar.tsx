import { Link, useLocation, useNavigate } from "react-router-dom";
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
    Menu,
    LogOut,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/contexts/SidebarContext";

export const menuItems = [
    { path: "/admin",            icon: LayoutDashboard, label: "Dashboard",   group: null       },
    // Catálogo
    { path: "/admin/products",   icon: Package,         label: "Productos",   group: "Catálogo" },
    { path: "/admin/inventory",  icon: PackageSearch,   label: "Inventario",  group: "Catálogo" },
    { path: "/admin/banners",    icon: LayoutTemplate,  label: "Banners e inicio", group: "Catálogo" },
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
    { path: "/admin/production", icon: Factory,         label: "Producción",  group: "Fabricación" },
    { path: "/admin/recipes",    icon: BookOpen,        label: "Recetas",     group: "Fabricación" },
    // Personas
    { path: "/admin/customers",  icon: ShoppingCart,    label: "Clientes",    group: "Personas" },
    { path: "/admin/users",      icon: Users,           label: "Usuarios",    group: "Personas" },
    // Config
    { path: "/admin/settings",   icon: Settings,        label: "Configuración",     group: "Sistema"  },
];

export const Sidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { isCollapsed, toggleSidebar, isMobileOpen, closeMobileSidebar } = useSidebar();

    const { user, logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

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
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex rounded-md items-center transition-colors ${
                        isCollapsed ? "lg:justify-center lg:px-0 lg:py-2.5 px-3 py-2" : "px-3 py-2"
                    } ${
                        isActive
                            ? "bg-indigo-50 text-indigo-700 font-medium before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:rounded-l-md before:bg-indigo-600"
                            : "text-slate-600 hover:bg-slate-50 hover:text-indigo-700"
                    }`}
                >
                    <Icon className={`w-5 h-5 shrink-0 ${isCollapsed ? "lg:mr-0 mr-3" : "mr-3"}`} />
                    <span
                        className={`whitespace-nowrap overflow-hidden text-sm ${
                            isCollapsed ? "lg:hidden" : ""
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
                } bg-white text-black flex flex-col transition-[width,transform] duration-200 border-r border-slate-200 shrink-0 lg:static lg:z-auto ${
                    isMobileOpen ? "translate-x-0" : "-translate-x-full"
                } lg:translate-x-0`}
            >
                {/* Marca y botón de plegar */}
                <div className={`h-16 shrink-0 flex items-center justify-between px-4 ${isCollapsed ? "lg:justify-center" : ""}`}>
                    <span className={`text-lg font-bold tracking-tight text-slate-900 ${isCollapsed ? "lg:hidden" : ""}`}>Bens ERP</span>
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        aria-label={isCollapsed ? "Expandir menú" : "Plegar menú"}
                        aria-expanded={!isCollapsed}
                        className="hidden lg:flex w-9 h-9 rounded-md items-center justify-center text-slate-700 hover:bg-slate-50"
                    >
                        <Menu className="w-5 h-5" />
                    </button>
                    <button
                        type="button"
                        onClick={closeMobileSidebar}
                        aria-label="Cerrar menú"
                        className="lg:hidden w-9 h-9 rounded-md flex items-center justify-center text-slate-600 hover:bg-slate-50"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <nav className="flex-1 pb-4 overflow-y-auto overflow-x-hidden [scrollbar-width:thin]">
                    {/* Dashboard (top, no group) */}
                    {groups["__top__"] && (
                        <ul className={`${isCollapsed ? "lg:px-2 px-4" : "px-4"} mb-1`}>
                            {groups["__top__"].map(renderItem)}
                        </ul>
                    )}

                    {/* Grupos con separador */}
                    {Object.entries(groups)
                        .filter(([key]) => key !== "__top__")
                        .map(([group, items]) => (
                            <div key={group} className="mt-1">
                                <p
                                    className={`px-4 pt-3 pb-1 text-xs font-medium text-slate-500 ${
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

                <div className={`shrink-0 border-t py-3 ${isCollapsed ? "lg:px-2 px-4" : "px-4"}`}>
                    <button
                        type="button"
                        onClick={handleLogout}
                        title={isCollapsed ? "Cerrar sesión" : undefined}
                        aria-label="Cerrar sesión"
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-[#c2410c] hover:bg-orange-50 transition-colors ${isCollapsed ? "lg:justify-center lg:px-0" : ""}`}
                    >
                        <LogOut className="w-5 h-5 shrink-0" />
                        <span className={isCollapsed ? "lg:hidden" : ""}>Cerrar sesión</span>
                    </button>
                </div>
            </aside>
        </>
    );
};
