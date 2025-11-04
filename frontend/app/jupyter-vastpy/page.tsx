'use client';

import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import VastMultiprotocolFlow from '@/components/flows/VastMultiprotocolFlow';

export default function JupyterVastPyPage() {
  const handleOpenJupyter = () => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL || ''}/jupyter/lab`, '_blank');
  };

  return (
    <div className="container mx-auto max-w-7xl h-[calc(100vh-12rem)] flex flex-col">
      <div className="mb-1.5">
        <h1 className="text-lg font-bold mb-0.5">Jupyter + VASTPY SDK</h1>
        <p className="text-xs text-muted-foreground">
          Write via NFS → VAST DATASTORE → Read via S3 (same data, zero replication) | <a href="/s3-browser" className="text-primary hover:underline">View in S3 Browser</a>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5 flex-1 overflow-hidden">
        {/* Left Panel: Workflow Diagram */}
        <div className="flex flex-col overflow-hidden">
          <VastMultiprotocolFlow />
        </div>

        {/* Right Panel: Embedded Jupyter */}
        <div className="flex flex-col overflow-hidden">
          <div className="bg-card border border-border rounded-lg overflow-hidden flex-1 relative min-h-0">
            <iframe
              src={`${process.env.NEXT_PUBLIC_API_URL || ''}/jupyter/lab`}
              className="absolute inset-0 w-full h-full border-0"
              title="Jupyter Notebooks"
              allow="clipboard-read; clipboard-write"
            />
            {/* Floating button to open in new tab */}
            <Button
              onClick={handleOpenJupyter}
              size="sm"
              variant="secondary"
              className="absolute top-2 right-2 gap-1.5 shadow-lg z-10 opacity-70 hover:opacity-100 transition-opacity"
            >
              <ExternalLink className="h-3 w-3" />
              Open in New Tab
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
