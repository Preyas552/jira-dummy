'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bug, Priority, Status } from '@/lib/bugTracker';

export default function DeveloperPage() {
  const router = useRouter();
  const [developerName, setDeveloperName] = useState('');
  const [nameSet, setNameSet] = useState(false);
  const [bugs, setBugs] = useState<Bug[]>([]);
  const [myBugs, setMyBugs] = useState<Bug[]>([]);
  const [availableBugs, setAvailableBugs] = useState<Bug[]>([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<'my' | 'available' | 'all'>('my');

  const fetchBugs = async () => {
    if (!nameSet) return;

    try {
      const [allResponse, myResponse] = await Promise.all([
        fetch('/api/bugs'),
        fetch(`/api/bugs/developer/${encodeURIComponent(developerName)}`),
      ]);

      const allData = await allResponse.json();
      const myData = await myResponse.json();

      setBugs(allData.bugs || []);
      setMyBugs(myData.bugs || []);
      setAvailableBugs((allData.bugs || []).filter((b: Bug) => b.status === Status.OPEN));
    } catch (error) {
      console.error('Failed to fetch bugs:', error);
    }
  };

  useEffect(() => {
    if (nameSet) {
      fetchBugs();
      const interval = setInterval(fetchBugs, 2000);
      return () => clearInterval(interval);
    }
  }, [nameSet, developerName]);

  const handleSetName = (e: React.FormEvent) => {
    e.preventDefault();
    if (developerName.trim()) {
      setNameSet(true);
    }
  };

  const handlePickBug = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/bugs/pick', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ developerName }),
      });

      if (response.ok) {
        await fetchBugs();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to pick bug');
      }
    } catch (error) {
      alert('Failed to pick bug');
    } finally {
      setLoading(false);
    }
  };

  const handleResolveBug = async (bugId: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/bugs/resolve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bugId, developerName }),
      });

      if (response.ok) {
        await fetchBugs();
      } else {
        const data = await response.json();
        alert(data.error || 'Failed to resolve bug');
      }
    } catch (error) {
      alert('Failed to resolve bug');
    } finally {
      setLoading(false);
    }
  };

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

  if (!nameSet) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md w-full mx-4">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white text-3xl mx-auto mb-4">
              👨‍💻
            </div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              Developer Login
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Enter your name to start working on bugs
            </p>
          </div>
          <form onSubmit={handleSetName}>
            <input
              type="text"
              value={developerName}
              onChange={(e) => setDeveloperName(e.target.value)}
              placeholder="Your name"
              required
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white mb-4"
            />
            <button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold"
            >
              Continue
            </button>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="w-full mt-2 bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-semibold"
            >
              Back to Home
            </button>
          </form>
        </div>
      </div>
    );
  }

  const displayBugs = view === 'my' ? myBugs : view === 'available' ? availableBugs : bugs;
  const inProgressBugs = myBugs.filter(b => b.status === Status.IN_PROGRESS);
  const resolvedBugs = myBugs.filter(b => b.status === Status.RESOLVED);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              Developer Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Welcome, <strong>{developerName}</strong>
            </p>
          </div>
          <button
            onClick={() => {
              setNameSet(false);
              setDeveloperName('');
            }}
            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
          >
            Switch Developer
          </button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-3xl font-bold text-green-600">{availableBugs.length}</div>
            <div className="text-gray-600 dark:text-gray-300">Available Bugs</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-3xl font-bold text-purple-600">{inProgressBugs.length}</div>
            <div className="text-gray-600 dark:text-gray-300">In Progress</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <div className="text-3xl font-bold text-blue-600">{resolvedBugs.length}</div>
            <div className="text-gray-600 dark:text-gray-300">Resolved</div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setView('my')}
              className={`px-4 py-2 rounded-lg ${view === 'my' ? 'bg-green-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            >
              My Bugs ({myBugs.length})
            </button>
            <button
              onClick={() => setView('available')}
              className={`px-4 py-2 rounded-lg ${view === 'available' ? 'bg-green-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            >
              Available ({availableBugs.length})
            </button>
            <button
              onClick={() => setView('all')}
              className={`px-4 py-2 rounded-lg ${view === 'all' ? 'bg-green-600 text-white' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300'}`}
            >
              All Bugs ({bugs.length})
            </button>
          </div>
          <button
            onClick={handlePickBug}
            disabled={loading || availableBugs.length === 0}
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Picking...' : '🎯 Pick Bug'}
          </button>
        </div>

        {/* Bug List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
              {view === 'my' ? 'My Bugs' : view === 'available' ? 'Available Bugs' : 'All Bugs'} ({displayBugs.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {displayBugs.length === 0 ? (
              <div className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                {view === 'my' ? 'No bugs assigned to you' : view === 'available' ? 'No available bugs' : 'No bugs found'}
              </div>
            ) : (
              displayBugs.map((bug) => (
                <div key={bug.bugId} className="px-6 py-4 hover:bg-gray-50 dark:hover:bg-gray-750">
                  <div className="flex justify-between items-start">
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
                      <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Assigned to: <strong>{bug.assignedTo}</strong>
                      </div>
                    </div>
                    {bug.assignedTo === developerName && bug.status === Status.IN_PROGRESS && (
                      <button
                        onClick={() => handleResolveBug(bug.bugId)}
                        disabled={loading}
                        className="ml-4 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                      >
                        ✓ Resolve
                      </button>
                    )}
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
