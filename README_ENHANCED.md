# 🐛 Professional Bug Tracking System

A modern, production-ready bug tracking system built with **Next.js 15**, **React 19**, **Prisma ORM**, and **TypeScript**. This system provides enterprise-level features for managing bugs, tracking progress, and collaborating with your team.

## 🚀 Features

### Core Functionality
- ✅ **Advanced Bug Management** - Create, edit, assign, and track bugs with 30+ fields
- 🔍 **Powerful Search & Filtering** - Full-text search with faceted filtering
- 📊 **Kanban Board** - Drag-and-drop interface for visual workflow management
- 📈 **Analytics Dashboard** - Real-time metrics, team performance, and insights
- 💬 **Comments & @Mentions** - Threaded discussions with user mentions
- 📎 **File Attachments** - Support for uploading files to bugs
- 👁️ **Watchers** - Subscribe to bug updates
- 📜 **Activity History** - Full audit trail of all changes
- 🔔 **Notifications** - Get notified about assignments, mentions, and updates

### Technical Features
- 🗄️ **SQLite Database** - Persistent data storage with Prisma ORM
- 🎯 **Type Safety** - Full TypeScript coverage
- ✨ **Input Validation** - Zod schema validation
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- ⚡ **Optimized Performance** - Server-side rendering and API routes
- 🎨 **Modern UI** - Clean design with Tailwind CSS

## 📋 Database Schema

### Models

#### Bug
- Basic info: title, description, key (e.g., DEMO-1)
- Classification: type (BUG, FEATURE, TASK, etc.), priority, severity, status
- Assignment: reporter, assignee, watchers
- Organization: project, sprint, labels
- Time tracking: estimate, actual hours, due date
- Metadata: created, updated, resolved timestamps

#### User
- Profile: name, email, avatar, role
- Relations: reported bugs, assigned bugs, comments, work logs

#### Project
- Info: name, key, description
- Relations: bugs, sprints, labels

#### Sprint
- Details: name, goal, start/end dates
- Relations: bugs

#### Label
- Customizable tags with colors

#### Comment
- Threaded discussions with parent/child relationships
- Support for @mentions

#### WorkLog
- Time tracking with duration and description

#### History
- Complete audit trail of all changes

#### Notification
- User notifications for mentions, assignments, status changes

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| **Next.js 15** | React framework with App Router |
| **React 19** | UI library |
| **TypeScript** | Type safety |
| **Prisma** | ORM and database migrations |
| **SQLite** | Database (easily swappable for PostgreSQL) |
| **Tailwind CSS** | Styling |
| **Zod** | Schema validation |
| **@hello-pangea/dnd** | Drag and drop for Kanban |

## 📦 Installation

### Prerequisites
- Node.js 18+
- npm or yarn

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone <your-repo>
   cd bug-tracker-nextjs
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up the database**
   ```bash
   # Generate Prisma client
   npx prisma generate

   # Run migrations
   npx prisma migrate dev

   # Seed demo data
   npm run db:seed
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to `http://localhost:3000`

## 🎯 Usage

### Main Pages

#### Home Page (`/`)
- Overview of the system
- Quick navigation to all features
- Live bug count

#### Bug List (`/bugs`)
- View all bugs in a table format
- Advanced filtering by status, priority, type, assignee, project
- Full-text search across title, description, and key
- Pagination support
- Quick view of comments, attachments, and watchers

#### Kanban Board (`/kanban`)
- Visual workflow management
- Drag and drop bugs between columns
- Color-coded by priority
- Real-time status updates
- Filter by project

#### Analytics Dashboard (`/analytics`)
- Key metrics: total bugs, resolution rate, avg time to resolution
- Distribution charts for status, priority, type, severity
- Team performance table with resolution rates
- Timeline of bugs created vs resolved
- Filter by project or sprint

### API Endpoints

#### Bugs
- `GET /api/bugs` - List bugs with filtering and pagination
- `POST /api/bugs` - Create a new bug
- `GET /api/bugs/:id` - Get bug details with all relations
- `PATCH /api/bugs/:id` - Update bug fields
- `DELETE /api/bugs/:id` - Delete a bug
- `POST /api/bugs/search` - Advanced search with facets

#### Comments
- `GET /api/bugs/:id/comments` - Get all comments for a bug
- `POST /api/bugs/:id/comments` - Add a comment (supports @mentions)

#### Watchers
- `GET /api/bugs/:id/watchers` - Get watchers
- `POST /api/bugs/:id/watchers` - Add a watcher
- `DELETE /api/bugs/:id/watchers` - Remove a watcher

#### Analytics
- `GET /api/analytics` - Get comprehensive analytics data

#### Users & Projects
- `GET /api/users` - List all users
- `GET /api/projects` - List all projects

## 🎨 UI Components

### Priority Indicators
- 🔴 **CRITICAL** - Red border and badge
- 🟠 **HIGH** - Orange border and badge
- 🟡 **MEDIUM** - Yellow border and badge
- 🟢 **LOW** - Green border and badge

### Status Colors
- **BACKLOG** - Gray
- **TODO** - Blue
- **IN_PROGRESS** - Purple
- **IN_REVIEW** - Yellow
- **TESTING** - Orange
- **BLOCKED** - Red
- **RESOLVED** - Green
- **CLOSED** - Gray

## 📊 Workflow

### Bug Lifecycle

```
BACKLOG → TODO → IN_PROGRESS → IN_REVIEW → TESTING → RESOLVED → CLOSED
              ↓
            BLOCKED (can go back to any previous state)
```

### Typical Usage Flow

1. **Product Owner** creates a bug with title, description, priority, and assigns to project
2. **Developer** picks the bug from TODO (changes status to IN_PROGRESS)
3. Developer adds comments, work logs, and attachments while working
4. Developer moves to IN_REVIEW when ready for review
5. **Reviewer** tests and either moves to TESTING or back to IN_PROGRESS
6. **Tester** verifies and moves to RESOLVED
7. **Product Owner** verifies and closes (CLOSED status)

## 🔧 Configuration

### Database Configuration

The system uses SQLite by default for easy setup. To switch to PostgreSQL:

1. Update `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

2. Update `.env`:
   ```
   DATABASE_URL="postgresql://user:password@localhost:5432/bugtracker"
   ```

3. Run migrations:
   ```bash
   npx prisma migrate dev
   ```

### Environment Variables

Create a `.env` file:

```env
DATABASE_URL="file:./dev.db"

# Optional: For production deployments
# DATABASE_URL="postgresql://..."
# NEXTAUTH_URL="https://yourdomain.com"
# NEXTAUTH_SECRET="your-secret"
```

## 🧪 Testing

### Manual Testing

1. Run the seed script to create demo data:
   ```bash
   npm run db:seed
   ```

2. This creates:
   - 4 users (Alice, Bob, Charlie, Diana) with different roles
   - 1 project (DEMO)
   - Multiple labels (bug, feature, urgent)
   - 6 bugs in various states
   - Comments and work logs
   - Sample notifications

### Database Inspection

Use Prisma Studio to view and edit data:
```bash
npx prisma studio
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

**Note**: For production, switch to PostgreSQL or another persistent database.

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npx prisma generate
RUN npm run build
CMD ["npm", "start"]
```

## 🎓 Architecture

### Folder Structure

```
bug-tracker-nextjs/
├── app/
│   ├── api/              # API routes
│   │   ├── bugs/         # Bug CRUD operations
│   │   ├── analytics/    # Analytics endpoints
│   │   ├── users/        # User management
│   │   └── projects/     # Project management
│   ├── bugs/             # Bug list page
│   ├── kanban/           # Kanban board page
│   ├── analytics/        # Analytics dashboard
│   └── page.tsx          # Home page
├── lib/
│   └── prisma.ts         # Prisma client singleton
├── prisma/
│   ├── schema.prisma     # Database schema
│   ├── seed.ts           # Seed script
│   └── migrations/       # Database migrations
└── package.json
```

### Design Patterns

- **API Routes**: RESTful API design with proper HTTP methods
- **Prisma Relations**: Normalized database with foreign keys
- **Type Safety**: Zod validation at API boundaries, TypeScript everywhere
- **Server Components**: Next.js App Router with RSC
- **Optimistic Updates**: UI updates before server confirmation (Kanban)
- **Error Handling**: Try-catch blocks with proper error responses

## 🔜 Future Enhancements

### Planned Features
- [ ] Real-time updates with WebSockets/Pusher
- [ ] Authentication with NextAuth.js
- [ ] File upload to S3/Cloudinary
- [ ] Email notifications
- [ ] Bulk operations
- [ ] Custom fields
- [ ] Sprint management
- [ ] Burndown charts
- [ ] CSV/Excel export
- [ ] Keyboard shortcuts & command palette
- [ ] Dark mode
- [ ] Mobile app (React Native)

### Integration Opportunities
- GitHub/GitLab integration for commit linking
- Slack notifications
- Jira import/export
- CI/CD pipeline integration
- Time tracking tools (Toggl, Harvest)

## 📝 API Examples

### Create a Bug

```javascript
const response = await fetch('/api/bugs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Login button not working',
    description: 'Users cannot login on mobile devices',
    priority: 'HIGH',
    severity: 'MAJOR',
    type: 'BUG',
    projectId: 'project-id',
    assigneeId: 'user-id',
    labels: ['label-id-1', 'label-id-2']
  })
});

const { bug } = await response.json();
```

### Search Bugs

```javascript
const response = await fetch('/api/bugs/search', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: 'login',
    filters: {
      status: ['TODO', 'IN_PROGRESS'],
      priority: ['HIGH', 'CRITICAL'],
      assigneeId: 'user-id'
    },
    page: 1,
    pageSize: 25
  })
});

const { bugs, total, facets } = await response.json();
```

### Add a Comment with Mention

```javascript
const response = await fetch('/api/bugs/bug-id/comments', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    content: 'Hey @[Alice Johnson](user-id), can you take a look at this?',
    parentId: null // or comment-id for replies
  })
});

const { comment } = await response.json();
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Built with inspiration from Jira, Linear, and GitHub Issues
- Uses the Linda tuple space model for distributed coordination
- Designed for educational and professional use

## 📞 Support

For questions or issues:
- Open an issue on GitHub
- Check the documentation
- Review the API examples above

---

**Made with ❤️ using Next.js and modern web technologies**
