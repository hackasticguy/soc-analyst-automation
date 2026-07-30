const fs = require('fs');

const code = `import axiosClient from '../utils/axiosClient';
import { LoginRequest, LoginResponse, RegisterRequest, User } from '../types/auth';

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await axiosClient.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },

  async register(data: RegisterRequest): Promise<LoginResponse> {
    const response = await axiosClient.post<LoginResponse>('/auth/register', data);
    return response.data;
  },

  async getCurrentUser(): Promise<User> {
    const response = await axiosClient.get<User>('/auth/me');
    return response.data;
  }
};
`;

fs.writeFileSync('src/services/authService.ts', code);
