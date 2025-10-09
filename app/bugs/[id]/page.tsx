'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Navigation } from '../../components/Navigation';

type Bug = {
  id: string;
  key: string;
  title: string;
  description: string;
  type: string;
  priority: string;
  severity: string;
  status: string;
  estimate: number | null;
  actualHours: number;
  dueDate: string | null;
  createdAt: string;
  updatedAt: string;
  resolvedAt: string | null;
  closedAt: string | null;
  reporter: {
    id: string;
    name: string;
    avatar: string;
    role: string;
  };
  assignee: {
    id: string;
    name: string;
    avatar: string;
    role: string;
  } | null;
  project: {
    id: string;
    name: string;
    key: string;
  };
  sprint: {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
  } | null;
  labels: Array<{
    id: string;
    name: string;
    color: string;
  }>;
  comments: Array<{
    id: string;
    content: string;
    createdAt: string;
    updatedAt: string;
    author: {
      id: string;
      name: string;
      avatar: string;
    };
    replies: Array<{
      id: string;
      content: string;
      createdAt: string;
      author: {
        id: string;
        name: string;
        avatar: string;
      };
    }>;
  }>;
  attachments: Array<{
    id: string;
    filename: string;
    url: string;
    size: number;
    mimeType: string;
    uploadedAt: string;
  }>;
  workLogs: Array<{
    id: string;
    duration: number;
    description: string;
    date: string;
    user: {
      id: string;
      name: string;
      avatar: string;
    };
  }>;
  history: Array<{
    id: string;
    field: string;
    oldValue: string | null;
    newValue: string | null;
    changedBy: string;
    changedAt: string;
  }>;
  watchers: Array<{
    id: string;
    name: string;
    avatar: string;
  }>;
};

const priorityColors: Record<string, string> = {
  CRITICAL: 'bg-red-100 text-red-800 border-red-300',
  HIGH: 'bg-orange-100 text-orange-800 border-orange-300',
  MEDIUM: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  LOW: 'bg-green-100 text-green-800 border-green-300',
};

const statusColors: Record<string, string> = {
  BACKLOG: 'bg-gray-100 text-gray-800',
  TODO: 'bg-blue-100 text-blue-800',
  IN_PROGRESS: 'bg-purple-100 text-purple-800',
  IN_REVIEW: 'bg-yellow-100 text-yellow-800',
  TESTING: 'bg-orange-100 text-orange-800',
  BLOCKED: 'bg-red-100 text-red-800',
  RESOLVED: 'bg-green-100 text-green-800',
  CLOSED: 'bg-gray-100 text-gray-800',
};

export default function BugDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [bug, setBug] = useState<Bug | null>(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [activeTab, setActiveTab] = useState<'details' | 'comments' | 'history' | 'worklog'>('details');

  useEffect(() => {
    if (params.id) {
      fetchBug();
    }
  }, [params.id]);

  const fetchBug = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/bugs/${params.id}`);
      if (response.ok) {
        const data = await response.json();
        setBug(data.bug);
      } else {
        alert('Bug not found');
        router.push('/bugs');
      }
    } catch (error) {
      console.error('Failed to fetch bug:', error);
      alert('Failed to load bug details');
    } finally {
      setLoading(false);
    }
  };

  const addComment = async () => {
    if (!newComment.trim()) return;

    try {
      const response = await fetch(`/api/bugs/${params.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newComment })
      });

      if (response.ok) {
        setNewComment('');
        fetchBug(); // Refresh to get new comment
      }
    } catch (error) {
      console.error('Failed to add comment:', error);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  if (loading) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <div className="text-xl text-gray-600 dark:text-gray-400">Loading bug details...</div>
        </div>
      </>
    );
  }

  if (!bug) {
    return (
      <>
        <Navigation />
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
          <div className="text-xl text-gray-600 dark:text-gray-400">Bug not found</div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navigation />
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <Link href="/bugs" className="text-blue-600 dark:text-blue-400 hover:underline mb-4 inline-block">
              ← Back to Bug List
            </Link>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{bug.key}</span>
                    <span className={`px-3 py-1 text-sm font-semibold rounded-full ${statusColors[bug.status]}`}>
                      {bug.status.replace('_', ' ')}
                    </span>
                    <span className={`px-3 py-1 text-sm font-semibold rounded-full border ${priorityColors[bug.priority]}`}>
                      {bug.priority}
                    </span>
                  </div>
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{bug.title}</h1>
                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <span>Type: <strong>{bug.type}</strong></span>
                    <span>Severity: <strong>{bug.severity}</strong></span>
                    <span>Created: {formatDate(bug.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Labels */}
              {bug.labels.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {bug.labels.map(label => (
                    <span
                      key={label.id}
                      className="px-3 py-1 text-sm rounded-full text-white"
                      style={{ backgroundColor: label.color }}
                    >
                      {label.name}
                    </span>
                  ))}
                </div>
              )}

              {/* Metadata Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">Reporter</label>
                  <div className="flex items-center gap-2 mt-1">
                    <img src={bug.reporter.avatar} alt={bug.reporter.name} className="w-6 h-6 rounded-full" />
                    <span className="text-sm font-medium text-gray-900 dark:text-white">{bug.reporter.name}</span>
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">Assignee</label>
                  <div className="flex items-center gap-2 mt-1">
                    {bug.assignee ? (
                      <>
                        <img src={bug.assignee.avatar} alt={bug.assignee.name} className="w-6 h-6 rounded-full" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">{bug.assignee.name}</span>
                      </>
                    ) : (
                      <span className="text-sm text-gray-500 dark:text-gray-400">Unassigned</span>
                    )}
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">Project</label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">{bug.project.name}</p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">Sprint</label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                    {bug.sprint ? bug.sprint.name : 'No Sprint'}
                  </p>
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">Story Points</label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">{bug.estimate || 'Not estimated'}</p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">Time Spent</label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">{formatDuration(bug.actualHours * 60)}</p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">Due Date</label>
                  <p className="text-sm font-medium text-gray-900 dark:text-white mt-1">
                    {bug.dueDate ? formatDate(bug.dueDate) : 'No due date'}
                  </p>
                </div>
                <div>
                  <label className="text-xs text-gray-500 dark:text-gray-400 uppercase">Watchers</label>
                  <div className="flex -space-x-2 mt-1">
                    {bug.watchers.slice(0, 5).map(watcher => (
                      <img
                        key={watcher.id}
                        src={watcher.avatar}
                        alt={watcher.name}
                        title={watcher.name}
                        className="w-6 h-6 rounded-full border-2 border-white dark:border-gray-800"
                      />
                    ))}
                    {bug.watchers.length > 5 && (
                      <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-800 flex items-center justify-center text-xs">
                        +{bug.watchers.length - 5}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div className="border-b border-gray-200 dark:border-gray-700">
              <nav className="flex space-x-8 px-6">
                {['details', 'comments', 'history', 'worklog'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm capitalize ${
                      activeTab === tab
                        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                        : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                    }`}
                  >
                    {tab}
                    {tab === 'comments' && bug.comments.length > 0 && (
                      <span className="ml-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white px-2 py-0.5 rounded-full text-xs">
                        {bug.comments.length}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>

            <div className="p-6">
              {/* Details Tab */}
              {activeTab === 'details' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Description</h2>
                    <div className="prose dark:prose-invert max-w-none">
                      <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{bug.description}</p>
                    </div>
                  </div>

                  {bug.attachments.length > 0 && (
                    <div>
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Attachments ({bug.attachments.length})</h2>
                      <div className="space-y-2">
                        {bug.attachments.map(attachment => (
                          <div key={attachment.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                            <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M8 4a3 3 0 00-3 3v4a5 5 0 0010 0V7a1 1 0 112 0v4a7 7 0 11-14 0V7a5 5 0 0110 0v4a3 3 0 11-6 0V7a1 1 0 012 0v4a1 1 0 102 0V7a3 3 0 00-3-3z" clipRule="evenodd" />
                            </svg>
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900 dark:text-white">{attachment.filename}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                {(attachment.size / 1024).toFixed(2)} KB • {formatDate(attachment.uploadedAt)}
                              </p>
                            </div>
                            <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline text-sm">
                              Download
                            </a>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Comments Tab */}
              {activeTab === 'comments' && (
                <div className="space-y-6">
                  {/* Add Comment */}
                  <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment... (Use @username to mention)"
                      className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg resize-none bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      rows={3}
                    />
                    <div className="flex justify-end mt-2">
                      <button
                        onClick={addComment}
                        disabled={!newComment.trim()}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                      >
                        Add Comment
                      </button>
                    </div>
                  </div>

                  {/* Comments List */}
                  {bug.comments.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">No comments yet. Be the first to comment!</p>
                  ) : (
                    <div className="space-y-4">
                      {bug.comments.map(comment => (
                        <div key={comment.id} className="border-l-2 border-gray-200 dark:border-gray-700 pl-4">
                          <div className="flex items-start gap-3">
                            <img src={comment.author.avatar} alt={comment.author.name} className="w-8 h-8 rounded-full" />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-gray-900 dark:text-white">{comment.author.name}</span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">{formatDate(comment.createdAt)}</span>
                              </div>
                              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{comment.content}</p>

                              {/* Replies */}
                              {comment.replies.length > 0 && (
                                <div className="mt-3 space-y-3 pl-4 border-l-2 border-gray-100 dark:border-gray-800">
                                  {comment.replies.map(reply => (
                                    <div key={reply.id} className="flex items-start gap-3">
                                      <img src={reply.author.avatar} alt={reply.author.name} className="w-6 h-6 rounded-full" />
                                      <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                          <span className="font-medium text-sm text-gray-900 dark:text-white">{reply.author.name}</span>
                                          <span className="text-xs text-gray-500 dark:text-gray-400">{formatDate(reply.createdAt)}</span>
                                        </div>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{reply.content}</p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* History Tab */}
              {activeTab === 'history' && (
                <div className="space-y-3">
                  {bug.history.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">No history available</p>
                  ) : (
                    bug.history.map(entry => (
                      <div key={entry.id} className="flex items-start gap-3 py-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <div className="flex-1">
                          <p className="text-sm text-gray-900 dark:text-white">
                            <strong className="capitalize">{entry.field}</strong> changed
                            {entry.oldValue && <span className="text-gray-500"> from <strong>{entry.oldValue}</strong></span>}
                            {entry.newValue && <span className="text-gray-500"> to <strong>{entry.newValue}</strong></span>}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(entry.changedAt)}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* Work Log Tab */}
              {activeTab === 'worklog' && (
                <div className="space-y-4">
                  {bug.workLogs.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">No work logged yet</p>
                  ) : (
                    bug.workLogs.map(log => (
                      <div key={log.id} className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <img src={log.user.avatar} alt={log.user.name} className="w-8 h-8 rounded-full" />
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-gray-900 dark:text-white">{log.user.name}</span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">logged {formatDuration(log.duration)}</span>
                          </div>
                          {log.description && (
                            <p className="text-sm text-gray-700 dark:text-gray-300 mb-1">{log.description}</p>
                          )}
                          <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(log.date)}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
