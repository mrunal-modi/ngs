'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Monitor, Server, Database, Code, Globe, ArrowRight, HardDrive, Cpu, FolderOpen } from 'lucide-react';

const UnifiedArchitectureDiagram = () => {
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);

  // Helper component for container boxes
  const ContainerBox = ({
    name,
    port,
    icon: Icon,
    icons,
    iconLabels,
    color,
    isHighlighted
  }: {
    name: string;
    port?: string;
    icon?: any;
    icons?: any[];
    iconLabels?: string[];
    color: string;
    isHighlighted: boolean;
  }) => (
    <div className={`border-2 rounded p-2 transition-all duration-200 w-40 ${
      isHighlighted
        ? `border-${color}-500 bg-${color}-100 dark:bg-${color}-900/40 shadow-md`
        : `border-${color}-300 dark:border-${color}-700 bg-${color}-50 dark:bg-${color}-900/20`
    }`}>
      <div className="flex flex-col items-center gap-1.5 text-center">
        <div>
          <div className="text-[11px] font-bold">{name}</div>
          {port && <div className="text-[9px] text-muted-foreground">{port}</div>}
        </div>
        {Icon && <Icon className={`w-5 h-5 text-${color}-600 dark:text-${color}-400`} />}
        {icons && icons.length > 0 && (
          <div className="flex gap-2 items-center">
            {icons.map((IconComponent, index) => (
              <div key={index} className="flex flex-col items-center gap-0.5">
                <IconComponent className={`w-4 h-4 text-${color}-600 dark:text-${color}-400`} />
                {iconLabels && iconLabels[index] && (
                  <span className="text-[8px] text-muted-foreground">{iconLabels[index]}</span>
                )}
              </div>
            ))}
          </div>
        )}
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
      <p className="text-xs text-muted-foreground mb-2">
        <strong>Multiprotocol Convergence:</strong> Same data, multiple access patterns
      </p>
      <div className="grid grid-cols-2 gap-2 mb-4 text-[10px]">
        <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded p-2">
          <strong className="text-purple-700 dark:text-purple-300">Jupyter → NFS Write</strong>
          <div className="text-muted-foreground">Low latency, POSIX semantics</div>
        </div>
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded p-2">
          <strong className="text-amber-700 dark:text-amber-300">S3 Browser → boto3 Read</strong>
          <div className="text-muted-foreground">HPC standard, object storage API</div>
        </div>
      </div>

      <div className="space-y-4">
        {/* Top Layer: Browser */}
        <div className="flex justify-center">
          <div>
            <ContainerBox
              name="Browser"
              port="Your laptop"
              icon={Monitor}
              color="blue"
              isHighlighted={!!hoveredPath}
            />
          </div>
        </div>

        {/* Arrow Down */}
        <div className="flex justify-center">
          <div className={`text-2xl transition-all duration-200 ${hoveredPath ? 'text-orange-500' : 'text-gray-400'}`}>↓</div>
        </div>

        {/* Middle Layer: NGINX */}
        <div className="flex justify-center">
          <div>
            <ContainerBox
              name="NGINX"
              port="Port 80"
              icon={Server}
              color="orange"
              isHighlighted={!!hoveredPath}
            />
          </div>
        </div>

        {/* Arrow Down */}
        <div className="flex justify-center">
          <div className={`text-2xl transition-all duration-200 ${hoveredPath ? 'text-gray-600' : 'text-gray-400'}`}>↓</div>
        </div>

        {/* Container Layer: Four clickable containers in 2x2 grid */}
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
                isHighlighted={hoveredPath === 'rest'}
              />
              <div className="mt-1 text-center w-40">
                <span className="text-[9px] text-indigo-600 dark:text-indigo-400 hover:underline">Click to explore →</span>
              </div>
            </Link>
          </div>

          {/* Jupyter Container - VASTPy */}
          <div className="flex flex-col items-center">
            <Link
              href="/jupyter-trino"
              onMouseEnter={() => setHoveredPath('vastpy')}
              onMouseLeave={() => setHoveredPath(null)}
              className="cursor-pointer flex flex-col items-center"
            >
              <ContainerBox
                name="Jupyter (VASTPy)"
                port="Port 8888"
                icon={Code}
                color="purple"
                isHighlighted={hoveredPath === 'vastpy' || hoveredPath === 'trino'}
              />
              <div className="mt-1 text-center w-40">
                <span className="text-[9px] text-purple-600 dark:text-purple-400 hover:underline">Trino SQL queries →</span>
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
                isHighlighted={hoveredPath === 'trino'}
              />
              <div className="mt-1 text-center w-40">
                <span className="text-[9px] text-cyan-600 dark:text-cyan-400 hover:underline">Click to explore →</span>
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
                isHighlighted={hoveredPath === 's3'}
              />
              <div className="mt-1 text-center w-40">
                <span className="text-[9px] text-amber-600 dark:text-amber-400 hover:underline">HPC boto3 SDK →</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Protocol Arrows converging to center */}
        <div className="relative h-20">
          {/* Arrow from VAST API */}
          <div className={`absolute left-[12.5%] top-0 transition-all duration-200 ${
            hoveredPath === 'rest' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400'
          }`}>
            <div className="flex flex-col items-center">
              <div className="text-[10px] font-semibold">REST API</div>
              <div className="text-2xl">↘</div>
            </div>
          </div>

          {/* Arrow from Jupyter (VASTPy) - NFS Write */}
          <div className={`absolute left-[37.5%] top-0 transition-all duration-200 ${
            hoveredPath === 'vastpy' ? 'text-purple-600 dark:text-purple-400' : 'text-gray-400'
          }`}>
            <div className="flex flex-col items-center">
              <div className="text-[10px] font-semibold">SDK (HTTPS)</div>
              <div className="text-[9px] text-green-600 dark:text-green-400 font-bold">+ NFS Write</div>
              <div className="text-2xl">↓</div>
            </div>
          </div>

          {/* Arrow from Trino to VAST */}
          <div className={`absolute left-[62.5%] top-0 transition-all duration-200 ${
            hoveredPath === 'trino' ? 'text-cyan-600 dark:text-cyan-400' : 'text-gray-400'
          }`}>
            <div className="flex flex-col items-center">
              <div className="text-[10px] font-semibold">SQL (VASTDB)</div>
              <div className="text-2xl">↓</div>
            </div>
          </div>

          {/* Arrow from S3 Browser - boto3 Direct Access */}
          <div className={`absolute right-[12.5%] top-0 transition-all duration-200 ${
            hoveredPath === 's3' ? 'text-amber-600 dark:text-amber-400' : 'text-gray-400'
          }`}>
            <div className="flex flex-col items-center">
              <div className="text-[10px] font-semibold">boto3 SDK</div>
              <div className="text-[9px] text-blue-600 dark:text-blue-400 font-bold">HPC Pattern</div>
              <div className="text-2xl">↙</div>
            </div>
          </div>
        </div>

        {/* Bottom Layer: VAST Data - Same compact size */}
        <div className="flex justify-center">
          <div>
            <ContainerBox
              name="VAST Data"
              port="172.200.204.100"
              icons={[HardDrive, Database, Cpu]}
              iconLabels={['Datastore', 'Database', 'DataEngine']}
              color="green"
              isHighlighted={!!hoveredPath}
            />
          </div>
        </div>

        {/* Convergence Note */}
        <div className="flex justify-center">
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded p-2 max-w-md">
            <p className="text-[10px] text-center text-green-900 dark:text-green-100">
              <strong>True Multiprotocol:</strong> Both paths access the same VAST storage.
              Write via NFS, read via S3 - data converges to one universal storage layer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnifiedArchitectureDiagram;
