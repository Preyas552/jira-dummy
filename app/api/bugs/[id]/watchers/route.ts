import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const watcherSchema = z.object({
  userId: z.string(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const bug = await prisma.bug.findUnique({
      where: { id },
      select: {
        watchers: {
          select: { id: true, name: true, avatar: true, role: true }
        }
      }
    });

    if (!bug) {
      return NextResponse.json({ error: 'Bug not found' }, { status: 404 });
    }

    return NextResponse.json({ watchers: bug.watchers });
  } catch (error) {
    console.error('Failed to fetch watchers:', error);
    return NextResponse.json({ error: 'Failed to fetch watchers' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body = await request.json();
    const { userId } = watcherSchema.parse(body);

    await prisma.bug.update({
      where: { id },
      data: {
        watchers: {
          connect: { id: userId }
        }
      }
    });

    return NextResponse.json({ message: 'Watcher added successfully' }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }
    console.error('Failed to add watcher:', error);
    return NextResponse.json({ error: 'Failed to add watcher' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const searchParams = request.nextUrl.searchParams;
  const userId = searchParams.get('userId');

  if (!userId) {
    return NextResponse.json({ error: 'userId is required' }, { status: 400 });
  }

  try {
    await prisma.bug.update({
      where: { id },
      data: {
        watchers: {
          disconnect: { id: userId }
        }
      }
    });

    return NextResponse.json({ message: 'Watcher removed successfully' });
  } catch (error) {
    console.error('Failed to remove watcher:', error);
    return NextResponse.json({ error: 'Failed to remove watcher' }, { status: 500 });
  }
}
