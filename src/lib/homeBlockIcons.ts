import { Clock, CreditCard, Gift, Heart, Package, Phone, RefreshCw, Shield, Star, Tag, Truck, Zap, type LucideIcon } from "lucide-react";

/** Íconos disponibles para los beneficios del inicio. Mantener igual a la lista del back. */
export const HOME_BLOCK_ICONS: Record<string, { icon: LucideIcon; label: string }> = {
    truck: { icon: Truck, label: "Envío" },
    shield: { icon: Shield, label: "Seguridad" },
    refresh: { icon: RefreshCw, label: "Cambios" },
    zap: { icon: Zap, label: "Rapidez" },
    "credit-card": { icon: CreditCard, label: "Pagos" },
    gift: { icon: Gift, label: "Regalo" },
    clock: { icon: Clock, label: "Horario" },
    star: { icon: Star, label: "Calidad" },
    heart: { icon: Heart, label: "Favorito" },
    package: { icon: Package, label: "Pedido" },
    phone: { icon: Phone, label: "Contacto" },
    tag: { icon: Tag, label: "Oferta" },
};

export const iconFor = (name?: string | null): LucideIcon => HOME_BLOCK_ICONS[name ?? ""]?.icon ?? Star;
