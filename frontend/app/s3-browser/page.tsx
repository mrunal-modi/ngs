'use client';

import { useState, useRef, useEffect } from 'react';
import {
  Monitor, Server, FolderOpen, Database, ArrowDown, Upload
} from 'lucide-react';
import { Button } from '@/components/ui/button';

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
    title: 'S3 Browser',
    subtitle: 'Web interface',
    icon: FolderOpen,
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    borderColor: 'border-green-500 dark:border-green-400',
    iconColor: 'text-green-600 dark:text-green-400',
  },
  {
    id: 4,
    title: 'VAST S3',
    subtitle: 'S3 protocol access',
    icon: Database,
    bgColor: 'bg-teal-100 dark:bg-teal-900/30',
    borderColor: 'border-teal-500 dark:border-teal-400',
    iconColor: 'text-teal-600 dark:text-teal-400',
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

interface S3Bucket {
  name: string;
  path?: string;
}

export default function S3BrowserPage() {
  const [buckets, setBuckets] = useState<S3Bucket[]>([]);
  const [selectedBucket, setSelectedBucket] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [objects, setObjects] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch buckets from VAST REST API
  const fetchBuckets = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/vast/views`);
      if (!response.ok) throw new Error('Failed to fetch views');

      const data = await response.json();

      // Filter views that have S3 protocol enabled
      const s3Views = data.views?.filter((view: any) =>
        view.protocols?.includes('S3') || view.bucket_name
      ).map((view: any) => ({
        name: view.bucket_name || view.name,
        path: view.path
      })) || [];

      setBuckets(s3Views);

      // Set default bucket to first one or the configured one
      if (s3Views.length > 0) {
        const defaultBucket = s3Views.find((b: S3Bucket) => b.name === 'mmodi-jupyter-notebooks') || s3Views[0];
        setSelectedBucket(defaultBucket.name);
      }
    } catch (error) {
      console.error('Failed to fetch buckets:', error);
      // Fallback to default bucket
      setBuckets([{ name: 'mmodi-jupyter-notebooks', path: '/mmodi/jupyter-notebooks' }]);
      setSelectedBucket('mmodi-jupyter-notebooks');
    } finally {
      setLoading(false);
    }
  };

  // Load buckets on mount
  useEffect(() => {
    fetchBuckets();
  }, []);

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      // TODO: Implement S3 upload logic
      console.log('Uploading files:', files);
      // Placeholder for upload functionality
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Upload failed:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container mx-auto max-w-7xl h-[calc(100vh-12rem)] flex flex-col">
      <div className="mb-1.5">
        <h1 className="text-lg font-bold mb-0.5">S3 Browser</h1>
        <p className="text-xs text-muted-foreground">
          Browse VAST S3 buckets and objects | <a href="/vast-rest-example" className="text-primary hover:underline">REST API Demo</a>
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

        {/* Right Panel: Upload + Object Display */}
        <div className="flex flex-col gap-2 overflow-hidden">
          {/* Top: Bucket Selection + Upload/Dropzone */}
          <div className="bg-card border border-border rounded-lg p-2">
            <h2 className="text-xs font-semibold mb-1">Upload Objects</h2>

            {/* Bucket Selector */}
            <div className="mb-2">
              <label className="text-[10px] font-medium mb-0.5 block">Select S3 Bucket</label>
              <select
                value={selectedBucket}
                onChange={(e) => setSelectedBucket(e.target.value)}
                disabled={loading}
                className="w-full p-1.5 bg-muted rounded-md text-xs border border-border focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
              >
                {loading ? (
                  <option>Loading buckets...</option>
                ) : buckets.length === 0 ? (
                  <option>No S3 buckets found</option>
                ) : (
                  buckets.map((bucket) => (
                    <option key={bucket.name} value={bucket.name}>
                      {bucket.name}
                    </option>
                  ))
                )}
              </select>
              {selectedBucket && buckets.length > 0 && (
                <p className="text-[9px] text-muted-foreground mt-0.5">
                  View path: {buckets.find(b => b.name === selectedBucket)?.path || 'N/A'}
                </p>
              )}
            </div>

            {/* File Upload Area */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              className="hidden"
            />
            <div
              onClick={handleFileSelect}
              className="border-2 border-dashed border-border rounded-lg p-4 flex flex-col items-center justify-center bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer"
            >
              <Upload className="h-8 w-8 text-green-600 dark:text-green-400 mb-2" />
              <p className="text-xs font-medium mb-0.5">
                {uploading ? 'Uploading...' : 'Click to select files to upload'}
              </p>
              <p className="text-[10px] text-muted-foreground">
                Upload files to {selectedBucket}
              </p>
            </div>
          </div>

          {/* Bottom: Object List */}
          <div className="bg-card border border-border rounded-lg p-2 flex-1 flex flex-col min-h-0 overflow-hidden">
            <h2 className="text-xs font-semibold mb-1">S3 Objects</h2>

            <div className="overflow-auto flex-1">
              <div className="text-center py-8 text-muted-foreground">
                <FolderOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-xs">No objects to display</p>
                <p className="text-[10px] mt-1">Upload files to see them here</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
