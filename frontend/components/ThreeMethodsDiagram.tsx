'use client';

import React from 'react';
import Link from 'next/link';
import { Database, Code, FileText, Server, ArrowDown } from 'lucide-react';

const ThreeMethodsDiagram = () => {
  return (
    <div className="w-full p-6 bg-card border border-border rounded-lg">
      {/* Nginx Entry Point */}
      <div className="mb-4">
        <div className="bg-orange-100 dark:bg-orange-900/30 border-2 border-orange-300 dark:border-orange-600 rounded-lg p-3 text-center max-w-md mx-auto">
          <div className="text-xs font-semibold text-orange-900 dark:text-orange-200 mb-1">All requests start here</div>
          <code className="text-[11px] font-mono bg-orange-200/50 dark:bg-orange-800/50 px-2 py-1 rounded text-orange-900 dark:text-orange-100">nginx :80</code>
          <div className="text-[10px] text-orange-700 dark:text-orange-300 mt-1">Reverse proxy routes to backend containers</div>
        </div>
        <div className="flex justify-center mt-2">
          <ArrowDown className="h-5 w-5 text-orange-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Method 1: REST API */}
        <Link href="/vastpy/list-views" className="flex flex-col items-center group cursor-pointer hover:opacity-90 transition-opacity">
          {/* Nginx Route */}
          <div className="mb-2 text-center">
            <code className="text-[10px] font-mono bg-indigo-50 dark:bg-indigo-900/30 px-2 py-1 rounded text-indigo-900 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-700">
              / pages
            </code>
          </div>
          <div className="w-full space-y-2">
            {/* Step 1: Frontend */}
            <div className="relative">
              <div className="bg-gray-100 dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  1
                </div>
                <div className="flex items-center justify-center mb-2">
                  <FileText className="h-6 w-6 text-gray-700 dark:text-gray-300" />
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">Frontend</div>
                <div className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                  <code className="bg-gray-200/50 dark:bg-gray-700/50 px-1.5 py-0.5 rounded text-[10px] font-mono">frontend:3000</code>
                </div>
                <div className="text-[10px] text-gray-600 dark:text-gray-400 mt-1">Next.js UI pages</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Step 2: API */}
            <div className="relative">
              <div className="bg-gray-200 dark:bg-gray-700 border-2 border-gray-400 dark:border-gray-500 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  2
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Server className="h-6 w-6 text-gray-800 dark:text-gray-200" />
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">API</div>
                <div className="text-xs text-gray-800 dark:text-gray-200 mt-1">
                  <code className="bg-gray-300/50 dark:bg-gray-600/50 px-1.5 py-0.5 rounded text-[10px] font-mono">vast-api:8000</code>
                </div>
                <div className="text-[10px] text-gray-700 dark:text-gray-300 mt-1">FastAPI + vastpy SDK</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Step 3: Data */}
            <div className="relative">
              <div className="bg-gray-300 dark:bg-gray-600 border-2 border-gray-500 dark:border-gray-400 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  3
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Database className="h-6 w-6 text-gray-900 dark:text-gray-100" />
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">Data</div>
                <div className="text-xs text-gray-900 dark:text-gray-100 mt-1">
                  <span className="bg-orange-100 text-orange-800 px-1.5 py-0.5 rounded text-[10px] font-semibold mr-1">Control</span>
                  <code className="bg-gray-400/50 dark:bg-gray-500/50 px-1.5 py-0.5 rounded text-[10px] font-mono">VMS :443</code>
                </div>
                <div className="text-[10px] text-gray-800 dark:text-gray-200 mt-1">REST API Automation</div>
              </div>
            </div>
          </div>

          {/* Method Label */}
          <div className="mt-4 text-center">
            <div className="inline-block bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md group-hover:bg-indigo-700 transition-colors">
              Automate using VAST REST API
            </div>
          </div>
        </Link>

        {/* Method 2: Python SDK */}
        <Link href="/jupyter" className="flex flex-col items-center group cursor-pointer hover:opacity-90 transition-opacity">
          {/* Nginx Route */}
          <div className="mb-2 text-center">
            <code className="text-[10px] font-mono bg-purple-50 dark:bg-purple-900/30 px-2 py-1 rounded text-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-700">
              /jupyter
            </code>
          </div>
          <div className="w-full space-y-2">
            {/* Step 1: Frontend */}
            <div className="relative">
              <div className="bg-gray-100 dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  1
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Code className="h-6 w-6 text-gray-700 dark:text-gray-300" />
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">Frontend</div>
                <div className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                  <code className="bg-gray-200/50 dark:bg-gray-700/50 px-1.5 py-0.5 rounded text-[10px] font-mono">vast-jupyter:8888</code>
                </div>
                <div className="text-[10px] text-gray-600 dark:text-gray-400 mt-1">Interactive notebooks</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Step 2: API */}
            <div className="relative">
              <div className="bg-gray-200 dark:bg-gray-700 border-2 border-gray-400 dark:border-gray-500 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  2
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Server className="h-6 w-6 text-gray-800 dark:text-gray-200" />
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">API</div>
                <div className="text-xs text-gray-800 dark:text-gray-200 mt-1">
                  <code className="bg-gray-300/50 dark:bg-gray-600/50 px-1.5 py-0.5 rounded text-[10px] font-mono">vast-jupyter:8888</code>
                </div>
                <div className="text-[10px] text-gray-700 dark:text-gray-300 mt-1">vastpy SDK library</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Step 3: Data */}
            <div className="relative">
              <div className="bg-gray-300 dark:bg-gray-600 border-2 border-gray-500 dark:border-gray-400 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  3
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Database className="h-6 w-6 text-gray-900 dark:text-gray-100" />
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">Data</div>
                <div className="text-xs text-gray-900 dark:text-gray-100 mt-1">
                  <span className="bg-orange-100 text-orange-800 px-1.5 py-0.5 rounded text-[10px] font-semibold mr-1">Control</span>
                  <code className="bg-gray-400/50 dark:bg-gray-500/50 px-1.5 py-0.5 rounded text-[10px] font-mono">VMS :443</code>
                </div>
                <div className="text-[10px] text-gray-800 dark:text-gray-200 mt-1">Python Client SDK Automation</div>
              </div>
            </div>
          </div>

          {/* Method Label */}
          <div className="mt-4 text-center">
            <div className="inline-block bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md group-hover:bg-purple-700 transition-colors">
              Automate using Python SDK (vastpy)
            </div>
          </div>
        </Link>

        {/* Method 3: Trino SQL */}
        <Link href="/trino/list-catalogs" className="flex flex-col items-center group cursor-pointer hover:opacity-90 transition-opacity">
          {/* Nginx Route */}
          <div className="mb-2 text-center">
            <code className="text-[10px] font-mono bg-cyan-50 dark:bg-cyan-900/30 px-2 py-1 rounded text-cyan-900 dark:text-cyan-200 border border-cyan-200 dark:border-cyan-700">
              /api/trino/*
            </code>
          </div>
          <div className="w-full space-y-2">
            {/* Step 1: Frontend */}
            <div className="relative">
              <div className="bg-gray-100 dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-cyan-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  1
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Code className="h-6 w-6 text-gray-700 dark:text-gray-300" />
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">Frontend</div>
                <div className="text-xs text-gray-700 dark:text-gray-300 mt-1">
                  <code className="bg-gray-200/50 dark:bg-gray-700/50 px-1.5 py-0.5 rounded text-[10px] font-mono">vast-jupyter:8888</code>
                </div>
                <div className="text-[10px] text-gray-600 dark:text-gray-400 mt-1">SQL magic cells</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Step 2: API */}
            <div className="relative">
              <div className="bg-gray-200 dark:bg-gray-700 border-2 border-gray-400 dark:border-gray-500 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-cyan-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  2
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Server className="h-6 w-6 text-gray-800 dark:text-gray-200" />
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">API</div>
                <div className="text-xs text-gray-800 dark:text-gray-200 mt-1">
                  <code className="bg-gray-300/50 dark:bg-gray-600/50 px-1.5 py-0.5 rounded text-[10px] font-mono">trino:8080</code>
                </div>
                <div className="text-[10px] text-gray-700 dark:text-gray-300 mt-1">SQL query engine</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-gray-400" />
              </div>
            </div>

            {/* Step 3: Data */}
            <div className="relative">
              <div className="bg-gray-300 dark:bg-gray-600 border-2 border-gray-500 dark:border-gray-400 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-cyan-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  3
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Database className="h-6 w-6 text-gray-900 dark:text-gray-100" />
                </div>
                <div className="text-xs font-semibold text-gray-900 dark:text-gray-100">Data</div>
                <div className="text-xs text-gray-900 dark:text-gray-100 mt-1">
                  <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded text-[10px] font-semibold mr-1">Metadata</span>
                  <code className="bg-gray-400/50 dark:bg-gray-500/50 px-1.5 py-0.5 rounded text-[10px] font-mono">VASTDB</code>
                </div>
                <div className="text-[10px] text-gray-800 dark:text-gray-200 mt-1">File metadata queries</div>
              </div>
            </div>
          </div>

          {/* Method Label */}
          <div className="mt-4 text-center">
            <div className="inline-block bg-cyan-600 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md group-hover:bg-cyan-700 transition-colors">
              Query using Trino SQL
            </div>
          </div>
        </Link>
      </div>

    </div>
  );
};

export default ThreeMethodsDiagram;
