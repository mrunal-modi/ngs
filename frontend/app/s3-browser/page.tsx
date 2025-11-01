'use client';

import {
  Monitor, Server, FolderOpen, Database, ArrowDown, ExternalLink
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
  const handleOpenFileBrowser = () => {
    window.open('/filebrowser', '_blank');
  };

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

        {/* Right Panel: FileBrowser Info */}
        <div className="flex flex-col gap-2 overflow-y-auto">
          <div className="bg-card border border-border rounded-lg p-4 flex-1 flex flex-col items-center justify-center min-h-0">
            <FolderOpen className="h-16 w-16 text-amber-600 dark:text-amber-400 mb-4" />
            <h2 className="text-base font-semibold mb-2">S3 File Browser</h2>
            <p className="text-xs text-muted-foreground text-center mb-4 max-w-md">
              Browse files via S3 API. Same data that Jupyter writes via NFS - demonstrating
              VAST's multiprotocol access. Write once (NFS), read anywhere (S3)!
            </p>
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-3 mb-4 max-w-md">
              <div className="text-xs font-semibold text-blue-900 dark:text-blue-100 mb-1">
                Multiprotocol Demo
              </div>
              <div className="text-[11px] text-blue-700 dark:text-blue-300">
                <div className="flex items-center gap-1 mb-0.5">
                  <span className="text-green-600 dark:text-green-400">✓ NFS Write</span>
                  <span>→ Jupyter notebooks create files</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-blue-600 dark:text-blue-400">✓ S3 Read</span>
                  <span>→ FileBrowser accesses same files</span>
                </div>
              </div>
            </div>
            <Button
              onClick={handleOpenFileBrowser}
              className="gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              Open File Browser
            </Button>
            <div className="mt-2 text-[10px] text-muted-foreground">
              Default credentials: admin / admin
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
