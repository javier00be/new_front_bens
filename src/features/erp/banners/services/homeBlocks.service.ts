import { api } from "@/api";
import type { HomeBlock, HomeBlockInput } from "../types/HomeBlock.type";

/** Bloques activos, para la tienda. */
export const getActiveHomeBlocks = async (): Promise<HomeBlock[]> => (await api.get<HomeBlock[]>("/home-blocks")).data;

/** Todos los bloques, para el ERP. */
export const getAllHomeBlocks = async (): Promise<HomeBlock[]> => (await api.get<HomeBlock[]>("/home-blocks/admin/all")).data;

export const createHomeBlock = async (data: HomeBlockInput): Promise<HomeBlock> =>
    (await api.post<HomeBlock>("/home-blocks", data)).data;

export const updateHomeBlock = async (id: number, data: HomeBlockInput): Promise<HomeBlock> =>
    (await api.patch<HomeBlock>(`/home-blocks/${id}`, data)).data;

export const deleteHomeBlock = async (id: number): Promise<void> => {
    await api.delete(`/home-blocks/${id}`);
};

export const reorderHomeBlocks = async (ids: number[]): Promise<HomeBlock[]> =>
    (await api.patch<HomeBlock[]>("/home-blocks/reorder", { ids })).data;
