import { Suspense } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "@/features/shared/Sidebar";
import { Header } from "@/features/shared/Header";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { PageLoader } from "@/components/shared/PageLoader";

export const ERPLayout = () => {
    return (
        <SidebarProvider>
            <div className="h-screen flex bg-gray-100 overflow-hidden">
                {/* Sidebar */}
                <Sidebar />

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col min-w-0">
                    {/* Top Header */}
                    <Header />

                    {/* Page Content */}
                    <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-auto">
                        <Suspense fallback={<PageLoader />}>
                <Outlet />
            </Suspense>
                    </main>
                </div>
            </div>
        </SidebarProvider>
    );
};

