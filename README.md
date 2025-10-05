# Distributed Bug Tracking System - Next.js

A modern distributed bug tracking system built with **Next.js**, **React**, and **TypeScript**, implementing the Linda tuple space model for coordination between Product Owners and Developers.

## Overview

This web application demonstrates distributed coordination using the Linda tuple space model. Product Owners and Developers communicate only through a shared tuple space - no direct communication between roles.

### Key Features

- 🚀 **Modern Web Stack**: Built with Next.js 15, React 19, and TypeScript
- 🎨 **Beautiful UI**: Tailwind CSS for responsive, modern design
- ⚡ **Real-time Updates**: Auto-refresh every 2 seconds to show live changes
- 🔒 **Atomic Operations**: Tuple space ensures bug assignment without race conditions
- 🎯 **Pattern Matching**: Efficient tuple matching and retrieval
- 📊 **Live Statistics**: Real-time bug counts and progress tracking
- 🌓 **Dark Mode**: Automatic dark mode support

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│ Product Owner   │    │   Tuple Space   │    │   Developer     │
│   Web UI        │    │   (Backend)     │    │   Web UI        │
│                 │    │                 │    │                 │
│ - Submit bugs   │◄──►│ - out(tuple)    │◄──►│ - Pick bugs     │
│ - View status   │    │ - inp(template) │    │ - Resolve bugs  │
│ - Statistics    │    │ - rd(template)  │    │ - View assigned │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Tech Stack

- **Frontend**: React 19, Next.js 15 (App Router)
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Backend**: Next.js API Routes
- **State Management**: React Hooks + Client-side polling

## Project Structure

```
bug-tracker-nextjs/
├── app/
│   ├── api/                    # API routes
│   │   ├── bugs/
│   │   │   ├── route.ts       # GET all bugs, POST new bug
│   │   │   ├── pick/route.ts  # POST pick bug
│   │   │   ├── resolve/route.ts # POST resolve bug
│   │   │   ├── stats/route.ts # GET statistics
│   │   │   └── developer/[name]/route.ts # GET bugs by developer
│   │   └── demo/route.ts      # POST create demo data
│   ├── product-owner/
│   │   └── page.tsx           # Product Owner UI
│   ├── developer/
│   │   └── page.tsx           # Developer UI
│   ├── page.tsx               # Home page / Role selection
│   ├── layout.tsx             # Root layout
│   └── globals.css            # Global styles
├── lib/
│   ├── tupleSpace.ts          # Tuple space implementation
│   └── bugTracker.ts          # Bug tracker logic
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── README.md
```

## Installation & Setup

### Prerequisites

- Node.js 18+ and npm

### Quick Start

1. **Navigate to the project directory**:
   ```bash
   cd bug-tracker-nextjs
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser** and navigate to:
   ```
   http://localhost:3000
   ```

5. **Production build** (optional):
   ```bash
   npm run build
   npm start
   ```

## Usage Guide

### Home Page

The landing page provides:
- Overview of the system
- Role selection (Product Owner or Developer)
- **Load Demo Data** button to create 8 sample bugs

### Product Owner Interface

**Path**: `/product-owner`

**Features**:
- **Submit New Bug**: Create bugs with title, description, and priority
- **View All Bugs**: Complete bug list with real-time updates
- **Filter by Status**: Open, In Progress, Resolved
- **Statistics Dashboard**: Total bugs, open, in progress, and resolved counts
- **Auto-refresh**: Updates every 2 seconds

**Bug Priorities**: Critical, High, Medium, Low

### Developer Interface

**Path**: `/developer`

**Features**:
- **Developer Login**: Enter your name to identify yourself
- **Pick Bug**: Claim an available bug (atomic operation)
- **Resolve Bug**: Mark your assigned bugs as resolved
- **View Options**:
  - My Bugs: Your assigned bugs
  - Available: Unassigned open bugs
  - All Bugs: System-wide view
- **Statistics**: Available, in progress, and resolved counts
- **Auto-refresh**: Updates every 2 seconds

### Workflow

1. **Load Demo Data** or submit bugs as Product Owner
2. Open multiple browser tabs/windows as different developers
3. Each developer picks available bugs
4. Work on bugs and resolve them
5. Watch real-time updates across all interfaces

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/bugs` | Get all bugs |
| POST | `/api/bugs` | Submit new bug |
| POST | `/api/bugs/pick` | Pick an available bug |
| POST | `/api/bugs/resolve` | Resolve a bug |
| GET | `/api/bugs/stats` | Get system statistics |
| GET | `/api/bugs/developer/:name` | Get bugs by developer |
| POST | `/api/demo` | Create demo bugs |

### Example API Usage

**Submit a bug**:
```bash
curl -X POST http://localhost:3000/api/bugs \
  -H "Content-Type: application/json" \
  -d '{"title":"Login broken","priority":"High","description":"Users cannot login"}'
```

**Pick a bug**:
```bash
curl -X POST http://localhost:3000/api/bugs/pick \
  -H "Content-Type: application/json" \
  -d '{"developerName":"Alice"}'
```

**Resolve a bug**:
```bash
curl -X POST http://localhost:3000/api/bugs/resolve \
  -H "Content-Type: application/json" \
  -d '{"bugId":"abc123","developerName":"Alice"}'
```

## Technical Implementation

### Tuple Space (Linda Model)

The `TupleSpace` class implements:
- `out(tuple)`: Insert tuple into space
- `inp(template)`: Remove and return matching tuple
- `rd(template)`: Read matching tuple without removal
- Pattern matching with `null` as wildcard

### Bug Data Structure

Bugs are stored as tuples:
```typescript
[bugId, title, priority, status, assignedTo]
```

### Singleton Pattern

The `BugTracker` instance is shared across all API routes to maintain consistent state during the session.

## Concurrency & Atomicity

- **Atomic Bug Assignment**: Only one developer can pick a specific bug
- **Pattern Matching**: Efficient tuple matching ensures correct bug state transitions
- **No Race Conditions**: Tuple space operations are atomic
- **Real-time Sync**: Polling ensures all clients see latest state

## Development

### Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm start        # Start production server
npm run lint     # Run ESLint
```

### Adding Features

**New API Route**:
1. Create file in `app/api/your-route/route.ts`
2. Export GET, POST, etc. functions
3. Use `getBugTrackerInstance()` to access shared state

**New Page**:
1. Create folder in `app/your-page/`
2. Add `page.tsx` with your component
3. Update navigation links

## Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t bug-tracker .
docker run -p 3000:3000 bug-tracker
```

## Comparison with Python Version

| Feature | Python (CLI) | Next.js (Web) |
|---------|--------------|---------------|
| Interface | Terminal/Console | Modern Web UI |
| Updates | Manual refresh | Auto-refresh (2s) |
| Styling | Text-based | Tailwind CSS |
| Concurrency | Threading | Singleton + API |
| Deployment | Local only | Web deployable |
| User Experience | Developer-friendly | User-friendly |

## Limitations

- **In-Memory Storage**: No persistence (restarts clear data)
- **Single Instance**: Not suitable for multi-server deployment without modifications
- **Polling**: Uses polling instead of WebSockets for simplicity

## Future Enhancements

- [ ] WebSocket support for real-time updates
- [ ] Database persistence (PostgreSQL/MongoDB)
- [ ] User authentication
- [ ] Bug comments and history
- [ ] File attachments
- [ ] Advanced filtering and search
- [ ] Email notifications
- [ ] Bug dependencies
- [ ] Time tracking
- [ ] Export reports (CSV, PDF)

## License

This project is provided as-is for educational purposes.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Note**: This implementation demonstrates tuple space concepts in a modern web application. For production use, consider adding persistence, authentication, WebSocket support, and proper error handling.
