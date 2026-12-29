import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, LogOut, Store } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSidebar } from "@/contexts/SidebarContext";
import { cn } from "@/lib/utils";
import { isMenuItemActive, useVisibleMenu, type MenuItem } from "./menu";

const ROL_LABEL: Record<string, string> = {
    ADMINISTRADOR: "Administrador",
    VENDEDOR: "Vendedor",
    CLIENTE: "Cliente",
};

export const Sidebar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { isCollapsed, toggleSidebar, isMobileOpen, closeMobileSidebar } = useSidebar();
    const { user, logout } = useAuth();
    const visibles = useVisibleMenu();

    const groups = visibles.reduce<Record<string, MenuItem[]>>((acc, item) => {
        const g = item.group ?? "__top__";
        (acc[g] ??= []).push(item);
        return acc;
    }, {});

    const initials = (user?.correo ?? "U").charAt(0).toUpperCase();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <>
            {/* Fondo detrás del menú en el celular */}
            {isMobileOpen && (
                <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden" onClick={closeMobileSidebar} />
            )}

            <aside
                className={cn(
                    "fixed inset-y-0 left-0 z-50 flex w-[240px] shrink-0 flex-col overflow-hidden bg-sidebar text-sidebar-foreground",
                    "transition-[width,transform] duration-200 ease-in-out",
                    isMobileOpen ? "translate-x-0" : "-translate-x-full",
                    "lg:static lg:z-auto lg:translate-x-0",
                    isCollapsed ? "lg:w-[64px]" : "lg:w-[240px]",
                )}
            >
                {/* Marca y botón para plegar */}
                <div className={cn("flex h-14 shrink-0 items-center gap-2.5 px-3", isCollapsed && "lg:justify-center lg:px-2")}>
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-white text-[13px] font-bold text-neutral-950">
                        B
                    </div>
                    <div className={cn("min-w-0 flex-1 leading-tight", isCollapsed && "lg:hidden")}>
                        <div className="whitespace-nowrap text-sm font-semibold tracking-tight">Bens ERP</div>
                        <div className="whitespace-nowrap text-[11px] text-white/55">Tienda y fábrica</div>
                    </div>
                    <button
                        type="button"
                        onClick={() => (window.matchMedia("(min-width: 1024px)").matches ? toggleSidebar() : closeMobileSidebar())}
                        title="Plegar menú"
                        aria-label="Plegar menú"
                        className={cn(
                            "rounded-md p-1 text-white/45 transition-colors hover:bg-white/10 hover:text-white",
                            isCollapsed && "lg:hidden",
                        )}
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                </div>

                {isCollapsed && (
                    <button
                        type="button"
                        onClick={toggleSidebar}
                        title="Expandir menú"
                        aria-label="Expandir menú"
                        className="mx-auto mb-1 hidden rounded-md p-1 text-white/45 transition-colors hover:bg-white/10 hover:text-white lg:block"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                )}

                <nav className="flex-1 overflow-y-auto overflow-x-hidden pb-3 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/20">
                    {Object.entries(groups).map(([group, items]) => (
                        <div key={group}>
                            {group !== "__top__" && (
                                <>
                                    {isCollapsed && <div className="mx-3 my-2 hidden border-t border-white/10 lg:block" />}
                                    <p className={cn("px-4 pb-1 pt-3 text-[10.5px] font-semibold uppercase tracking-wider text-white/45", isCollapsed && "lg:hidden")}>
                                        {group}
                                    </p>
                                </>
                            )}
                            <ul className={cn("space-y-0.5 px-2", group === "__top__" && "pt-1")}>
                                {items.map((item) => {
                                    const Icon = item.icon;
                                    const active = isMenuItemActive(location.pathname, item.path);
                                    return (
                                        <li key={item.path}>
                                            <Link
                                                to={item.path}
                                                onClick={closeMobileSidebar}
                                                title={isCollapsed ? item.label : undefined}
                                                aria-current={active ? "page" : undefined}
                                                className={cn(
                                                    "flex items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[13.5px] font-medium transition-colors",
                                                    isCollapsed && "lg:justify-center lg:px-0 lg:py-2",
                                                    active ? "bg-white/15 text-white" : "text-white/65 hover:bg-white/10 hover:text-white",
                                                )}
                                            >
                                                <Icon className="h-4 w-4 shrink-0" />
                                                <span className={cn("flex-1 whitespace-nowrap", isCollapsed && "lg:hidden")}>{item.label}</span>
                                            </Link>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    ))}
                </nav>

                {/* Ir a la tienda y cuenta */}
                <div className="shrink-0 space-y-1 border-t border-white/10 p-2">
                    <a
                        href="/"
                        target="_blank"
                        rel="noreferrer"
                        title={isCollapsed ? "Ver tienda" : undefined}
                        className={cn(
                            "flex items-center gap-2.5 rounded-md px-2.5 py-[7px] text-[13px] font-medium text-white/65 transition-colors hover:bg-white/10 hover:text-white",
                            isCollapsed && "lg:justify-center lg:px-0",
                        )}
                    >
                        <Store className="h-4 w-4 shrink-0" />
                        <span className={cn(isCollapsed && "lg:hidden")}>Ver tienda</span>
                    </a>
                    <div className={cn("flex items-center gap-2.5 rounded-md px-2 py-1.5", isCollapsed && "lg:justify-center lg:px-0")}>
                        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 text-xs font-semibold">{initials}</div>
                        <div className={cn("min-w-0 flex-1 leading-tight", isCollapsed && "lg:hidden")}>
                            <div className="truncate text-[12.5px] font-medium">{user?.correo ?? "—"}</div>
                            <div className="text-[11px] text-white/50">{ROL_LABEL[user?.rol ?? ""] ?? "—"}</div>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Cerrar sesión"
                            aria-label="Cerrar sesión"
                            className={cn("rounded-md p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white", isCollapsed && "lg:hidden")}
                        >
                            <LogOut className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};
