'use client';

import { useState } from 'react';
import {
  Monitor, Server, Box, Database, ArrowDown,
  Play, Loader2, CheckCircle2, Code, ExternalLink
} from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import VastRestApiFlow from '@/components/flows/VastRestApiFlow';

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
    title: 'VAST API',
    subtitle: 'Port 8000',
    icon: Box,
    bgColor: 'bg-indigo-100 dark:bg-indigo-900/30',
    borderColor: 'border-indigo-500 dark:border-indigo-400',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 4,
    title: 'VAST Data',
    subtitle: 'REST API',
    icon: Database,
    bgColor: 'bg-green-100 dark:bg-green-900/30',
    borderColor: 'border-green-500 dark:border-green-400',
    iconColor: 'text-green-600 dark:text-green-400',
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
    endpoint: '/api/vast-proxy/views',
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
    <div className="container mx-auto max-w-7xl h-[calc(100vh-12rem)] flex flex-col">
      <div className="mb-1.5">
        <h1 className="text-lg font-bold mb-0.5">VAST REST API</h1>
        <p className="text-xs text-muted-foreground">
          Control views, snapshots, and quotas via REST API → <strong>VAST DATASTORE</strong> management | <a href="/jupyter-vastpy" className="text-primary hover:underline">VASTPY SDK Examples</a>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 flex-1 overflow-hidden">
        {/* Left Panel: Workflow Diagram */}
        <div className="flex flex-col overflow-hidden">
          <VastRestApiFlow currentStep={currentStep} error={!!error} />
        </div>

        {/* Right Panel: Swagger UI + Tabs */}
        <div className="flex flex-col gap-2 overflow-hidden">
          {/* VAST API Documentation Card */}
          <div className="bg-card border border-border rounded-lg p-2 flex flex-col" style={{height: '300px'}}>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-xs font-semibold">VAST API Documentation</h2>
            </div>
            <div className="flex-1 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950 dark:to-purple-950 rounded-md overflow-hidden flex items-center justify-center">
              <div className="text-center p-6">
                <div className="mb-4">
                  <Code className="h-12 w-12 mx-auto text-indigo-600 dark:text-indigo-400" />
                </div>
                <h3 className="text-sm font-semibold mb-2">VAST REST API</h3>
                <p className="text-xs text-muted-foreground mb-4">
                  Interactive Swagger documentation for VAST Management API
                </p>
                <button
                  onClick={() => window.open('https://10.143.11.204/api', '_blank')}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-medium rounded-md hover:bg-indigo-700 transition-colors"
                >
                  <ExternalLink className="h-3 w-3" />
                  Open Swagger UI
                </button>
              </div>
            </div>
            <p className="text-[9px] text-muted-foreground mt-1">
              View endpoints: /api/views, /api/quotas, /api/snapshots
            </p>
          </div>

          {/* Tabs for Query API, Response, and Rendered Output */}
          <div className="bg-card border border-border rounded-lg p-2 flex-1 flex flex-col min-h-0 overflow-hidden">
            <Tabs defaultValue="query" className="flex flex-col h-full">
              <TabsList>
                <TabsTrigger value="query">Query API</TabsTrigger>
                <TabsTrigger value="response">API Response</TabsTrigger>
                <TabsTrigger value="rendered">Rendered Output</TabsTrigger>
              </TabsList>

              <TabsContent value="query" className="flex-1 overflow-auto">
                <div className="space-y-1.5">
                  {/* API Endpoint Dropdown */}
                  <div>
                    <label className="text-[10px] font-medium mb-0.5 block">Select API Endpoint</label>
                    <select
                      value={selectedEndpoint.id}
                      onChange={(e) => {
                        const endpoint = API_ENDPOINTS.find(ep => ep.id === e.target.value);
                        if (endpoint) setSelectedEndpoint(endpoint);
                      }}
                      className="w-full p-1.5 bg-muted rounded-md text-xs border border-border focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {API_ENDPOINTS.map(endpoint => (
                        <option key={endpoint.id} value={endpoint.id}>
                          {endpoint.name}
                        </option>
                      ))}
                    </select>
                    <p className="text-[9px] text-muted-foreground mt-0.5">{selectedEndpoint.description}</p>
                  </div>

                  {/* API Endpoint Display */}
                  <div>
                    <label className="text-[10px] font-medium mb-0.5 block">Endpoint</label>
                    <div className="bg-muted p-1.5 rounded-md font-mono text-[10px]">
                      GET {selectedEndpoint.endpoint}
                    </div>
                  </div>

                  {/* Parameters */}
                  <div>
                    <label className="text-[10px] font-medium mb-0.5 block">Parameters</label>
                    <div className="bg-muted p-1.5 rounded-md font-mono text-[10px] space-y-0.5">
                      {Object.entries(selectedEndpoint.params).map(([key, value]) => (
                        <div key={key}>{key}: {value}</div>
                      ))}
                    </div>
                  </div>

                  {/* Execute Button */}
                  <button
                    onClick={executeQuery}
                    disabled={loading}
                    className="w-full px-2 py-1.5 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 text-xs font-medium transition-colors"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Executing...
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" />
                        Execute Query
                      </>
                    )}
                  </button>
                </div>
              </TabsContent>

              <TabsContent value="response" className="flex-1 overflow-hidden flex flex-col">
                <div className="bg-slate-950 text-slate-50 p-2 rounded-md overflow-auto flex-1 font-mono text-[10px]">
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
              </TabsContent>

              <TabsContent value="rendered" className="flex-1 overflow-auto">
                {error ? (
                  <div className="bg-destructive/10 border border-destructive text-destructive px-2 py-1.5 rounded-md">
                    <p className="text-[10px] font-semibold">Error</p>
                    <p className="text-[10px]">{error}</p>
                  </div>
                ) : apiResponse ? (
                  <div className="space-y-1.5">
                    {/* Success Summary */}
                    <div className="flex items-center gap-1.5 text-green-600 dark:text-green-400">
                      <CheckCircle2 className="h-3 w-3" />
                      <span className="text-[10px] font-medium">Query executed successfully</span>
                    </div>

                    {/* Data Summary - Dynamic based on endpoint */}
                    <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-muted rounded-lg">
                      <div>
                        <div className="text-[9px] text-muted-foreground">
                          {selectedEndpoint.id === 'views' && 'Total Views'}
                          {selectedEndpoint.id === 'snapshots' && 'Total Snapshots'}
                          {selectedEndpoint.id === 'quotas' && 'Total Quotas'}
                        </div>
                        <div className="text-lg font-bold">{apiResponse.pagination?.total || 0}</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-muted-foreground">Returned</div>
                        <div className="text-lg font-bold">
                          {apiResponse.views?.length || apiResponse.snapshots?.length || apiResponse.quotas?.length || 0}
                        </div>
                      </div>
                    </div>

                    {/* Views Table */}
                    {selectedEndpoint.id === 'views' && apiResponse.views && apiResponse.views.length > 0 && (
                      <div>
                        <h3 className="text-[10px] font-semibold mb-1">Top 5 Views by Size:</h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-[10px] border-collapse">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-left p-1 font-semibold">#</th>
                                <th className="text-left p-1 font-semibold">Path</th>
                                <th className="text-right p-1 font-semibold">Logical (GB)</th>
                                <th className="text-right p-1 font-semibold">Physical (GB)</th>
                                <th className="text-right p-1 font-semibold">Efficiency</th>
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
                                      <td className="p-1 text-muted-foreground">{index + 1}</td>
                                      <td className="p-1 font-mono text-[9px]">{view.path || view.name}</td>
                                      <td className="p-1 text-right font-mono">{logicalGB}</td>
                                      <td className="p-1 text-right font-mono">{physicalGB}</td>
                                      <td className="p-1 text-right font-mono">{efficiency}%</td>
                                    </tr>
                                  );
                                })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Snapshots Table */}
                    {selectedEndpoint.id === 'snapshots' && apiResponse.snapshots && apiResponse.snapshots.length > 0 && (
                      <div>
                        <h3 className="text-[10px] font-semibold mb-1">Recent Snapshots:</h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-[10px] border-collapse">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-left p-1 font-semibold">#</th>
                                <th className="text-left p-1 font-semibold">Name</th>
                                <th className="text-left p-1 font-semibold">Path</th>
                                <th className="text-right p-1 font-semibold">Created</th>
                                <th className="text-right p-1 font-semibold">Size (GB)</th>
                              </tr>
                            </thead>
                            <tbody>
                              {apiResponse.snapshots
                                .slice(0, 5)
                                .map((snap: any, index: number) => {
                                  const sizeGB = ((snap.size || snap.logical_capacity || 0) / (1024**3)).toFixed(2);
                                  const created = snap.created_at || snap.creation_time || 'N/A';

                                  return (
                                    <tr key={index} className="border-b border-border/50 hover:bg-muted/50">
                                      <td className="p-1 text-muted-foreground">{index + 1}</td>
                                      <td className="p-1 font-mono text-[9px]">{snap.name || snap.id}</td>
                                      <td className="p-1 font-mono text-[9px]">{snap.path || snap.view_path || 'N/A'}</td>
                                      <td className="p-1 text-right text-[9px]">{created}</td>
                                      <td className="p-1 text-right font-mono">{sizeGB}</td>
                                    </tr>
                                  );
                                })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Quotas Table */}
                    {selectedEndpoint.id === 'quotas' && apiResponse.quotas && apiResponse.quotas.length > 0 && (
                      <div>
                        <h3 className="text-[10px] font-semibold mb-1">Active Quotas:</h3>
                        <div className="overflow-x-auto">
                          <table className="w-full text-[10px] border-collapse">
                            <thead>
                              <tr className="border-b border-border">
                                <th className="text-left p-1 font-semibold">#</th>
                                <th className="text-left p-1 font-semibold">Path</th>
                                <th className="text-right p-1 font-semibold">Hard Limit (GB)</th>
                                <th className="text-right p-1 font-semibold">Used (GB)</th>
                                <th className="text-right p-1 font-semibold">Usage %</th>
                              </tr>
                            </thead>
                            <tbody>
                              {apiResponse.quotas
                                .slice(0, 5)
                                .map((quota: any, index: number) => {
                                  const hardLimitGB = ((quota.hard_limit || quota.capacity || 0) / (1024**3)).toFixed(2);
                                  const usedGB = ((quota.used_capacity || quota.used || 0) / (1024**3)).toFixed(2);
                                  const usagePercent = quota.hard_limit > 0
                                    ? ((quota.used_capacity / quota.hard_limit) * 100).toFixed(1)
                                    : 'N/A';

                                  return (
                                    <tr key={index} className="border-b border-border/50 hover:bg-muted/50">
                                      <td className="p-1 text-muted-foreground">{index + 1}</td>
                                      <td className="p-1 font-mono text-[9px]">{quota.path || quota.name}</td>
                                      <td className="p-1 text-right font-mono">{hardLimitGB}</td>
                                      <td className="p-1 text-right font-mono">{usedGB}</td>
                                      <td className="p-1 text-right font-mono">{usagePercent}%</td>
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
                  <div className="text-center py-4 text-muted-foreground">
                    <Code className="h-6 w-6 mx-auto mb-1.5 opacity-50" />
                    <p className="text-[10px]">Execute a query to see rendered results</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
