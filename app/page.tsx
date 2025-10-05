'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleDemo = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/demo', { method: 'POST' });
      if (response.ok) {
        alert('Demo bugs created successfully!');
      }
    } catch (error) {
      alert('Failed to create demo bugs');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Distributed Bug Tracking System
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300">
              Using Tuple Spaces for Coordination
            </p>
          </div>

          {/* Info Card */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800 dark:text-white">
              About This System
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              This system demonstrates distributed coordination using the Linda tuple space model.
              Product Owners and Developers communicate only through shared tuple space - no direct communication.
            </p>
            <div className="space-y-2 text-gray-700 dark:text-gray-300">
              <p><strong>Bug Lifecycle:</strong></p>
              <ol className="list-decimal list-inside ml-4 space-y-1">
                <li>Product Owner submits bugs (Open)</li>
                <li>Developers pick bugs (In Progress)</li>
                <li>Developers resolve bugs (Resolved)</li>
              </ol>
            </div>
          </div>

          {/* Role Selection Cards */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Product Owner Card */}
            <button
              onClick={() => router.push('/product-owner')}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow text-left group"
            >
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white text-2xl mr-4">
                  📋
                </div>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                  Product Owner
                </h3>
              </div>
              <p className="text-gray-600 dark:text-gray-300">
                Submit new bugs, view all bugs, and track system statistics.
              </p>
            </button>

            {/* Developer Card */}
            <button
              onClick={() => router.push('/developer')}
              className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow text-left group"
            >
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center text-white text-2xl mr-4">
                  👨‍💻
                </div>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400">
                  Developer
                </h3>
              </div>
              <p className="text-gray-600 dark:text-gray-300">
                Pick available bugs, resolve assigned bugs, and track your work.
              </p>
            </button>
          </div>

          {/* Demo Button */}
          <div className="text-center">
            <button
              onClick={handleDemo}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Load Demo Data'}
            </button>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Creates 8 sample bugs for testing
            </p>
          </div>

          {/* Key Features */}
          <div className="mt-12 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
            <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-white">
              Key Features
            </h3>
            <ul className="grid md:grid-cols-2 gap-3 text-gray-600 dark:text-gray-300">
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                <span>Concurrent access by multiple developers</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                <span>Pattern matching for tuple operations</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                <span>Atomic bug assignment (no race conditions)</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-500 mr-2">✓</span>
                <span>Real-time system state updates</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
