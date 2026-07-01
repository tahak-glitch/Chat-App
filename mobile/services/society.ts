import { apiClient } from './api';

export interface SocietyOption {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  state: string | null;
  logoUrl: string | null;
}

export async function fetchSocieties(): Promise<SocietyOption[]> {
  const response = await apiClient.get<SocietyOption[]>('/societies');
  return response.data ?? [];
}
