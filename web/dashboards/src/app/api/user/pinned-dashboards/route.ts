/**
 * User Pinned Dashboards API
 * GET /api/user/pinned-dashboards
 * POST /api/user/pinned-dashboards
 */

import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.bthwani.com';

export async function GET(request: NextRequest) {
  try {
    // Get auth token
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    if (!token) {
      // Fallback to localStorage (client-side only)
      return NextResponse.json(
        { dashboards: [], source: 'local' },
        { status: 200 }
      );
    }

    // Forward request to backend
    const response = await fetch(`${BACKEND_API_URL}/api/user/pinned-dashboards`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      credentials: 'include',
    });

    if (response.ok) {
      const data = await response.json();
      return NextResponse.json(data, { status: 200 });
    }

    // Fallback to empty array
    return NextResponse.json(
      { dashboards: [], source: 'fallback' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Pinned dashboards API error:', error);
    return NextResponse.json(
      { dashboards: [], source: 'error' },
      { status: 200 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { dashboardId, action } = body; // action: 'pin' | 'unpin'

    if (!dashboardId || !action) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Dashboard ID and action are required' },
        { status: 400 }
      );
    }

    // Get auth token
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    if (!token) {
      // Fallback: return success (client will handle localStorage)
      return NextResponse.json(
        { message: 'Pinned (local storage)', source: 'local' },
        { status: 200 }
      );
    }

    // Forward request to backend
    const response = await fetch(`${BACKEND_API_URL}/api/user/pinned-dashboards`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      credentials: 'include',
      body: JSON.stringify({ dashboardId, action }),
    });

    if (response.ok) {
      const data = await response.json();
      return NextResponse.json(data, { status: 200 });
    }

    // Fallback: return success
    return NextResponse.json(
      { message: 'Pinned (fallback)', source: 'fallback' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Pinned dashboards API error:', error);
    return NextResponse.json(
      { message: 'Pinned (error fallback)', source: 'error' },
      { status: 200 }
    );
  }
}

