import { NextResponse } from 'next/server';
import { exportAuthenticatedPersonalData } from '@/server/services/privacy.service';

export async function GET() {
  const res = await exportAuthenticatedPersonalData();
  if (!res.ok) {
    return NextResponse.json(
      { error: res.error },
      {
        status: res.status,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

  const filename = `fml-personal-data-export-${new Date().toISOString().slice(0, 10)}.json`;

  return new NextResponse(JSON.stringify(res.payload, null, 2), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Cache-Control': 'no-store',
    },
  });
}
