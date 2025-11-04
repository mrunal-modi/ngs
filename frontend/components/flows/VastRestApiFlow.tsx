'use client';

import React from 'react';
import ReactFlow, {
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  BackgroundVariant,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Monitor, Server, Globe, HardDrive } from 'lucide-react';

// Step status type
type StepStatus = 'pending' | 'active' | 'complete' | 'error';

// Custom node component
const CustomNode = ({ data }: any) => {
  const Icon = data.icon;
  const status = data.status || 'pending';

  const getStatusBadge = () => {
    if (status === 'complete') return '✓';
    if (status === 'error') return '✗';
    return data.stepNumber || '';
  };

  const getStatusClass = () => {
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

  return (
    <div className={`
      px-4 py-3 rounded-lg border-2 transition-all duration-200
      ${data.bgColor} ${data.borderColor}
      min-w-[120px] relative
    `}>
      {/* Status badge */}
      <div className={`
        absolute -top-1 -right-1 w-5 h-5 rounded-full
        flex items-center justify-center text-[10px] font-medium z-10
        ${getStatusClass()}
      `}>
        {getStatusBadge()}
      </div>

      <div className="flex flex-col items-center gap-2">
        <div className={`${data.iconColor}`}>
          {Icon && <Icon className="w-6 h-6" />}
        </div>
        <div className="text-center">
          <div className="text-sm font-bold">{data.label}</div>
          {data.subtitle && (
            <div className="text-[10px] text-muted-foreground mt-0.5">{data.subtitle}</div>
          )}
        </div>
      </div>
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

interface VastRestApiFlowProps {
  currentStep?: number;
  error?: boolean;
}

const VastRestApiFlow = ({ currentStep = 0, error = false }: VastRestApiFlowProps) => {
  const getStepStatus = (stepId: number): StepStatus => {
    if (error && currentStep > 0) return 'error';
    if (currentStep === 0) return 'pending';
    if (currentStep === stepId) return 'active';
    if (currentStep > stepId) return 'complete';
    return 'pending';
  };

  const initialNodes: Node[] = [
    {
      id: 'browser',
      type: 'custom',
      position: { x: 150, y: 0 },
      data: {
        label: 'Browser',
        subtitle: 'Your laptop',
        icon: Monitor,
        bgColor: 'bg-blue-100 dark:bg-blue-900/30',
        borderColor: 'border-blue-500 dark:border-blue-400',
        iconColor: 'text-blue-600 dark:text-blue-400',
        stepNumber: 1,
        status: getStepStatus(1),
      },
    },
    {
      id: 'nginx',
      type: 'custom',
      position: { x: 150, y: 100 },
      data: {
        label: 'NGINX',
        subtitle: 'Port 80',
        icon: Server,
        bgColor: 'bg-orange-100 dark:bg-orange-900/30',
        borderColor: 'border-orange-500 dark:border-orange-400',
        iconColor: 'text-orange-600 dark:text-orange-400',
        stepNumber: 2,
        status: getStepStatus(2),
      },
    },
    {
      id: 'vast-api',
      type: 'custom',
      position: { x: 150, y: 200 },
      data: {
        label: 'VAST API',
        subtitle: 'Port 8000',
        icon: Globe,
        bgColor: 'bg-indigo-100 dark:bg-indigo-900/30',
        borderColor: 'border-indigo-500 dark:border-indigo-400',
        iconColor: 'text-indigo-600 dark:text-indigo-400',
        stepNumber: 3,
        status: getStepStatus(3),
      },
    },
    {
      id: 'vast-datastore',
      type: 'custom',
      position: { x: 125, y: 320 },
      data: {
        label: 'VAST DATASTORE',
        subtitle: 'REST API Management',
        icon: HardDrive,
        bgColor: 'bg-green-100 dark:bg-green-900/30',
        borderColor: 'border-green-500 dark:border-green-400',
        iconColor: 'text-green-600 dark:text-green-400',
        stepNumber: 4,
        status: getStepStatus(4),
      },
    },
  ];

  const getEdgeStyle = (sourceStep: number, targetStep: number) => {
    const sourceStatus = getStepStatus(sourceStep);
    const targetStatus = getStepStatus(targetStep);

    if (sourceStatus === 'complete' || sourceStatus === 'active') {
      return { stroke: '#6366f1', strokeWidth: 2 };
    }
    return { stroke: '#cbd5e1', strokeWidth: 2 };
  };

  const initialEdges: Edge[] = [
    {
      id: 'browser-nginx',
      source: 'browser',
      target: 'nginx',
      animated: currentStep >= 1 && !error,
      style: getEdgeStyle(1, 2),
      markerEnd: { type: MarkerType.ArrowClosed, color: currentStep >= 1 ? '#6366f1' : '#cbd5e1' },
      label: 'HTTP',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    {
      id: 'nginx-vast-api',
      source: 'nginx',
      target: 'vast-api',
      animated: currentStep >= 2 && !error,
      style: getEdgeStyle(2, 3),
      markerEnd: { type: MarkerType.ArrowClosed, color: currentStep >= 2 ? '#6366f1' : '#cbd5e1' },
      label: '/api/vast/*',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    {
      id: 'vast-api-datastore',
      source: 'vast-api',
      target: 'vast-datastore',
      animated: currentStep >= 3 && !error,
      style: getEdgeStyle(3, 4),
      markerEnd: { type: MarkerType.ArrowClosed, color: currentStep >= 3 ? '#22c55e' : '#cbd5e1' },
      label: 'REST API',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
  ];

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-full bg-card border border-border rounded-lg flex flex-col">
      <div className="p-2 border-b border-border">
        <h2 className="text-xs font-semibold">Workflow: REST API to VAST DATASTORE</h2>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          Manage views, snapshots, quotas via REST API
        </p>
      </div>
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          minZoom={0.8}
          maxZoom={1.5}
          proOptions={{ hideAttribution: true }}
        >
          <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
          <Controls showInteractive={false} />
        </ReactFlow>
      </div>
    </div>
  );
};

export default VastRestApiFlow;
