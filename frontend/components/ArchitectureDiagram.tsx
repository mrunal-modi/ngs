'use client';

import React, { useEffect, useRef, useState } from 'react';

const ArchitectureDiagram = () => {
  const [diagramSvg, setDiagramSvg] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const mermaidInitialized = useRef(false);

  const mermaidCode = `
graph TB
    subgraph browser["Browser (Your Laptop)"]
        user["Access: http://10.143.11.111"]
    end

    subgraph server["Server (10.143.11.111)"]
        nginx["Nginx :80<br/>Reverse Proxy"]

        subgraph containers["Docker Containers"]
            frontend["Frontend<br/>Next.js :3000"]
            vastapi["VAST API<br/>FastAPI :8000<br/>(credentials here)"]
            trino["Trino<br/>SQL Engine :8080"]
            jupyter["Jupyter<br/>Notebooks :8888"]
        end
    end

    subgraph vast["VAST Storage Cluster"]
        rest["REST API :443<br/>(Management)"]
        s3api["S3 API<br/>(Object Storage)"]
        vastdb["VASTDB<br/>(Catalog/Metadata)"]
        nfs["NFS/SMB<br/>(File Access)"]
    end

    user -->|"All requests"| nginx
    nginx -->|"/ pages"| frontend
    nginx -->|"/api/s3-sdk"| vastapi
    nginx -->|"/api/vast-proxy"| vastapi
    nginx -->|"/trino"| trino
    nginx -->|"/jupyter"| jupyter

    vastapi -->|"Method 1:<br/>REST API"| rest
    vastapi -->|"S3 operations"| s3api
    jupyter -->|"Method 2:<br/>vastpy SDK"| rest
    jupyter -->|"Method 3:<br/>SQL queries"| trino
    trino --> vastdb
    jupyter -->|"notebooks"| nfs

    style browser fill:#e3f2fd
    style server fill:#fff3e0
    style vast fill:#f1f8e9
    style user fill:#2196F3,color:#fff
    style nginx fill:#FF9800,color:#fff
    style frontend fill:#4CAF50,color:#fff
    style vastapi fill:#9C27B0,color:#fff
    style trino fill:#00BCD4,color:#fff
    style jupyter fill:#FF5722,color:#fff
    style rest fill:#8BC34A,color:#000
    style s3api fill:#03A9F4,color:#fff
    style vastdb fill:#FFC107,color:#000
    style nfs fill:#607D8B,color:#fff
  `;

  useEffect(() => {
    const initializeMermaid = async () => {
      try {
        if (!mermaidInitialized.current) {
          const mermaid = (await import('mermaid')).default;

          mermaid.initialize({
            startOnLoad: false,
            theme: 'default',
            securityLevel: 'loose',
            flowchart: {
              useMaxWidth: true,
              htmlLabels: true,
              curve: 'basis'
            }
          });

          mermaidInitialized.current = true;
        }
      } catch (error) {
        console.error('Failed to initialize Mermaid:', error);
        setLoading(false);
      }
    };

    initializeMermaid();
  }, []);

  useEffect(() => {
    const renderDiagram = async () => {
      if (!mermaidInitialized.current) {
        setTimeout(renderDiagram, 100);
        return;
      }

      try {
        setLoading(true);
        const mermaid = (await import('mermaid')).default;
        const id = `mermaid-${Date.now()}`;
        const { svg } = await mermaid.render(id, mermaidCode);
        setDiagramSvg(svg);
      } catch (error) {
        console.error('Failed to render Mermaid diagram:', error);
      } finally {
        setLoading(false);
      }
    };

    renderDiagram();
  }, [mermaidCode]);

  return (
    <div className="w-full p-6 bg-card border border-border rounded-lg">
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Simple Architecture</h3>
        <p className="text-sm text-muted-foreground">
          Browser → Server (nginx) → Containers → VAST Storage
        </p>
      </div>

      {loading ? (
        <div className="text-center p-8">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-3"></div>
          <div className="text-sm text-muted-foreground">Loading diagram...</div>
        </div>
      ) : (
        <div
          className="flex justify-center overflow-x-auto"
          style={{ maxHeight: '500px' }}
          dangerouslySetInnerHTML={{ __html: diagramSvg }}
        />
      )}

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-3 bg-blue-50 border border-blue-200 rounded">
          <div className="font-semibold mb-1 text-blue-900">Method 1: REST API</div>
          <div className="text-blue-700">Frontend UI → VAST API → REST</div>
          <div className="text-blue-600 mt-1">Example: List views, snapshots</div>
        </div>

        <div className="p-3 bg-purple-50 border border-purple-200 rounded">
          <div className="font-semibold mb-1 text-purple-900">Method 2: Python SDK</div>
          <div className="text-purple-700">Jupyter → vastpy → REST</div>
          <div className="text-purple-600 mt-1">Example: VASTClient() in notebooks</div>
        </div>

        <div className="p-3 bg-cyan-50 border border-cyan-200 rounded">
          <div className="font-semibold mb-1 text-cyan-900">Method 3: Trino SQL</div>
          <div className="text-cyan-700">Jupyter → Trino → VASTDB</div>
          <div className="text-cyan-600 mt-1">Example: %%sql queries</div>
        </div>
      </div>
    </div>
  );
};

export default ArchitectureDiagram;
