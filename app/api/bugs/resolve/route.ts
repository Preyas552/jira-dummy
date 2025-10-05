import { NextRequest, NextResponse } from 'next/server';
import { getBugTrackerInstance } from '@/lib/bugTracker';

export async function POST(request: NextRequest) {
  try {
    const { bugId, developerName } = await request.json();

    if (!bugId || !developerName) {
      return NextResponse.json({ error: 'Bug ID and developer name are required' }, { status: 400 });
    }

    const bugTracker = getBugTrackerInstance();
    const success = bugTracker.resolveBug(bugId, developerName);

    if (!success) {
      return NextResponse.json({ error: 'Bug not found or not assigned to developer' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Bug resolved successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to resolve bug' }, { status: 500 });
  }
}
