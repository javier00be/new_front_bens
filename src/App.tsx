import { AppRouter } from './routes';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import 'sileo/styles.css';
import './index.css';

// Las notificaciones usan una librería de animaciones pesada: se cargan aparte,
// después de mostrar la página, para que la tienda abra más rápido.
const Toaster = lazy(() => import('sileo').then((m) => ({ default: m.Toaster })));

function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <CartProvider>
          <Suspense fallback={null}>
            <Toaster position="top-center" options={{
            fill: "#171717",
            roundness: 16,
            styles: {
              title: "text-white!",
              description: "text-white/75!",
              badge: "bg-white/10!",
              button: "bg-white/10! hover:bg-white/15!",
            },
            }} />
          </Suspense>
          <AppRouter />
        </CartProvider>
      </FavoritesProvider>
    </AuthProvider>
  );
}

export default App;
