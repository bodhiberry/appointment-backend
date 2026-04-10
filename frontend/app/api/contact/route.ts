import { NextResponse } from 'next/server';

const STRAPI_URL = process.env.STRAPI_URL || process.env.NEXT_PUBLIC_STRAPI_URL || 'http://localhost:1337';
const STRAPI_TOKEN = process.env.STRAPI_API_TOKEN;

type ContactPayload = {
  name?: string;
  email?: string;
  mobile?: string;
  message?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as ContactPayload;
    const name = body.name?.trim();
    const email = body.email?.trim();
    const mobile = body.mobile?.trim();
    const message = body.message?.trim();

    if (!name || !email || !message) {
      return NextResponse.json(
        { message: 'Name, email, and message are required.' },
        { status: 400 },
      );
    }

    const response = await fetch(`${STRAPI_URL}/api/messages/submit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(STRAPI_TOKEN ? { Authorization: `Bearer ${STRAPI_TOKEN}` } : {}),
      },
      body: JSON.stringify({
        data: { name, email, mobile, message },
      }),
      cache: 'no-store',
    });

    const result = (await response.json().catch(() => ({}))) as { error?: { message?: string } };
    if (!response.ok) {
      return NextResponse.json(
        { message: result.error?.message || 'Unable to submit message.' },
        { status: response.status },
      );
    }

    return NextResponse.json({ message: 'Message sent successfully.' }, { status: 200 });
  } catch {
    return NextResponse.json(
      { message: 'Invalid request. Please try again.' },
      { status: 400 },
    );
  }
}
