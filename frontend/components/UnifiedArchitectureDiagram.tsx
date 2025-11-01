'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Monitor, Server, Database, Code, FileText, Box, ArrowDown, HardDrive, Network, Eye, FileEdit } from 'lucide-react';

const UnifiedArchitectureDiagram = () => {
  const [hoveredMethod, setHoveredMethod] = useState<string | null>(null);

  return (
    <div className="w-full p-4 bg-card border border-border rounded-lg">
      <h2 className="text-lg font-bold mb-2">VAST Demo Stack Architecture</h2>
      <p className="text-xs text-muted-foreground mb-4">
        Three access methods with multiprotocol storage (NFS write + S3 read)
      </p>

      <div className="space-y-3">
        {/* Browser - Always visible */}
        <div className="flex flex-col items-center">
          <div className={`bg-blue-100 dark:bg-blue-900/30 border-2 rounded-lg p-2.5 w-48 transition-all duration-200 ${
            hoveredMethod ? 'border-blue-500 dark:border-blue-400 shadow-md' : 'border-blue-300 dark:border-blue-600'
          }`}>
            <div className="flex items-center gap-2">
              <Monitor className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <div>
                <div className="text-sm font-bold">Browser</div>
                <div className="text-[10px] text-muted-foreground">Your laptop</div>
              </div>
            </div>
          </div>
          <ArrowDown className={`h-5 w-5 my-1 transition-all duration-200 ${
            hoveredMethod ? 'text-blue-500 dark:text-blue-400' : 'text-gray-300'
          }`} />
        </div>

        {/* NGINX - Always visible */}
        <div className="flex flex-col items-center">
          <div className={`bg-orange-100 dark:bg-orange-900/30 border-2 rounded-lg p-2.5 w-48 transition-all duration-200 ${
            hoveredMethod ? 'border-orange-500 dark:border-orange-400 shadow-md' : 'border-orange-300 dark:border-orange-600'
          }`}>
            <div className="flex items-center gap-2">
              <Server className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              <div>
                <div className="text-sm font-bold">NGINX Gateway</div>
                <div className="text-[10px] text-muted-foreground">Port 80</div>
              </div>
            </div>
          </div>
          <ArrowDown className={`h-5 w-5 my-1 transition-all duration-200 ${
            hoveredMethod ? 'text-orange-500 dark:text-orange-400' : 'text-gray-300'
          }`} />
        </div>

        {/* Three Methods - Clickable Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Method 1: REST API */}
          <Link
            href="/vast-rest-example"
            onMouseEnter={() => setHoveredMethod('rest')}
            onMouseLeave={() => setHoveredMethod(null)}
            className="group"
          >
            <div className={`border-2 rounded-lg p-3 transition-all duration-200 ${
              hoveredMethod === 'rest'
                ? 'bg-indigo-100 dark:bg-indigo-900/40 border-indigo-500 dark:border-indigo-400 shadow-lg scale-105'
                : 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-300 dark:border-indigo-700 hover:bg-indigo-100 dark:hover:bg-indigo-900/30'
            } cursor-pointer`}>
              <div className="flex items-center gap-2 mb-2">
                <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <div className="flex-1">
                  <div className="text-sm font-bold text-indigo-700 dark:text-indigo-300">REST API</div>
                  <div className="text-[10px] text-muted-foreground">Management operations</div>
                </div>
              </div>
              <div className="space-y-1.5 text-[10px]">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Box className="w-3 h-3" />
                  <span>VAST API Container</span>
                </div>
                <ArrowDown className="w-3 h-3 mx-auto text-gray-400" />
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Database className="w-3 h-3" />
                  <span>VAST REST API</span>
                </div>
              </div>
              <div className="mt-2 text-[9px] text-indigo-600 dark:text-indigo-400 font-semibold text-center group-hover:underline">
                Click to explore →
              </div>
            </div>
          </Link>

          {/* Method 2: VASTPy SDK */}
          <Link
            href="/jupyter-vastpy"
            onMouseEnter={() => setHoveredMethod('vastpy')}
            onMouseLeave={() => setHoveredMethod(null)}
            className="group"
          >
            <div className={`border-2 rounded-lg p-3 transition-all duration-200 ${
              hoveredMethod === 'vastpy'
                ? 'bg-purple-100 dark:bg-purple-900/40 border-purple-500 dark:border-purple-400 shadow-lg scale-105'
                : 'bg-purple-50 dark:bg-purple-900/20 border-purple-300 dark:border-purple-700 hover:bg-purple-100 dark:hover:bg-purple-900/30'
            } cursor-pointer`}>
              <div className="flex items-center gap-2 mb-2">
                <Code className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <div className="flex-1">
                  <div className="text-sm font-bold text-purple-700 dark:text-purple-300">Python SDK</div>
                  <div className="text-[10px] text-muted-foreground">Automation examples</div>
                </div>
              </div>
              <div className="space-y-1.5 text-[10px]">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Code className="w-3 h-3" />
                  <span>Jupyter Container</span>
                </div>
                <ArrowDown className="w-3 h-3 mx-auto text-gray-400" />
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Database className="w-3 h-3" />
                  <span>VAST REST API</span>
                </div>
              </div>
              <div className="mt-2 text-[9px] text-purple-600 dark:text-purple-400 font-semibold text-center group-hover:underline">
                Click to explore →
              </div>
            </div>
          </Link>

          {/* Method 3: Trino SQL */}
          <Link
            href="/jupyter-trino"
            onMouseEnter={() => setHoveredMethod('trino')}
            onMouseLeave={() => setHoveredMethod(null)}
            className="group"
          >
            <div className={`border-2 rounded-lg p-3 transition-all duration-200 ${
              hoveredMethod === 'trino'
                ? 'bg-cyan-100 dark:bg-cyan-900/40 border-cyan-500 dark:border-cyan-400 shadow-lg scale-105'
                : 'bg-cyan-50 dark:bg-cyan-900/20 border-cyan-300 dark:border-cyan-700 hover:bg-cyan-100 dark:hover:bg-cyan-900/30'
            } cursor-pointer`}>
              <div className="flex items-center gap-2 mb-2">
                <Database className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
                <div className="flex-1">
                  <div className="text-sm font-bold text-cyan-700 dark:text-cyan-300">Trino SQL</div>
                  <div className="text-[10px] text-muted-foreground">SQL query examples</div>
                </div>
              </div>
              <div className="space-y-1.5 text-[10px]">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Code className="w-3 h-3" />
                  <span>Jupyter Container</span>
                </div>
                <ArrowDown className="w-3 h-3 mx-auto text-gray-400" />
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <Database className="w-3 h-3" />
                  <span>Trino → VastDB</span>
                </div>
              </div>
              <div className="mt-2 text-[9px] text-cyan-600 dark:text-cyan-400 font-semibold text-center group-hover:underline">
                Click to explore →
              </div>
            </div>
          </Link>
        </div>

        {/* Multiprotocol Storage Section */}
        <div className="mt-4 border-t-2 border-dashed border-gray-300 dark:border-gray-700 pt-4">
          <h3 className="text-sm font-bold mb-3 text-center">Multiprotocol Storage: NFS Write + S3 Read</h3>
          <p className="text-[10px] text-muted-foreground text-center mb-3">
            Jupyter notebooks written via NFS, accessible via S3 - same data, zero duplication
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* NFS Write Path */}
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/10 border border-green-300 dark:border-green-700 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <FileEdit className="h-4 w-4 text-green-600 dark:text-green-400" />
                <h4 className="text-xs font-bold text-green-700 dark:text-green-300">NFS Write (High Performance)</h4>
              </div>

              <div className="space-y-1.5">
                <div className="bg-white dark:bg-gray-800 rounded p-1.5 text-[10px]">
                  <div className="font-semibold">1. Jupyter Container</div>
                  <div className="text-[9px] text-muted-foreground font-mono">/home/jovyan/work/*.ipynb</div>
                </div>
                <ArrowDown className="h-3 w-3 text-green-600 dark:text-green-400 mx-auto" />
                <div className="bg-white dark:bg-gray-800 rounded p-1.5 text-[10px]">
                  <div className="font-semibold">2. NFS Mount</div>
                  <div className="text-[9px] text-muted-foreground">172.200.204.100:/mmodi/jupyter-notebooks</div>
                </div>
                <ArrowDown className="h-3 w-3 text-green-600 dark:text-green-400 mx-auto" />
                <div className="bg-green-600 dark:bg-green-700 rounded p-1.5 text-white text-[10px]">
                  <div className="font-semibold">3. VAST Storage</div>
                  <div className="text-[9px] opacity-90">Unified namespace stores file</div>
                </div>
              </div>
            </div>

            {/* S3 Read Path */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-300 dark:border-blue-700 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <h4 className="text-xs font-bold text-blue-700 dark:text-blue-300">S3 Read (Cloud-Native API)</h4>
              </div>

              <div className="space-y-1.5">
                <div className="bg-white dark:bg-gray-800 rounded p-1.5 text-[10px]">
                  <div className="font-semibold">1. Application / Browser</div>
                  <div className="text-[9px] text-muted-foreground font-mono">s3.list_objects_v2()</div>
                </div>
                <ArrowDown className="h-3 w-3 text-blue-600 dark:text-blue-400 mx-auto" />
                <div className="bg-white dark:bg-gray-800 rounded p-1.5 text-[10px]">
                  <div className="font-semibold">2. S3 Endpoint</div>
                  <div className="text-[9px] text-muted-foreground">Bucket: mmodi-jupyter-notebooks</div>
                </div>
                <ArrowDown className="h-3 w-3 text-blue-600 dark:text-blue-400 mx-auto" />
                <div className="bg-blue-600 dark:bg-blue-700 rounded p-1.5 text-white text-[10px]">
                  <div className="font-semibold">3. VAST Storage</div>
                  <div className="text-[9px] opacity-90">Same data, different protocol!</div>
                </div>
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded p-2 text-center">
              <HardDrive className="h-3 w-3 mx-auto mb-1 text-purple-600 dark:text-purple-400" />
              <div className="text-[9px] font-semibold">Single Source</div>
              <div className="text-[8px] text-muted-foreground">No duplication</div>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 rounded p-2 text-center">
              <Network className="h-3 w-3 mx-auto mb-1 text-orange-600 dark:text-orange-400" />
              <div className="text-[9px] font-semibold">Flexibility</div>
              <div className="text-[8px] text-muted-foreground">Best protocol per workload</div>
            </div>
            <div className="bg-cyan-50 dark:bg-cyan-900/20 rounded p-2 text-center">
              <Database className="h-3 w-3 mx-auto mb-1 text-cyan-600 dark:text-cyan-400" />
              <div className="text-[9px] font-semibold">Zero ETL</div>
              <div className="text-[8px] text-muted-foreground">Instant availability</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnifiedArchitectureDiagram;
