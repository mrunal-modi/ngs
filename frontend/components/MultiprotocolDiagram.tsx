'use client';

import React from 'react';
import { FileEdit, Eye, Database, HardDrive, Network, ArrowDown, ArrowRight } from 'lucide-react';

const MultiprotocolDiagram = () => {
  return (
    <div className="w-full p-4 bg-card border border-border rounded-lg">
      <h2 className="text-lg font-bold mb-2">Multiprotocol Access: NFS Write + S3 Read</h2>
      <p className="text-xs text-muted-foreground mb-4">
        Jupyter notebooks are written via high-performance NFS and simultaneously accessible via S3 API - same data, different protocols
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side: NFS Write Path */}
        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/10 border border-green-300 dark:border-green-700 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <FileEdit className="h-5 w-5 text-green-600 dark:text-green-400" />
            <h3 className="text-sm font-bold text-green-700 dark:text-green-300">NFS Write Path (Fast, Low-Latency)</h3>
          </div>

          <div className="space-y-2">
            {/* Step 1: Jupyter Container */}
            <div className="bg-white dark:bg-gray-800 rounded-md p-2 border border-green-200 dark:border-green-700">
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center text-xs font-bold">1</div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold">Jupyter Container</div>
                  <div className="text-[10px] text-muted-foreground font-mono break-all">User saves: /home/jovyan/work/analysis.ipynb</div>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <ArrowDown className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>

            {/* Step 2: Docker Volume Mount */}
            <div className="bg-white dark:bg-gray-800 rounded-md p-2 border border-green-200 dark:border-green-700">
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center text-xs font-bold">2</div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold">Docker Volume Mount</div>
                  <div className="text-[10px] text-muted-foreground font-mono break-all">→ /mnt/mmodi/jupyter-notebooks/</div>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <ArrowDown className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>

            {/* Step 3: NFS Client */}
            <div className="bg-white dark:bg-gray-800 rounded-md p-2 border border-green-200 dark:border-green-700">
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-green-600 text-white flex items-center justify-center text-xs font-bold">3</div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold">NFS Client (Linux Host)</div>
                  <div className="text-[10px] text-muted-foreground">
                    <div className="font-mono">172.200.204.100:/mmodi/jupyter-notebooks</div>
                    <div className="mt-0.5 text-[9px]">Options: vers=3, nconnect=32, RDMA</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <ArrowDown className="h-4 w-4 text-green-600 dark:text-green-400" />
            </div>

            {/* Step 4: VAST Storage */}
            <div className="bg-green-600 dark:bg-green-700 rounded-md p-2">
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-white text-green-600 flex items-center justify-center text-xs font-bold">4</div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-white">VAST Unified Namespace</div>
                  <div className="text-[10px] text-green-100 font-mono">/mmodi/jupyter-notebooks/analysis.ipynb</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 text-[10px] text-green-700 dark:text-green-300 font-semibold">
            ✓ High throughput, low latency for interactive writes
          </div>
        </div>

        {/* Right Side: S3 Read Path */}
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/10 border border-blue-300 dark:border-blue-700 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Eye className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            <h3 className="text-sm font-bold text-blue-700 dark:text-blue-300">S3 Read Path (Cloud-Native API)</h3>
          </div>

          <div className="space-y-2">
            {/* Step 1: Application */}
            <div className="bg-white dark:bg-gray-800 rounded-md p-2 border border-blue-200 dark:border-blue-700">
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">1</div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold">Application / Browser</div>
                  <div className="text-[10px] text-muted-foreground font-mono break-all">S3 API request via VAST API container</div>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <ArrowDown className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>

            {/* Step 2: boto3 SDK */}
            <div className="bg-white dark:bg-gray-800 rounded-md p-2 border border-blue-200 dark:border-blue-700">
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">2</div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold">boto3 S3 Client</div>
                  <div className="text-[10px] text-muted-foreground font-mono break-all">s3.list_objects_v2(Bucket='mmodi-jupyter-notebooks')</div>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <ArrowDown className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>

            {/* Step 3: VAST S3 Endpoint */}
            <div className="bg-white dark:bg-gray-800 rounded-md p-2 border border-blue-200 dark:border-blue-700">
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">3</div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold">VAST S3 Endpoint</div>
                  <div className="text-[10px] text-muted-foreground">
                    <div className="font-mono">https://172.200.204.100</div>
                    <div className="mt-0.5 text-[9px]">Bucket: mmodi-jupyter-notebooks</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <ArrowDown className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            </div>

            {/* Step 4: VAST Storage (same) */}
            <div className="bg-blue-600 dark:bg-blue-700 rounded-md p-2">
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-white text-blue-600 flex items-center justify-center text-xs font-bold">4</div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold text-white">VAST Unified Namespace</div>
                  <div className="text-[10px] text-blue-100 font-mono">Same file, different protocol!</div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3 text-[10px] text-blue-700 dark:text-blue-300 font-semibold">
            ✓ Standard S3 API, cloud-native applications
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <HardDrive className="h-4 w-4 text-purple-600 dark:text-purple-400" />
            <h4 className="text-xs font-bold text-purple-700 dark:text-purple-300">Single Source of Truth</h4>
          </div>
          <p className="text-[10px] text-muted-foreground">
            No data duplication or replication. One file, accessible via NFS and S3 simultaneously with instant consistency.
          </p>
        </div>

        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-700 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Network className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            <h4 className="text-xs font-bold text-orange-700 dark:text-orange-300">Protocol Flexibility</h4>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Use the best protocol for each workload: NFS for high-performance writes, S3 for cloud-native applications.
          </p>
        </div>

        <div className="bg-cyan-50 dark:bg-cyan-900/20 border border-cyan-200 dark:border-cyan-700 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Database className="h-4 w-4 text-cyan-600 dark:text-cyan-400" />
            <h4 className="text-xs font-bold text-cyan-700 dark:text-cyan-300">Zero Data Movement</h4>
          </div>
          <p className="text-[10px] text-muted-foreground">
            No staging, copying, or ETL required. Write once via NFS, read anywhere via S3 - instantly available.
          </p>
        </div>
      </div>

      {/* Example Use Case */}
      <div className="mt-4 bg-muted/50 rounded-lg p-3 border border-border">
        <h4 className="text-xs font-bold mb-2">Example: Data Science Workflow</h4>
        <div className="space-y-1 text-[10px] text-muted-foreground">
          <div className="flex items-start gap-2">
            <span className="text-green-600 dark:text-green-400 font-bold">1. NFS Write:</span>
            <span>Data scientist saves analysis.ipynb in Jupyter (fast, interactive)</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-blue-600 dark:text-blue-400 font-bold">2. S3 Read:</span>
            <span>CI/CD pipeline reads same notebook via S3 API for automated testing</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-purple-600 dark:text-purple-400 font-bold">3. Trino SQL:</span>
            <span>Query notebook metadata without scanning objects (instant results)</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="text-orange-600 dark:text-orange-400 font-bold">4. Backup:</span>
            <span>Backup tool reads via S3, no staging or copying required</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultiprotocolDiagram;
