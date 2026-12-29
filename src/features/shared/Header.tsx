import { useLocation } from "react-router-dom";
import { Menu, Search } from "lucide-react";
import { menuItems, isMenuItemActive } from "./menu";
import { useSidebar } from "@/contexts/SidebarContext";

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

export const Header = ({ onOpenSearch }: { onOpenSearch: () => void }) => {
    const location = useLocation();
    const { toggleSidebar, toggleMobileSidebar } = useSidebar();

    // En escritorio el botón pliega el menú; en el celular lo abre como cajón.
    const handleToggleMenu = () => {
        if (window.matchMedia("(min-width: 1024px)").matches) toggleSidebar();
        else toggleMobileSidebar();
    };

    const current = [...menuItems].reverse().find((item) => isMenuItemActive(location.pathname, item.path));

    return (
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b bg-background/95 px-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 sm:px-5">
            <button
                type="button"
                onClick={handleToggleMenu}
                aria-label="Mostrar u ocultar el menú"
                className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
                <Menu className="h-[18px] w-[18px]" />
            </button>

            <div className="min-w-0 flex-1 leading-tight">
                {current?.group && <p className="hidden text-[11px] text-muted-foreground sm:block">{current.group}</p>}
                <h2 className="truncate text-[14px] font-semibold">{current?.label ?? "Panel de control"}</h2>
            </div>

            {/* Buscador: abre la paleta con Ctrl+K o ⌘K */}
            <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Buscar (Ctrl+K)"
                className="flex h-9 items-center gap-2 rounded-md border bg-muted/40 px-2.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted sm:w-64 sm:px-3"
            >
                <Search className="h-4 w-4 shrink-0" />
                <span className="hidden flex-1 truncate text-left sm:block">Buscar…</span>
                <kbd className="hidden shrink-0 items-center gap-0.5 whitespace-nowrap rounded border bg-background px-1.5 py-0.5 font-mono text-[10.5px] font-medium leading-none sm:inline-flex">
                    {isMac ? "⌘" : "Ctrl"} K
                </kbd>
            </button>
        </header>
    );
};
