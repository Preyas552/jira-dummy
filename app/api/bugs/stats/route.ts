import { NextResponse } from 'next/server';
import { getBugTrackerInstance } from '@/lib/bugTracker';

export async function GET() {
  try {
    const bugTracker = getBugTrackerInstance();
    const stats = bugTracker.getStats();
    return NextResponse.json({ stats });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 });
  }
}
