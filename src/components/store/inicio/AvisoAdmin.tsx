import { Link } from "react-router-dom";

/** Marca el lugar de una sección sin contenido. Solo la ve el administrador, nunca el cliente. */
export const AvisoAdmin = ({ titulo, texto, accion }: { titulo: string; texto: string; accion?: string }) => (
    <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-dashed border-slate-400 p-6">
            <div>
                <h2 className="m-0 text-lg font-semibold">{titulo}</h2>
                <p className="m-0 mt-1 text-sm text-slate-600">{texto} Solo tú ves este aviso.</p>
            </div>
            {accion && <Link to="/admin/banners?tab=contenido" className="btn-tienda border border-slate-900 px-6 py-2.5 text-sm font-medium transition-colors hover:bg-black hover:text-white">{accion}</Link>}
        </div>
    </section>
);
