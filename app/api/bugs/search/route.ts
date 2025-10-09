import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const { query, filters, page = 1, pageSize = 25 } = await request.json();

    const where: any = {};

    // Full-text search
    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
        { key: { contains: query, mode: 'insensitive' } }
      ];
    }

    // Apply filters
    if (filters?.status?.length) {
      where.status = { in: filters.status };
    }
    if (filters?.priority?.length) {
      where.priority = { in: filters.priority };
    }
    if (filters?.type?.length) {
      where.type = { in: filters.type };
    }
    if (filters?.severity?.length) {
      where.severity = { in: filters.severity };
    }
    if (filters?.assigneeId) {
      where.assigneeId = filters.assigneeId;
    }
    if (filters?.reporterId) {
      where.reporterId = filters.reporterId;
    }
    if (filters?.projectId) {
      where.projectId = filters.projectId;
    }
    if (filters?.sprintId) {
      where.sprintId = filters.sprintId;
    }
    if (filters?.labels?.length) {
      where.labels = {
        some: { id: { in: filters.labels } }
      };
    }

    // Date filters
    if (filters?.createdAfter || filters?.createdBefore) {
      where.createdAt = {};
      if (filters.createdAfter) where.createdAt.gte = new Date(filters.createdAfter);
      if (filters.createdBefore) where.createdAt.lte = new Date(filters.createdBefore);
    }

    if (filters?.dueAfter || filters?.dueBefore) {
      where.dueDate = {};
      if (filters.dueAfter) where.dueDate.gte = new Date(filters.dueAfter);
      if (filters.dueBefore) where.dueDate.lte = new Date(filters.dueBefore);
    }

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

    // Calculate facets for filtering UI
    const facets = await calculateFacets(where);

    return NextResponse.json({
      bugs,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      facets
    });
  } catch (error) {
    console.error('Search failed:', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}

async function calculateFacets(where: any) {
  try {
    const [statusFacets, priorityFacets, typeFacets, severityFacets] = await Promise.all([
      prisma.bug.groupBy({
        by: ['status'],
        _count: true,
        where
      }),
      prisma.bug.groupBy({
        by: ['priority'],
        _count: true,
        where
      }),
      prisma.bug.groupBy({
        by: ['type'],
        _count: true,
        where
      }),
      prisma.bug.groupBy({
        by: ['severity'],
        _count: true,
        where
      })
    ]);

    return {
      status: statusFacets.map(f => ({ value: f.status, count: f._count })),
      priority: priorityFacets.map(f => ({ value: f.priority, count: f._count })),
      type: typeFacets.map(f => ({ value: f.type, count: f._count })),
      severity: severityFacets.map(f => ({ value: f.severity, count: f._count }))
    };
  } catch (error) {
    console.error('Failed to calculate facets:', error);
    return {
      status: [],
      priority: [],
      type: [],
      severity: []
    };
  }
}
