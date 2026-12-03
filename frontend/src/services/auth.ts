import api from './api';
import type { AuthResponse, User } from '../types';

export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await api.post('/auth/login', { email, password });
  const data = res.data.data as AuthResponse;
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  return data;
}

/**
 * Exchanges a Google ID token for the application's normal session.
 * Only the token is sent — never an email or name typed by the client.
 */
export async function loginWithGoogle(idToken: string): Promise<AuthResponse> {
  const res = await api.post('/auth/google', { idToken });
  const data = res.data.data as AuthResponse;
  localStorage.setItem('accessToken', data.accessToken);
  localStorage.setItem('refreshToken', data.refreshToken);
  return data;
}

export async function logout(): Promise<void> {
  const refreshToken = localStorage.getItem('refreshToken');
  try {
    await api.post('/auth/logout', { refreshToken });
  } finally {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
}

export async function me(): Promise<User> {
  const res = await api.get('/auth/me');
  return res.data.data;
}

export function getStoredToken(): string | null {
  return localStorage.getItem('accessToken');
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
  const res = await api.post('/auth/change-password', { currentPassword, newPassword });
  return res.data.data;
}

export async function changeEmail(currentPassword: string, newEmail: string): Promise<{ message: string; email: string }> {
  const res = await api.post('/auth/change-email', { currentPassword, newEmail });
  return res.data.data;
}

export function isAuthenticated(): boolean {
  return !!localStorage.getItem('accessToken');
}
