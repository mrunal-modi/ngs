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
  Handle,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Monitor, Server, Globe, HardDrive } from 'lucide-react';

// Step status type
type StepStatus = 'pending' | 'active' | 'complete' | 'error';

// Custom node component
const CustomNode = ({ data }: any) => {
  const Icon = data.icon;
  const status = data.status || 'pending';
  const isVastPillar = data.pillar;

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
    <>
      <Handle type="target" position={Position.Top} id="top" />
      <div className={`
        px-2 py-2 rounded-lg border-2 transition-all duration-200
        ${data.bgColor} ${data.borderColor}
        ${isVastPillar ? 'min-w-[100px]' : 'min-w-[70px]'}
        relative
      `}
      style={data.customHeight ? { minHeight: `${data.customHeight}px` } : undefined}
      >
        {/* Status badge */}
        {data.stepNumber && (
          <div className={`
            absolute -top-1 -right-1 w-5 h-5 rounded-full
            flex items-center justify-center text-[10px] font-medium z-10
            ${getStatusClass()}
          `}>
            {getStatusBadge()}
          </div>
        )}

        <div className="flex flex-col items-center gap-1">
          <div className={`flex items-center gap-1 ${data.iconColor}`}>
            {Array.isArray(data.icons) ? (
              data.icons.map((IconComponent: any, idx: number) => (
                <IconComponent key={idx} className="w-4 h-4" />
              ))
            ) : Icon ? (
              <Icon className="w-4 h-4" />
            ) : null}
          </div>
          <div className="text-center">
            <div className="text-xs font-bold">{data.label}</div>
            {data.subtitle && (
              <div className="text-[9px] text-muted-foreground mt-0.5">{data.subtitle}</div>
            )}
            {data.description && (
              <div className="text-[8px] text-muted-foreground mt-0.5 italic">{data.description}</div>
            )}
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} id="bottom" />
    </>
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

  // Simplified layout matching home page structure
  const CANVAS_CENTER = 200;
  const NODE_WIDTH = 70;
  const PILLAR_WIDTH = 100;
  const VERTICAL_GAP = 60;
  const PANE_PADDING = 20;
  const PANE_GAP = 30;

  // CLIENT TIER
  const CLIENT_Y = PANE_PADDING;
  const browserX = CANVAS_CENTER - NODE_WIDTH / 2;
  const CLIENT_PANE_Y = 0;
  const CLIENT_PANE_HEIGHT = PANE_PADDING + 50 + PANE_PADDING;

  // SERVER TIER - Row 1: NGINX
  const SERVER_PANE_Y = CLIENT_PANE_Y + CLIENT_PANE_HEIGHT + PANE_GAP;
  const SERVER_ROW1_Y = SERVER_PANE_Y + PANE_PADDING;
  const nginxX = CANVAS_CENTER - NODE_WIDTH / 2;

  // SERVER TIER - Row 2: VAST API (centered)
  const SERVER_ROW2_Y = SERVER_ROW1_Y + 50 + VERTICAL_GAP;
  const vastApiX = CANVAS_CENTER - NODE_WIDTH / 2;

  const SERVER_PANE_HEIGHT = PANE_PADDING + 50 + VERTICAL_GAP + 50 + PANE_PADDING;

  // DATA TIER - VAST DATASTORE (centered)
  const DATA_PANE_Y = SERVER_PANE_Y + SERVER_PANE_HEIGHT + PANE_GAP;
  const DATA_Y = DATA_PANE_Y + PANE_PADDING;
  const datastoreX = CANVAS_CENTER - PILLAR_WIDTH / 2;

  const DATA_PANE_HEIGHT = PANE_PADDING + 130 + PANE_PADDING;

  const initialNodes: Node[] = [
    // ===== TIER 1: CLIENT =====
    {
      id: 'browser',
      type: 'custom',
      position: { x: browserX, y: CLIENT_Y },
      data: {
        label: 'Browser',
        subtitle: 'Your laptop',
        icon: Monitor,
        bgColor: 'bg-blue-100 dark:bg-blue-900/30',
        borderColor: 'border-blue-500 dark:border-blue-400',
        iconColor: 'text-blue-600 dark:text-blue-400',
      },
    },

    // ===== TIER 2: SERVER =====
    {
      id: 'nginx',
      type: 'custom',
      position: { x: nginxX, y: SERVER_ROW1_Y },
      data: {
        label: 'NGINX',
        subtitle: 'Port 80',
        icon: Server,
        bgColor: 'bg-orange-100 dark:bg-orange-900/30',
        borderColor: 'border-orange-500 dark:border-orange-400',
        iconColor: 'text-orange-600 dark:text-orange-400',
      },
    },
    {
      id: 'vast-api',
      type: 'custom',
      position: { x: vastApiX, y: SERVER_ROW2_Y },
      data: {
        label: 'VAST API',
        subtitle: 'Port 8000',
        icon: Globe,
        bgColor: 'bg-indigo-100 dark:bg-indigo-900/30',
        borderColor: 'border-indigo-500 dark:border-indigo-400',
        iconColor: 'text-indigo-600 dark:text-indigo-400',
      },
    },

    // ===== TIER 3: DATA =====
    {
      id: 'vast-datastore',
      type: 'custom',
      position: { x: datastoreX, y: DATA_Y },
      data: {
        label: 'VAST DATASTORE',
        description: 'REST API Management',
        icons: [HardDrive],
        bgColor: 'bg-green-100 dark:bg-green-900/30',
        borderColor: 'border-green-500 dark:border-green-400',
        iconColor: 'text-green-600 dark:text-green-400',
        pillar: true,
        customHeight: 130,
      },
    },

    // Tier Labels
    {
      id: 'tier-client',
      type: 'default',
      position: { x: 0, y: CLIENT_PANE_Y },
      data: { label: 'CLIENT' },
      style: {
        width: 400,
        height: CLIENT_PANE_HEIGHT,
        fontSize: 10,
        fontWeight: 700,
        color: '#94a3b8',
        background: 'rgba(148, 163, 184, 0.05)',
        border: '1px solid rgba(148, 163, 184, 0.2)',
        borderRadius: 8,
        padding: '6px 10px',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        pointerEvents: 'none'
      },
      draggable: false,
      selectable: false,
    },
    {
      id: 'tier-server',
      type: 'default',
      position: { x: 0, y: SERVER_PANE_Y },
      data: { label: 'SERVER' },
      style: {
        width: 400,
        height: SERVER_PANE_HEIGHT,
        fontSize: 10,
        fontWeight: 700,
        color: '#f97316',
        background: 'rgba(249, 115, 22, 0.05)',
        border: '1px solid rgba(249, 115, 22, 0.2)',
        borderRadius: 8,
        padding: '6px 10px',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        pointerEvents: 'none'
      },
      draggable: false,
      selectable: false,
    },
    {
      id: 'tier-data',
      type: 'default',
      position: { x: 0, y: DATA_PANE_Y },
      data: { label: 'DATA' },
      style: {
        width: 400,
        height: DATA_PANE_HEIGHT,
        fontSize: 10,
        fontWeight: 700,
        color: '#22c55e',
        background: 'rgba(34, 197, 94, 0.05)',
        border: '1px solid rgba(34, 197, 94, 0.2)',
        borderRadius: 8,
        padding: '6px 10px',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'flex-start',
        pointerEvents: 'none'
      },
      draggable: false,
      selectable: false,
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
    // Browser to NGINX
    {
      id: 'browser-nginx',
      source: 'browser',
      target: 'nginx',
      animated: currentStep >= 1 && !error,
      style: getEdgeStyle(1, 2),
      markerEnd: { type: MarkerType.ArrowClosed, color: currentStep >= 1 ? '#6366f1' : '#cbd5e1' },
    },
    // NGINX to VAST API
    {
      id: 'nginx-vast-api',
      source: 'nginx',
      target: 'vast-api',
      animated: currentStep >= 2 && !error,
      style: getEdgeStyle(2, 3),
      markerEnd: { type: MarkerType.ArrowClosed, color: currentStep >= 2 ? '#6366f1' : '#cbd5e1' },
      label: '/api/vast/*',
      labelStyle: { fontSize: 9, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    // VAST API to DATASTORE
    {
      id: 'vast-api-datastore',
      source: 'vast-api',
      target: 'vast-datastore',
      animated: currentStep >= 3 && !error,
      style: getEdgeStyle(3, 4),
      markerEnd: { type: MarkerType.ArrowClosed, color: currentStep >= 3 ? '#22c55e' : '#cbd5e1' },
      label: 'REST API',
      labelStyle: { fontSize: 9, fontWeight: 600 },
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
          minZoom={0.2}
          maxZoom={1.5}
          defaultViewport={{ x: 0, y: 0, zoom: 0.6 }}
          fitView
          fitViewOptions={{
            padding: 0.2,
            includeHiddenNodes: false,
          }}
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
