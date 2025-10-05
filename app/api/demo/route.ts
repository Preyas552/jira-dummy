import { NextResponse } from 'next/server';
import { getBugTrackerInstance } from '@/lib/bugTracker';

export async function POST() {
  try {
    const bugTracker = getBugTrackerInstance();
    bugTracker.createDemoBugs();
    return NextResponse.json({ message: 'Demo bugs created successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create demo bugs' }, { status: 500 });
  }
}
