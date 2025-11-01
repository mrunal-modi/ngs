'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Monitor, Server, Database, Code, Globe, ArrowRight, HardDrive, Cpu } from 'lucide-react';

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
      <p className="text-xs text-muted-foreground mb-4">
        Multiprotocol storage with converging workflows
      </p>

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

        {/* Container Layer: Three clickable containers */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* VAST API Container */}
          <div className="flex flex-col items-center">
            <Link
              href="/vast-rest-example"
              onMouseEnter={() => setHoveredPath('rest')}
              onMouseLeave={() => setHoveredPath(null)}
              className="cursor-pointer flex flex-col items-center"
            >
              <ContainerBox
                name="VAST API Container"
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
              href="/jupyter-vastpy"
              onMouseEnter={() => setHoveredPath('vastpy')}
              onMouseLeave={() => setHoveredPath(null)}
              className="cursor-pointer flex flex-col items-center"
            >
              <ContainerBox
                name="Jupyter (VASTPy)"
                port="Port 8888"
                icon={Code}
                color="purple"
                isHighlighted={hoveredPath === 'vastpy'}
              />
              <div className="mt-1 text-center w-40">
                <span className="text-[9px] text-purple-600 dark:text-purple-400 hover:underline">Click to explore →</span>
              </div>
            </Link>
          </div>

          {/* Jupyter Container - Trino */}
          <div className="flex flex-col items-center">
            <Link
              href="/jupyter-trino"
              onMouseEnter={() => setHoveredPath('trino')}
              onMouseLeave={() => setHoveredPath(null)}
              className="cursor-pointer flex flex-col items-center"
            >
              <ContainerBox
                name="Jupyter (Trino SQL)"
                port="Port 8888"
                icon={Database}
                color="cyan"
                isHighlighted={hoveredPath === 'trino'}
              />
              <div className="mt-1 text-center w-40">
                <span className="text-[9px] text-cyan-600 dark:text-cyan-400 hover:underline">Click to explore →</span>
              </div>
            </Link>
          </div>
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
              <div className="text-xs font-semibold">SDK + NFS + S3</div>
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
      </div>
    </div>
  );
};

export default UnifiedArchitectureDiagram;
