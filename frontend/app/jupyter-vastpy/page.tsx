'use client';

import React from 'react';
import {
  Monitor, Server, Code, Database, ArrowDown, ExternalLink, FolderOpen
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

export default function JupyterVastPyPage() {
  const handleOpenJupyter = () => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL || ''}/jupyter/lab`, '_blank');
  };

  return (
    <div className="container mx-auto max-w-7xl h-[calc(100vh-12rem)] flex flex-col">
      <div className="mb-1.5">
        <h1 className="text-lg font-bold mb-0.5">Jupyter Notebooks (VASTPY Demo)</h1>
        <p className="text-xs text-muted-foreground">
          Write files via NFS → VAST Storage → Read via S3 | <a href="/s3-browser" className="text-primary hover:underline">View in S3 Browser</a>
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

        {/* Right Panel: Open Jupyter Button */}
        <div className="flex flex-col gap-2 overflow-y-auto">
          <div className="bg-card border border-border rounded-lg p-4 flex-1 flex flex-col items-center justify-center min-h-0">
            <Code className="h-16 w-16 text-purple-600 dark:text-purple-400 mb-4" />
            <h2 className="text-base font-semibold mb-2">Write Files via NFS</h2>
            <p className="text-xs text-muted-foreground text-center mb-4 max-w-md">
              Create and modify files in Jupyter notebooks using standard Python file operations.
              Files are written to NFS mount and immediately accessible via S3 API - demonstrating
              VAST's multiprotocol access.
            </p>
            <Button
              onClick={handleOpenJupyter}
              className="gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              Open Jupyter Notebooks
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
