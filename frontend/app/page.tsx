'use client';

import { useState, useEffect } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import ArchitectureDiagram from '@/components/ArchitectureDiagram';

export default function HomePage() {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/`);
      const data = await response.json();
      setHealth(data);
    } catch (error) {
      console.error('Health check failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-3">VAST Demo Stack</h1>
          <p className="text-xl text-muted-foreground">
            Interactive demos for VASTPY and Trino-VASTDB
          </p>
        </div>

        {/* Connection Status */}
        <div className="mb-8 p-6 bg-card border border-border rounded-lg">
          <div className="flex items-center gap-3 mb-2">
            {loading ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
            ) : health?.status === 'healthy' ? (
              <CheckCircle className="text-green-600" size={20} />
            ) : (
              <XCircle className="text-red-600" size={20} />
            )}
            <h2 className="text-lg font-semibold">
              {loading ? 'Checking connection...' : health?.status === 'healthy' ? 'Connected to Backend' : 'Connection Failed'}
            </h2>
          </div>
          {health && (
            <div className="text-sm text-muted-foreground">
              <p>API URL: <code className="bg-muted px-2 py-0.5 rounded">{process.env.NEXT_PUBLIC_API_URL}</code></p>
              <p>Data path: <code className="bg-muted px-2 py-0.5 rounded">{health.data_path}</code></p>
            </div>
          )}
        </div>

        {/* Architecture Diagram */}
        <div className="mb-8">
          <ArchitectureDiagram />
        </div>

        {/* Multiprotocol Benefits */}
        <div className="mb-8 p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950 border border-border rounded-lg">
          <h3 className="text-lg font-semibold mb-4">Multiprotocol Benefits</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <div className="mt-1">
                <CheckCircle className="text-green-600" size={20} />
              </div>
              <div>
                <p className="font-medium">Jupyter writes to VAST via NFS</p>
                <p className="text-sm text-muted-foreground">High-performance direct writes for data processing</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1">
                <CheckCircle className="text-blue-600" size={20} />
              </div>
              <div>
                <p className="font-medium">Frontend reads/downloads via S3</p>
                <p className="text-sm text-muted-foreground">Standard API, works from anywhere with internet access</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Start */}
        <div className="p-6 bg-muted/50 rounded-lg">
          <h3 className="text-lg font-semibold mb-3">Quick Start</h3>
          <div className="space-y-2 text-sm text-muted-foreground">
            <p>✅ <strong>Next.js Frontend (This Page)</strong>: Web UI with sidebar navigation</p>
            <p>✅ <strong>Jupyter Notebook</strong>: Same examples in <code className="bg-muted px-2 py-0.5 rounded">jupyter-notebooks/VAST_Demo_Examples.ipynb</code></p>
            <p>🔧 <strong>Configuration</strong>: Set VAST credentials in backend .env file (see README.md)</p>
            <p>📖 <strong>Documentation</strong>: Click sidebar items to explore VASTPY and Trino demos</p>
          </div>
        </div>
      </div>
    </div>
  );
}
