import axiosClient from './axiosClient';
import { RegisterDto, LoginDto } from '@siteforge/shared/dtos/auth.dtos'; // Import from shared
import { User } from '../types';

interface AuthResponse {
  user: User;
  accessToken: string;
}

export const authApi = {
  register: (data: RegisterDto) => axiosClient.post<AuthResponse>('/auth/register', data),
  login: (data: LoginDto) => axiosClient.post<AuthResponse>('/auth/login', data),
  logout: () => axiosClient.post('/auth/logout'),
  profile: () => axiosClient.get<{ password?: string; refreshToken?: string; id: string; email: string; name?: string }>('/users/profile'),
  // Refresh handled by interceptor, so no direct call here
};
