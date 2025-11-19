/**
 * Authentication API - Get Current User
 * GET /api/auth/me
 */

import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.bthwani.com';

export async function GET(request: NextRequest) {
  try {
    // Get auth token from cookies or Authorization header
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('token')?.value || request.cookies.get('auth-token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    // In development mode, return mock user if token exists (even if mock)
    if (process.env.NODE_ENV !== 'production' && token) {
      // Check if it's a mock token
      if (token.startsWith('mock-token') || token === 'mock-token-dev') {
        return NextResponse.json(
          {
            id: 'dev-user-001',
            email: 'dev@bthwani.com',
            name: 'مستخدم تجريبي',
            roles: ['admin', 'user', 'dashboard_viewer'],
            locale: 'ar',
          },
          { status: 200 },
        );
      }
    }

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'No authentication token provided' },
        { status: 401 },
      );
    }

    // Forward request to backend
    const response = await fetch(`${BACKEND_API_URL}/api/auth/me`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || 'Failed to get user', message: data.message },
        { status: response.status },
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    // In development, if backend is not available, return mock user
    if (process.env.NODE_ENV !== 'production') {
      const cookieToken = request.cookies.get('token')?.value || request.cookies.get('auth-token')?.value;
      if (cookieToken) {
        return NextResponse.json(
          {
            id: 'dev-user-001',
            email: 'dev@bthwani.com',
            name: 'مستخدم تجريبي',
            roles: ['admin', 'user', 'dashboard_viewer'],
            locale: 'ar',
          },
          { status: 200 },
        );
      }
    }

    console.error('Auth API error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
