'use client';

import { useEffect } from 'react';
import { ExternalLink } from 'lucide-react';

export default function JupyterTrinoPage() {
  // Determine Jupyter URL based on environment
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';

  let jupyterUrl = '/jupyter/tree/trino-examples'; // Default: relative URL
  if (apiUrl) {
    // Local development - use server nginx proxy
    const serverUrl = new URL(apiUrl);
    jupyterUrl = `${serverUrl.protocol}//${serverUrl.hostname}/jupyter/tree/trino-examples`;
  }

  useEffect(() => {
    // Auto-redirect to Jupyter in new window
    window.open(jupyterUrl, '_blank');
  }, [jupyterUrl]);

  return (
    <div className="container mx-auto max-w-4xl py-12 px-6">
      <div className="text-center space-y-6">
        <div className="flex justify-center">
          <div className="p-4 bg-primary/10 rounded-full">
            <ExternalLink className="h-12 w-12 text-primary" />
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-bold mb-2">Trino SQL Examples</h1>
          <p className="text-muted-foreground">
            Opening Jupyter Notebook in a new window for better performance
          </p>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">
            If Jupyter didn't open automatically, click the button below:
          </p>

          <a
            href={jupyterUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors font-medium"
          >
            <ExternalLink className="h-4 w-4" />
            Open Trino Examples
          </a>
        </div>

        <div className="mt-8 p-4 bg-muted rounded-lg text-left">
          <h2 className="text-sm font-semibold mb-2">About Trino Examples</h2>
          <p className="text-xs text-muted-foreground">
            These Jupyter notebooks demonstrate how to query VAST storage using Trino SQL.
            You'll find examples for catalog operations, querying tables, analyzing data,
            and more using the power of distributed SQL.
          </p>
        </div>
      </div>
    </div>
  );
}
