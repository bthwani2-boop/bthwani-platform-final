/**
 * Health Check Endpoint - Production Ready
 */

import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '2.0.0',
      service: 'dashboards',
    },
    { status: 200 }
  );
}

