/**
 * Authentication API - Refresh Token
 * POST /api/auth/refresh
 */

import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.bthwani.com';

export async function POST(request: NextRequest) {
  try {
    // Get refresh token from cookies or body
    const body = await request.json().catch(() => ({}));
    const cookieRefreshToken = request.cookies.get('refresh_token')?.value;
    const refreshToken = body.refresh_token || cookieRefreshToken;

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Refresh token is required' },
        { status: 400 },
      );
    }

    // Forward request to backend
    const response = await fetch(`${BACKEND_API_URL}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || 'Token refresh failed', message: data.message },
        { status: response.status },
      );
    }

    // Update tokens in cookies if provided
    const responseWithCookie = NextResponse.json(data, { status: 200 });
    if (data.token) {
      responseWithCookie.cookies.set('token', data.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });
    }
    if (data.refresh_token) {
      responseWithCookie.cookies.set('refresh_token', data.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    return responseWithCookie;
  } catch (error) {
    console.error('Refresh API error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}
