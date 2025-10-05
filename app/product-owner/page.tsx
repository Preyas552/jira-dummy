'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bug, Priority, Status } from '@/lib/bugTracker';

export default function ProductOwnerPage() {
  const router = useRouter();
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [stats, setStats] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0 });
  const [filter, setFilter] = useState<'all' | Status>('all');
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [description, setDescription] = useState('');

  const fetchBugs = async () => {
    try {
      const response = await fetch('/api/bugs');
      const data = await response.json();
      setBugs(data.bugs || []);
    } catch (error) {
      console.error('Failed to fetch bugs:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/bugs/stats');
      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  useEffect(() => {
    fetchBugs();
    fetchStats();
    const interval = setInterval(() => {
      fetchBugs();
      fetchStats();
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/bugs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, priority, description }),
      });

      if (response.ok) {
        setTitle('');
        setDescription('');
        setPriority(Priority.MEDIUM);
        setShowForm(false);
        fetchBugs();
        fetchStats();
      }
    } catch (error) {
      alert('Failed to create bug');
    } finally {
      setLoading(false);
    }
  };

  const filteredBugs = filter === 'all'
    ? bugs
    : bugs.filter(bug => bug.status === filter);

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case Priority.CRITICAL: return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case Priority.HIGH: return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200';
      case Priority.MEDIUM: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case Priority.LOW: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  const getStatusColor = (status: Status) => {
    switch (status) {
      case Status.OPEN: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case Status.IN_PROGRESS: return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      case Status.RESOLVED: return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Product Owner Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-300">Manage and track bugs</p>
          </div>
          <button
            onClick={() => router.push('/')}
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
          >
            ← Back to Home
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</div>
            <div className="text-gray-600 dark:text-gray-300">Total Bugs</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-3xl font-bold text-blue-600">{stats.open}</div>
            <div className="text-gray-600 dark:text-gray-300">Open</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-3xl font-bold text-purple-600">{stats.inProgress}</div>
            <div className="text-gray-600 dark:text-gray-300">In Progress</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-3xl font-bold text-green-600">{stats.resolved}</div>
            <div className="text-gray-600 dark:text-gray-300">Resolved</div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-lg ${filter === 'all' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilter(Status.OPEN)}
              className={`px-4 py-2 rounded-lg ${filter === Status.OPEN ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            >
              Open
            </button>
            <button
              onClick={() => setFilter(Status.IN_PROGRESS)}
              className={`px-4 py-2 rounded-lg ${filter === Status.IN_PROGRESS ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            >
              In Progress
            </button>
            <button
              onClick={() => setFilter(Status.RESOLVED)}
              className={`px-4 py-2 rounded-lg ${filter === Status.RESOLVED ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            >
              Resolved
            </button>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg shadow-md"
          >
            {showForm ? 'Cancel' : '+ Submit New Bug'}
          </button>
        </div>

        {/* Bug Form */}
        {showForm && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">Submit New Bug</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Brief description of the bug"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Priority *
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value={Priority.LOW}>Low</option>
                  <option value={Priority.MEDIUM}>Medium</option>
                  <option value={Priority.HIGH}>High</option>
                  <option value={Priority.CRITICAL}>Critical</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Detailed description of the bug"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Submit Bug'}
              </button>
            </form>
          </div>
        )}

        {/* Bug List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
              Bugs ({filteredBugs.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredBugs.length === 0 ? (
              <div className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                No bugs found
              </div>
            ) : (
              filteredBugs.map((bug) => (
                <div key={bug.bugId} className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-750">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-sm text-gray-500 dark:text-gray-400">
                          {bug.bugId}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${getPriorityColor(bug.priority)}`}>
                          {bug.priority}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(bug.status)}`}>
                          {bug.status}
                        </span>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {bug.title}
                      </h3>
                      {bug.description && (
                        <p className="text-gray-600 dark:text-gray-300 text-sm mt-1">
                          {bug.description}
                        </p>
                      )}
                    </div>
                    <div className="text-right text-sm text-gray-500 dark:text-gray-400">
                      {bug.assignedTo !== 'Unassigned' && (
                        <div>Assigned to: <strong>{bug.assignedTo}</strong></div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
