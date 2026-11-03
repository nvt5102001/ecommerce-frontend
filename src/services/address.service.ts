import api from "./api";
import type { Address } from "./types";

export interface CreateAddressPayload {
  recipient_name?: string;
  name?: string;
  phone?: string;
  phone_number?: string;
  full_address?: string;
  address?: string;
  ward?: string;
  province?: string;
  is_default?: boolean;
}

export const addressService = {
  async getAddresses(): Promise<Address[]> {
    const response = await api.get<Address[]>("/addresses");
    return Array.isArray(response.data) ? response.data : [];
  },

  async getDefaultAddress(): Promise<Address | null> {
    const response = await api.get<Address | null>("/addresses/default");
    return response.data || null;
  },

  async createAddress(payload: CreateAddressPayload): Promise<Address> {
    const response = await api.post<Address>("/addresses", payload);
    return response.data;
  },

  async updateAddress(id: number | string, payload: Partial<CreateAddressPayload>): Promise<Address> {
    const response = await api.put<Address>(`/addresses/${id}`, payload);
    return response.data;
  },

  async setDefaultAddress(id: number | string): Promise<Address> {
    const response = await api.patch<Address>(`/addresses/${id}/default`);
    return response.data;
  },

  async deleteAddress(id: number | string): Promise<{ message?: string }> {
    const response = await api.delete(`/addresses/${id}`);
    return response.data;
  },
};
