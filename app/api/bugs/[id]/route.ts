import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const updateBugSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(10000).optional(),
  type: z.enum(['BUG', 'FEATURE', 'IMPROVEMENT', 'TASK', 'EPIC']).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).optional(),
  severity: z.enum(['TRIVIAL', 'MINOR', 'MAJOR', 'CRITICAL', 'BLOCKER']).optional(),
  status: z.enum(['BACKLOG', 'TODO', 'IN_PROGRESS', 'IN_REVIEW', 'TESTING', 'BLOCKED', 'RESOLVED', 'CLOSED']).optional(),
  assigneeId: z.string().nullable().optional(),
  sprintId: z.string().nullable().optional(),
  estimate: z.number().nullable().optional(),
  dueDate: z.string().nullable().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const bug = await prisma.bug.findUnique({
      where: { id },
      include: {
        reporter: { select: { id: true, name: true, avatar: true, role: true } },
        assignee: { select: { id: true, name: true, avatar: true, role: true } },
        labels: true,
        project: { select: { id: true, name: true, key: true } },
        sprint: { select: { id: true, name: true, startDate: true, endDate: true } },
        comments: {
          include: {
            author: { select: { id: true, name: true, avatar: true } },
            replies: {
              include: {
                author: { select: { id: true, name: true, avatar: true } }
              },
              orderBy: { createdAt: 'asc' }
            }
          },
          where: { parentId: null },
          orderBy: { createdAt: 'desc' }
        },
        attachments: {
          orderBy: { uploadedAt: 'desc' }
        },
        workLogs: {
          include: {
            user: { select: { id: true, name: true, avatar: true } }
          },
          orderBy: { date: 'desc' }
        },
        history: {
          orderBy: { changedAt: 'desc' },
          take: 50
        },
        watchers: {
          select: { id: true, name: true, avatar: true }
        }
      }
    });

    if (!bug) {
      return NextResponse.json({ error: 'Bug not found' }, { status: 404 });
    }

    return NextResponse.json({ bug });
  } catch (error) {
    console.error('Failed to fetch bug:', error);
    return NextResponse.json({ error: 'Failed to fetch bug' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body = await request.json();
    const validated = updateBugSchema.parse(body);

    // Get current bug to track changes
    const currentBug = await prisma.bug.findUnique({ where: { id } });
    if (!currentBug) {
      return NextResponse.json({ error: 'Bug not found' }, { status: 404 });
    }

    // Get current user (in production, from session)
    const firstUser = await prisma.user.findFirst();
    if (!firstUser) {
      return NextResponse.json({ error: 'No users found' }, { status: 500 });
    }

    // Update bug
    const bug = await prisma.bug.update({
      where: { id },
      data: {
        ...validated,
        dueDate: validated.dueDate === null ? null : validated.dueDate ? new Date(validated.dueDate) : undefined,
        resolvedAt: validated.status === 'RESOLVED' && currentBug.status !== 'RESOLVED'
          ? new Date()
          : validated.status !== 'RESOLVED' && currentBug.status === 'RESOLVED'
          ? null
          : undefined,
        closedAt: validated.status === 'CLOSED' && currentBug.status !== 'CLOSED'
          ? new Date()
          : undefined
      },
      include: {
        reporter: { select: { id: true, name: true, avatar: true } },
        assignee: { select: { id: true, name: true, avatar: true } },
        labels: true,
        project: { select: { id: true, name: true, key: true } }
      }
    });

    // Create history entries for changed fields
    const historyEntries: any[] = [];
    const changes = Object.entries(validated);

    for (const [field, newValue] of changes) {
      const oldValue = (currentBug as any)[field];
      if (oldValue !== newValue && newValue !== undefined) {
        historyEntries.push({
          field,
          oldValue: oldValue?.toString() || null,
          newValue: newValue?.toString() || null,
          bugId: id,
          changedBy: firstUser.id
        });
      }
    }

    if (historyEntries.length > 0) {
      await prisma.history.createMany({ data: historyEntries });
    }

    // Create notifications
    if (validated.assigneeId !== undefined && validated.assigneeId !== currentBug.assigneeId) {
      if (validated.assigneeId) {
        await prisma.notification.create({
          data: {
            type: 'assigned',
            title: 'Bug assigned to you',
            message: `${bug.key}: ${bug.title} has been assigned to you`,
            bugId: id,
            userId: validated.assigneeId
          }
        });
      }
    }

    if (validated.status && validated.status !== currentBug.status) {
      // Notify watchers about status change
      const watchers = await prisma.bug.findUnique({
        where: { id },
        select: { watchers: { select: { id: true } } }
      });

      if (watchers?.watchers) {
        await prisma.notification.createMany({
          data: watchers.watchers.map(watcher => ({
            type: 'status_change',
            title: 'Bug status changed',
            message: `${bug.key}: Status changed from ${currentBug.status} to ${validated.status}`,
            bugId: id,
            userId: watcher.id
          }))
        });
      }
    }

    return NextResponse.json({ bug, message: 'Bug updated successfully' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }
    console.error('Failed to update bug:', error);
    return NextResponse.json({ error: 'Failed to update bug' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    await prisma.bug.delete({ where: { id } });
    return NextResponse.json({ message: 'Bug deleted successfully' });
  } catch (error) {
    console.error('Failed to delete bug:', error);
    return NextResponse.json({ error: 'Failed to delete bug' }, { status: 500 });
  }
}
