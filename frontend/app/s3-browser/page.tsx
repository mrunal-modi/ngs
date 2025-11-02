'use client';

import { useState, useEffect } from 'react';
import {
  Monitor, Server, FolderOpen, Database, ArrowDown, Code
} from 'lucide-react';

// Step data interface
interface StepData {
  id: number;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  bgColor: string;
  borderColor: string;
  iconColor: string;
}

// VAST View interface (from VAST REST API)
interface VastView {
  id: number;
  name: string;
  path: string;
  protocol: string;
  bucket: string;
}

// Workflow Step Component
function WorkflowStep({ step }: { step: StepData }) {
  const Icon = step.icon;

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        {/* Main step icon container */}
        <div className={`w-12 h-12 rounded-lg ${step.bgColor} ${step.borderColor} border-2 flex items-center justify-center`}>
          <Icon className={`w-6 h-6 ${step.iconColor}`} />
        </div>
      </div>

      {/* Step title */}
      <div className="mt-1 text-center">
        <div className="text-xs font-semibold">{step.title}</div>
        <div className="text-[10px] text-muted-foreground">{step.subtitle}</div>
      </div>
    </div>
  );
}

export default function S3BrowserPage() {
  const [views, setViews] = useState<VastView[]>([]);
  const [filteredViews, setFilteredViews] = useState<VastView[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBucket, setSelectedBucket] = useState<string>('');
  const [defaultBucket, setDefaultBucket] = useState<string>('');
  const [selectedViewPath, setSelectedViewPath] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch S3-enabled views from VAST REST API
  useEffect(() => {
    const fetchViews = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch ALL views (we'll filter for S3-enabled ones client-side)
        const response = await fetch('/api/vast/views?page_size=1000');

        if (!response.ok) {
          throw new Error(`Failed to fetch views: ${response.statusText}`);
        }

        const data = await response.json();
        // Filter for views that have S3 in their protocol (S3, S3+NFS, NFS+S3, etc.)
        const allViews = data.views || [];
        const s3Views = allViews.filter((v: VastView) =>
          v.protocol && v.protocol.toUpperCase().includes('S3') && v.bucket
        );
        setViews(s3Views);
        setFilteredViews(s3Views);

        // Fetch default bucket from config
        const configResponse = await fetch('/api/s3/config');
        const configData = await configResponse.json();
        const defaultBkt = configData.default_bucket || '';
        setDefaultBucket(defaultBkt);

        // Set selected bucket to default or first available
        if (defaultBkt) {
          setSelectedBucket(defaultBkt);
          // Find the view with matching bucket and set its path
          const matchingView = s3Views.find((v: VastView) => v.bucket === defaultBkt);
          if (matchingView) {
            setSelectedViewPath(matchingView.path);
          }
        } else if (s3Views.length > 0 && s3Views[0].bucket) {
          setSelectedBucket(s3Views[0].bucket);
          setSelectedViewPath(s3Views[0].path);
        }
      } catch (err) {
        console.error('Error fetching S3 views:', err);
        setError(err instanceof Error ? err.message : 'Failed to load S3 views');
      } finally {
        setLoading(false);
      }
    };

    fetchViews();
  }, []);

  // Filter views based on search query
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredViews(views);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = views.filter(v =>
        v.bucket.toLowerCase().includes(query) ||
        v.path.toLowerCase().includes(query) ||
        v.name.toLowerCase().includes(query)
      );
      setFilteredViews(filtered);
    }
  }, [searchQuery, views]);

  // Update view path when bucket changes
  const handleBucketChange = (bucketName: string) => {
    setSelectedBucket(bucketName);
    const view = views.find(v => v.bucket === bucketName);
    if (view) {
      setSelectedViewPath(view.path);
    }
  };

  return (
    <div className="container mx-auto max-w-7xl h-[calc(100vh-12rem)] flex flex-col">
      <div className="mb-1.5">
        <h1 className="text-lg font-bold mb-0.5">S3 Browser (Multiprotocol Demo)</h1>
        <p className="text-xs text-muted-foreground">
          Read files via S3 → VAST Storage → Written via NFS | <a href="/jupyter-vastpy" className="text-primary hover:underline">Write files in Jupyter</a>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 flex-1 overflow-hidden">
        {/* Left Panel: Workflow Diagram */}
        <div className="flex flex-col overflow-hidden">
          <div className="bg-card border border-border rounded-lg p-2 flex-1 flex flex-col overflow-hidden">
            <h2 className="text-xs font-semibold mb-1">Multiprotocol Workflow</h2>

            <div className="flex flex-col items-center justify-center flex-1 space-y-3">
              {/* Container Layer: Jupyter and S3 Browser side by side */}
              <div className="grid grid-cols-2 gap-4">
                <WorkflowStep step={{
                  id: 1,
                  title: 'Jupyter',
                  subtitle: 'NFS Write',
                  icon: Code,
                  bgColor: 'bg-purple-100 dark:bg-purple-900/30',
                  borderColor: 'border-purple-500 dark:border-purple-400',
                  iconColor: 'text-purple-600 dark:text-purple-400',
                }} />
                <WorkflowStep step={{
                  id: 2,
                  title: 'S3 Browser',
                  subtitle: 'S3 Read',
                  icon: FolderOpen,
                  bgColor: 'bg-amber-100 dark:bg-amber-900/30',
                  borderColor: 'border-amber-500 dark:border-amber-400',
                  iconColor: 'text-amber-600 dark:text-amber-400',
                }} />
              </div>

              {/* Arrows converging to VAST */}
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col items-center text-gray-400">
                  <div className="text-[10px] font-semibold text-center">VASTPy SDK</div>
                  <div className="text-[9px] text-green-600 dark:text-green-400 font-bold">+ NFS Write</div>
                  <div className="text-2xl">↘</div>
                </div>
                <div className="flex flex-col items-center text-gray-400">
                  <div className="text-[10px] font-semibold text-center">boto3 SDK</div>
                  <div className="text-[9px] text-blue-600 dark:text-blue-400 font-bold">+ S3 Read</div>
                  <div className="text-2xl">↙</div>
                </div>
              </div>

              {/* VAST Data at bottom */}
              <WorkflowStep step={{
                id: 3,
                title: 'VAST Data',
                subtitle: 'Multiprotocol (S3 + NFS)',
                icon: Database,
                bgColor: 'bg-green-100 dark:bg-green-900/30',
                borderColor: 'border-green-500 dark:border-green-400',
                iconColor: 'text-green-600 dark:text-green-400',
              }} />
            </div>
          </div>
        </div>

        {/* Right Panel: S3 Browser */}
        <div className="flex flex-col gap-2 overflow-hidden">
          {/* S3 Bucket Selector */}
          <div className="bg-card border border-border rounded-lg p-2">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold whitespace-nowrap">Search:</label>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter by bucket, path, or name..."
                  disabled={loading}
                  className="flex-1 h-7 text-xs px-2 border border-border rounded bg-background text-foreground disabled:opacity-50"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-xs font-semibold whitespace-nowrap">S3 Bucket:</label>
                <select
                  value={selectedBucket}
                  onChange={(e) => handleBucketChange(e.target.value)}
                  disabled={loading || filteredViews.length === 0}
                  className="flex-1 h-7 text-xs px-2 border border-border rounded bg-background text-foreground disabled:opacity-50"
                >
                  {loading ? (
                    <option>Loading S3 views...</option>
                  ) : filteredViews.length === 0 ? (
                    <option>No matching S3 views found</option>
                  ) : (
                    filteredViews.map((view) => (
                      <option key={view.id} value={view.bucket}>
                        {view.bucket} ({view.path})
                      </option>
                    ))
                  )}
                </select>
              </div>
            </div>
            {error && (
              <div className="mt-1 text-[10px] text-red-600 dark:text-red-400">
                {error}
              </div>
            )}
            {defaultBucket && selectedBucket === defaultBucket && selectedViewPath && (
              <div className="mt-1 text-[10px] text-green-600 dark:text-green-400">
                ✓ Default bucket (same as NFS: {selectedViewPath})
              </div>
            )}
          </div>

          {/* S3 Browser Iframe (HPC-Style boto3) */}
          <div className="bg-card border border-border rounded-lg flex-1 overflow-hidden">
            <div className="bg-blue-50 dark:bg-blue-900/20 border-b border-border p-1.5">
              <p className="text-[10px] text-blue-900 dark:text-blue-100">
                <strong>Direct boto3 S3 API</strong> (same as: <code className="text-[9px]">aws s3 ls s3://{selectedBucket || 'bucket'}/</code>)
              </p>
            </div>
            {selectedBucket ? (
              <iframe
                src={`/api/s3-browser?bucket=${encodeURIComponent(selectedBucket)}`}
                className="w-full border-0"
                style={{ height: 'calc(100% - 32px)' }}
                title="S3 Browser (boto3)"
                key={selectedBucket}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                Select an S3 bucket to browse
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
