'use client';

import React, { useEffect, useRef, useState } from 'react';

const ArchitectureDiagram = () => {
  const [diagramSvg, setDiagramSvg] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const mermaidInitialized = useRef(false);

  const mermaidCode = `
graph TB
    subgraph laptop["Your Laptop"]
        frontend["Next.js Frontend<br/>localhost:3000<br/>S3 Browser"]
    end

    subgraph server["Server (via VPN)"]
        nfsmount["NFS Mount<br/>/mnt/mmodi/jupyter-notebooks"]

        subgraph docker["Docker Containers"]
            api["vast-api<br/>:8000<br/>(FastAPI)"]
            jupyter["vast-jupyter<br/>:8890<br/>(Notebooks)"]
        end

        subgraph host["Host Config<br/>backend/"]
            config["config.yaml"]
            secrets["secrets.yaml"]
        end
    end

    subgraph vast["VAST Storage<br/>Multiprotocol View: /mmodi/jupyter-notebooks"]
        view["VAST View<br/>Bucket: mmodi-jupyter-notebooks"]
        nfs["NFS Protocol<br/>(High-performance writes)"]
        s3["S3 Protocol<br/>(Standard API access)"]
        mgmt["Management API<br/>(VASTPY)"]
        trino["Trino Queries<br/>(SQL)"]
    end

    frontend -->|"HTTP API<br/>via VPN"| api
    api -->|"S3 Download"| s3
    api --> mgmt
    api --> trino

    jupyter -->|"Write Notebooks<br/>(NFS)"| nfsmount
    nfsmount -->|"NFS Mount"| nfs

    nfs -.->|"Same Data"| view
    s3 -.->|"Same Data"| view

    jupyter -.->|"mounts config"| config
    jupyter -.->|"mounts secrets"| secrets
    api -.->|"mounts config"| config
    api -.->|"mounts secrets"| secrets

    style laptop fill:#e1f5ff
    style server fill:#fff4e1
    style vast fill:#f0f0f0
    style frontend fill:#4CAF50,color:#fff
    style api fill:#2196F3,color:#fff
    style jupyter fill:#FF9800,color:#fff
    style nfsmount fill:#9C27B0,color:#fff
    style view fill:#FFC107,color:#000
    style nfs fill:#8BC34A,color:#000
    style s3 fill:#03A9F4,color:#fff
    style config fill:#FFC107
    style secrets fill:#F44336,color:#fff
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
    <div className="w-full p-4 bg-card border border-border rounded-lg">
      <h3 className="text-sm font-semibold mb-3">Architecture</h3>
      {loading ? (
        <div className="text-center p-4">
          <div className="animate-spin h-6 w-6 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
          <div className="text-xs text-muted-foreground">Loading diagram...</div>
        </div>
      ) : (
        <div
          className="flex justify-center overflow-x-auto"
          style={{ maxHeight: '400px' }}
          dangerouslySetInnerHTML={{ __html: diagramSvg }}
        />
      )}
    </div>
  );
};

export default ArchitectureDiagram;
