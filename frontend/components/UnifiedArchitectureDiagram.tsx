'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Monitor, Server, Database, Code, Globe, ArrowRight } from 'lucide-react';

const UnifiedArchitectureDiagram = () => {
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);

  // Helper component for container boxes
  const ContainerBox = ({
    name,
    port,
    icon: Icon,
    color,
    isHighlighted
  }: {
    name: string;
    port?: string;
    icon: any;
    color: string;
    isHighlighted: boolean;
  }) => (
    <div className={`border-2 rounded p-2 transition-all duration-200 ${
      isHighlighted
        ? `border-${color}-500 bg-${color}-100 dark:bg-${color}-900/40 shadow-md`
        : `border-${color}-300 dark:border-${color}-700 bg-${color}-50 dark:bg-${color}-900/20`
    }`}>
      <div className="flex items-center gap-1.5">
        <Icon className={`w-4 h-4 text-${color}-600 dark:text-${color}-400`} />
        <div>
          <div className="text-[11px] font-bold">{name}</div>
          {port && <div className="text-[9px] text-muted-foreground">{port}</div>}
        </div>
      </div>
    </div>
  );

  // Helper component for protocol arrows
  const ProtocolArrow = ({
    label,
    color,
    isHighlighted
  }: {
    label: string;
    color: string;
    isHighlighted: boolean;
  }) => (
    <div className={`flex items-center gap-1 transition-all duration-200 ${
      isHighlighted ? `text-${color}-600 dark:text-${color}-400` : 'text-gray-400'
    }`}>
      <ArrowRight className="w-4 h-4" />
      <span className="text-[9px] font-semibold">{label}</span>
    </div>
  );

  return (
    <div className="w-full p-4 bg-card border border-border rounded-lg">
      <h2 className="text-lg font-bold mb-2">VAST Demo Stack Architecture</h2>
      <p className="text-xs text-muted-foreground mb-4">
        Multiprotocol storage with converging workflows
      </p>

      <div className="space-y-6">
        {/* Top Layer: Browser */}
        <div className="flex justify-center">
          <div className={`border-2 rounded p-2.5 transition-all duration-200 ${
            hoveredPath ? 'border-blue-500 bg-blue-100 dark:bg-blue-900/40 shadow-md' : 'border-blue-300 bg-blue-50 dark:bg-blue-900/20'
          }`}>
            <div className="flex items-center gap-2">
              <Monitor className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <div>
                <div className="text-sm font-bold">Browser</div>
                <div className="text-[10px] text-muted-foreground">Your laptop</div>
              </div>
            </div>
          </div>
        </div>

        {/* Arrow Down */}
        <div className="flex justify-center">
          <div className={`text-2xl transition-all duration-200 ${hoveredPath ? 'text-orange-500' : 'text-gray-400'}`}>↓</div>
        </div>

        {/* Middle Layer: NGINX */}
        <div className="flex justify-center">
          <ContainerBox
            name="NGINX Gateway"
            port="Port 80"
            icon={Server}
            color="orange"
            isHighlighted={!!hoveredPath}
          />
        </div>

        {/* Arrow Down */}
        <div className="flex justify-center">
          <div className={`text-2xl transition-all duration-200 ${hoveredPath ? 'text-gray-600' : 'text-gray-400'}`}>↓</div>
        </div>

        {/* Container Layer: Three clickable containers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* VAST API Container */}
          <Link
            href="/vast-rest-example"
            onMouseEnter={() => setHoveredPath('rest')}
            onMouseLeave={() => setHoveredPath(null)}
            className="cursor-pointer"
          >
            <ContainerBox
              name="VAST API Container"
              port="Port 8000"
              icon={Globe}
              color="indigo"
              isHighlighted={hoveredPath === 'rest'}
            />
            <div className="mt-1 text-center">
              <span className="text-[9px] text-indigo-600 dark:text-indigo-400 hover:underline">Click to explore →</span>
            </div>
          </Link>

          {/* Jupyter Container - VASTPy */}
          <Link
            href="/jupyter-vastpy"
            onMouseEnter={() => setHoveredPath('vastpy')}
            onMouseLeave={() => setHoveredPath(null)}
            className="cursor-pointer"
          >
            <ContainerBox
              name="Jupyter (VASTPy)"
              port="Port 8888"
              icon={Code}
              color="purple"
              isHighlighted={hoveredPath === 'vastpy'}
            />
            <div className="mt-1 text-center">
              <span className="text-[9px] text-purple-600 dark:text-purple-400 hover:underline">Click to explore →</span>
            </div>
          </Link>

          {/* Jupyter Container - Trino */}
          <Link
            href="/jupyter-trino"
            onMouseEnter={() => setHoveredPath('trino')}
            onMouseLeave={() => setHoveredPath(null)}
            className="cursor-pointer"
          >
            <ContainerBox
              name="Jupyter (Trino SQL)"
              port="Port 8888"
              icon={Database}
              color="cyan"
              isHighlighted={hoveredPath === 'trino'}
            />
            <div className="mt-1 text-center">
              <span className="text-[9px] text-cyan-600 dark:text-cyan-400 hover:underline">Click to explore →</span>
            </div>
          </Link>
        </div>

        {/* Protocol Arrows converging to center */}
        <div className="relative h-16">
          {/* Arrow from left container */}
          <div className={`absolute left-[16.66%] top-0 transition-all duration-200 ${
            hoveredPath === 'rest' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'
          }`}>
            <div className="flex flex-col items-center">
              <div className="text-xs font-semibold">REST API</div>
              <div className="text-2xl">↘</div>
            </div>
          </div>

          {/* Arrow from middle container */}
          <div className={`absolute left-1/2 -translate-x-1/2 top-0 transition-all duration-200 ${
            hoveredPath === 'vastpy' ? 'text-purple-600 dark:text-purple-400' : 'text-gray-400'
          }`}>
            <div className="flex flex-col items-center">
              <div className="text-xs font-semibold">SDK + NFS</div>
              <div className="text-2xl">↓</div>
            </div>
          </div>

          {/* Arrow from right container */}
          <div className={`absolute right-[16.66%] top-0 transition-all duration-200 ${
            hoveredPath === 'trino' ? 'text-cyan-600 dark:text-cyan-400' : 'text-gray-400'
          }`}>
            <div className="flex flex-col items-center">
              <div className="text-xs font-semibold">SQL + NFS</div>
              <div className="text-2xl">↙</div>
            </div>
          </div>
        </div>

        {/* Bottom Layer: VAST Storage - Same compact size */}
        <div className="flex justify-center">
          <div className={`border-2 rounded p-2 transition-all duration-200 ${
            hoveredPath ? 'border-green-500 bg-green-100 dark:bg-green-900/40 shadow-lg' : 'border-green-300 bg-green-50 dark:bg-green-900/20'
          }`}>
            <div className="flex items-center gap-1.5">
              <Database className="w-4 h-4 text-green-600 dark:text-green-400" />
              <div>
                <div className="text-[11px] font-bold">VAST Storage</div>
                <div className="text-[9px] text-muted-foreground">172.200.204.100</div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Benefits */}
        <div className="mt-4 pt-4 border-t border-border">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-[10px] font-bold">Single Source</div>
              <div className="text-[9px] text-muted-foreground">No duplication</div>
            </div>
            <div>
              <div className="text-[10px] font-bold">Protocol Flexibility</div>
              <div className="text-[9px] text-muted-foreground">Best per workload</div>
            </div>
            <div>
              <div className="text-[10px] font-bold">Zero ETL</div>
              <div className="text-[9px] text-muted-foreground">Instant availability</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnifiedArchitectureDiagram;
