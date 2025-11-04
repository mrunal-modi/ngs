'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Monitor, Server, Database, Code, Globe, ArrowRight, HardDrive, Cpu, FolderOpen } from 'lucide-react';

const UnifiedArchitectureDiagram = () => {
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);

  // Get step number based on hover state and component position
  const getStepNumber = (component: string): number | null => {
    if (!hoveredPath) return null;

    const workflows: Record<string, Record<string, number>> = {
      'rest': { 'browser': 1, 'nginx': 2, 'rest': 3, 'vast': 4 },
      'vastpy': { 'browser': 1, 'nginx': 2, 'vastpy': 3, 'vast': 4 },
      'trino': { 'browser': 1, 'nginx': 2, 'vastpy': 3, 'trino': 4, 'vast': 5 },
      's3': { 'browser': 1, 'nginx': 2, 's3': 3, 'vast': 4 },
      'all': { 'browser': 1, 'nginx': 2, 'rest': 3, 'vastpy': 3, 'trino': 4, 's3': 3, 'vast': 5 },
    };

    return workflows[hoveredPath]?.[component] || null;
  };

  // Color mapping for Tailwind (needs complete class names)
  const getColorClasses = (color: string) => {
    const colorMap: Record<string, { bg: string; border: string; icon: string }> = {
      blue: {
        bg: 'bg-blue-100 dark:bg-blue-900/30',
        border: 'border-blue-500 dark:border-blue-400',
        icon: 'text-blue-600 dark:text-blue-400'
      },
      orange: {
        bg: 'bg-orange-100 dark:bg-orange-900/30',
        border: 'border-orange-500 dark:border-orange-400',
        icon: 'text-orange-600 dark:text-orange-400'
      },
      indigo: {
        bg: 'bg-indigo-100 dark:bg-indigo-900/30',
        border: 'border-indigo-500 dark:border-indigo-400',
        icon: 'text-indigo-600 dark:text-indigo-400'
      },
      purple: {
        bg: 'bg-purple-100 dark:bg-purple-900/30',
        border: 'border-purple-500 dark:border-purple-400',
        icon: 'text-purple-600 dark:text-purple-400'
      },
      cyan: {
        bg: 'bg-cyan-100 dark:bg-cyan-900/30',
        border: 'border-cyan-500 dark:border-cyan-400',
        icon: 'text-cyan-600 dark:text-cyan-400'
      },
      amber: {
        bg: 'bg-amber-100 dark:bg-amber-900/30',
        border: 'border-amber-500 dark:border-amber-400',
        icon: 'text-amber-600 dark:text-amber-400'
      },
      green: {
        bg: 'bg-green-100 dark:bg-green-900/30',
        border: 'border-green-500 dark:border-green-400',
        icon: 'text-green-600 dark:text-green-400'
      }
    };

    const colors = colorMap[color] || colorMap.blue;
    return {
      bg: colors.bg,
      border: colors.border,
      icon: colors.icon
    };
  };

  // Helper component for container boxes with individual page styling
  const ContainerBox = ({
    name,
    port,
    icon: Icon,
    icons,
    iconLabels,
    color,
    stepNumber
  }: {
    name: string;
    port?: string;
    icon?: any;
    icons?: any[];
    iconLabels?: string[];
    color: string;
    stepNumber?: number | null;
  }) => {
    const colorClasses = getColorClasses(color);

    return (
      <div className="flex flex-col items-center">
        <div className="relative">
          {/* Step number badge - only shows on hover */}
          {stepNumber !== null && stepNumber !== undefined && (
            <div className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center text-[10px] font-medium z-10">
              {stepNumber}
            </div>
          )}

          {/* Main icon container matching individual pages */}
          <div className={`${icons && icons.length > 0 ? 'w-36 h-12' : 'w-12 h-12'} rounded-lg transition-all duration-200
            ${colorClasses.bg} ${colorClasses.border} border-2 flex items-center justify-center`}>
            {Icon && <Icon className={`w-6 h-6 ${colorClasses.icon}`} />}
            {icons && icons.length > 0 && (
              <div className="flex gap-2 items-center">
                {icons.map((IconComponent, index) => (
                  <IconComponent key={index} className={`w-6 h-6 ${colorClasses.icon}`} />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Title below icon */}
        <div className="mt-1 text-center">
          <div className="text-xs font-semibold">{name}</div>
          {port && <div className="text-[10px] text-muted-foreground">{port}</div>}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full p-4 bg-card border border-border rounded-lg">
      <h2 className="text-lg font-bold mb-2">VAST Demo - Microservices Architecture</h2>
      <p className="text-xs text-muted-foreground mb-4">
        <strong>Multiprotocol Convergence:</strong> Same data, multiple access patterns
        <br />
        <strong>SQL Pushdown:</strong> Trino queries execute in VAST storage (not in Trino!) - only results transferred
      </p>

      <div className="space-y-4">
        {/* Top Layer: Browser */}
        <div
          className="flex justify-center"
          onMouseEnter={() => setHoveredPath('all')}
          onMouseLeave={() => setHoveredPath(null)}
        >
          <ContainerBox
            name="Browser"
            port="Your laptop"
            icon={Monitor}
            color="blue"
            stepNumber={getStepNumber('browser')}
          />
        </div>

        {/* Arrow Down */}
        <div className="flex justify-center">
          <div className="text-2xl text-gray-400">↓</div>
        </div>

        {/* Middle Layer: NGINX */}
        <div
          className="flex justify-center"
          onMouseEnter={() => setHoveredPath('all')}
          onMouseLeave={() => setHoveredPath(null)}
        >
          <ContainerBox
            name="NGINX"
            port="Port 80"
            icon={Server}
            color="orange"
            stepNumber={getStepNumber('nginx')}
          />
        </div>

        {/* Arrow Down */}
        <div className="flex justify-center">
          <div className="text-2xl text-gray-400">↓</div>
        </div>

        {/* Container Layer: Four clickable containers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* VAST API Container */}
          <div className="flex flex-col items-center">
            <Link
              href="/vast-rest-example"
              onMouseEnter={() => setHoveredPath('rest')}
              onMouseLeave={() => setHoveredPath(null)}
              className="cursor-pointer flex flex-col items-center"
            >
              <ContainerBox
                name="VAST API"
                port="Port 8000"
                icon={Globe}
                color="indigo"
                stepNumber={getStepNumber('rest')}
              />
              <div className="mt-1 text-center">
                <span className="text-[9px] text-indigo-600 dark:text-indigo-400 hover:underline">REST API demo →</span>
              </div>
            </Link>
          </div>

          {/* Jupyter */}
          <div className="flex flex-col items-center">
            <Link
              href="/jupyter-vastpy"
              onMouseEnter={() => setHoveredPath('vastpy')}
              onMouseLeave={() => setHoveredPath(null)}
              className="cursor-pointer flex flex-col items-center"
            >
              <ContainerBox
                name="Jupyter"
                port="Port 8888"
                icon={Code}
                color="purple"
                stepNumber={getStepNumber('vastpy')}
              />
              <div className="mt-1 text-center">
                <span className="text-[9px] text-purple-600 dark:text-purple-400 hover:underline">VASTPY SDK →</span>
              </div>
            </Link>
          </div>

          {/* Trino Container */}
          <div className="flex flex-col items-center">
            <Link
              href="/jupyter-trino"
              onMouseEnter={() => setHoveredPath('trino')}
              onMouseLeave={() => setHoveredPath(null)}
              className="cursor-pointer flex flex-col items-center"
            >
              <ContainerBox
                name="Trino"
                port="Port 8080"
                icon={Database}
                color="cyan"
                stepNumber={getStepNumber('trino')}
              />
              <div className="mt-1 text-center">
                <span className="text-[9px] text-cyan-600 dark:text-cyan-400 hover:underline">SQL queries →</span>
              </div>
            </Link>
          </div>

          {/* S3 Browser Container (HPC boto3) */}
          <div className="flex flex-col items-center">
            <Link
              href="/s3-browser"
              onMouseEnter={() => setHoveredPath('s3')}
              onMouseLeave={() => setHoveredPath(null)}
              className="cursor-pointer flex flex-col items-center"
            >
              <ContainerBox
                name="S3 Browser"
                port="Port 8081"
                icon={FolderOpen}
                color="amber"
                stepNumber={getStepNumber('s3')}
              />
              <div className="mt-1 text-center">
                <span className="text-[9px] text-amber-600 dark:text-amber-400 hover:underline">HPC boto3 SDK →</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Protocol Arrows converging to center */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Arrow from VAST API */}
          <div className="flex flex-col items-center text-gray-400">
            <div className="text-[10px] font-semibold">REST API</div>
            <div className="text-2xl">↘</div>
          </div>

          {/* Arrow from Jupyter - NFS Write */}
          <div className="flex flex-col items-center text-gray-400">
            <div className="text-[10px] font-semibold text-center">SDK (HTTPS)</div>
            <div className="text-[9px] text-green-600 dark:text-green-400 font-bold">+ NFS Write</div>
            <div className="text-2xl">↘</div>
          </div>

          {/* Arrow from Trino to VAST */}
          <div className="flex flex-col items-center text-gray-400">
            <div className="text-[10px] font-semibold text-center">SQL Pushdown</div>
            <div className="text-[9px] text-cyan-600 dark:text-cyan-400 font-bold">Queries IN Storage</div>
            <div className="text-2xl">↙</div>
          </div>

          {/* Arrow from S3 Browser - boto3 Direct Access */}
          <div className="flex flex-col items-center text-gray-400">
            <div className="text-[10px] font-semibold text-center">boto3 SDK</div>
            <div className="text-[9px] text-blue-600 dark:text-blue-400 font-bold">+ S3 Read</div>
            <div className="text-2xl">↙</div>
          </div>
        </div>

        {/* Bottom Layer: VAST Data */}
        <div
          className="flex justify-center"
          onMouseEnter={() => setHoveredPath('all')}
          onMouseLeave={() => setHoveredPath(null)}
        >
          <ContainerBox
            name="VAST Data"
            icons={[HardDrive, Database, Cpu]}
            iconLabels={['Datastore', 'Database', 'DataEngine']}
            color="green"
            stepNumber={getStepNumber('vast')}
          />
        </div>
      </div>
    </div>
  );
};

export default UnifiedArchitectureDiagram;
