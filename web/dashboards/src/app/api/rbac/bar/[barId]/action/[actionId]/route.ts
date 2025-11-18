/**
 * RBAC API - Check Bar Action
 * POST /api/rbac/bar/[barId]/action/[actionId]
 */

import { NextRequest, NextResponse } from 'next/server';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.bthwani.com';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ barId: string; actionId: string }> }
) {
  try {
    const { barId, actionId } = await params;
    const body = await request.json();
    const { role, screenId, service, userId } = body;

    if (!barId || !actionId) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Bar ID and Action ID are required' },
        { status: 400 }
      );
    }

    // Get auth token
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    // Forward request to backend
    const response = await fetch(
      `${BACKEND_API_URL}/api/rbac/bar/${barId}/action/${actionId}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        credentials: 'include',
        body: JSON.stringify({ role, screenId, service, userId }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: data.error || 'Bar action check failed', message: data.message },
        { status: response.status }
      );
    }

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error('RBAC bar action check API error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

