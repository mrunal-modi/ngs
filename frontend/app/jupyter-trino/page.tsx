'use client';

import React from 'react';
import {
  Monitor, Server, Code, Database, ArrowDown, ExternalLink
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

export default function JupyterTrinoPage() {
  const handleOpenJupyter = () => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL || ''}/jupyter/lab`, '_blank');
  };

  return (
    <div className="container mx-auto max-w-7xl h-[calc(100vh-12rem)] flex flex-col">
      <div className="mb-1.5">
        <h1 className="text-lg font-bold mb-0.5">Jupyter Notebooks (Trino - VASTDB Catalog Demo)</h1>
        <p className="text-xs text-muted-foreground">
          <strong>SQL Pushdown:</strong> Queries execute IN VAST storage, not in Trino - only results transferred | <a href="/jupyter-vastpy" className="text-primary hover:underline">VASTPy SDK Demo</a>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 flex-1 overflow-hidden">
        {/* Left Panel: Workflow Diagram */}
        <div className="flex flex-col overflow-hidden">
          <div className="bg-card border border-border rounded-lg p-2 flex-1 flex flex-col overflow-hidden">
            <h2 className="text-xs font-semibold mb-1">SQL Pushdown Workflow</h2>
            <p className="text-[10px] text-muted-foreground mb-2">Filters execute in storage, not in Trino!</p>

            <div className="flex flex-col items-center justify-center flex-1 space-y-3">
              {/* Container Layer: Jupyter and Trino side by side with arrow between */}
              <div className="flex items-center justify-center gap-3">
                <WorkflowStep step={{
                  id: 1,
                  title: 'Jupyter',
                  subtitle: 'SQL Magic',
                  icon: Code,
                  bgColor: 'bg-purple-100 dark:bg-purple-900/30',
                  borderColor: 'border-purple-500 dark:border-purple-400',
                  iconColor: 'text-purple-600 dark:text-purple-400',
                }} />

                {/* Arrow between Jupyter and Trino */}
                <div className="flex flex-col items-center text-gray-400">
                  <div className="text-[10px] font-semibold text-center">IPython Magic</div>
                  <div className="text-[9px] text-purple-600 dark:text-purple-400 font-bold">%%sql</div>
                  <div className="text-2xl">→</div>
                </div>

                <WorkflowStep step={{
                  id: 2,
                  title: 'Trino',
                  subtitle: 'Query Engine',
                  icon: Database,
                  bgColor: 'bg-cyan-100 dark:bg-cyan-900/30',
                  borderColor: 'border-cyan-500 dark:border-cyan-400',
                  iconColor: 'text-cyan-600 dark:text-cyan-400',
                }} />
              </div>

              {/* Arrow from Trino to VAST - Pushdown */}
              <div className="flex flex-col items-center text-gray-400">
                <div className="text-[10px] font-semibold text-center">Query Pushdown</div>
                <div className="text-[9px] text-green-600 dark:text-green-400 font-bold">Executed IN Storage</div>
                <div className="text-2xl">↓</div>
              </div>

              {/* VAST Data at bottom */}
              <WorkflowStep step={{
                id: 3,
                title: 'VAST Storage',
                subtitle: 'Query Execution',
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
            <Database className="h-16 w-16 text-cyan-600 dark:text-cyan-400 mb-4" />
            <h2 className="text-base font-semibold mb-2">Query Data via Trino SQL</h2>
            <p className="text-xs text-muted-foreground text-center mb-4 max-w-md">
              Run SQL queries from Jupyter notebooks using Trino's distributed query engine.
              Queries are executed by the Trino container, which connects to VastDB via the S3 connector
              to read data from VAST storage.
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
