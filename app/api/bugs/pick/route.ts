import { NextRequest, NextResponse } from 'next/server';
import { getBugTrackerInstance } from '@/lib/bugTracker';

export async function POST(request: NextRequest) {
  try {
    const { developerName } = await request.json();

    if (!developerName) {
      return NextResponse.json({ error: 'Developer name is required' }, { status: 400 });
    }

    const bugTracker = getBugTrackerInstance();
    const bug = bugTracker.pickBug(developerName);

    if (!bug) {
      return NextResponse.json({ error: 'No available bugs to pick' }, { status: 404 });
    }

    return NextResponse.json({ bug, message: 'Bug picked successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to pick bug' }, { status: 500 });
  }
}
