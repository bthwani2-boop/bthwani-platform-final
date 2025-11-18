/**
 * Dashboard Data API - Get All Dashboards
 * GET /api/dashboards
 */

import { NextRequest, NextResponse } from 'next/server';
import iaMapData from '@/IA_MAP.json';

const BACKEND_API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.bthwani.com';

export async function GET(request: NextRequest) {
  try {
    // Get auth token
    const authHeader = request.headers.get('authorization');
    const cookieToken = request.cookies.get('token')?.value;
    const token = authHeader?.replace('Bearer ', '') || cookieToken;

    // Try to fetch from backend first
    try {
      const response = await fetch(`${BACKEND_API_URL}/api/dashboards`, {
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

    // Fallback: Return local IA_MAP data
    return NextResponse.json(
      {
        dashboards: iaMapData.structure.dashboards,
        source: 'local',
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Dashboards API error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

