/**
 * Authentication Service API
 */

import apiClient from '../lib/api/client';
import type { User } from '../types';

export interface LoginRequest {
  phone: string;
}

export interface LoginResponse {
  token: string;
  user: User;
  requiresVerification: boolean;
}

export interface VerifyRequest {
  phone: string;
  code: string;
}

export interface VerifyResponse {
  token: string;
  user: User;
}

/**
 * Send OTP to phone
 */
export async function login(data: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post('/auth/login', data);
  return response.data;
}

/**
 * Verify OTP code
 */
export async function verify(data: VerifyRequest): Promise<VerifyResponse> {
  const response = await apiClient.post('/auth/verify', data);
  return response.data;
}

/**
 * Refresh token
 */
export async function refreshToken(): Promise<{ token: string }> {
  const response = await apiClient.post('/auth/refresh');
  return response.data;
}

/**
 * Logout
 */
export async function logout(): Promise<void> {
  await apiClient.post('/auth/logout');
}

/**
 * Get current user
 */
export async function getCurrentUser(): Promise<User> {
  const response = await apiClient.get('/auth/me');
  return response.data;
}

