import { NextRequest, NextResponse } from 'next/server';
import { getBugTrackerInstance } from '@/lib/bugTracker';

export async function GET() {
  try {
    const bugTracker = getBugTrackerInstance();
    const bugs = bugTracker.getAllBugs();
    return NextResponse.json({ bugs });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch bugs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { title, priority, description } = await request.json();

    if (!title || !priority) {
      return NextResponse.json({ error: 'Title and priority are required' }, { status: 400 });
    }

    const bugTracker = getBugTrackerInstance();
    const bugId = bugTracker.submitBug(title, priority, description || '');

    return NextResponse.json({ bugId, message: 'Bug created successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create bug' }, { status: 500 });
  }
}
