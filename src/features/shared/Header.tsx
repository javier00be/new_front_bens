import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Menu, Search } from "lucide-react";
import { menuItems } from "./Sidebar";
import { useSidebar } from "@/contexts/SidebarContext";
import { useAuth } from "@/contexts/AuthContext";

const ROL_LABEL: Record<string, string> = {
    ADMINISTRADOR: "Administrador",
    VENDEDOR: "Vendedor",
    CLIENTE: "Cliente",
};

const sinTildes = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Buscador de pantallas del ERP (Ctrl+K). */
const BuscadorPantallas = ({ esAdmin }: { esAdmin: boolean }) => {
    const navigate = useNavigate();
    const inputRef = useRef<HTMLInputElement>(null);
    const [texto, setTexto] = useState("");
    const [abierto, setAbierto] = useState(false);
    const [activo, setActivo] = useState(0);

    useEffect(() => {
        const alPulsar = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };
        window.addEventListener("keydown", alPulsar);
        return () => window.removeEventListener("keydown", alPulsar);
    }, []);

    const resultados = menuItems.filter(
        (i) => (esAdmin || i.path !== "/admin/users") && sinTildes(`${i.label} ${i.group ?? ""}`).includes(sinTildes(texto.trim()))
    );

    const ir = (path: string) => {
        navigate(path);
        setTexto("");
        setAbierto(false);
        inputRef.current?.blur();
    };

    const alTeclear = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            const paso = e.key === "ArrowDown" ? 1 : -1;
            if (resultados.length) setActivo((a) => (a + paso + resultados.length) % resultados.length);
        } else if (e.key === "Enter" && resultados[activo]) {
            ir(resultados[activo].path);
        } else if (e.key === "Escape") {
            inputRef.current?.blur();
        }
    };

    return (
        <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 pointer-events-none" />
            <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-label="Buscar pantalla"
                aria-expanded={abierto}
                aria-controls="buscador-resultados"
                aria-activedescendant={abierto && resultados[activo] ? `buscador-${activo}` : undefined}
                autoComplete="off"
                placeholder="Buscar pantalla (Ctrl+K)"
                value={texto}
                onChange={(e) => { setTexto(e.target.value); setActivo(0); setAbierto(true); }}
                onFocus={() => { setActivo(0); setAbierto(true); }}
                onBlur={() => setAbierto(false)}
                onKeyDown={alTeclear}
                className="w-full h-10 pl-9 pr-3 rounded-md border bg-white text-sm placeholder:text-slate-500 outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
            />
            {abierto && (
                <ul
                    id="buscador-resultados"
                    role="listbox"
                    className="absolute top-full inset-x-0 mt-1 max-h-72 overflow-y-auto rounded-md border bg-white shadow-lg p-1 z-20"
                >
                    {resultados.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">Ninguna pantalla coincide.</li>}
                    {resultados.map(({ path, label, group, icon: Icon }, i) => (
                        <li
                            key={path}
                            id={`buscador-${i}`}
                            role="option"
                            aria-selected={i === activo}
                            // mousedown, para actuar antes de que el campo pierda el foco
                            onMouseDown={(e) => { e.preventDefault(); ir(path); }}
                            onMouseEnter={() => setActivo(i)}
                            className={`flex items-center gap-3 px-3 py-2 rounded text-sm cursor-pointer ${i === activo ? "bg-indigo-50 text-indigo-700" : "text-slate-700"}`}
                        >
                            <Icon className="w-4 h-4 shrink-0" />
                            {label}
                            {group && <span className="ml-auto text-xs text-slate-500">{group}</span>}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export const Header = () => {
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

            <BuscadorPantallas esAdmin={user?.rol === "ADMINISTRADOR"} />

            <div className="flex items-center gap-3 shrink-0 sm:border-l sm:pl-4">
                <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-semibold text-sm select-none">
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
