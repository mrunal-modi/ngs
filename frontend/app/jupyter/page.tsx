'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ExternalLink, RefreshCw, AlertCircle } from 'lucide-react';

export default function JupyterPage() {
  const [jupyterUrl, setJupyterUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Determine Jupyter URL based on environment
  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';

    if (apiUrl) {
      // Local development - use server IP with Jupyter port
      const serverUrl = new URL(apiUrl);
      setJupyterUrl(`${serverUrl.protocol}//${serverUrl.hostname}:8888`);
    } else {
      // Production - Jupyter is on same host, different port
      setJupyterUrl(`${window.location.protocol}//${window.location.hostname}:8888`);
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
    <div className="p-6 h-screen flex flex-col">
      <div className="max-w-full space-y-4 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Jupyter Notebooks</h1>
            <p className="text-muted-foreground mt-1">
              Interactive Python environment with VAST SDK
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={reloadIframe}
              title="Reload Jupyter"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={openInNewTab}
              title="Open in new tab"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Info Card */}
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Getting Started</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-xs">
            <div className="flex items-start gap-2">
              <span className="text-primary font-bold">1.</span>
              <p>Open <code className="bg-muted px-1 py-0.5 rounded text-[10px]">VAST_Demo_Examples.ipynb</code> from the file browser</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-primary font-bold">2.</span>
              <p>Run cells with <code className="bg-muted px-1 py-0.5 rounded text-[10px]">Shift+Enter</code> to execute Python code</p>
            </div>
            <div className="flex items-start gap-2">
              <span className="text-primary font-bold">3.</span>
              <p>Use <code className="bg-muted px-1 py-0.5 rounded text-[10px]">from vastpy import VASTClient</code> to access VAST APIs directly</p>
            </div>
          </CardContent>
        </Card>

        {/* Jupyter Iframe or Fallback */}
        <Card className="flex-1 overflow-hidden">
          <CardContent className="h-full p-6">
            <div className="h-full flex flex-col items-center justify-center space-y-6">
              <AlertCircle className="h-16 w-16 text-yellow-500" />
              <div className="text-center space-y-2 max-w-2xl">
                <h3 className="text-xl font-semibold">Jupyter Requires Direct Access</h3>
                <p className="text-muted-foreground">
                  For security reasons, Jupyter cannot be embedded in an iframe.
                  Please use the button below to open Jupyter in a new tab.
                </p>
              </div>

              <div className="space-y-4 w-full max-w-md">
                <Button
                  onClick={openInNewTab}
                  className="w-full"
                  size="lg"
                >
                  <ExternalLink className="mr-2 h-5 w-5" />
                  Open Jupyter in New Tab
                </Button>

                <div className="text-center">
                  <p className="text-xs text-muted-foreground">
                    URL: <code className="bg-muted px-2 py-1 rounded">{jupyterUrl}</code>
                  </p>
                </div>
              </div>

              <div className="mt-8 p-4 bg-muted/50 rounded-lg max-w-2xl">
                <h4 className="font-semibold text-sm mb-2">Quick Start:</h4>
                <ol className="text-xs space-y-1 list-decimal list-inside text-muted-foreground">
                  <li>Click "Open Jupyter in New Tab" above</li>
                  <li>Navigate to <code className="bg-muted px-1 rounded">VAST_Demo_Examples.ipynb</code></li>
                  <li>Run cells with <kbd className="bg-background px-2 py-0.5 rounded border">Shift+Enter</kbd></li>
                  <li>Use <code className="bg-muted px-1 rounded">from vastpy import VASTClient</code> to access VAST</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer Help */}
        <div className="text-xs text-muted-foreground text-center">
          <p>
            Jupyter running at: <code className="bg-muted px-1 py-0.5 rounded">{jupyterUrl}</code>
          </p>
        </div>
      </div>
    </div>
  );
}
