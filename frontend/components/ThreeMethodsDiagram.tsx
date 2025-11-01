'use client';

import React from 'react';
import { Database, Code, FileText, Server, ArrowDown } from 'lucide-react';

const ThreeMethodsDiagram = () => {
  return (
    <div className="w-full p-6 bg-card border border-border rounded-lg">
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Three Ways to Access VAST</h3>
        <p className="text-sm text-muted-foreground">
          Choose the right method for your use case
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Method 1: REST API */}
        <div className="flex flex-col items-center">
          <div className="w-full space-y-2">
            {/* Step 1: Frontend */}
            <div className="relative">
              <div className="bg-blue-100 border-2 border-blue-300 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  1
                </div>
                <div className="flex items-center justify-center mb-2">
                  <FileText className="h-6 w-6 text-blue-700" />
                </div>
                <div className="text-xs font-semibold text-blue-900">Frontend</div>
                <div className="text-xs text-blue-700 mt-1">Web UI Pages</div>
                <div className="text-[10px] text-blue-600 mt-1">Browser makes request</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-blue-400" />
              </div>
            </div>

            {/* Step 2: API */}
            <div className="relative">
              <div className="bg-blue-200 border-2 border-blue-400 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  2
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Server className="h-6 w-6 text-blue-800" />
                </div>
                <div className="text-xs font-semibold text-blue-900">API</div>
                <div className="text-xs text-blue-800 mt-1">VAST API Container</div>
                <div className="text-[10px] text-blue-700 mt-1">FastAPI + vastpy SDK</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-blue-400" />
              </div>
            </div>

            {/* Step 3: Data */}
            <div className="relative">
              <div className="bg-blue-300 border-2 border-blue-500 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  3
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Database className="h-6 w-6 text-blue-900" />
                </div>
                <div className="text-xs font-semibold text-blue-900">Data</div>
                <div className="text-xs text-blue-900 mt-1">VAST REST API :443</div>
                <div className="text-[10px] text-blue-800 mt-1">Views, Snapshots, Quotas</div>
              </div>
            </div>
          </div>

          {/* Method Label */}
          <div className="mt-4 text-center">
            <div className="inline-block bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md">
              Method 1: REST API
            </div>
            <div className="text-xs text-muted-foreground mt-2 font-medium">
              For UI dashboards
            </div>
          </div>
        </div>

        {/* Method 2: Python SDK */}
        <div className="flex flex-col items-center">
          <div className="w-full space-y-2">
            {/* Step 1: Frontend */}
            <div className="relative">
              <div className="bg-purple-100 border-2 border-purple-300 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  1
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Code className="h-6 w-6 text-purple-700" />
                </div>
                <div className="text-xs font-semibold text-purple-900">Frontend</div>
                <div className="text-xs text-purple-700 mt-1">Jupyter Notebooks</div>
                <div className="text-[10px] text-purple-600 mt-1">Interactive Python</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-purple-400" />
              </div>
            </div>

            {/* Step 2: API */}
            <div className="relative">
              <div className="bg-purple-200 border-2 border-purple-400 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  2
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Server className="h-6 w-6 text-purple-800" />
                </div>
                <div className="text-xs font-semibold text-purple-900">API</div>
                <div className="text-xs text-purple-800 mt-1">vastpy SDK</div>
                <div className="text-[10px] text-purple-700 mt-1">VASTClient() library</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-purple-400" />
              </div>
            </div>

            {/* Step 3: Data */}
            <div className="relative">
              <div className="bg-purple-300 border-2 border-purple-500 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  3
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Database className="h-6 w-6 text-purple-900" />
                </div>
                <div className="text-xs font-semibold text-purple-900">Data</div>
                <div className="text-xs text-purple-900 mt-1">VAST REST API :443</div>
                <div className="text-[10px] text-purple-800 mt-1">Python automation</div>
              </div>
            </div>
          </div>

          {/* Method Label */}
          <div className="mt-4 text-center">
            <div className="inline-block bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md">
              Method 2: Python SDK
            </div>
            <div className="text-xs text-muted-foreground mt-2 font-medium">
              For scripting & automation
            </div>
          </div>
        </div>

        {/* Method 3: Trino SQL */}
        <div className="flex flex-col items-center">
          <div className="w-full space-y-2">
            {/* Step 1: Frontend */}
            <div className="relative">
              <div className="bg-cyan-100 border-2 border-cyan-300 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-cyan-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  1
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Code className="h-6 w-6 text-cyan-700" />
                </div>
                <div className="text-xs font-semibold text-cyan-900">Frontend</div>
                <div className="text-xs text-cyan-700 mt-1">Jupyter Notebooks</div>
                <div className="text-[10px] text-cyan-600 mt-1">SQL magic cells</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-cyan-400" />
              </div>
            </div>

            {/* Step 2: API */}
            <div className="relative">
              <div className="bg-cyan-200 border-2 border-cyan-400 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-cyan-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  2
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Server className="h-6 w-6 text-cyan-800" />
                </div>
                <div className="text-xs font-semibold text-cyan-900">API</div>
                <div className="text-xs text-cyan-800 mt-1">Trino SQL Engine</div>
                <div className="text-[10px] text-cyan-700 mt-1">Distributed queries</div>
              </div>
              {/* Arrow */}
              <div className="flex justify-center py-1">
                <ArrowDown className="h-4 w-4 text-cyan-400" />
              </div>
            </div>

            {/* Step 3: Data */}
            <div className="relative">
              <div className="bg-cyan-300 border-2 border-cyan-500 rounded-lg p-4 text-center">
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-cyan-600 flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  3
                </div>
                <div className="flex items-center justify-center mb-2">
                  <Database className="h-6 w-6 text-cyan-900" />
                </div>
                <div className="text-xs font-semibold text-cyan-900">Data</div>
                <div className="text-xs text-cyan-900 mt-1">VASTDB Catalogs</div>
                <div className="text-[10px] text-cyan-800 mt-1">File metadata queries</div>
              </div>
            </div>
          </div>

          {/* Method Label */}
          <div className="mt-4 text-center">
            <div className="inline-block bg-cyan-600 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md">
              Method 3: Trino SQL
            </div>
            <div className="text-xs text-muted-foreground mt-2 font-medium">
              For data analytics
            </div>
          </div>
        </div>
      </div>

      {/* Examples Section */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
          <div className="text-xs font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">
              Ex
            </div>
            Example Usage:
          </div>
          <code className="text-[11px] text-blue-800 block font-mono bg-white/50 p-2 rounded border border-blue-200">
            <span className="text-blue-600">// In Frontend UI</span><br/>
            <span className="text-blue-900">fetch</span>(<span className="text-emerald-700">'/api/vast/views'</span>)<br/>
            &nbsp;&nbsp;.then(res =&gt; res.json())
          </code>
        </div>

        <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4">
          <div className="text-xs font-semibold text-purple-900 mb-2 flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center text-white text-[10px] font-bold">
              Ex
            </div>
            Example Usage:
          </div>
          <code className="text-[11px] text-purple-800 block font-mono bg-white/50 p-2 rounded border border-purple-200">
            <span className="text-purple-600"># In Jupyter Notebook</span><br/>
            <span className="text-purple-900">from</span> vastpy <span className="text-purple-900">import</span> VASTClient<br/>
            client = VASTClient()<br/>
            views = client.get_views()
          </code>
        </div>

        <div className="bg-cyan-50 border-2 border-cyan-200 rounded-lg p-4">
          <div className="text-xs font-semibold text-cyan-900 mb-2 flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-cyan-600 flex items-center justify-center text-white text-[10px] font-bold">
              Ex
            </div>
            Example Usage:
          </div>
          <code className="text-[11px] text-cyan-800 block font-mono bg-white/50 p-2 rounded border border-cyan-200">
            <span className="text-cyan-600"># In Jupyter Notebook</span><br/>
            %load_ext sql<br/>
            %%sql<br/>
            <span className="text-cyan-900">SELECT</span> * <span className="text-cyan-900">FROM</span> catalog
          </code>
        </div>
      </div>
    </div>
  );
};

export default ThreeMethodsDiagram;
