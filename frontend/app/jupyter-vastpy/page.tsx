'use client';

export default function JupyterVastPyPage() {
  // Determine Jupyter URL based on environment
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';

  let jupyterUrl = '/jupyter-proxy/tree/vastpy-examples'; // Default: relative URL
  if (apiUrl) {
    // Local development - use server nginx proxy
    const serverUrl = new URL(apiUrl);
    jupyterUrl = `${serverUrl.protocol}//${serverUrl.hostname}/jupyter-proxy/tree/vastpy-examples`;
  }

  return (
    <div className="w-full h-screen relative bg-background">
      {/* Loading indicator - shows behind iframe while Jupyter loads */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
          <p className="text-sm text-muted-foreground">Loading Jupyter...</p>
        </div>
      </div>

      {/* Iframe - becomes opaque when content loads, covering the spinner */}
      <iframe
        id="jupyter-vastpy-iframe"
        src={jupyterUrl}
        className="w-full h-full border-0 z-10 bg-white absolute inset-0"
        title="Jupyter Notebook - VASTPy Examples"
        allow="clipboard-read; clipboard-write"
      />
    </div>
  );
}
