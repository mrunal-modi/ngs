'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, RefreshCw } from 'lucide-react';

export default function JupyterPage() {
  const [jupyterUrl, setJupyterUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Determine Jupyter URL based on environment
  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';

    if (apiUrl) {
      // Local development - use server nginx proxy
      const serverUrl = new URL(apiUrl);
      setJupyterUrl(`${serverUrl.protocol}//${serverUrl.hostname}/jupyter-proxy/`);
    } else {
      // Production - use relative URL through nginx proxy
      setJupyterUrl('/jupyter-proxy/');
    }
    setLoading(false);
  }, []);

  const openInNewTab = () => {
    if (jupyterUrl) {
      window.open(jupyterUrl, '_blank');
    }
  };

  const reloadIframe = () => {
    const iframe = document.getElementById('jupyter-iframe') as HTMLIFrameElement;
    if (iframe) {
      iframe.src = iframe.src;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Compact Header */}
      <div className="border-b bg-background px-6 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-bold">Jupyter Notebooks</h1>
              <p className="text-xs text-muted-foreground">
                Interactive Python environment with VAST SDK
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={reloadIframe}
              title="Reload Jupyter"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Reload
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={openInNewTab}
              title="Open in new tab"
            >
              <ExternalLink className="h-4 w-4 mr-1" />
              New Tab
            </Button>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-primary/5 border-b px-6 py-2">
        <div className="flex items-center gap-6 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-primary">Quick Start:</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground">1. Open</span>
            <code className="bg-muted px-1 py-0.5 rounded">VAST_Demo_Examples.ipynb</code>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground">2. Run cells with</span>
            <code className="bg-muted px-1 py-0.5 rounded">Shift+Enter</code>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-muted-foreground">3. Use</span>
            <code className="bg-muted px-1 py-0.5 rounded">from vastpy import VASTClient</code>
          </div>
        </div>
      </div>

      {/* Jupyter Iframe - Full Height */}
      <div className="flex-1 overflow-hidden">
        <iframe
          id="jupyter-iframe"
          src={jupyterUrl}
          className="w-full h-full border-0"
          title="Jupyter Notebook"
          allow="clipboard-read; clipboard-write"
        />
      </div>
    </div>
  );
}
