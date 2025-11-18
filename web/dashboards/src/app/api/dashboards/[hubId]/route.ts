/**
 * Dashboard Data API - Get Dashboard by ID
 * GET /api/dashboards/[hubId]
 */

import { NextRequest, NextResponse } from 'next/server';
import iaMapData from '@/IA_MAP.json';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.bthwani.com';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ hubId: string }> }
) {
  try {
    const { hubId } = await params;

    if (!hubId) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Hub ID is required' },
        { status: 400 }
      );
    }

    // Get auth token
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    // Try to fetch from backend first
    try {
      const response = await fetch(`${BACKEND_API_URL}/api/dashboards/${hubId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { 'Authorization': `Bearer ${token}` }),
        },
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        return NextResponse.json(data, { status: 200 });
      }
    } catch (error) {
      // Fallback to local IA_MAP if backend is unavailable
      console.warn('Backend API unavailable, using local IA_MAP:', error);
    }

    // Fallback: Return from local IA_MAP
    const dashboard = iaMapData.structure.dashboards.find(
      (d) => d.hub_id === hubId
    );

    if (!dashboard) {
      return NextResponse.json(
        { error: 'Not Found', message: `Dashboard ${hubId} not found` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        ...dashboard,
        source: 'local',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

