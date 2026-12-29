import { Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/features/shared/Sidebar";
import { Header } from "@/features/shared/Header";
import { CommandPalette } from "@/features/shared/CommandPalette";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { PageLoader } from "@/components/shared/PageLoader";

export const ERPLayout = () => {
    const location = useLocation();
    const [searchOpen, setSearchOpen] = useState(false);
    const mainRef = useRef<HTMLElement>(null);

    // En el ERP desplaza el contenido, no la ventana: cada pantalla nueva empieza arriba.
    useLayoutEffect(() => {
        mainRef.current?.scrollTo(0, 0);
    }, [location.key]);

    // Ctrl+K en Windows y Linux, ⌘K en Mac, desde cualquier pantalla del ERP.
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setSearchOpen((o) => !o);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    // En <body> y no en este div, porque los diálogos y menús se montan fuera de él
    useLayoutEffect(() => {
        document.body.classList.add("erp");
        return () => document.body.classList.remove("erp");
    }, []);

    return (
        <SidebarProvider>
            <div className="h-dvh flex bg-background overflow-hidden">
                {/* Sidebar */}
                <Sidebar />

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Top Header */}
                    <Header onOpenSearch={() => setSearchOpen(true)} />

                    {/* Page Content */}
                    <main ref={mainRef} className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
                        <Suspense fallback={<PageLoader />}>
                            {/* La clave vuelve a montar la pantalla al buscar, aunque ya estés en ella */}
                            <Outlet key={location.key} />
                        </Suspense>
                    </main>
                </div>
            </div>

            <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
        </SidebarProvider>
    );
};

