import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider, Navigate, Outlet, ScrollRestoration } from "react-router-dom";
import { PageLoader } from "@/components/shared/PageLoader";
import { SkeletonAcceso } from "@/components/store/Skeletons";
import { StoreLayout } from "../layouts/StoreLayout";
import { ProtectedRoute } from "@/components/shared/ProtectedRoute";

const ERPLayout = lazy(() => import("../layouts/ERPLayout").then((m) => ({ default: m.ERPLayout })));
// Cada pantalla se descarga solo cuando se visita: la tienda no carga el ERP.
const InventoryDashboard = lazy(() => import("@/features/erp/inventory/components/InventoryDashboard").then((m) => ({ default: m.InventoryDashboard })));
const SalesDashboard = lazy(() => import("@/features/erp/sales/components/SalesDashboard").then((m) => ({ default: m.SalesDashboard })));
const UsersDashboard = lazy(() => import("@/features/erp/users/components/UsersDashboard").then((m) => ({ default: m.UsersDashboard })));
const ProductsDashboard = lazy(() => import("@/features/erp/products/components/ProductsDashboard").then((m) => ({ default: m.ProductsDashboard })));
const OrdersDashboard = lazy(() => import("@/features/erp/orders/components/OrdersDashboard").then((m) => ({ default: m.OrdersDashboard })));
const CustomersDashboard = lazy(() => import("@/features/erp/customers/components/CustomersDashboard").then((m) => ({ default: m.CustomersDashboard })));
const SuppliersDashboard = lazy(() => import("@/features/erp/suppliers/components/SuppliersDashboard").then((m) => ({ default: m.SuppliersDashboard })));
const ItemsDashboard = lazy(() => import("@/features/erp/items/components/ItemsDashboard").then((m) => ({ default: m.ItemsDashboard })));
const PurchasesDashboard = lazy(() => import("@/features/erp/purchases/components/PurchasesDashboard").then((m) => ({ default: m.PurchasesDashboard })));
const ProductionDashboard = lazy(() => import("@/features/erp/production/components/ProductionDashboard").then((m) => ({ default: m.ProductionDashboard })));
const RecipesDashboard = lazy(() => import("@/features/erp/recipes/components/RecipesDashboard").then((m) => ({ default: m.RecipesDashboard })));
const LogisticsDashboard = lazy(() => import("@/features/erp/logistics/components/LogisticsDashboard").then((m) => ({ default: m.LogisticsDashboard })));
const ERPDashboard = lazy(() => import("@/features/erp/dashboard/components/ERPDashboard").then((m) => ({ default: m.ERPDashboard })));
const SettingsDashboard = lazy(() => import("@/features/erp/settings/components/SettingsDashboard").then((m) => ({ default: m.SettingsDashboard })));
const CouponsDashboard = lazy(() => import("@/features/erp/coupons/components/CouponsDashboard").then((m) => ({ default: m.CouponsDashboard })));
const BannersDashboard = lazy(() => import("@/features/erp/banners/components/BannersDashboard").then((m) => ({ default: m.BannersDashboard })));
const LoginForm = lazy(() => import("@/features/auth/components/LoginForm").then((m) => ({ default: m.LoginForm })));
const RegisterForm = lazy(() => import("@/features/auth/components/RegisterForm").then((m) => ({ default: m.RegisterForm })));
const HomePage = lazy(() => import("@/pages/ecommerce/HomePage").then((m) => ({ default: m.HomePage })));
const CatalogPage = lazy(() => import("@/pages/ecommerce/CatalogPage").then((m) => ({ default: m.CatalogPage })));
const ProductPage = lazy(() => import("@/pages/ecommerce/ProductPage").then((m) => ({ default: m.ProductPage })));
const CheckoutPage = lazy(() => import("@/pages/ecommerce/CheckoutPage").then((m) => ({ default: m.CheckoutPage })));
const FavoritesPage = lazy(() => import("@/pages/ecommerce/FavoritesPage").then((m) => ({ default: m.FavoritesPage })));
const ProfilePage = lazy(() => import("@/pages/ecommerce/ProfilePage").then((m) => ({ default: m.ProfilePage })));

// Cada página nueva empieza arriba; al volver atrás, recupera donde estabas.
const Raiz = () => (
    <>
        <ScrollRestoration />
        <Outlet />
    </>
);

const router = createBrowserRouter([{ element: <Raiz />, children: [
    // ─── Rutas Públicas — Ecommerce ───────────────────────────────────────────
    {
        path: "/",
        element: <StoreLayout />,
        children: [
            { index: true,           element: <HomePage /> },
            { path: "catalog",       element: <CatalogPage /> },
            { path: "product/:id",   element: <ProductPage /> },
            { path: "checkout",      element: <CheckoutPage /> },
            { path: "favorites",     element: <FavoritesPage /> },
            { path: "favoritos",     element: <FavoritesPage /> },
            { path: "profile",       element: <ProfilePage /> },
            { path: "perfil",        element: <ProfilePage /> },
        ],
    },

    // ─── Auth ─────────────────────────────────────────────────────────────────
    { path: "/login",    element: <Suspense fallback={<SkeletonAcceso />}><LoginForm /></Suspense> },
    { path: "/register", element: <Suspense fallback={<SkeletonAcceso />}><RegisterForm /></Suspense> },

    // ─── Rutas Privadas — ERP ─────────────────────────────────────────────────
    {
        path: "/admin",
        element: <ProtectedRoute />,
        children: [
            {
                element: <ERPLayout />,
                children: [
                    { index: true, element: <ERPDashboard /> },

                    // Usuarios
                    { element: <ProtectedRoute soloAdmin />, children: [{ path: "users", element: <UsersDashboard /> }] },

                    // Catálogo
                    { path: "products",  element: <ProductsDashboard /> },
                    { path: "inventory", element: <InventoryDashboard /> },
                    { path: "banners",   element: <BannersDashboard /> },

                    // Clientes y Proveedores
                    { path: "customers", element: <CustomersDashboard /> },
                    { path: "suppliers", element: <SuppliersDashboard /> },

                    // Ventas
                    { path: "orders",  element: <OrdersDashboard /> },
                    { path: "sales",   element: <SalesDashboard /> },
                    { path: "logistics", element: <LogisticsDashboard /> },
                    { path: "coupons", element: <CouponsDashboard /> },

                    // Compras y Materias Primas
                    { path: "purchases", element: <PurchasesDashboard /> },
                    { path: "items",     element: <ItemsDashboard /> },

                    // Fabricación
                    { path: "production", element: <ProductionDashboard /> },
                    { path: "recipes",    element: <RecipesDashboard /> },

                    // Config
                    { path: "settings", element: <SettingsDashboard /> },
                ],
            },
        ],
    },

    { path: "*", element: <Navigate to="/" replace /> },
]}]);

export const AppRouter = () => (
    <Suspense fallback={<PageLoader />}>
        <RouterProvider router={router} />
    </Suspense>
);
