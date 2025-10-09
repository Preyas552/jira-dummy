import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const createBugSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(10000),
  type: z.enum(['BUG', 'FEATURE', 'IMPROVEMENT', 'TASK', 'EPIC']).optional().default('BUG'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  severity: z.enum(['TRIVIAL', 'MINOR', 'MAJOR', 'CRITICAL', 'BLOCKER']).optional().default('MAJOR'),
  projectId: z.string(),
  assigneeId: z.string().optional(),
  sprintId: z.string().optional(),
  labels: z.array(z.string()).optional(),
  dueDate: z.string().optional(),
  estimate: z.number().optional(),
});

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const status = searchParams.get('status');
  const assignee = searchParams.get('assignee');
  const project = searchParams.get('project');
  const priority = searchParams.get('priority');
  const type = searchParams.get('type');
  const page = parseInt(searchParams.get('page') || '1');
  const pageSize = parseInt(searchParams.get('pageSize') || '25');

  try {
    const where: any = {};

    if (status) where.status = status;
    if (assignee) where.assigneeId = assignee;
    if (project) where.projectId = project;
    if (priority) where.priority = priority;
    if (type) where.type = type;

    const [bugs, total] = await Promise.all([
      prisma.bug.findMany({
        where,
        include: {
          reporter: { select: { id: true, name: true, avatar: true, role: true } },
          assignee: { select: { id: true, name: true, avatar: true, role: true } },
          labels: true,
          project: { select: { id: true, name: true, key: true } },
          sprint: { select: { id: true, name: true } },
          _count: {
            select: { comments: true, attachments: true, watchers: true }
          }
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: [
          { priority: 'desc' },
          { createdAt: 'desc' }
        ]
      }),
      prisma.bug.count({ where })
    ]);

    return NextResponse.json({
      bugs,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize)
    });
  } catch (error) {
    console.error('Failed to fetch bugs:', error);
    return NextResponse.json({ error: 'Failed to fetch bugs' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createBugSchema.parse(body);

    // Get project to generate bug key
    const project = await prisma.project.findUnique({
      where: { id: validated.projectId }
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    // Generate unique bug key
    const bugCount = await prisma.bug.count({
      where: { projectId: validated.projectId }
    });
    const key = `${project.key}-${bugCount + 1}`;

    // For demo purposes, use first user as reporter
    // In production, get from session
    const firstUser = await prisma.user.findFirst();
    if (!firstUser) {
      return NextResponse.json({ error: 'No users found' }, { status: 500 });
    }

    const bug = await prisma.bug.create({
      data: {
        ...validated,
        key,
        reporterId: firstUser.id,
        status: 'TODO',
        dueDate: validated.dueDate ? new Date(validated.dueDate) : undefined,
        labels: validated.labels ? {
          connect: validated.labels.map(id => ({ id }))
        } : undefined
      },
      include: {
        reporter: { select: { id: true, name: true, avatar: true } },
        assignee: { select: { id: true, name: true, avatar: true } },
        labels: true,
        project: { select: { id: true, name: true, key: true } }
      }
    });

    // Create history entry
    await prisma.history.create({
      data: {
        field: 'created',
        newValue: 'Bug created',
        bugId: bug.id,
        changedBy: firstUser.id
      }
    });

    // Notify assignee if assigned
    if (validated.assigneeId) {
      await prisma.notification.create({
        data: {
          type: 'assigned',
          title: 'Bug assigned to you',
          message: `${bug.key}: ${bug.title} has been assigned to you`,
          bugId: bug.id,
          userId: validated.assigneeId
        }
      });
    }

    return NextResponse.json({ bug, message: 'Bug created successfully' }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation failed', details: error.errors },
        { status: 400 }
      );
    }
    console.error('Failed to create bug:', error);
    return NextResponse.json({ error: 'Failed to create bug' }, { status: 500 });
  }
}
