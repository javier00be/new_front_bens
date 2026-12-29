import { Suspense, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/features/shared/Sidebar";
import { Header } from "@/features/shared/Header";
import { CommandPalette } from "@/features/shared/CommandPalette";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { PageSkeleton } from "@/components/ui/skeleton";

export const ERPLayout = () => {
    const location = useLocation();
    const [searchOpen, setSearchOpen] = useState(false);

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

    return (
        <SidebarProvider>
            <div className="erp-app flex h-dvh overflow-hidden bg-neutral-50 text-foreground">
                <Sidebar />

                <div className="flex min-w-0 flex-1 flex-col">
                    <Header onOpenSearch={() => setSearchOpen(true)} />

                    <main className="flex-1 overflow-auto px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
                        <div className="mx-auto w-full max-w-[1400px]">
                            <Suspense fallback={<PageSkeleton />}>
                                {/* La clave vuelve a montar la pantalla al buscar, aunque ya estés en ella */}
                                <Outlet key={location.key} />
                            </Suspense>
                        </div>
                    </main>
                </div>
            </div>

            <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
        </SidebarProvider>
    );
};
