import { api } from "@/api";
import type { Coupon, CreateCouponDto, CuponValidado } from "../types/Coupon.type";

export const getCoupons = async (): Promise<Coupon[]> => (await api.get("/coupons")).data;

export const createCoupon = async (dto: CreateCouponDto): Promise<Coupon> =>
    (await api.post("/coupons", dto)).data;

export const setCouponActive = async (id: number, activo: boolean): Promise<Coupon> =>
    (await api.patch(`/coupons/${id}`, { activo })).data;

export const validarCupon = async (codigo: string): Promise<CuponValidado> =>
    (await api.get(`/coupons/${encodeURIComponent(codigo)}`)).data;
