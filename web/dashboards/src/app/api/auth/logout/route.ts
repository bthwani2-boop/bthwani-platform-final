/**
 * Authentication API - Logout
 * POST /api/auth/logout
 */

import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.bthwani.com';

export async function POST(request: NextRequest) {
  try {
    // Get auth token
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    // Forward request to backend
    if (token) {
      await fetch(`${BACKEND_API_URL}/api/auth/logout`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      }).catch(() => {
        // Ignore backend errors on logout
      });
    }

    // Clear local cookie
    const response = NextResponse.json(
      { message: 'Logged out successfully' },
      { status: 200 }
    );
    response.cookies.delete('token');

    return response;
  } catch (error) {
    console.error('Logout API error:', error);
    
    // Still clear cookie even on error
    const response = NextResponse.json(
      { message: 'Logged out' },
      { status: 200 }
    );
    response.cookies.delete('token');

    return response;
  }
}

