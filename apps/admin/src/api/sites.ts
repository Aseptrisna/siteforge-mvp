import axiosClient from './axiosClient';
import { Site } from '../types';

export interface CreateSitePayload {
  name: string;
  slug: string;
  seoTitle?: string;
  seoDescription?: string;
}

export interface UpdateSitePayload extends Partial<CreateSitePayload> {
  isPublished?: boolean;
}

export const sitesApi = {
  createSite: (data: CreateSitePayload) => axiosClient.post<Site>('/sites', data),
  getSites: () => axiosClient.get<Site[]>('/sites'),
  getSiteById: (id: string) => axiosClient.get<Site>(`/sites/${id}`),
  updateSite: (id: string, data: UpdateSitePayload) => axiosClient.patch<Site>(`/sites/${id}`, data),
  deleteSite: (id: string) => axiosClient.delete(`/sites/${id}`),
  publishSite: (id: string) => axiosClient.post(`/publish/${id}`), // Publish endpoint
};
