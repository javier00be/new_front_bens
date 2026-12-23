import { isAxiosError } from "axios";

/** Mensaje que envió el backend; si no hay (por ejemplo, sin conexión), usa el alternativo. */
export const mensajeError = (err: unknown, alternativo: string): string => {
    if (!isAxiosError(err)) return alternativo;
    const msg: unknown = err.response?.data?.message;
    if (Array.isArray(msg)) return msg.join(", ");
    return typeof msg === "string" ? msg : alternativo;
};
