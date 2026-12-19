import { apiInstance } from '@/api';
import type { User } from '@/models/User';
import { isAxiosError } from 'axios';

export interface LoginDto {
  email: string;
  password: string;
}

export interface RegisterDto extends LoginDto {
  fullName: string;
}

export interface UpdateUserDto {
  fullName: string;
}

export interface ForgotPasswordDto {
  email: string;
}

export interface ResetPasswordDto {
  token: string;
  newPassword: string;
}

const requestConfig = { timeout: 15000 };

async function getCurrentUser() {
  const { data } = await apiInstance.get<User>('/auth/me', requestConfig);
  return data;
}

async function authenticate(
  path: '/auth/login' | '/auth/register',
  payload: LoginDto | RegisterDto,
) {
  try {
    const { data } = await apiInstance.post<User>(path, payload, requestConfig);
    return data;
  } catch (error) {
    if (
      isAxiosError<{ message?: unknown }>(error) &&
      error.response?.status === 409 &&
      error.response.data?.message === 'Вы уже авторизованы'
    ) {
      return getCurrentUser();
    }
    throw error;
  }
}

export const authService = {
  me: getCurrentUser,
  updateMe: async ({ fullName }: UpdateUserDto) => {
    const { data } = await apiInstance.patch<User>(
      '/auth/me',
      { fullName },
      requestConfig,
    );
    return data;
  },
  delete: async () => {
    await apiInstance.delete('/auth/me', requestConfig);
  },
  login: (payload: LoginDto) => authenticate('/auth/login', payload),
  register: (payload: RegisterDto) => authenticate('/auth/register', payload),
  forgotPassword: async ({ email }: ForgotPasswordDto) => {
    await apiInstance.post<void>(
      '/auth/forgot-password',
      { email },
      requestConfig,
    );
  },
  resetPassword: async ({ token, newPassword }: ResetPasswordDto) => {
    await apiInstance.post<void>(
      '/auth/reset-password',
      { token, newPassword },
      requestConfig,
    );
  },
  logout: async () => {
    await apiInstance.post<void>('/auth/logout', undefined, requestConfig);
  },
};
