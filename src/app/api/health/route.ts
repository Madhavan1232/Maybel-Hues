import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  let dbStatus = 'disconnected';

  try {
    // Basic connectivity probe
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'connected';
  } catch {
    dbStatus = 'unreachable (verify DATABASE_URL & postgres instance)';
  }

  return NextResponse.json(
    {
      status: 'ok',
      application: 'Maybel Hues API',
      timestamp: new Date().toISOString(),
      database: dbStatus,
      environment: process.env.NODE_ENV,
    },
    { status: 200 }
  );
}
