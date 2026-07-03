import { fetchAdmin } from './adminFetch';

export interface OwnerHonorificOption {
  id: number;
  owner_user_id: number;
  honorific: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface HonorificOptionsResponse {
  options: OwnerHonorificOption[];
}

export const honorificApi = {
  list: async (): Promise<OwnerHonorificOption[]> => {
    const data = await fetchAdmin<HonorificOptionsResponse>('/api/manage/honorific-options');
    return data.options;
  },

  create: async (honorific: string, sort_order: number = 0): Promise<{ id: number }> => {
    return await fetchAdmin<{ id: number }>('/api/manage/honorific-options', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ honorific, sort_order }),
    });
  },

  update: async (id: number, data: { honorific?: string; sort_order?: number }): Promise<{ success: boolean }> => {
    return await fetchAdmin<{ success: boolean }>(`/api/manage/honorific-options/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  },

  delete: async (id: number): Promise<{ success: boolean }> => {
    return await fetchAdmin<{ success: boolean }>(`/api/manage/honorific-options/${id}`, {
      method: 'DELETE',
    });
  },
};
