'use client';

import { useState } from 'react';
import {
  Monitor, Server, Box, Database, ArrowDown,
  Play, Loader2, CheckCircle2, Code
} from 'lucide-react';

// Step status type
type StepStatus = 'pending' | 'active' | 'complete' | 'error';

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

// Define the 4 steps in the flow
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
    subtitle: 'Routes API requests',
    icon: Server,
    bgColor: 'bg-orange-100 dark:bg-orange-900/30',
    borderColor: 'border-orange-500 dark:border-orange-400',
    iconColor: 'text-orange-600 dark:text-orange-400',
  },
  {
    id: 3,
    title: 'VAST API Container',
    subtitle: 'vast-api:8000',
    icon: Box,
    bgColor: 'bg-indigo-100 dark:bg-indigo-900/30',
    borderColor: 'border-indigo-500 dark:border-indigo-400',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 4,
    title: 'VAST REST API',
    subtitle: 'Management operations',
    icon: Database,
    bgColor: 'bg-purple-100 dark:bg-purple-900/30',
    borderColor: 'border-purple-500 dark:border-purple-400',
    iconColor: 'text-purple-600 dark:text-purple-400',
  },
];

// Get step status color classes
const getStatusClass = (status: StepStatus): string => {
  switch (status) {
    case 'active':
      return 'bg-indigo-600 text-white animate-pulse';
    case 'complete':
      return 'bg-green-500 text-white';
    case 'error':
      return 'bg-red-500 text-white';
    default:
      return 'bg-gray-400 text-white';
  }
};

// Workflow Step Component
function WorkflowStep({
  step,
  status
}: {
  step: StepData;
  status: StepStatus;
}) {
  const Icon = step.icon;
  const statusClass = getStatusClass(status);

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        {/* Step number indicator */}
        <div className={`absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full
          ${statusClass}
          flex items-center justify-center text-white text-[10px] font-medium z-10`}>
          {status === 'complete' ? '✓' : step.id}
        </div>

        {/* Main step icon container */}
        <div className={`w-12 h-12 rounded-lg ${step.bgColor}
          ${step.borderColor} border-2 flex items-center justify-center`}>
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

export default function VastPyExamplePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [apiResponse, setApiResponse] = useState<any>(null);

  // Execute API query
  const executeQuery = async () => {
    setLoading(true);
    setError(null);
    setApiResponse(null);
    setCurrentStep(0);

    try {
      // Simulate step-by-step execution
      for (let i = 1; i <= 4; i++) {
        setCurrentStep(i);
        await new Promise(resolve => setTimeout(resolve, 500)); // 500ms delay per step
      }

      // Make actual API call
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/api/vast/views?page=1&page_size=5`);

      if (!response.ok) {
        throw new Error('Failed to fetch data from VAST API');
      }

      const data = await response.json();
      setApiResponse(data);

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setCurrentStep(0);
    } finally {
      setLoading(false);
    }
  };

  // Get status for each step
  const getStepStatus = (stepId: number): StepStatus => {
    if (error && currentStep > 0) return 'error';
    if (currentStep === 0) return 'pending';
    if (currentStep === stepId && loading) return 'active';
    if (currentStep > stepId || (currentStep === 4 && !loading)) return 'complete';
    return 'pending';
  };

  return (
    <div className="container mx-auto max-w-7xl h-[calc(100vh-8rem)] flex flex-col">
      <div className="mb-3">
        <h1 className="text-2xl font-bold mb-1">VAST REST API Demo</h1>
        <p className="text-sm text-muted-foreground">
          Interactive demonstration of REST API automation for VAST storage management
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 overflow-hidden">
        {/* Left Panel: Diagram + Query API */}
        <div className="flex flex-col gap-3 overflow-y-auto">
          {/* Part 1: Workflow Diagram */}
          <div className="bg-card border border-border rounded-lg p-3">
            <h2 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">1</div>
              Workflow Diagram
            </h2>

            <div className="space-y-2">
              {WORKFLOW_STEPS.map((step, index) => (
                <div key={step.id}>
                  <WorkflowStep
                    step={step}
                    status={getStepStatus(step.id)}
                  />
                  {index < WORKFLOW_STEPS.length - 1 && (
                    <div className="flex justify-center my-1">
                      <ArrowDown className={`h-4 w-4 ${
                        getStepStatus(step.id) === 'complete' || getStepStatus(step.id) === 'active'
                          ? 'text-indigo-500 animate-pulse'
                          : 'text-gray-300'
                      }`} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Part 2: Query API */}
          <div className="bg-card border border-border rounded-lg p-3">
            <h2 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">2</div>
              Query API
            </h2>

            <div className="space-y-2">
              {/* API Endpoint Display */}
              <div>
                <label className="text-xs font-medium mb-1 block">API Endpoint</label>
                <div className="bg-muted p-2 rounded-md font-mono text-xs">
                  GET /api/vast/views
                </div>
              </div>

              {/* Parameters */}
              <div>
                <label className="text-xs font-medium mb-1 block">Parameters</label>
                <div className="bg-muted p-2 rounded-md font-mono text-xs space-y-0.5">
                  <div>page: 1</div>
                  <div>page_size: 5</div>
                </div>
              </div>

              {/* Execute Button */}
              <button
                onClick={executeQuery}
                disabled={loading}
                className="w-full px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm font-medium transition-colors"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Executing...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    Execute Query
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Panel: Output + Render */}
        <div className="flex flex-col gap-3 overflow-y-auto">
          {/* Part 3: API Response Output */}
          <div className="bg-card border border-border rounded-lg p-3 flex-1 flex flex-col min-h-0">
            <h2 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">3</div>
              API Response
            </h2>

            <div className="bg-slate-950 text-slate-50 p-3 rounded-md overflow-auto flex-1 font-mono text-[10px]">
              {error ? (
                <div className="text-red-400">
                  Error: {error}
                </div>
              ) : apiResponse ? (
                <pre>{JSON.stringify(apiResponse, null, 2)}</pre>
              ) : (
                <div className="text-slate-500 italic">
                  Click "Execute Query" to see API response
                </div>
              )}
            </div>
          </div>

          {/* Part 4: Rendered Output */}
          <div className="bg-card border border-border rounded-lg p-3 flex-1 flex flex-col min-h-0">
            <h2 className="text-sm font-semibold mb-2 flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-xs">4</div>
              Rendered Output
            </h2>

            <div className="overflow-auto flex-1">
              {error ? (
                <div className="bg-destructive/10 border border-destructive text-destructive px-3 py-2 rounded-md">
                  <p className="text-xs font-semibold">Error</p>
                  <p className="text-xs">{error}</p>
                </div>
              ) : apiResponse ? (
                <div className="space-y-2">
                  {/* Success Summary */}
                  <div className="flex items-center gap-2 text-green-600 dark:text-green-400">
                    <CheckCircle2 className="h-4 w-4" />
                    <span className="text-xs font-medium">Query executed successfully</span>
                  </div>

                  {/* Data Summary */}
                  <div className="grid grid-cols-2 gap-2 p-2 bg-muted rounded-lg">
                    <div>
                      <div className="text-[10px] text-muted-foreground">Total Views</div>
                      <div className="text-xl font-bold">{apiResponse.pagination?.total || 0}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted-foreground">Returned</div>
                      <div className="text-xl font-bold">{apiResponse.views?.length || 0}</div>
                    </div>
                  </div>

                  {/* Sample Data */}
                  {apiResponse.views && apiResponse.views.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold mb-1">Sample Views:</h3>
                      <div className="space-y-1.5">
                        {apiResponse.views.slice(0, 3).map((view: any, index: number) => (
                          <div key={index} className="p-2 bg-muted rounded-md">
                            <div className="text-xs font-medium">{view.name}</div>
                            <div className="text-[10px] text-muted-foreground mt-0.5">
                              Protocol: <span className="font-mono">{view.protocol}</span>
                            </div>
                            <div className="text-[10px] text-muted-foreground">
                              Path: <span className="font-mono">{view.path}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">
                  <Code className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">Execute a query to see rendered results</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
