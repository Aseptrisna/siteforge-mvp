import axiosClient from './axiosClient';
import { Page } from '../types';

export const pagesApi = {
  getPagesBySiteId: (siteId: string) => axiosClient.get<Page[]>(`/pages/by-site/${siteId}`),
  // More page CRUD operations can be added here later
};
