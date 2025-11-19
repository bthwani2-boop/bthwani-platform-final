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
