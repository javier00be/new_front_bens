import { api } from "@/api";
import type { BannerItem, SectionsConfig } from "../types/Banner.type";

export const getActiveBanners = async (): Promise<BannerItem[]> => {
  const response = await api.get<BannerItem[]>("/banners");
  return response.data;
};

export const getAllBannersAdmin = async (): Promise<BannerItem[]> => {
  const response = await api.get<BannerItem[]>("/banners/admin/all");
  return response.data;
};

export const createBanner = async (data: Partial<BannerItem>): Promise<BannerItem> => {
  const response = await api.post<BannerItem>("/banners", data);
  return response.data;
};

export const updateBanner = async (id: number, data: Partial<BannerItem>): Promise<BannerItem> => {
  const response = await api.patch<BannerItem>(`/banners/${id}`, data);
  return response.data;
};

export const deleteBanner = async (id: number): Promise<{ success: boolean }> => {
  const response = await api.delete<{ success: boolean }>(`/banners/${id}`);
  return response.data;
};

export const getSectionsConfig = async (): Promise<SectionsConfig> => {
  const response = await api.get<SectionsConfig>("/banners/sections");
  return response.data;
};

export const updateSectionsConfig = async (config: Partial<SectionsConfig>): Promise<SectionsConfig> => {
  const response = await api.put<SectionsConfig>("/banners/sections", config);
  return response.data;
};
