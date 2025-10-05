import { NextRequest, NextResponse } from 'next/server';
import { getBugTrackerInstance } from '@/lib/bugTracker';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;
    const bugTracker = getBugTrackerInstance();
    const bugs = bugTracker.getBugsByDeveloper(name);
    return NextResponse.json({ bugs });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch developer bugs' }, { status: 500 });
  }
}
