'use client';

import React, { useEffect, useRef, useState } from 'react';

const ArchitectureDiagram = () => {
  const [diagramSvg, setDiagramSvg] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const mermaidInitialized = useRef(false);

  const mermaidCode = `
graph TB
    subgraph laptop["Your Laptop"]
        frontend["Next.js Frontend<br/>localhost:3000<br/><br/>.env.local:<br/>- API_URL only"]
    end

    subgraph server["Server (via VPN)"]
        subgraph docker["Docker Containers"]
            api["vast-api<br/>:8000<br/>(FastAPI)"]
            jupyter["vast-jupyter<br/>:8890<br/>(Notebooks)"]
        end

        subgraph host["Host Filesystem<br/>backend/"]
            config["config.yaml<br/>(gitignored)"]
            secrets["secrets.yaml<br/>(gitignored)"]
        end
    end

    subgraph vast["VAST Storage"]
        mgmt["Management API<br/>(VASTPY)"]
        s3["S3 Endpoint<br/>(boto3)"]
        trino["Trino Queries<br/>(SQL)"]
    end

    frontend -->|HTTP<br/>via VPN| api
    api -.->|mounts| config
    api -.->|mounts| secrets
    jupyter -.->|mounts| config
    jupyter -.->|mounts| secrets

    api --> mgmt
    api --> s3
    api --> trino
    jupyter --> mgmt
    jupyter --> s3
    jupyter --> trino

    style laptop fill:#e1f5ff
    style server fill:#fff4e1
    style vast fill:#f0f0f0
    style frontend fill:#4CAF50,color:#fff
    style api fill:#2196F3,color:#fff
    style jupyter fill:#FF9800,color:#fff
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
    <div className="w-full p-6 bg-card border border-border rounded-lg">
      <h3 className="text-lg font-semibold mb-4">Architecture</h3>
      {loading ? (
        <div className="text-center p-8">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
          <div className="text-muted-foreground">Loading diagram...</div>
        </div>
      ) : (
        <div
          className="flex justify-center overflow-x-auto"
          dangerouslySetInnerHTML={{ __html: diagramSvg }}
        />
      )}
    </div>
  );
};

export default ArchitectureDiagram;
