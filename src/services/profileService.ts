import axiosClient from '../utils/axiosClient';
import { User } from '../types/auth';

export const profileService = {
  async getProfile(): Promise<User> {
    const response = await axiosClient.get<User>('/profile');
    return response.data;
  },
  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await axiosClient.put<User>('/profile', data);
    return response.data;
  },
  async uploadAvatar(file: File): Promise<User> {
    const formData = new FormData();
    formData.append('avatar', file);
    const response = await axiosClient.post<User>('/profile/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  async deleteAvatar(): Promise<User> {
    const response = await axiosClient.delete<User>('/profile/avatar');
    return response.data;
  }
};
