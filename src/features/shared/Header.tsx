import { Menu, Search } from "lucide-react";
import { useSidebar } from "@/contexts/SidebarContext";
import { useAuth } from "@/contexts/AuthContext";

const ROL_LABEL: Record<string, string> = {
    ADMINISTRADOR: "Administrador",
    VENDEDOR: "Vendedor",
    CLIENTE: "Cliente",
};

const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

export const Header = ({ onOpenSearch }: { onOpenSearch: () => void }) => {
    const { toggleMobileSidebar } = useSidebar();
    const { user } = useAuth();

    return (
        <header className="shrink-0 flex items-center gap-4 px-4 sm:px-6 lg:px-8 pt-4 relative z-10">
            <button
                type="button"
                onClick={toggleMobileSidebar}
                aria-label="Abrir menú"
                className="lg:hidden w-10 h-10 shrink-0 rounded-md border bg-white flex items-center justify-center text-slate-700"
            >
                <Menu className="w-5 h-5" />
            </button>

            {/* Buscador: abre la paleta con Ctrl+K o ⌘K */}
            <button
                type="button"
                onClick={onOpenSearch}
                aria-label="Buscar (Ctrl+K)"
                className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-md border bg-white px-3 text-sm text-muted-foreground transition-colors hover:border-neutral-400 sm:max-w-md"
            >
                <Search className="h-4 w-4 shrink-0" />
                <span className="flex-1 truncate text-left">Buscar páginas, productos o clientes…</span>
                <kbd className="hidden shrink-0 items-center whitespace-nowrap rounded border bg-muted px-1.5 py-0.5 font-mono text-[11px] font-medium leading-none sm:inline-flex">
                    {isMac ? "⌘" : "Ctrl"} K
                </kbd>
            </button>
            <div className="hidden flex-1 sm:block" />

            <div className="flex items-center gap-3 shrink-0 sm:border-l sm:pl-4">
                <div className="w-9 h-9 rounded-full bg-neutral-900 flex items-center justify-center text-white font-semibold text-sm select-none">
                    {user?.correo?.charAt(0).toUpperCase() ?? "U"}
                </div>
                <div className="hidden md:block">
                    <p className="text-sm font-medium text-slate-800 leading-none">{user?.correo ?? "—"}</p>
                    <p className="text-xs text-slate-500 mt-1">{ROL_LABEL[user?.rol ?? ""] ?? "—"}</p>
                </div>
            </div>
        </header>
    );
};
