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
import { Code, FolderOpen, HardDrive } from 'lucide-react';

// Custom node component
const CustomNode = ({ data }: any) => {
  const Icon = data.icon;

  return (
    <div className={`
      px-4 py-3 rounded-lg border-2 transition-all duration-200
      ${data.bgColor} ${data.borderColor}
      min-w-[140px]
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
            <div className="text-[9px] font-semibold mt-1 ${data.descriptionColor}">{data.description}</div>
          )}
        </div>
      </div>
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

const VastMultiprotocolFlow = () => {
  const initialNodes: Node[] = [
    // Jupyter (top left)
    {
      id: 'jupyter',
      type: 'custom',
      position: { x: 0, y: 0 },
      data: {
        label: 'Jupyter',
        subtitle: 'Port 8888',
        description: 'NFS Write',
        descriptionColor: 'text-green-600 dark:text-green-400',
        icon: Code,
        bgColor: 'bg-purple-100 dark:bg-purple-900/30',
        borderColor: 'border-purple-500 dark:border-purple-400',
        iconColor: 'text-purple-600 dark:text-purple-400',
      },
    },
    // S3 Browser (top right)
    {
      id: 's3-browser',
      type: 'custom',
      position: { x: 280, y: 0 },
      data: {
        label: 'S3 Browser',
        subtitle: 'Port 8081',
        description: 'S3 Read',
        descriptionColor: 'text-blue-600 dark:text-blue-400',
        icon: FolderOpen,
        bgColor: 'bg-amber-100 dark:bg-amber-900/30',
        borderColor: 'border-amber-500 dark:border-amber-400',
        iconColor: 'text-amber-600 dark:text-amber-400',
      },
    },
    // VAST DATASTORE (bottom center)
    {
      id: 'vast-datastore',
      type: 'custom',
      position: { x: 100, y: 180 },
      data: {
        label: 'VAST DATASTORE',
        subtitle: 'Multiprotocol Storage',
        description: 'NFS + S3 → Same Data',
        descriptionColor: 'text-green-600 dark:text-green-400',
        icon: HardDrive,
        bgColor: 'bg-green-100 dark:bg-green-900/30',
        borderColor: 'border-green-500 dark:border-green-400',
        iconColor: 'text-green-600 dark:text-green-400',
      },
    },
  ];

  const initialEdges: Edge[] = [
    // Jupyter -> VAST DATASTORE (NFS Write)
    {
      id: 'jupyter-datastore',
      source: 'jupyter',
      target: 'vast-datastore',
      animated: true,
      style: { stroke: '#22c55e', strokeWidth: 3 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#22c55e' },
      label: 'NFS Write',
      labelStyle: { fontSize: 11, fontWeight: 700, fill: '#16a34a' },
      labelBgStyle: { fill: '#f0fdf4', opacity: 0.9 },
    },
    // VAST DATASTORE -> S3 Browser (S3 Read)
    {
      id: 'datastore-s3',
      source: 'vast-datastore',
      target: 's3-browser',
      animated: true,
      style: { stroke: '#3b82f6', strokeWidth: 3 },
      markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
      label: 'S3 Read',
      labelStyle: { fontSize: 11, fontWeight: 700, fill: '#2563eb' },
      labelBgStyle: { fill: '#eff6ff', opacity: 0.9 },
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

export default VastMultiprotocolFlow;
