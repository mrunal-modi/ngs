'use client';

import { useState, useEffect } from 'react';
import {
  Monitor, Server, FolderOpen, Database, ArrowDown
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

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

// S3 Bucket interface
interface S3Bucket {
  name: string;
  path: string;
}

// Define the 4 steps in the S3 Browser workflow
const WORKFLOW_STEPS: StepData[] = [
  {
    id: 1,
    title: 'Browser (Client)',
    subtitle: 'Your laptop/desktop',
    icon: Monitor,
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    borderColor: 'border-blue-500 dark:border-blue-400',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 2,
    title: 'Server - NGINX',
    subtitle: 'Routes requests',
    icon: Server,
    bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    borderColor: 'border-orange-500 dark:border-orange-400',
    iconColor: 'text-orange-600 dark:text-orange-400',
  },
  {
    id: 3,
    title: 'FileBrowser Container',
    subtitle: 'filebrowser:80',
    icon: FolderOpen,
    bgColor: 'bg-amber-100 dark:bg-amber-900/30',
    borderColor: 'border-amber-500 dark:border-amber-400',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  {
    id: 4,
    title: 'VAST Storage',
    subtitle: 'S3 + NFS',
    icon: Database,
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    borderColor: 'border-green-500 dark:border-green-400',
    iconColor: 'text-green-600 dark:text-green-400',
  },
];

// Workflow Step Component
function WorkflowStep({ step }: { step: StepData }) {
  const Icon = step.icon;

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        {/* Step number indicator */}
        <div className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-gray-400 text-white flex items-center justify-center text-[10px] font-medium z-10">
          {step.id}
        </div>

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
  const [buckets, setBuckets] = useState<S3Bucket[]>([]);
  const [selectedBucket, setSelectedBucket] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch S3 buckets from VAST REST API
  useEffect(() => {
    const fetchBuckets = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/s3/buckets');

        if (!response.ok) {
          throw new Error(`Failed to fetch buckets: ${response.statusText}`);
        }

        const data = await response.json();
        setBuckets(data.buckets || []);

        // Set default bucket from config (multiprotocol view)
        const defaultBucket = data.default_bucket || (data.buckets?.[0]?.name);
        if (defaultBucket) {
          setSelectedBucket(defaultBucket);
        }
      } catch (err) {
        console.error('Error fetching S3 buckets:', err);
        setError(err instanceof Error ? err.message : 'Failed to load buckets');
      } finally {
        setLoading(false);
      }
    };

    fetchBuckets();
  }, []);

  return (
    <div className="container mx-auto max-w-7xl h-[calc(100vh-12rem)] flex flex-col">
      <div className="mb-1.5">
        <h1 className="text-lg font-bold mb-0.5">S3 Browser (Multiprotocol Access)</h1>
        <p className="text-xs text-muted-foreground">
          Browse data via S3 API | Same files as <a href="/jupyter-vastpy" className="text-primary hover:underline">Jupyter NFS</a>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 flex-1 overflow-hidden">
        {/* Left Panel: Workflow Diagram */}
        <div className="flex flex-col overflow-hidden">
          <div className="bg-card border border-border rounded-lg p-2 flex-1 flex flex-col overflow-hidden">
            <h2 className="text-xs font-semibold mb-1">Workflow Diagram</h2>

            <div className="space-y-1 overflow-y-auto flex-1 pt-3">
              {WORKFLOW_STEPS.map((step, index) => (
                <div key={step.id}>
                  <WorkflowStep step={step} />
                  {index < WORKFLOW_STEPS.length - 1 && (
                    <div className="flex justify-center my-0.5">
                      <ArrowDown className="h-3 w-3 text-gray-300" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel: Embedded FileBrowser */}
        <div className="flex flex-col gap-2 overflow-hidden">
          {/* S3 Bucket Selector */}
          <div className="bg-card border border-border rounded-lg p-2">
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold whitespace-nowrap">S3 Bucket:</label>
              <Select
                value={selectedBucket}
                onValueChange={setSelectedBucket}
                disabled={loading || buckets.length === 0}
              >
                <SelectTrigger className="h-7 text-xs">
                  <SelectValue placeholder={loading ? "Loading..." : "Select bucket"} />
                </SelectTrigger>
                <SelectContent>
                  {buckets.map((bucket) => (
                    <SelectItem key={bucket.name} value={bucket.name} className="text-xs">
                      {bucket.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {error && (
              <div className="mt-1 text-[10px] text-red-600 dark:text-red-400">
                {error}
              </div>
            )}
          </div>

          {/* FileBrowser Iframe */}
          <div className="bg-card border border-border rounded-lg flex-1 overflow-hidden">
            {selectedBucket ? (
              <iframe
                src="/filebrowser"
                className="w-full h-full border-0"
                title="S3 File Browser"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <FolderOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">
                    {loading ? 'Loading buckets...' : 'Select an S3 bucket to browse'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
