import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json(
    { message: 'Message API is available.' },
    { status: 200 },
  );
}
