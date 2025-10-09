import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Create users
  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: {
      email: 'alice@example.com',
      name: 'Alice Johnson',
      role: 'PRODUCT_OWNER',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alice'
    },
  })

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: {
      email: 'bob@example.com',
      name: 'Bob Smith',
      role: 'DEVELOPER',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Bob'
    },
  })

  const charlie = await prisma.user.upsert({
    where: { email: 'charlie@example.com' },
    update: {},
    create: {
      email: 'charlie@example.com',
      name: 'Charlie Davis',
      role: 'DEVELOPER',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Charlie'
    },
  })

  const diana = await prisma.user.upsert({
    where: { email: 'diana@example.com' },
    update: {},
    create: {
      email: 'diana@example.com',
      name: 'Diana Miller',
      role: 'TESTER',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Diana'
    },
  })

  console.log('✅ Created users')

  // Create project
  const project = await prisma.project.upsert({
    where: { key: 'DEMO' },
    update: {},
    create: {
      key: 'DEMO',
      name: 'Demo Project',
      description: 'A demo bug tracking project',
    },
  })

  console.log('✅ Created project')

  // Create labels
  const bugLabel = await prisma.label.create({
    data: {
      name: 'bug',
      color: '#DC2626',
      projectId: project.id,
    },
  })

  const featureLabel = await prisma.label.create({
    data: {
      name: 'feature',
      color: '#2563EB',
      projectId: project.id,
    },
  })

  const urgentLabel = await prisma.label.create({
    data: {
      name: 'urgent',
      color: '#EA580C',
      projectId: project.id,
    },
  })

  console.log('✅ Created labels')

  // Create sprint
  const sprint = await prisma.sprint.create({
    data: {
      name: 'Sprint 1',
      goal: 'Complete core functionality',
      startDate: new Date(),
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 2 weeks from now
      projectId: project.id,
    },
  })

  console.log('✅ Created sprint')

  // Create bugs
  const bug1 = await prisma.bug.create({
    data: {
      key: 'DEMO-1',
      title: 'Login page not loading',
      description: 'Users cannot access the application. The login page shows a blank screen on Chrome and Firefox.',
      type: 'BUG',
      priority: 'CRITICAL',
      severity: 'BLOCKER',
      status: 'TODO',
      reporterId: alice.id,
      projectId: project.id,
      sprintId: sprint.id,
      estimate: 5,
      labels: {
        connect: [{ id: bugLabel.id }, { id: urgentLabel.id }]
      }
    },
  })

  const bug2 = await prisma.bug.create({
    data: {
      key: 'DEMO-2',
      title: 'Add dark mode support',
      description: 'Implement dark mode theme across the application for better user experience.',
      type: 'FEATURE',
      priority: 'MEDIUM',
      severity: 'MINOR',
      status: 'IN_PROGRESS',
      reporterId: alice.id,
      assigneeId: bob.id,
      projectId: project.id,
      sprintId: sprint.id,
      estimate: 8,
      labels: {
        connect: [{ id: featureLabel.id }]
      },
      watchers: {
        connect: [{ id: alice.id }, { id: bob.id }]
      }
    },
  })

  const bug3 = await prisma.bug.create({
    data: {
      key: 'DEMO-3',
      title: 'Database timeout on search',
      description: 'Search queries are taking more than 10 seconds to complete, affecting user experience.',
      type: 'BUG',
      priority: 'HIGH',
      severity: 'MAJOR',
      status: 'IN_REVIEW',
      reporterId: diana.id,
      assigneeId: charlie.id,
      projectId: project.id,
      sprintId: sprint.id,
      estimate: 3,
      labels: {
        connect: [{ id: bugLabel.id }]
      }
    },
  })

  const bug4 = await prisma.bug.create({
    data: {
      key: 'DEMO-4',
      title: 'API returns wrong status codes',
      description: 'REST API endpoints are not following HTTP standards for status codes.',
      type: 'BUG',
      priority: 'MEDIUM',
      severity: 'MAJOR',
      status: 'TESTING',
      reporterId: alice.id,
      assigneeId: bob.id,
      projectId: project.id,
      estimate: 2,
      labels: {
        connect: [{ id: bugLabel.id }]
      }
    },
  })

  const bug5 = await prisma.bug.create({
    data: {
      key: 'DEMO-5',
      title: 'Button color inconsistent',
      description: 'Primary buttons have different shades of blue across different pages.',
      type: 'IMPROVEMENT',
      priority: 'LOW',
      severity: 'TRIVIAL',
      status: 'RESOLVED',
      reporterId: alice.id,
      assigneeId: charlie.id,
      projectId: project.id,
      resolvedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      estimate: 1,
    },
  })

  const bug6 = await prisma.bug.create({
    data: {
      key: 'DEMO-6',
      title: 'Implement real-time notifications',
      description: 'Add WebSocket support for real-time notifications when bugs are updated.',
      type: 'EPIC',
      priority: 'HIGH',
      severity: 'MAJOR',
      status: 'BACKLOG',
      reporterId: alice.id,
      projectId: project.id,
      estimate: 13,
      labels: {
        connect: [{ id: featureLabel.id }]
      }
    },
  })

  console.log('✅ Created bugs')

  // Add comments
  await prisma.comment.create({
    data: {
      content: 'I can reproduce this on Safari as well. Seems to be a critical issue.',
      bugId: bug1.id,
      authorId: bob.id,
    },
  })

  await prisma.comment.create({
    data: {
      content: 'Working on the color scheme. Should have a PR ready by tomorrow.',
      bugId: bug2.id,
      authorId: bob.id,
    },
  })

  const parentComment = await prisma.comment.create({
    data: {
      content: 'Have we checked the database indexes?',
      bugId: bug3.id,
      authorId: alice.id,
    },
  })

  await prisma.comment.create({
    data: {
      content: 'Yes, added missing indexes on the search_terms table. Query time reduced from 12s to 0.8s.',
      bugId: bug3.id,
      authorId: charlie.id,
      parentId: parentComment.id,
    },
  })

  console.log('✅ Created comments')

  // Add work logs
  await prisma.workLog.create({
    data: {
      duration: 120, // 2 hours
      description: 'Implemented dark mode toggle and theme context',
      date: new Date(),
      bugId: bug2.id,
      userId: bob.id,
    },
  })

  await prisma.workLog.create({
    data: {
      duration: 90, // 1.5 hours
      description: 'Added database indexes and optimized queries',
      date: new Date(),
      bugId: bug3.id,
      userId: charlie.id,
    },
  })

  console.log('✅ Created work logs')

  // Add history
  await prisma.history.create({
    data: {
      field: 'status',
      oldValue: 'TODO',
      newValue: 'IN_PROGRESS',
      bugId: bug2.id,
      changedBy: bob.id,
    },
  })

  await prisma.history.create({
    data: {
      field: 'priority',
      oldValue: 'MEDIUM',
      newValue: 'HIGH',
      bugId: bug3.id,
      changedBy: alice.id,
    },
  })

  console.log('✅ Created history entries')

  // Add notifications
  await prisma.notification.create({
    data: {
      type: 'assigned',
      title: 'Bug assigned to you',
      message: 'DEMO-2: Add dark mode support has been assigned to you',
      bugId: bug2.id,
      userId: bob.id,
    },
  })

  await prisma.notification.create({
    data: {
      type: 'comment',
      title: 'New comment on your bug',
      message: 'Alice Johnson commented on DEMO-3: Database timeout on search',
      bugId: bug3.id,
      userId: charlie.id,
      read: true,
    },
  })

  console.log('✅ Created notifications')

  console.log('🎉 Seed completed successfully!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Seed failed:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
