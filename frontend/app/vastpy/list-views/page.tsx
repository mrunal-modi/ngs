'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

interface VastView {
  name: string;
  path: string;
  size: number;
  protocol: string;
}

export default function ListViewsPage() {
  const [views, setViews] = useState<VastView[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadViews();
  }, []);

  const loadViews = async () => {
    setLoading(true);
    setError(null);
    try {
      // Call backend API to get VAST views
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/vastpy/views`);
      if (!response.ok) throw new Error('Failed to fetch views');
      const data = await response.json();
      setViews(data.views || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load views');
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    if (bytes < 1024 * 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    return `${(bytes / (1024 * 1024 * 1024 * 1024)).toFixed(2)} TB`;
  };

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">VASTPY - List Views</h1>
        <p className="text-muted-foreground mb-6">
          Browse all storage views from VAST Management System
        </p>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-3 text-muted-foreground">Loading views...</span>
          </div>
        )}

        {error && (
          <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-md">
            <p className="font-semibold">Error loading views</p>
            <p className="text-sm">{error}</p>
            <button
              onClick={loadViews}
              className="mt-2 px-4 py-2 bg-destructive text-destructive-foreground rounded-md text-sm hover:bg-destructive/90"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Name</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Path</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Protocol</th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {views.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                        No views found
                      </td>
                    </tr>
                  ) : (
                    views.map((view, index) => (
                      <tr key={index} className="hover:bg-muted/50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-foreground">
                          {view.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground font-mono">
                          {view.path}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                            {view.protocol}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-right text-muted-foreground">
                          {formatSize(view.size)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {views.length > 0 && (
              <div className="px-6 py-3 bg-muted/50 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  Total: {views.length} view{views.length !== 1 ? 's' : ''}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
