/**
 * Dashboard Stats API - Get Dashboard Statistics
 * GET /api/dashboards/stats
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
      const response = await fetch(`${BACKEND_API_URL}/api/dashboards/stats`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        return NextResponse.json(data, { status: 200 });
      }
    } catch (error) {
      // Fallback to local calculation if backend is unavailable
      console.warn('Backend API unavailable, calculating stats from local data:', error);
    }

    // Fallback: Calculate stats from local IA_MAP data
    const dashboards = iaMapData.structure.dashboards || [];
    const total = dashboards.length;
    
    // For now, return basic stats
    // In a real scenario, we would calculate accessible/restricted based on user roles
    const stats = {
      total,
      accessible: total, // Will be calculated based on RBAC in the frontend
      restricted: 0, // Will be calculated based on RBAC in the frontend
      pinned: 0, // Will be fetched from user preferences
      recent: 0, // Will be calculated from user activity
      activeServices: new Set(
        dashboards.flatMap((d: { services?: string[] }) => d.services || [])
      ).size,
      source: 'local',
    };

    return NextResponse.json(stats, { status: 200 });
  } catch (error) {
    console.error('Dashboard stats API error:', error);
    return NextResponse.json(
      {
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    );
  }
}

