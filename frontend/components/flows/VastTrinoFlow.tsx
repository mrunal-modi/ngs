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
import { Monitor, Server, Code, Database, Cpu } from 'lucide-react';

// Custom node component
const CustomNode = ({ data }: any) => {
  const Icon = data.icon;
  const isVastPillar = data.pillar;

  return (
    <>
      <Handle type="target" position={Position.Top} id="top" />
      <Handle type="target" position={Position.Left} id="left" style={{ opacity: 0 }} />
      <div className={`
        px-2 py-2 rounded-lg border-2 transition-all duration-200
        ${data.bgColor} ${data.borderColor}
        ${isVastPillar ? 'min-w-[100px]' : 'min-w-[70px]'}
        ${data.contentAtBottom ? 'flex flex-col justify-end' : ''}
        ${data.dashed ? 'border-dashed' : ''}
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
              <div className={`text-[8px] text-muted-foreground mt-0.5 italic ${data.descriptionColor}`}>{data.description}</div>
            )}
          </div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} id="bottom" />
      <Handle type="source" position={Position.Right} id="right" style={{ opacity: 0 }} />
    </>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

const VastTrinoFlow = () => {
  // Simplified layout for Trino demo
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

  // SERVER TIER - Row 2: Jupyter (centered)
  const SERVER_ROW2_Y = SERVER_ROW1_Y + 50 + VERTICAL_GAP;
  const jupyterX = CANVAS_CENTER - NODE_WIDTH / 2;

  const SERVER_PANE_HEIGHT = PANE_PADDING + 50 + VERTICAL_GAP + 50 + PANE_PADDING;

  // DATA TIER - VAST DATABASE and DATAENGINE
  const DATA_PANE_Y = SERVER_PANE_Y + SERVER_PANE_HEIGHT + PANE_GAP;
  const DATA_Y = DATA_PANE_Y + PANE_PADDING;

  // Two pillars side by side
  const PILLAR_GAP = 100;
  const pillarsWidth = (2 * PILLAR_WIDTH) + PILLAR_GAP;
  const pillarsStartX = CANVAS_CENTER - pillarsWidth / 2;
  const databaseX = pillarsStartX;
  const dataengineX = databaseX + PILLAR_WIDTH + PILLAR_GAP;

  // Position Trino inside DATAENGINE
  const trinoInDataengineX = dataengineX + (PILLAR_WIDTH - NODE_WIDTH) / 2;
  const trinoInDataengineY = DATA_Y + 8;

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
      id: 'jupyter',
      type: 'custom',
      position: { x: jupyterX, y: SERVER_ROW2_Y },
      data: {
        label: 'Jupyter',
        subtitle: 'SQL Magic',
        icon: Code,
        bgColor: 'bg-purple-100 dark:bg-purple-900/30',
        borderColor: 'border-purple-500 dark:border-purple-400',
        iconColor: 'text-purple-600 dark:text-purple-400',
      },
    },

    // ===== TIER 3: DATA =====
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
        customHeight: 130,
      },
    },
    {
      id: 'vast-dataengine',
      type: 'custom',
      position: { x: dataengineX, y: DATA_Y },
      data: {
        label: 'VAST DATAENGINE',
        description: 'SQL in Storage (Future)',
        descriptionColor: 'text-orange-600 dark:text-orange-400',
        icons: [Cpu],
        bgColor: 'bg-green-100 dark:bg-green-900/30',
        borderColor: 'border-green-500 dark:border-green-400',
        iconColor: 'text-green-600 dark:text-green-400',
        pillar: true,
        customHeight: 130,
        contentAtBottom: true,
      },
    },
    // Trino embedded inside DATAENGINE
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
      },
      style: {
        zIndex: 10,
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
    // Jupyter to Trino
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
      labelStyle: { fontSize: 9, fontWeight: 600 },
      labelBgStyle: { fill: '#faf5ff' },
    },
    // Trino to DATABASE
    {
      id: 'trino-database',
      source: 'trino',
      target: 'vast-database',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 2 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'SQL Query',
      labelStyle: { fontSize: 9, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
    // Trino to DATABASE (Pushdown - future)
    {
      id: 'trino-database-pushdown',
      source: 'trino',
      target: 'vast-database',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 2, strokeDasharray: '5,5' },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'Pushdown',
      labelStyle: { fontSize: 9, fontWeight: 600 },
      labelBgStyle: { fill: '#f1f5f9' },
    },
  ];

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-full bg-card border border-border rounded-lg flex flex-col">
      <div className="p-2 border-b border-border">
        <h2 className="text-xs font-semibold">VAST DATABASE + DATAENGINE (Future)</h2>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          <strong className="text-green-600 dark:text-green-400">Today:</strong> Query VASTDB Catalog |{' '}
          <strong className="text-orange-600 dark:text-orange-400">Future:</strong> SQL execution inside VAST storage (Trino embedded)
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

export default VastTrinoFlow;
