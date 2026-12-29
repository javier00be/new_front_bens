import React from "react";
import { ChevronRight } from "lucide-react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/**
 * Piezas para que todos los formularios del ERP se vean igual, sin recuadros:
 * secciones separadas por una línea fina, con el título a la izquierda en
 * pantallas anchas y arriba en el celular.
 */

export const FormSection = ({
    title,
    description,
    children,
    className,
}: {
    title: string;
    description?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}) => (
    <section className={cn("grid gap-4 border-t py-6 first:border-t-0 first:pt-0 lg:grid-cols-[220px_1fr] lg:gap-10", className)}>
        <div>
            <h3 className="text-[14px] font-semibold">{title}</h3>
            {description && <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">{description}</p>}
        </div>
        <div className="min-w-0 space-y-4">{children}</div>
    </section>
);

export const FormField = ({
    label,
    htmlFor,
    hint,
    optional,
    required,
    className,
    children,
}: {
    label: React.ReactNode;
    htmlFor?: string;
    hint?: React.ReactNode;
    optional?: boolean;
    required?: boolean;
    className?: string;
    children: React.ReactNode;
}) => (
    <div className={cn("space-y-1.5", className)}>
        <Label htmlFor={htmlFor} className="text-[13px] font-medium">
            {label}
            {required && <span className="text-destructive">*</span>}
            {optional && <span className="font-normal text-muted-foreground">(opcional)</span>}
        </Label>
        {children}
        {hint && <p className="text-[12px] text-muted-foreground">{hint}</p>}
    </div>
);

/** Dos columnas en pantallas medianas, una en el celular. */
export const FormRow = ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)}>{children}</div>
);

/** Campos que no hacen falta para empezar: quedan plegados hasta que se abren. */
export const FormMore = ({
    title,
    defaultOpen,
    children,
}: {
    title: string;
    defaultOpen?: boolean;
    children: React.ReactNode;
}) => (
    <details open={defaultOpen} className="group">
        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground [&::-webkit-details-marker]:hidden">
            <ChevronRight className="h-4 w-4 transition-transform group-open:rotate-90" />
            {title}
        </summary>
        <div className="mt-4 space-y-4">{children}</div>
    </details>
);

/** Barra de botones al pie: siempre visible al bajar en formularios largos. */
export const FormActions = ({ children, sticky, className }: { children: React.ReactNode; sticky?: boolean; className?: string }) => (
    <div
        className={cn(
            "flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-end",
            sticky && "sticky bottom-0 z-10 -mx-4 bg-background/95 px-4 pb-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8",
            className,
        )}
    >
        {children}
    </div>
);
