import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createCommentSchema = z.object({
  content: z.string().min(1).max(10000),
  parentId: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const comments = await prisma.comment.findMany({
      where: { bugId: id, parentId: null },
      include: {
        author: { select: { id: true, name: true, avatar: true, role: true } },
        replies: {
          include: {
            author: { select: { id: true, name: true, avatar: true, role: true } }
          },
          orderBy: { createdAt: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ comments });
  } catch (error) {
    console.error('Failed to fetch comments:', error);
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const body = await request.json();
    const validated = createCommentSchema.parse(body);

    // Get current user (in production, from session)
    const firstUser = await prisma.user.findFirst();
    if (!firstUser) {
      return NextResponse.json({ error: 'No users found' }, { status: 500 });
    }

    // Extract mentions from content
    const mentions = extractMentions(validated.content);

    const comment = await prisma.comment.create({
      data: {
        content: validated.content,
        bugId: id,
        authorId: firstUser.id,
        parentId: validated.parentId
      },
      include: {
        author: { select: { id: true, name: true, avatar: true, role: true } }
      }
    });

    // Get bug details for notifications
    const bug = await prisma.bug.findUnique({
      where: { id },
      select: { key: true, title: true, assigneeId: true, reporterId: true }
    });

    // Create notifications for mentioned users
    if (mentions.length > 0 && bug) {
      const notificationData = mentions
        .filter(userId => userId !== firstUser.id) // Don't notify the commenter
        .map(userId => ({
          type: 'mention',
          title: `You were mentioned in ${bug.key}`,
          message: validated.content.substring(0, 100),
          bugId: id,
          userId
        }));

      if (notificationData.length > 0) {
        await prisma.notification.createMany({ data: notificationData });
      }
    }

    // Notify bug assignee and reporter about new comment
    if (bug) {
      const notifyUsers = new Set<string>();
      if (bug.assigneeId && bug.assigneeId !== firstUser.id) notifyUsers.add(bug.assigneeId);
      if (bug.reporterId !== firstUser.id) notifyUsers.add(bug.reporterId);

      // Remove mentioned users to avoid duplicate notifications
      mentions.forEach(userId => notifyUsers.delete(userId));

      if (notifyUsers.size > 0) {
        await prisma.notification.createMany({
          data: Array.from(notifyUsers).map(userId => ({
            type: 'comment',
            title: `New comment on ${bug.key}`,
            message: `${firstUser.name} commented: ${validated.content.substring(0, 100)}`,
            bugId: id,
            userId
          }))
        });
      }
    }

    // Create history entry
    await prisma.history.create({
      data: {
        field: 'comment',
        newValue: 'Comment added',
        bugId: id,
        changedBy: firstUser.id
      }
    });

    return NextResponse.json({ comment, message: 'Comment created successfully' }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.issues },
        { status: 400 }
      );
    }
    console.error('Failed to create comment:', error);
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 });
  }
}

/**
 * Extract user IDs from @mentions in content
 * Supports formats: @[Username](userId) or @userId
 */
function extractMentions(content: string): string[] {
  const mentions: string[] = [];

  // Match @[Username](userId) format
  const markdownMentionRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
  let match;

  while ((match = markdownMentionRegex.exec(content)) !== null) {
    mentions.push(match[2]); // User ID
  }

  // Match @userId format (if not already captured)
  const simpleMentionRegex = /@([a-zA-Z0-9_-]+)/g;
  while ((match = simpleMentionRegex.exec(content)) !== null) {
    const userId = match[1];
    if (!mentions.includes(userId)) {
      mentions.push(userId);
    }
  }

  return mentions;
}
