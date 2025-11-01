'use client';

import React from 'react';
import Link from 'next/link';
import { Monitor, Server, Database, Code, FileText, ArrowRight, ArrowDown } from 'lucide-react';

const ThreeMethodsDiagram = () => {
  return (
    <div className="w-full p-6 bg-card border border-border rounded-lg space-y-8">
      {/* Unified Architecture Diagram */}
      <div className="space-y-6">
        {/* Browser (Client) - Step 1 */}
        <div className="flex justify-center">
          <div className="relative bg-blue-100 dark:bg-blue-900/30 border-2 border-blue-500 dark:border-blue-400 rounded-lg p-4 text-center min-w-[200px]">
            <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold shadow-lg">
              1
            </div>
            <Monitor className="h-8 w-8 mx-auto mb-2 text-blue-600 dark:text-blue-400" />
            <div className="font-bold text-lg">Browser (Client)</div>
            <div className="text-xs text-muted-foreground mt-1">Your laptop/desktop</div>
          </div>
        </div>

        {/* Arrow Down */}
        <div className="flex justify-center">
          <ArrowDown className="h-8 w-8 text-orange-500 animate-pulse" />
        </div>

        {/* Server - Nginx - Step 2 */}
        <div className="flex justify-center">
          <div className="relative bg-orange-100 dark:bg-orange-900/30 border-2 border-orange-500 dark:border-orange-400 rounded-lg p-4 text-center min-w-[250px]">
            <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-orange-600 flex items-center justify-center text-white text-sm font-bold shadow-lg">
              2
            </div>
            <Server className="h-8 w-8 mx-auto mb-2 text-orange-600 dark:text-orange-400" />
            <div className="font-bold text-lg">Server - NGINX</div>
            <code className="text-xs bg-orange-200/50 dark:bg-orange-800/50 px-2 py-1 rounded">:80</code>
            <div className="text-xs text-muted-foreground mt-1">Routes to containers</div>
          </div>
        </div>

        {/* Arrow Down with routing indicators */}
        <div className="flex justify-center items-center gap-4">
          <div className="text-xs text-muted-foreground">Routes to ↓</div>
        </div>

        {/* Three Containers - Step 3 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Container 1: VAST API Container */}
          <Link href="/vastpy-example" className="group">
            <div className="relative bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-500 dark:border-indigo-400 rounded-lg p-4 text-center group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/30 transition-colors cursor-pointer">
              <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-lg">
                3
              </div>
              <FileText className="h-8 w-8 mx-auto mb-2 text-indigo-600 dark:text-indigo-400" />
              <div className="font-bold">vast-api</div>
              <code className="text-xs bg-indigo-200/50 dark:bg-indigo-800/50 px-2 py-1 rounded mt-1 inline-block">:8000</code>
              <div className="text-xs text-muted-foreground mt-2">REST API Automation</div>
              <div className="text-xs text-muted-foreground">Click to explore →</div>
            </div>
          </Link>

          {/* Container 2: Jupyter Container (has both vastpy + trino client) */}
          <Link href="/jupyter-vastpy" className="group">
            <div className="relative bg-purple-50 dark:bg-purple-900/20 border-2 border-purple-500 dark:border-purple-400 rounded-lg p-4 text-center group-hover:bg-purple-100 dark:group-hover:bg-purple-900/30 transition-colors cursor-pointer">
              <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center text-white text-sm font-bold shadow-lg">
                3
              </div>
              <Code className="h-8 w-8 mx-auto mb-2 text-purple-600 dark:text-purple-400" />
              <div className="font-bold">vast-jupyter</div>
              <code className="text-xs bg-purple-200/50 dark:bg-purple-800/50 px-2 py-1 rounded mt-1 inline-block">:8888</code>
              <div className="text-xs text-muted-foreground mt-2">Python SDK (vastpy)</div>
              <div className="text-xs text-muted-foreground">Click to explore →</div>
            </div>
          </Link>

          {/* Container 3: Trino SQL Engine */}
          <Link href="/jupyter-trino" className="group">
            <div className="relative bg-cyan-50 dark:bg-cyan-900/20 border-2 border-cyan-500 dark:border-cyan-400 rounded-lg p-4 text-center group-hover:bg-cyan-100 dark:group-hover:bg-cyan-900/30 transition-colors cursor-pointer">
              <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-cyan-600 flex items-center justify-center text-white text-sm font-bold shadow-lg">
                3
              </div>
              <Database className="h-8 w-8 mx-auto mb-2 text-cyan-600 dark:text-cyan-400" />
              <div className="font-bold">vast-trino</div>
              <code className="text-xs bg-cyan-200/50 dark:bg-cyan-800/50 px-2 py-1 rounded mt-1 inline-block">:8080</code>
              <div className="text-xs text-muted-foreground mt-2">SQL Query Engine</div>
              <div className="text-[10px] text-muted-foreground mt-1">(Jupyter connects here)</div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ThreeMethodsDiagram;
