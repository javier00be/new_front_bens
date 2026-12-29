import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Search, CornerDownLeft, Package, User, Plus, Store } from "lucide-react";
import { cn } from "@/lib/utils";
import { menuItems } from "./Sidebar";
import { useAuth } from "@/contexts/AuthContext";
import { getAllProducts } from "@/features/erp/products/services/products.service";
import { getCustomers } from "@/features/erp/customers/services/customers.service";
import type { Product } from "@/features/erp/products/types/Products.type";
import type { Customer } from "@/features/erp/customers/types/customers.type";
import { Skeleton } from "@/components/ui/skeleton";

type Result = {
    id: string;
    group: string;
    label: string;
    hint?: string;
    icon: React.ElementType;
    run: () => void;
};

/** Sin tildes y en minúsculas, para que "produccion" encuentre "Producción". */
const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const matches = (q: string, ...fields: (string | undefined | null)[]) => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const hay = norm(fields.filter(Boolean).join(" "));
    return words.every((w) => hay.includes(w));
};

// Se descargan una sola vez por visita, la primera vez que se abre el buscador.
let cache: { products: Product[]; customers: Customer[] } | null = null;

export const CommandPalette = ({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    // La gestión de usuarios es solo para administradores (el backend también lo exige).
    const menu = useMemo(() => menuItems.filter((m) => m.path !== "/admin/users" || user?.rol === "ADMINISTRADOR"), [user?.rol]);
    const [query, setQuery] = useState("");
    const [active, setActive] = useState(0);
    const [data, setData] = useState(cache);
    const [loading, setLoading] = useState(false);
    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;
        setQuery("");
        setActive(0);
        if (cache) return;
        setLoading(true);
        Promise.all([getAllProducts().catch(() => []), getCustomers().catch(() => [])])
            .then(([products, customers]) => {
                cache = { products, customers };
                setData(cache);
            })
            .finally(() => setLoading(false));
    }, [open]);

    const go = (fn: () => void) => () => {
        onOpenChange(false);
        fn();
    };

    const results = useMemo<Result[]>(() => {
        const q = query.trim();
        const pages: Result[] = menu
            .filter((m) => !q || matches(q, m.label, m.group ?? ""))
            .map((m) => ({ id: `p-${m.path}`, group: "Páginas", label: m.label, hint: m.group ?? undefined, icon: m.icon, run: go(() => navigate(m.path)) }));

        const actions: Result[] = [
            { id: "a-producto", group: "Acciones", label: "Nuevo producto", icon: Plus, run: go(() => navigate("/admin/products")) },
            { id: "a-banner", group: "Acciones", label: "Editar banners y contenido del inicio", icon: Plus, run: go(() => navigate("/admin/banners")) },
            { id: "a-tienda", group: "Acciones", label: "Ver la tienda", icon: Store, run: go(() => window.open("/", "_blank", "noopener")) },
        ].filter((a) => !q || matches(q, a.label));

        if (!q) return [...pages, ...actions];

        const products: Result[] = (data?.products ?? [])
            .filter((p) => matches(q, p.nombre, p.sku, p.categoria?.nombre, p.marca?.nombre))
            .slice(0, 6)
            .map((p) => ({
                id: `pr-${p.id}`,
                group: "Productos",
                label: p.nombre,
                hint: [p.sku, p.categoria?.nombre].filter(Boolean).join(" · ") || undefined,
                icon: Package,
                run: go(() => navigate("/admin/products", { state: { editProductId: p.id } })),
            }));

        const customers: Result[] = (data?.customers ?? [])
            .filter((c) => matches(q, c.nombre, c.apellido, c.documento, c.correo))
            .slice(0, 5)
            .map((c) => ({
                id: `cl-${c.id}`,
                group: "Clientes",
                label: `${c.nombre} ${c.apellido}`,
                hint: c.documento,
                icon: User,
                run: go(() => navigate(`/admin/customers?buscar=${encodeURIComponent(c.documento)}`)),
            }));

        return [...pages, ...products, ...customers, ...actions];
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [query, data, menu]);

    useEffect(() => setActive(0), [query]);

    useEffect(() => {
        listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
    }, [active]);

    const onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => Math.min(i + 1, results.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(i - 1, 0));
        } else if (e.key === "Enter") {
            e.preventDefault();
            results[active]?.run();
        }
    };

    let lastGroup = "";

    return (
        <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/40 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
                <DialogPrimitive.Content
                    onKeyDown={onKeyDown}
                    className="fixed left-1/2 top-[12vh] z-[60] w-[calc(100%-1.5rem)] max-w-[560px] -translate-x-1/2 overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
                >
                    <DialogPrimitive.Title className="sr-only">Buscar en el ERP</DialogPrimitive.Title>
                    <DialogPrimitive.Description className="sr-only">Busca páginas, productos y clientes. Usa las flechas y Enter.</DialogPrimitive.Description>

                    <div className="flex items-center gap-2.5 border-b px-3.5">
                        <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                        <input
                            autoFocus
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Busca una página, un producto o un cliente…"
                            aria-label="Buscar"
                            className="h-12 flex-1 bg-transparent text-[14px] outline-none placeholder:text-muted-foreground"
                        />
                        <kbd className="hidden shrink-0 whitespace-nowrap rounded border bg-muted px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground sm:inline-block">Esc</kbd>
                    </div>

                    <div ref={listRef} role="listbox" className="max-h-[min(60dvh,420px)] overflow-y-auto p-1.5">
                        {results.map((r, i) => {
                            const header = r.group !== lastGroup ? r.group : null;
                            lastGroup = r.group;
                            const Icon = r.icon;
                            return (
                                <div key={r.id}>
                                    {header && <p className="px-2.5 pb-1 pt-2.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">{header}</p>}
                                    <button
                                        type="button"
                                        role="option"
                                        aria-selected={i === active}
                                        data-index={i}
                                        onMouseMove={() => setActive(i)}
                                        onClick={r.run}
                                        className={cn(
                                            "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13.5px]",
                                            i === active ? "bg-neutral-900 text-white" : "text-foreground",
                                        )}
                                    >
                                        <Icon className={cn("h-4 w-4 shrink-0", i === active ? "text-white/80" : "text-muted-foreground")} />
                                        <span className="min-w-0 flex-1 truncate">{r.label}</span>
                                        {r.hint && <span className={cn("shrink-0 truncate text-[12px]", i === active ? "text-white/60" : "text-muted-foreground")}>{r.hint}</span>}
                                        {i === active && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-white/70" />}
                                    </button>
                                </div>
                            );
                        })}

                        {loading && query.trim() && (
                            <div className="space-y-2 px-2.5 py-2.5" aria-hidden="true">
                                <Skeleton className="h-4 w-2/3" />
                                <Skeleton className="h-4 w-1/2" />
                            </div>
                        )}

                        {!loading && results.length === 0 && (
                            <p className="px-3 py-10 text-center text-[13px] text-muted-foreground">
                                No encontré nada para “{query}”.
                            </p>
                        )}
                    </div>

                    <div className="flex items-center gap-4 border-t bg-muted/40 px-3.5 py-2 text-[11.5px] text-muted-foreground">
                        <span className="flex items-center gap-1"><kbd className="rounded border bg-background px-1 font-mono">↑</kbd><kbd className="rounded border bg-background px-1 font-mono">↓</kbd> moverse</span>
                        <span className="flex items-center gap-1"><kbd className="rounded border bg-background px-1 font-mono">Enter</kbd> abrir</span>
                    </div>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
};
