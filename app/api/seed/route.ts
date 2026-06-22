import { NextResponse } from 'next/server';

export const runtime = 'edge';

// This endpoint seeds the Firestore database with initial data.
// Protected by a secret token to avoid abuse.
// Usage: POST /api/seed with body { "token": "your-seed-token" }

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const { token } = body;

    const expectedToken = process.env.SEED_SECRET_TOKEN || 'bella-pizza-seed-dev';

    if (token !== expectedToken) {
      return NextResponse.json(
        { error: 'Unauthorized. Provide valid seed token.' },
        { status: 401 }
      );
    }

    // Dynamic import to keep this server-only
    const { seedDatabase } = await import('@/lib/seed-db');
    const result = await seedDatabase();

    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch (err) {
    console.error('Seed route error:', err);
    return NextResponse.json({ success: false, message: String(err) }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({
    info: 'Send POST request with { "token": "bella-pizza-seed-dev" } to seed the database',
    warning: 'This only works if the database is empty (no categories). Change SEED_SECRET_TOKEN env var in production.',
  });
}
