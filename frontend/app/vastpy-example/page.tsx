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

// API endpoint options
const API_ENDPOINTS = [
  {
    id: 'views',
    name: 'Show Views',
    endpoint: '/api/vast/views',
    params: { page: 1, page_size: 5 },
    description: 'List storage views and their capacity'
  },
  {
    id: 'snapshots',
    name: 'Show Snapshots',
    endpoint: '/api/vast/snapshots',
    params: { page: 1, page_size: 5 },
    description: 'List all snapshots in the system'
  },
  {
    id: 'quotas',
    name: 'Show Quotas',
    endpoint: '/api/vast/quotas',
    params: { page: 1, page_size: 5 },
    description: 'List quota policies and usage'
  }
];

export default function VastPyExamplePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [apiResponse, setApiResponse] = useState<any>(null);
  const [selectedEndpoint, setSelectedEndpoint] = useState(API_ENDPOINTS[0]);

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
      const params = new URLSearchParams(selectedEndpoint.params as any).toString();
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}${selectedEndpoint.endpoint}?${params}`);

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
        <h1 className="text-2xl font-bold mb-1">VAST REST API Workflow Demo</h1>
        <p className="text-sm text-muted-foreground">
          See how API requests flow through the infrastructure: Browser → NGINX → API Container → VAST Management API
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          💡 For VASTPy Python library examples, visit <a href="/jupyter-vastpy" className="text-primary hover:underline">Jupyter VASTPy</a>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 overflow-hidden">
        {/* Left Panel: Diagram + Query API */}
        <div className="flex flex-col gap-3 overflow-y-auto">
          {/* Part 1: Workflow Diagram */}
          <div className="bg-card border border-border rounded-lg p-3">
            <h2 className="text-sm font-semibold mb-2">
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
            <h2 className="text-sm font-semibold mb-2">
              Query API
            </h2>

            <div className="space-y-2">
              {/* API Endpoint Dropdown */}
              <div>
                <label className="text-xs font-medium mb-1 block">Select API Endpoint</label>
                <select
                  value={selectedEndpoint.id}
                  onChange={(e) => {
                    const endpoint = API_ENDPOINTS.find(ep => ep.id === e.target.value);
                    if (endpoint) setSelectedEndpoint(endpoint);
                  }}
                  className="w-full p-2 bg-muted rounded-md text-xs border border-border focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {API_ENDPOINTS.map(endpoint => (
                    <option key={endpoint.id} value={endpoint.id}>
                      {endpoint.name}
                    </option>
                  ))}
                </select>
                <p className="text-[10px] text-muted-foreground mt-1">{selectedEndpoint.description}</p>
              </div>

              {/* API Endpoint Display */}
              <div>
                <label className="text-xs font-medium mb-1 block">Endpoint</label>
                <div className="bg-muted p-2 rounded-md font-mono text-xs">
                  GET {selectedEndpoint.endpoint}
                </div>
              </div>

              {/* Parameters */}
              <div>
                <label className="text-xs font-medium mb-1 block">Parameters</label>
                <div className="bg-muted p-2 rounded-md font-mono text-xs space-y-0.5">
                  {Object.entries(selectedEndpoint.params).map(([key, value]) => (
                    <div key={key}>{key}: {value}</div>
                  ))}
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
            <h2 className="text-sm font-semibold mb-2">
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
            <h2 className="text-sm font-semibold mb-2">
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

                  {/* Top 5 Views by Size - Table */}
                  {apiResponse.views && apiResponse.views.length > 0 && (
                    <div>
                      <h3 className="text-xs font-semibold mb-2">Top 5 Views by Size:</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs border-collapse">
                          <thead>
                            <tr className="border-b border-border">
                              <th className="text-left p-2 font-semibold">#</th>
                              <th className="text-left p-2 font-semibold">Path</th>
                              <th className="text-right p-2 font-semibold">Logical (GB)</th>
                              <th className="text-right p-2 font-semibold">Physical (GB)</th>
                              <th className="text-right p-2 font-semibold">Efficiency</th>
                            </tr>
                          </thead>
                          <tbody>
                            {apiResponse.views
                              .sort((a: any, b: any) => (b.physical_capacity || 0) - (a.physical_capacity || 0))
                              .slice(0, 5)
                              .map((view: any, index: number) => {
                                const logicalGB = ((view.logical_capacity || 0) / (1024**3)).toFixed(2);
                                const physicalGB = ((view.physical_capacity || 0) / (1024**3)).toFixed(2);
                                const efficiency = view.physical_capacity > 0
                                  ? ((view.logical_capacity / view.physical_capacity) * 100).toFixed(1)
                                  : 'N/A';

                                return (
                                  <tr key={index} className="border-b border-border/50 hover:bg-muted/50">
                                    <td className="p-2 text-muted-foreground">{index + 1}</td>
                                    <td className="p-2 font-mono text-[10px]">{view.path || view.name}</td>
                                    <td className="p-2 text-right font-mono">{logicalGB}</td>
                                    <td className="p-2 text-right font-mono">{physicalGB}</td>
                                    <td className="p-2 text-right font-mono">{efficiency}%</td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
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
