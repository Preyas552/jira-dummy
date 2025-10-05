import { TupleSpace } from './tupleSpace';

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical',
}

export enum Status {
  OPEN = 'Open',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved',
}

export interface Bug {
  bugId: string;
  title: string;
  priority: Priority;
  status: Status;
  assignedTo: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

type BugTuple = [string, string, string, string, string];

export class BugTracker {
  private tupleSpace: TupleSpace;

  constructor() {
    this.tupleSpace = new TupleSpace();
  }

  /**
   * Generate a unique bug ID (8 characters)
   */
  private generateBugId(): string {
    return Math.random().toString(36).substring(2, 10);
  }

  /**
   * Convert Bug to tuple for storage
   */
  private bugToTuple(bug: Bug): BugTuple {
    return [bug.bugId, bug.title, bug.priority, bug.status, bug.assignedTo];
  }

  /**
   * Convert tuple to Bug object
   */
  private tupleToObject(tuple: BugTuple, description: string = ''): Bug {
    const [bugId, title, priority, status, assignedTo] = tuple;
    return {
      bugId,
      title,
      priority: priority as Priority,
      status: status as Status,
      assignedTo,
      description,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * Submit a new bug to the system (Product Owner operation)
   */
  submitBug(title: string, priority: Priority, description: string = ''): string {
    const bug: Bug = {
      bugId: this.generateBugId(),
      title,
      priority,
      status: Status.OPEN,
      assignedTo: 'Unassigned',
      description,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tupleSpace.out(this.bugToTuple(bug));
    return bug.bugId;
  }

  /**
   * Pick an unassigned bug for development (Developer operation)
   */
  pickBug(developerName: string): Bug | null {
    // Look for any unassigned, open bug
    const template: any[] = [null, null, null, Status.OPEN, 'Unassigned'];
    const bugTuple = this.tupleSpace.inp(template);

    if (bugTuple) {
      // Create updated bug with developer assigned and in progress
      const bug = this.tupleToObject(bugTuple as BugTuple);
      bug.status = Status.IN_PROGRESS;
      bug.assignedTo = developerName;
      bug.updatedAt = new Date();

      // Put the updated bug back in tuple space
      this.tupleSpace.out(this.bugToTuple(bug));
      return bug;
    }

    return null;
  }

  /**
   * Resolve a bug (Developer operation)
   */
  resolveBug(bugId: string, developerName: string): boolean {
    // Look for the specific bug assigned to this developer
    const template: any[] = [bugId, null, null, Status.IN_PROGRESS, developerName];
    const bugTuple = this.tupleSpace.inp(template);

    if (bugTuple) {
      // Create resolved bug
      const bug = this.tupleToObject(bugTuple as BugTuple);
      bug.status = Status.RESOLVED;
      bug.updatedAt = new Date();

      // Put the resolved bug back in tuple space
      this.tupleSpace.out(this.bugToTuple(bug));
      return true;
    }

    return false;
  }

  /**
   * Get all bugs in the system
   */
  getAllBugs(): Bug[] {
    const tuples = this.tupleSpace.getAllTuples();
    return tuples.map(t => this.tupleToObject(t as BugTuple));
  }

  /**
   * Get all bugs with a specific status
   */
  getBugsByStatus(status: Status): Bug[] {
    const bugs = this.getAllBugs();
    return bugs.filter(bug => bug.status === status);
  }

  /**
   * Get all bugs assigned to a specific developer
   */
  getBugsByDeveloper(developerName: string): Bug[] {
    const bugs = this.getAllBugs();
    return bugs.filter(bug => bug.assignedTo === developerName);
  }

  /**
   * Get all available (unassigned, open) bugs
   */
  getAvailableBugs(): Bug[] {
    return this.getBugsByStatus(Status.OPEN);
  }

  /**
   * Get system statistics
   */
  getStats(): {
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
  } {
    const bugs = this.getAllBugs();
    return {
      total: bugs.length,
      open: bugs.filter(b => b.status === Status.OPEN).length,
      inProgress: bugs.filter(b => b.status === Status.IN_PROGRESS).length,
      resolved: bugs.filter(b => b.status === Status.RESOLVED).length,
    };
  }

  /**
   * Create sample bugs for demo
   */
  createDemoBugs(): void {
    const sampleBugs = [
      { title: 'Login page not loading', priority: Priority.CRITICAL, description: 'Users cannot access the application' },
      { title: 'Button color inconsistent', priority: Priority.LOW, description: 'Design inconsistency in UI' },
      { title: 'Database timeout on search', priority: Priority.HIGH, description: 'Search queries taking too long' },
      { title: 'Memory leak in data processing', priority: Priority.MEDIUM, description: 'Application consuming too much memory' },
      { title: 'API returns wrong status codes', priority: Priority.HIGH, description: 'REST API not following standards' },
      { title: 'CSS not loading on mobile', priority: Priority.MEDIUM, description: 'Mobile users see unstyled pages' },
      { title: 'Session timeout too short', priority: Priority.LOW, description: 'Users complaining about frequent logouts' },
      { title: 'File upload fails for large files', priority: Priority.HIGH, description: 'Users cannot upload files > 10MB' },
    ];

    sampleBugs.forEach(bug => {
      this.submitBug(bug.title, bug.priority, bug.description);
    });
  }
}

// Singleton instance for the application
let bugTrackerInstance: BugTracker | null = null;

export function getBugTrackerInstance(): BugTracker {
  if (!bugTrackerInstance) {
    bugTrackerInstance = new BugTracker();
  }
  return bugTrackerInstance;
}
