'use client';

import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Link from 'next/link';

function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const shouldBeDark = stored === 'dark' || (!stored && prefersDark);

    setIsDark(shouldBeDark);
    if (shouldBeDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);

    if (newIsDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  if (!mounted) return null;

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
      aria-label="Toggle theme"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? (
        <svg className="w-5 h-5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
        </svg>
      ) : (
        <svg className="w-5 h-5 text-gray-700" fill="currentColor" viewBox="0 0 20 20">
          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
      )}
    </button>
  );
}

export default function Home() {
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/bugs?pageSize=1');
      const data = await response.json();
      setStats({ total: data.total });
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      {/* Navigation Bar */}
      <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link href="/" className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                🐛 BugTracker Pro
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/bugs" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2 rounded-md text-sm font-medium">
                Bug List
              </Link>
              <Link href="/kanban" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2 rounded-md text-sm font-medium">
                Kanban Board
              </Link>
              <Link href="/analytics" className="text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 px-3 py-2 rounded-md text-sm font-medium">
                Analytics
              </Link>
              <ThemeToggle />
              <Link href="/bugs/new" className="bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 px-4 py-2 rounded-md text-sm font-medium">
                + Report Bug
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-4">
              Professional Bug Tracking System
            </h1>
            <p className="text-xl text-gray-600">
              Built with Next.js, Prisma, and modern best practices
            </p>
            {stats && (
              <p className="mt-4 text-lg text-gray-700">
                Currently tracking <span className="font-bold text-blue-600">{stats.total}</span> bugs
              </p>
            )}
          </div>

          {/* Feature Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {/* Bug List Card */}
            <Link href="/bugs" className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
                  📋
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-blue-600">
                  Bug List
                </h3>
                <p className="text-gray-600">
                  View all bugs with advanced filtering and search
                </p>
              </div>
            </Link>

            {/* Kanban Board Card */}
            <Link href="/kanban" className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group">
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
                  📊
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-purple-600">
                  Kanban Board
                </h3>
                <p className="text-gray-600">
                  Drag and drop bugs across workflow stages
                </p>
              </div>
            </Link>

            {/* Analytics Card */}
            <Link href="/analytics" className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow group">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
                  📈
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2 group-hover:text-green-600">
                  Analytics
                </h3>
                <p className="text-gray-600">
                  Insights and performance metrics for your team
                </p>
              </div>
            </Link>
          </div>

          {/* Key Features */}
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h3 className="text-2xl font-semibold mb-6 text-gray-800 text-center">
              Professional Features
            </h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">🔍 Advanced Search</h4>
                <ul className="space-y-2 text-gray-600 text-sm">
                  <li>✓ Full-text search</li>
                  <li>✓ Multi-faceted filtering</li>
                  <li>✓ Saved searches</li>
                  <li>✓ Query language support</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">👥 Collaboration</h4>
                <ul className="space-y-2 text-gray-600 text-sm">
                  <li>✓ Comments & threads</li>
                  <li>✓ @mentions</li>
                  <li>✓ File attachments</li>
                  <li>✓ Watchers & notifications</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">📊 Analytics</h4>
                <ul className="space-y-2 text-gray-600 text-sm">
                  <li>✓ Resolution metrics</li>
                  <li>✓ Team performance</li>
                  <li>✓ Time tracking</li>
                  <li>✓ Custom reports</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Technical Stack */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg p-8 text-white">
            <h3 className="text-2xl font-semibold mb-4 text-center">
              Built With Modern Technologies
            </h3>
            <div className="grid md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-4xl mb-2">⚛️</div>
                <p className="font-semibold">React 19</p>
              </div>
              <div>
                <div className="text-4xl mb-2">▲</div>
                <p className="font-semibold">Next.js 15</p>
              </div>
              <div>
                <div className="text-4xl mb-2">🗄️</div>
                <p className="font-semibold">Prisma ORM</p>
              </div>
              <div>
                <div className="text-4xl mb-2">🎨</div>
                <p className="font-semibold">Tailwind CSS</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
