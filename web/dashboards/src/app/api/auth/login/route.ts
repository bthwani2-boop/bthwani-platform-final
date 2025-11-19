/**
 * Authentication API - Login
 * POST /api/auth/login
 */

import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.bthwani.com';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, phone, otp } = body;

    // In development mode, return mock user and token
    if (process.env.NODE_ENV !== 'production') {
      const mockToken = `mock-token-${Date.now()}`;
      const mockUser = {
        id: 'dev-user-001',
        email: email || phone || 'dev@bthwani.com',
        name: 'مستخدم تجريبي',
        roles: ['admin', 'user', 'dashboard_viewer'],
        locale: 'ar',
        token: mockToken,
      };

      const responseWithCookie = NextResponse.json(mockUser, { status: 200 });
      responseWithCookie.cookies.set('token', mockToken, {
        httpOnly: false, // Allow client-side access in dev
        secure: false,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });
      responseWithCookie.cookies.set('auth-token', mockToken, {
        httpOnly: false, // Allow client-side access in dev
        secure: false,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });
      return responseWithCookie;
    }

    // Validate input
    if (!email && !phone) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Email or phone is required' },
        { status: 400 },
      );
    }

    // Forward request to backend
    const response = await fetch(`${BACKEND_API_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ email, password, phone, otp }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || 'Login failed', message: data.message },
        { status: response.status },
      );
    }

    // Set auth token in cookie if provided
    if (data.token) {
      const responseWithCookie = NextResponse.json(data, { status: 200 });
      responseWithCookie.cookies.set('token', data.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });
      return responseWithCookie;
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    // In development, if backend fails, return mock user
    if (process.env.NODE_ENV !== 'production') {
      const mockToken = `mock-token-${Date.now()}`;
      const mockUser = {
        id: 'dev-user-001',
        email: 'dev@bthwani.com',
        name: 'مستخدم تجريبي',
        roles: ['admin', 'user', 'dashboard_viewer'],
        locale: 'ar',
        token: mockToken,
      };

      const responseWithCookie = NextResponse.json(mockUser, { status: 200 });
      responseWithCookie.cookies.set('token', mockToken, {
        httpOnly: false,
        secure: false,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
      });
      responseWithCookie.cookies.set('auth-token', mockToken, {
        httpOnly: false,
        secure: false,
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7,
      });
      return responseWithCookie;
    }

    console.error('Login API error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
