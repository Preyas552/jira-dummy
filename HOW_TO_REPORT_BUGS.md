# 🐛 How to Report Bugs

## Quick Answer

You can report bugs in **3 ways**:

### 1. 🖱️ Using the Web UI (Easiest)

**Steps:**
1. Start the application: `npm run dev`
2. Open `http://localhost:3000`
3. Click the **"+ Report Bug"** button in the navigation bar (top right)
4. Fill out the form:
   - Title (required) - e.g., "Login button not working"
   - Description (required) - Detailed explanation
   - Type - BUG, FEATURE, TASK, etc.
   - Priority - LOW, MEDIUM, HIGH, CRITICAL
   - Severity - TRIVIAL, MINOR, MAJOR, CRITICAL, BLOCKER
   - Project - Select from dropdown
   - Assign To - Optional, select a developer
   - Story Points - Optional estimate
   - Due Date - Optional deadline
5. Click **"🐛 Create Bug"**
6. You'll be redirected to the bug list

**Direct Link:** `http://localhost:3000/bugs/new`

### 2. 🔧 Using the API (For Developers)

**Endpoint:** `POST /api/bugs`

**Example with curl:**
```bash
curl -X POST http://localhost:3000/api/bugs \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Login button not working",
    "description": "Users cannot login on mobile devices. Steps to reproduce:\n1. Open app on iPhone\n2. Enter credentials\n3. Tap login button\n4. Nothing happens",
    "priority": "HIGH",
    "severity": "MAJOR",
    "type": "BUG",
    "projectId": "your-project-id"
  }'
```

**Example with JavaScript:**
```javascript
const response = await fetch('http://localhost:3000/api/bugs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    title: 'Login button not working',
    description: 'Detailed description here...',
    priority: 'HIGH',
    severity: 'MAJOR',
    type: 'BUG',
    projectId: 'clxxxxx', // Get from /api/projects
    assigneeId: 'clxxxxx', // Optional, get from /api/users
    estimate: 5, // Optional story points
    dueDate: '2025-10-15', // Optional
    labels: ['label-id-1', 'label-id-2'] // Optional
  })
});

const data = await response.json();
console.log(`Bug created: ${data.bug.key}`);
```

**Required Fields:**
- `title` (string, max 200 chars)
- `description` (string, max 10,000 chars)
- `priority` (enum: LOW, MEDIUM, HIGH, CRITICAL)
- `projectId` (string)

**Optional Fields:**
- `type` (enum: BUG, FEATURE, IMPROVEMENT, TASK, EPIC) - defaults to BUG
- `severity` (enum: TRIVIAL, MINOR, MAJOR, CRITICAL, BLOCKER) - defaults to MAJOR
- `assigneeId` (string)
- `sprintId` (string)
- `estimate` (number) - story points
- `dueDate` (ISO date string)
- `labels` (array of label IDs)

### 3. 📊 Directly in Database (Advanced)

Using Prisma Studio:
```bash
npx prisma studio
```

Then navigate to `http://localhost:5555` and manually create entries in the `Bug` table.

## 📍 Where to Access the Bug Form

The bug report form is available at multiple locations:

1. **Navigation Bar** - Top right on every page
   - Click "+ Report Bug" button

2. **Bug List Page** - `http://localhost:3000/bugs`
   - Top right "Report Bug" button

3. **Direct URL** - `http://localhost:3000/bugs/new`
   - Bookmark this for quick access

## 📋 Form Fields Explained

### Required Fields

| Field | Description | Example |
|-------|-------------|---------|
| **Title** | Short summary of the bug | "Login button not working on mobile" |
| **Description** | Detailed explanation with steps to reproduce | "When users tap the login button on iPhone 12, nothing happens..." |
| **Priority** | How urgent is this? | HIGH (for critical issues blocking users) |
| **Project** | Which project does this belong to? | DEMO Project |

### Optional Fields

| Field | Description | Example |
|-------|-------------|---------|
| **Type** | Category of the issue | BUG (default), FEATURE, TASK, etc. |
| **Severity** | Impact level | MAJOR (default), BLOCKER for critical bugs |
| **Assign To** | Developer to work on this | Bob Smith |
| **Story Points** | Effort estimate | 5 points |
| **Due Date** | Deadline | 2025-10-20 |

## ✅ Tips for Good Bug Reports

### DO:
✅ Write clear, descriptive titles
✅ Include steps to reproduce
✅ Describe expected vs actual behavior
✅ Add error messages or screenshots (description)
✅ Mention browser/device details
✅ Set appropriate priority (be honest!)

### DON'T:
❌ Use vague titles like "It doesn't work"
❌ Leave description empty
❌ Mark everything as CRITICAL
❌ Combine multiple issues in one report
❌ Forget to mention how to reproduce

## 📝 Example Good Bug Report

**Title:** "Search results page crashes when filtering by date range"

**Description:**
```
## Steps to Reproduce
1. Navigate to /search
2. Enter "test" in search box
3. Click "Filter by Date"
4. Select date range: Jan 1, 2025 - Dec 31, 2025
5. Click "Apply Filters"

## Expected Behavior
Search results should be filtered by the selected date range

## Actual Behavior
Page shows error: "Cannot read property 'toISOString' of undefined"
Browser console shows TypeError at SearchPage.tsx:145

## Environment
- Browser: Chrome 120
- OS: macOS 14.2
- User Role: Product Owner
- Reproducible: Yes, 100% of the time
```

**Priority:** HIGH
**Severity:** MAJOR
**Type:** BUG

## 🔍 After Reporting

Once you submit a bug:

1. **Automatic Actions:**
   - Bug gets a unique key (e.g., DEMO-7)
   - Status set to TODO
   - Reporter recorded (currently first user in DB)
   - Timestamp added
   - History entry created
   - If assigned, assignee gets notification

2. **View Your Bug:**
   - Go to Bug List (`/bugs`)
   - Find your bug by key or title
   - Click to view details (coming soon)

3. **Track Progress:**
   - Check Kanban board (`/kanban`) to see status
   - View Analytics (`/analytics`) for overall metrics
   - Get notified when someone comments or updates

## 🚀 Quick Start

```bash
# Start the application
cd "/home/preyas/Documents/Jira dummy/bug-tracker-nextjs"
npm run dev

# Open in browser
# http://localhost:3000

# Click "+ Report Bug" in top navigation
# Fill the form
# Submit!
```

## 📊 Integration Examples

### From External Script
```javascript
// report-bug.js
async function reportBug(bugData) {
  const response = await fetch('http://localhost:3000/api/bugs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: bugData.title,
      description: bugData.description,
      priority: bugData.priority || 'MEDIUM',
      type: 'BUG',
      projectId: 'clxxxxx' // Your project ID
    })
  });

  return response.json();
}

// Usage
await reportBug({
  title: 'API timeout on /users endpoint',
  description: 'GET /users takes >30s to respond',
  priority: 'HIGH'
});
```

### From Test Scripts
```javascript
// In your test file
afterEach(async () => {
  if (testFailed) {
    await fetch('http://localhost:3000/api/bugs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: `Test failed: ${testName}`,
        description: `Error: ${errorMessage}\n\nStack: ${stackTrace}`,
        priority: 'MEDIUM',
        type: 'BUG',
        projectId: process.env.PROJECT_ID
      })
    });
  }
});
```

## 🆘 Troubleshooting

### "Project not found" error
- Make sure you've run the seed script: `npm run db:seed`
- Get valid project IDs: `curl http://localhost:3000/api/projects`

### Form doesn't submit
- Check browser console for errors
- Verify all required fields are filled
- Make sure server is running (`npm run dev`)

### Can't find the form
- URL: `http://localhost:3000/bugs/new`
- Or click "+ Report Bug" in navigation bar

## 📞 Need Help?

- Check the main README: `README_ENHANCED.md`
- View API documentation in README
- Run Prisma Studio to inspect data: `npx prisma studio`

---

**Now go report some bugs!** 🐛
