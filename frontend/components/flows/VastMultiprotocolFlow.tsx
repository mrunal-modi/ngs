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
import { Monitor, Server, Code, FolderOpen, HardDrive } from 'lucide-react';

// Custom node component
const CustomNode = ({ data }: any) => {
  const Icon = data.icon;
  const isVastPillar = data.pillar;

  return (
    <>
      <Handle type="target" position={Position.Top} id="top" />
      <div className={`
        px-2 py-2 rounded-lg border-2 transition-all duration-200
        ${data.bgColor} ${data.borderColor}
        ${isVastPillar ? 'min-w-[100px]' : 'min-w-[70px]'}
        ${data.contentAtBottom ? 'flex flex-col justify-end' : ''}
      `}
      style={data.customHeight ? { minHeight: `${data.customHeight}px` } : undefined}
      >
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

const VastMultiprotocolFlow = () => {
  // Simplified layout for multiprotocol demo
  const CANVAS_CENTER = 200;
  const NODE_WIDTH = 70;
  const PILLAR_WIDTH = 100;
  const CONTAINER_GAP = 60;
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

  // SERVER TIER - Row 2: Jupyter and S3 Browser
  const SERVER_ROW2_Y = SERVER_ROW1_Y + 50 + VERTICAL_GAP;
  const containersWidth = (2 * NODE_WIDTH) + CONTAINER_GAP;
  const containersStartX = CANVAS_CENTER - containersWidth / 2;
  const jupyterX = containersStartX;
  const s3BrowserX = jupyterX + NODE_WIDTH + CONTAINER_GAP;

  const SERVER_PANE_HEIGHT = PANE_PADDING + 50 + VERTICAL_GAP + 50 + PANE_PADDING;

  // DATA TIER - VAST DATASTORE (centered)
  const DATA_PANE_Y = SERVER_PANE_Y + SERVER_PANE_HEIGHT + PANE_GAP;
  const DATA_Y = DATA_PANE_Y + PANE_PADDING;
  const datastoreX = CANVAS_CENTER - PILLAR_WIDTH / 2;

  const DATA_PANE_HEIGHT = PANE_PADDING + 100 + PANE_PADDING;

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
      id: 'jupyter',
      type: 'custom',
      position: { x: jupyterX, y: SERVER_ROW2_Y },
      data: {
        label: 'Jupyter',
        subtitle: 'VASTPy SDK',
        icon: Code,
        bgColor: 'bg-purple-100 dark:bg-purple-900/30',
        borderColor: 'border-purple-500 dark:border-purple-400',
        iconColor: 'text-purple-600 dark:text-purple-400',
      },
    },
    {
      id: 's3-browser',
      type: 'custom',
      position: { x: s3BrowserX, y: SERVER_ROW2_Y },
      data: {
        label: 'S3 Browser',
        subtitle: 'boto3 SDK',
        icon: FolderOpen,
        bgColor: 'bg-amber-100 dark:bg-amber-900/30',
        borderColor: 'border-amber-500 dark:border-amber-400',
        iconColor: 'text-amber-600 dark:text-amber-400',
      },
    },

    // ===== TIER 3: DATA =====
    {
      id: 'vast-datastore',
      type: 'custom',
      position: { x: datastoreX, y: DATA_Y },
      data: {
        label: 'VAST DATASTORE',
        description: 'Multiprotocol: NFS + S3',
        icons: [HardDrive],
        bgColor: 'bg-green-100 dark:bg-green-900/30',
        borderColor: 'border-green-500 dark:border-green-400',
        iconColor: 'text-green-600 dark:text-green-400',
        pillar: true,
        customHeight: 100,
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

  const initialEdges: Edge[] = [
    // Browser to NGINX
    {
      id: 'browser-nginx',
      source: 'browser',
      target: 'nginx',
      animated: true,
      style: { stroke: '#94a3b8', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
    },
    // NGINX to Jupyter
    {
      id: 'nginx-jupyter',
      source: 'nginx',
      target: 'jupyter',
      animated: true,
      style: { stroke: '#a855f7', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#a855f7' },
      label: '/jupyter/*',
      labelStyle: { fontSize: 9, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    // NGINX to S3 Browser
    {
      id: 'nginx-s3',
      source: 'nginx',
      target: 's3-browser',
      animated: true,
      style: { stroke: '#f59e0b', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#f59e0b' },
      label: '/api/s3-browser/*',
      labelStyle: { fontSize: 9, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    // Jupyter to VAST DATASTORE (NFS Write)
    {
      id: 'jupyter-datastore',
      source: 'jupyter',
      target: 'vast-datastore',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'SDK + NFS',
      labelStyle: { fontSize: 9, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    // S3 Browser to VAST DATASTORE (S3 Read)
    {
      id: 's3-datastore',
      source: 's3-browser',
      target: 'vast-datastore',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'S3',
      labelStyle: { fontSize: 9, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
  ];

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-full bg-card border border-border rounded-lg flex flex-col">
      <div className="p-2 border-b border-border">
        <h2 className="text-xs font-semibold">VAST DATASTORE Multiprotocol Demo</h2>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          <strong className="text-green-600 dark:text-green-400">Write via NFS</strong> →{' '}
          <strong className="text-blue-600 dark:text-blue-400">Read via S3</strong> →{' '}
          <strong>Same data, zero replication</strong>
        </p>
      </div>
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          minZoom={0.4}
          maxZoom={1.5}
          defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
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

export default VastMultiprotocolFlow;
