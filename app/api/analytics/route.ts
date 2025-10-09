import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const projectId = searchParams.get('projectId');
  const sprintId = searchParams.get('sprintId');

  try {
    const where: any = {};
    if (projectId) where.projectId = projectId;
    if (sprintId) where.sprintId = sprintId;

    // Get basic statistics
    const [
      totalBugs,
      statusGroups,
      priorityGroups,
      typeGroups,
      severityGroups,
      assigneeGroups
    ] = await Promise.all([
      prisma.bug.count({ where }),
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
      }),
      prisma.bug.groupBy({
        by: ['assigneeId'],
        _count: true,
        where: { ...where, assigneeId: { not: null } }
      })
    ]);

    // Get assignee details
    const assigneeIds = assigneeGroups.map(g => g.assigneeId!);
    const assignees = await prisma.user.findMany({
      where: { id: { in: assigneeIds } },
      select: { id: true, name: true, avatar: true }
    });

    const assigneeMap = new Map(assignees.map(a => [a.id, a]));

    // Calculate resolution rate
    const resolvedCount = statusGroups.find(g => g.status === 'RESOLVED')?._count || 0;
    const closedCount = statusGroups.find(g => g.status === 'CLOSED')?._count || 0;
    const resolutionRate = totalBugs > 0 ? ((resolvedCount + closedCount) / totalBugs * 100) : 0;

    // Get average time to resolution
    const resolvedBugs = await prisma.bug.findMany({
      where: { ...where, status: { in: ['RESOLVED', 'CLOSED'] }, resolvedAt: { not: null } },
      select: { createdAt: true, resolvedAt: true }
    });

    let avgTimeToResolution = 0;
    if (resolvedBugs.length > 0) {
      const totalTime = resolvedBugs.reduce((sum, bug) => {
        const time = bug.resolvedAt!.getTime() - bug.createdAt.getTime();
        return sum + time;
      }, 0);
      avgTimeToResolution = totalTime / resolvedBugs.length / (1000 * 60 * 60 * 24); // Convert to days
    }

    // Get bugs created over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const bugsOverTime = await prisma.bug.findMany({
      where: { ...where, createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true, status: true },
      orderBy: { createdAt: 'asc' }
    });

    // Group by date
    const timeline: Record<string, { date: string; created: number; resolved: number }> = {};
    bugsOverTime.forEach(bug => {
      const dateKey = bug.createdAt.toISOString().split('T')[0];
      if (!timeline[dateKey]) {
        timeline[dateKey] = { date: dateKey, created: 0, resolved: 0 };
      }
      timeline[dateKey].created++;
      if (bug.status === 'RESOLVED' || bug.status === 'CLOSED') {
        timeline[dateKey].resolved++;
      }
    });

    // Get work logs summary
    const workLogs = await prisma.workLog.findMany({
      where: { bug: where },
      select: { duration: true, userId: true }
    });

    const totalTimeSpent = workLogs.reduce((sum, log) => sum + log.duration, 0);

    // Team performance
    const teamPerformance = await Promise.all(
      assigneeGroups.map(async (group) => {
        const user = assigneeMap.get(group.assigneeId!);
        const resolvedByUser = await prisma.bug.count({
          where: { ...where, assigneeId: group.assigneeId, status: { in: ['RESOLVED', 'CLOSED'] } }
        });

        const timeSpentByUser = workLogs
          .filter(log => log.userId === group.assigneeId)
          .reduce((sum, log) => sum + log.duration, 0);

        return {
          userId: group.assigneeId,
          name: user?.name || 'Unknown',
          avatar: user?.avatar,
          assigned: group._count,
          resolved: resolvedByUser,
          timeSpent: timeSpentByUser
        };
      })
    );

    return NextResponse.json({
      summary: {
        total: totalBugs,
        resolutionRate: Math.round(resolutionRate * 10) / 10,
        avgTimeToResolution: Math.round(avgTimeToResolution * 10) / 10,
        totalTimeSpent: Math.round(totalTimeSpent / 60) // Convert to hours
      },
      distribution: {
        status: statusGroups.map(g => ({ label: g.status, value: g._count })),
        priority: priorityGroups.map(g => ({ label: g.priority, value: g._count })),
        type: typeGroups.map(g => ({ label: g.type, value: g._count })),
        severity: severityGroups.map(g => ({ label: g.severity, value: g._count }))
      },
      timeline: Object.values(timeline),
      teamPerformance: teamPerformance.sort((a, b) => b.resolved - a.resolved)
    });
  } catch (error) {
    console.error('Failed to fetch analytics:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
