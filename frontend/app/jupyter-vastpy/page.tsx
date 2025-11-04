'use client';

import React from 'react';
import {
  Monitor, Server, Code, Database, ArrowDown, ExternalLink, FolderOpen
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import VastMultiprotocolFlow from '@/components/flows/VastMultiprotocolFlow';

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
        <h1 className="text-lg font-bold mb-0.5">Jupyter + VASTPy SDK: VAST DATASTORE Multiprotocol</h1>
        <p className="text-xs text-muted-foreground">
          <strong>Write via NFS</strong> → <strong>VAST DATASTORE</strong> → <strong>Read via S3</strong> (same data, zero replication) | <a href="/s3-browser" className="text-primary hover:underline">View in S3 Browser</a>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 flex-1 overflow-hidden">
        {/* Left Panel: Workflow Diagram */}
        <div className="flex flex-col overflow-hidden">
          <VastMultiprotocolFlow />
        </div>

        {/* Right Panel: Open Jupyter Button */}
        <div className="flex flex-col gap-2 overflow-y-auto">
          <div className="bg-card border border-border rounded-lg p-4 flex-1 flex flex-col items-center justify-center min-h-0">
            <Code className="h-16 w-16 text-purple-600 dark:text-purple-400 mb-4" />
            <h2 className="text-base font-semibold mb-2">VAST DATASTORE Multiprotocol Demo</h2>
            <p className="text-xs text-muted-foreground text-center mb-4 max-w-md">
              Write files in Jupyter via <strong className="text-green-600 dark:text-green-400">NFS</strong>,
              instantly read them via <strong className="text-blue-600 dark:text-blue-400">S3</strong> in the S3 Browser.
              <br /><br />
              <strong>VAST DATASTORE</strong> provides native multiprotocol access - same data,
              different protocols, zero replication or copying.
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
