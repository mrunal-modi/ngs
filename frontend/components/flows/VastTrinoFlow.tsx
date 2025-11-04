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
import { Code, Database, Cpu } from 'lucide-react';

// Custom node component
const CustomNode = ({ data }: any) => {
  const Icon = data.icon;

  return (
    <div className={`
      px-4 py-3 rounded-lg border-2 transition-all duration-200
      ${data.bgColor} ${data.borderColor}
      min-w-[140px]
      ${data.dashed ? 'border-dashed' : ''}
    `}>
      <div className="flex flex-col items-center gap-2">
        <div className={`${data.iconColor}`}>
          {Icon && <Icon className="w-6 h-6" />}
        </div>
        <div className="text-center">
          <div className="text-sm font-bold">{data.label}</div>
          {data.subtitle && (
            <div className="text-[10px] text-muted-foreground mt-0.5">{data.subtitle}</div>
          )}
          {data.description && (
            <div className={`text-[9px] font-semibold mt-1 ${data.descriptionColor}`}>{data.description}</div>
          )}
        </div>
      </div>
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

const VastTrinoFlow = () => {
  const initialNodes: Node[] = [
    // Jupyter (top)
    {
      id: 'jupyter',
      type: 'custom',
      position: { x: 140, y: 0 },
      data: {
        label: 'Jupyter',
        subtitle: 'SQL Magic (%%sql)',
        icon: Code,
        bgColor: 'bg-purple-100 dark:bg-purple-900/30',
        borderColor: 'border-purple-500 dark:border-purple-400',
        iconColor: 'text-purple-600 dark:text-purple-400',
      },
    },
    // Trino (middle)
    {
      id: 'trino',
      type: 'custom',
      position: { x: 140, y: 110 },
      data: {
        label: 'Trino Container',
        subtitle: 'Query Parser',
        description: 'Simulates DATAENGINE',
        descriptionColor: 'text-cyan-600 dark:text-cyan-400',
        icon: Database,
        bgColor: 'bg-cyan-100 dark:bg-cyan-900/30',
        borderColor: 'border-cyan-500 dark:border-cyan-400',
        iconColor: 'text-cyan-600 dark:text-cyan-400',
      },
    },
    // VAST DATABASE (bottom left)
    {
      id: 'vast-database',
      type: 'custom',
      position: { x: 0, y: 240 },
      data: {
        label: 'VAST DATABASE',
        subtitle: 'VASTDB Catalog',
        description: 'Metadata queries',
        descriptionColor: 'text-green-600 dark:text-green-400',
        icon: Database,
        bgColor: 'bg-green-100 dark:bg-green-900/30',
        borderColor: 'border-green-500 dark:border-green-400',
        iconColor: 'text-green-600 dark:text-green-400',
      },
    },
    // VAST DATAENGINE (bottom right - future)
    {
      id: 'vast-dataengine',
      type: 'custom',
      position: { x: 260, y: 240 },
      data: {
        label: 'VAST DATAENGINE',
        subtitle: 'SQL in Storage',
        description: 'Future: Embedded Trino',
        descriptionColor: 'text-orange-600 dark:text-orange-400',
        icon: Cpu,
        bgColor: 'bg-green-100 dark:bg-green-900/30',
        borderColor: 'border-green-500 dark:border-green-400',
        iconColor: 'text-green-600 dark:text-green-400',
        dashed: true,
      },
    },
  ];

  const initialEdges: Edge[] = [
    // Jupyter -> Trino (SQL query)
    {
      id: 'jupyter-trino',
      source: 'jupyter',
      target: 'trino',
      animated: true,
      style: { stroke: '#a855f7', strokeWidth: 3 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#a855f7' },
      label: 'SQL Query',
      labelStyle: { fontSize: 11, fontWeight: 700, fill: '#9333ea' },
      labelBgStyle: { fill: '#faf5ff', opacity: 0.9 },
    },
    // Trino -> VAST DATABASE (catalog queries)
    {
      id: 'trino-database',
      source: 'trino',
      target: 'vast-database',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 3 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'Catalog Query',
      labelStyle: { fontSize: 11, fontWeight: 700, fill: '#16a34a' },
      labelBgStyle: { fill: '#f0fdf4', opacity: 0.9 },
    },
    // Trino -> VAST DATAENGINE (future: pushdown)
    {
      id: 'trino-dataengine',
      source: 'trino',
      target: 'vast-dataengine',
      animated: true,
      style: { stroke: '#f59e0b', strokeWidth: 3, strokeDasharray: '5,5' },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#f59e0b' },
      label: 'Pushdown (Future)',
      labelStyle: { fontSize: 11, fontWeight: 700, fill: '#d97706' },
      labelBgStyle: { fill: '#fffbeb', opacity: 0.9 },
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
          fitView
          minZoom={0.7}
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

export default VastTrinoFlow;
