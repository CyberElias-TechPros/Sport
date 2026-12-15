import { NextResponse } from 'next/server';
import { clearCurrentSession } from '@/lib/server/auth';

export async function POST() {
  try {
    await clearCurrentSession();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
