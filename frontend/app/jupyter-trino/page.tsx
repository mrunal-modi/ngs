'use client';

import React from 'react';
import {
  Monitor, Server, Code, Database, ArrowDown, ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import VastTrinoFlow from '@/components/flows/VastTrinoFlow';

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

export default function JupyterTrinoPage() {
  const handleOpenJupyter = () => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL || ''}/jupyter/lab`, '_blank');
  };

  return (
    <div className="container mx-auto max-w-7xl h-[calc(100vh-12rem)] flex flex-col">
      <div className="mb-1.5">
        <h1 className="text-lg font-bold mb-0.5">Trino SQL: VAST DATABASE + DATAENGINE (Future)</h1>
        <p className="text-xs text-muted-foreground">
          Query <strong>VAST DATABASE</strong> (VASTDB Catalog) | <strong className="text-orange-600 dark:text-orange-400">Future:</strong> SQL execution inside <strong>VAST DATAENGINE</strong> | <a href="/jupyter-vastpy" className="text-primary hover:underline">VASTPy SDK Demo</a>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 flex-1 overflow-hidden">
        {/* Left Panel: Workflow Diagram */}
        <div className="flex flex-col overflow-hidden">
          <VastTrinoFlow />
        </div>

        {/* Right Panel: Open Jupyter Button */}
        <div className="flex flex-col gap-2 overflow-y-auto">
          <div className="bg-card border border-border rounded-lg p-4 flex-1 flex flex-col items-center justify-center min-h-0">
            <Database className="h-16 w-16 text-cyan-600 dark:text-cyan-400 mb-4" />
            <h2 className="text-base font-semibold mb-2">Query VAST DATABASE with SQL</h2>
            <p className="text-xs text-muted-foreground text-center mb-4 max-w-md">
              Run SQL queries against <strong className="text-green-600 dark:text-green-400">VAST DATABASE</strong> (VASTDB Catalog)
              using Trino's distributed query engine.
              <br /><br />
              <strong className="text-orange-600 dark:text-orange-400">Future State:</strong> This Trino container
              simulates <strong>VAST DATAENGINE</strong> - queries will execute directly inside VAST storage with
              embedded Trino microserver.
            </p>
            <Button
              onClick={handleOpenJupyter}
              className="gap-2"
            >
              <ExternalLink className="h-4 w-4" />
              Open Trino SQL Notebooks
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
