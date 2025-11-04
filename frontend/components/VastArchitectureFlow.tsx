'use client';

import React, { useCallback } from 'react';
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
import { Monitor, Server, Globe, Code, Database, HardDrive, Cpu, FolderOpen } from 'lucide-react';
import Link from 'next/link';

// Custom node component with icons
const CustomNode = ({ data }: any) => {
  const Icon = data.icon;
  const isVastPillar = data.pillar;

  const nodeContent = (
    <>
      <Handle type="target" position={Position.Top} id="top" />
      <Handle type="target" position={Position.Left} id="left" style={{ opacity: 0 }} />
      <div className={`
        px-2 py-2 rounded-lg border-2 transition-all duration-200
        ${data.bgColor} ${data.borderColor}
        ${data.clickable ? 'cursor-pointer hover:shadow-lg hover:scale-105' : ''}
        ${isVastPillar ? 'min-w-[140px]' : 'min-w-[90px]'}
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
      <Handle type="source" position={Position.Right} id="right" style={{ opacity: 0 }} />
    </>
  );

  if (data.clickable && data.path) {
    return <Link href={data.path}>{nodeContent}</Link>;
  }

  return nodeContent;
};

const nodeTypes = {
  custom: CustomNode,
};

const VastArchitectureFlow = () => {
  // Grid-based layout calculations
  // Canvas width: ~800px usable space, Node widths: 90px (normal), 140px (pillars)
  const CANVAS_CENTER = 400;
  const NODE_WIDTH = 90;
  const PILLAR_WIDTH = 140;
  const NODE_HEIGHT = 60; // Approximate height of nodes (reduced for smaller nodes)
  const GAP = 70; // Gap between nodes (increased for better visibility)
  const CONTAINER_GAP = 90; // Gap between server containers (wider for edge label spacing)
  const PILLAR_GAP = 100; // Gap between VAST pillars (wider for edge label spacing)
  const VERTICAL_GAP = 80; // Vertical gap between NGINX and containers (increased)
  const PANE_PADDING = 30; // Padding inside panes
  const PANE_GAP = 40; // Gap between panes (reduced to give more room for DATA tier)

  // CLIENT TIER - Define nodes first
  const CLIENT_Y = PANE_PADDING;
  const browserX = CANVAS_CENTER - NODE_WIDTH / 2;

  // CLIENT PANE - Dynamic sizing based on content
  const CLIENT_PANE_Y = 0;
  const CLIENT_PANE_HEIGHT = PANE_PADDING + NODE_HEIGHT + PANE_PADDING;

  // SERVER TIER - Row 1: NGINX (centered)
  const SERVER_PANE_Y = CLIENT_PANE_Y + CLIENT_PANE_HEIGHT + PANE_GAP;
  const SERVER_ROW1_Y = SERVER_PANE_Y + PANE_PADDING;
  const nginxX = CANVAS_CENTER - NODE_WIDTH / 2;

  // SERVER TIER - Row 2: 4 Containers (centered as a group)
  const SERVER_ROW2_Y = SERVER_ROW1_Y + NODE_HEIGHT + VERTICAL_GAP;
  const containersWidth = (4 * NODE_WIDTH) + (3 * CONTAINER_GAP); // 4 nodes + 3 gaps
  const containersStartX = CANVAS_CENTER - containersWidth / 2;
  const s3BrowserX = containersStartX;
  const vastApiX = s3BrowserX + NODE_WIDTH + CONTAINER_GAP;
  const jupyterX = vastApiX + NODE_WIDTH + CONTAINER_GAP;
  const trinoX = jupyterX + NODE_WIDTH + CONTAINER_GAP;

  // SERVER PANE - Dynamic sizing based on content (2 rows of nodes)
  const SERVER_PANE_HEIGHT = PANE_PADDING + NODE_HEIGHT + VERTICAL_GAP + NODE_HEIGHT + PANE_PADDING;

  // DATA TIER - 3 pillars centered
  const DATA_PANE_Y = SERVER_PANE_Y + SERVER_PANE_HEIGHT + PANE_GAP;
  const DATA_Y = DATA_PANE_Y + PANE_PADDING;
  const pillarsWidth = (3 * PILLAR_WIDTH) + (2 * PILLAR_GAP); // 3 pillars + 2 gaps
  const pillarsStartX = CANVAS_CENTER - pillarsWidth / 2;
  const datastoreX = pillarsStartX;
  const databaseX = datastoreX + PILLAR_WIDTH + PILLAR_GAP;
  const dataengineX = databaseX + PILLAR_WIDTH + PILLAR_GAP;

  // Position Trino inside DATAENGINE (centered within the pillar)
  const trinoInDataengineX = dataengineX + (PILLAR_WIDTH - NODE_WIDTH) / 2;
  const trinoInDataengineY = DATA_Y + 8; // Small offset from top of DATAENGINE box

  // DATA PANE - Dynamic sizing based on content (taller to accommodate 130px pillars)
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
    // NGINX (centered)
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
    // 4 Containers (centered as a group)
    {
      id: 'vast-api',
      type: 'custom',
      position: { x: vastApiX, y: SERVER_ROW2_Y },
      data: {
        label: 'VAST API',
        subtitle: 'REST Proxy',
        icon: Globe,
        bgColor: 'bg-indigo-100 dark:bg-indigo-900/30',
        borderColor: 'border-indigo-500 dark:border-indigo-400',
        iconColor: 'text-indigo-600 dark:text-indigo-400',
        clickable: true,
        path: '/vast-rest-example',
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
        clickable: true,
        path: '/jupyter-vastpy',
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
        clickable: true,
        path: '/s3-browser',
      },
    },

    // ===== TIER 3: DATA =====
    // 3 VAST Pillars (centered as a group)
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
        customHeight: 130, // Consistent height with other pillars
      },
    },
    {
      id: 'vast-database',
      type: 'custom',
      position: { x: databaseX, y: DATA_Y },
      data: {
        label: 'VAST DATABASE',
        description: 'VASTDB Catalog',
        icons: [Database],
        bgColor: 'bg-green-100 dark:bg-green-900/30',
        borderColor: 'border-green-500 dark:border-green-400',
        iconColor: 'text-green-600 dark:text-green-400',
        pillar: true,
        customHeight: 130, // Consistent height with other pillars
      },
    },
    {
      id: 'vast-dataengine',
      type: 'custom',
      position: { x: dataengineX, y: DATA_Y },
      data: {
        label: 'VAST DATAENGINE',
        description: 'SQL in Storage (Future)',
        icons: [Cpu],
        bgColor: 'bg-green-100 dark:bg-green-900/30',
        borderColor: 'border-green-500 dark:border-green-400',
        iconColor: 'text-green-600 dark:text-green-400',
        pillar: true,
        customHeight: 130, // Contains Trino node
        contentAtBottom: true, // Position text at bottom to avoid overlap with Trino
      },
    },
    // Trino embedded inside DATAENGINE (future state visualization)
    {
      id: 'trino',
      type: 'custom',
      position: { x: trinoInDataengineX, y: trinoInDataengineY },
      data: {
        label: 'Trino',
        subtitle: 'Embedded SQL',
        icon: Database,
        bgColor: 'bg-cyan-100 dark:bg-cyan-900/30',
        borderColor: 'border-cyan-500 dark:border-cyan-400',
        iconColor: 'text-cyan-600 dark:text-cyan-400',
        clickable: true,
        path: '/jupyter-trino',
      },
      style: {
        zIndex: 10, // Ensure Trino appears above DATAENGINE
      },
    },

    // Tier Labels (horizontal panes)
    {
      id: 'tier-client',
      type: 'default',
      position: { x: 0, y: CLIENT_PANE_Y },
      data: { label: 'CLIENT' },
      style: {
        width: 800,
        height: CLIENT_PANE_HEIGHT,
        fontSize: 11,
        fontWeight: 700,
        color: '#94a3b8',
        background: 'rgba(148, 163, 184, 0.05)',
        border: '1px solid rgba(148, 163, 184, 0.2)',
        borderRadius: 8,
        padding: '8px 12px',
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
        width: 800,
        height: SERVER_PANE_HEIGHT,
        fontSize: 11,
        fontWeight: 700,
        color: '#f97316',
        background: 'rgba(249, 115, 22, 0.05)',
        border: '1px solid rgba(249, 115, 22, 0.2)',
        borderRadius: 8,
        padding: '8px 12px',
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
        width: 800,
        height: DATA_PANE_HEIGHT,
        fontSize: 11,
        fontWeight: 700,
        color: '#22c55e',
        background: 'rgba(34, 197, 94, 0.05)',
        border: '1px solid rgba(34, 197, 94, 0.2)',
        borderRadius: 8,
        padding: '8px 12px',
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
    // NGINX to all containers
    {
      id: 'nginx-vast-api',
      source: 'nginx',
      target: 'vast-api',
      animated: true,
      style: { stroke: '#6366f1', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#6366f1' },
      label: '/api/vast/*',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    {
      id: 'nginx-jupyter',
      source: 'nginx',
      target: 'jupyter',
      animated: true,
      style: { stroke: '#a855f7', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#a855f7' },
      label: '/jupyter/*',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    {
      id: 'nginx-trino',
      source: 'nginx',
      target: 'trino',
      animated: true,
      style: { stroke: '#06b6d4', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#06b6d4' },
      label: '/api/trino/*',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    {
      id: 'nginx-s3',
      source: 'nginx',
      target: 's3-browser',
      animated: true,
      style: { stroke: '#f59e0b', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#f59e0b' },
      label: '/api/s3-browser/*',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    // Containers to VAST pillars
    // VAST API -> DATASTORE (REST API management)
    {
      id: 'vast-api-datastore',
      source: 'vast-api',
      target: 'vast-datastore',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'REST API',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    // Jupyter -> DATASTORE (VASTPy SDK + NFS)
    {
      id: 'jupyter-datastore',
      source: 'jupyter',
      target: 'vast-datastore',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'SDK + NFS',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    // Jupyter -> Trino (SQL queries from notebooks)
    {
      id: 'jupyter-trino',
      source: 'jupyter',
      target: 'trino',
      sourceHandle: 'bottom',
      targetHandle: 'top',
      animated: true,
      style: { stroke: '#a855f7', strokeWidth: 2, strokeDasharray: '5,5' },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#a855f7' },
      label: 'SQL (%sql)',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#faf5ff' },
    },
    // Trino -> DATABASE (VASTDB Catalog)
    {
      id: 'trino-database',
      source: 'trino',
      target: 'vast-database',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'SQL Query',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    // Trino -> DATABASE (Pushdown queries)
    {
      id: 'trino-database-pushdown',
      source: 'trino',
      target: 'vast-database',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 2, strokeDasharray: '5,5' },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'Pushdown',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    // S3 Browser -> DATASTORE (S3 API)
    {
      id: 's3-datastore',
      source: 's3-browser',
      target: 'vast-datastore',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'S3',
      labelStyle: { fontSize: 10, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
      labelBgPadding: [4, 6],
      labelBgBorderRadius: 4,
    },
  ];

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-[calc(100vh-8rem)] bg-card border border-border rounded-lg flex flex-col">
      <div className="p-4 border-b border-border flex-shrink-0">
        <h2 className="text-lg font-bold">VAST Demo Stack Architecture</h2>
        <p className="text-xs text-muted-foreground mt-1">
          <strong>VAST DATASTORE:</strong> Multiprotocol access (NFS + S3) |{' '}
          <strong>VAST DATABASE:</strong> VASTDB Catalog metadata |{' '}
          <strong>VAST DATAENGINE:</strong> SQL execution in storage (future)
        </p>
        <p className="text-[10px] text-muted-foreground mt-1 italic">
          Click on containers to explore each demo
        </p>
      </div>
      <div className="flex-1 relative">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          minZoom={0.2}
          maxZoom={1.5}
          defaultViewport={{ x: 0, y: 0, zoom: 0.35 }}
          fitView
          fitViewOptions={{
            padding: 0.2,
            includeHiddenNodes: false,
          }}
        >
          <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
          <Controls />
        </ReactFlow>
      </div>
    </div>
  );
};

export default VastArchitectureFlow;
