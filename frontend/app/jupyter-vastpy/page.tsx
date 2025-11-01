'use client';

import { useState, useEffect } from 'react';

export default function JupyterVastPyPage() {
  const [jupyterUrl, setJupyterUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Determine Jupyter URL based on environment and point to vastpy-examples folder
  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';

    if (apiUrl) {
      // Local development - use server nginx proxy
      const serverUrl = new URL(apiUrl);
      setJupyterUrl(`${serverUrl.protocol}//${serverUrl.hostname}/jupyter-proxy/tree/vastpy-examples`);
    } else {
      // Production - use relative URL through nginx proxy
      setJupyterUrl('/jupyter-proxy/tree/vastpy-examples');
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] w-full">
      <iframe
        id="jupyter-vastpy-iframe"
        src={jupyterUrl}
        className="w-full h-full border-0 rounded-lg"
        title="Jupyter Notebook - VASTPy Examples"
        allow="clipboard-read; clipboard-write"
        sandbox="allow-same-origin allow-scripts allow-forms allow-downloads allow-modals allow-popups"
      />
    </div>
  );
}
