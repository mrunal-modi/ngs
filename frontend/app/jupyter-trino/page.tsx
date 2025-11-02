'use client';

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

// Define the Trino SQL query workflow
const WORKFLOW_STEPS: StepData[] = [
  {
    id: 1,
    title: 'Browser',
    subtitle: 'Your laptop',
    icon: Monitor,
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    borderColor: 'border-blue-500 dark:border-blue-400',
    iconColor: 'text-blue-600 dark:text-blue-400',
  },
  {
    id: 2,
    title: 'NGINX',
    subtitle: 'Port 80',
    icon: Server,
    bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    borderColor: 'border-orange-500 dark:border-orange-400',
    iconColor: 'text-orange-600 dark:text-orange-400',
  },
  {
    id: 3,
    title: 'Jupyter',
    subtitle: 'SQL Magic → trino-python',
    icon: Code,
    bgColor: 'bg-purple-100 dark:bg-purple-900/30',
    borderColor: 'border-purple-500 dark:border-purple-400',
    iconColor: 'text-purple-600 dark:text-purple-400',
  },
  {
    id: 4,
    title: 'Trino',
    subtitle: 'Query Engine :8080',
    icon: Database,
    bgColor: 'bg-cyan-100 dark:bg-cyan-900/30',
    borderColor: 'border-cyan-500 dark:border-cyan-400',
    iconColor: 'text-cyan-600 dark:text-cyan-400',
  },
  {
    id: 5,
    title: 'VastDB',
    subtitle: 'S3 Connector',
    icon: Database,
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    borderColor: 'border-green-500 dark:border-green-400',
    iconColor: 'text-green-600 dark:text-green-400',
  },
  {
    id: 6,
    title: 'Query Results',
    subtitle: 'Back to Browser',
    icon: Monitor,
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    borderColor: 'border-blue-500 dark:border-blue-400',
    iconColor: 'text-blue-600 dark:text-blue-400',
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

export default function JupyterTrinoPage() {
  const handleOpenJupyter = () => {
    window.open('/jupyter/lab', '_blank');
  };

  return (
    <div className="container mx-auto max-w-7xl h-[calc(100vh-12rem)] flex flex-col">
      <div className="mb-1.5">
        <h1 className="text-lg font-bold mb-0.5">Trino SQL (via VastDB)</h1>
        <p className="text-xs text-muted-foreground">
          Jupyter → Trino Container → VastDB S3 Connector | <a href="/jupyter-vastpy" className="text-primary hover:underline">File Access Demo</a>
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
