'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Database, Server, CheckCircle, XCircle } from 'lucide-react';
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

        {/* Demo Sections */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* VASTPY Section */}
          <Link href="/vastpy/views" className="block">
            <div className="p-6 bg-card border border-border rounded-lg hover:border-primary hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-3">
                <Database className="text-green-600" size={32} />
                <h3 className="text-2xl font-bold">VASTPY</h3>
              </div>
              <p className="text-muted-foreground mb-4">
                VAST Storage Management API demonstrations
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-green-600" />
                  <span>List Views</span>
                </div>
              </div>
            </div>
          </Link>

          {/* Trino Section */}
          <Link href="/trino/catalog" className="block">
            <div className="p-6 bg-card border border-border rounded-lg hover:border-primary hover:shadow-lg transition-all">
              <div className="flex items-center gap-3 mb-3">
                <Server className="text-purple-600" size={32} />
                <h3 className="text-2xl font-bold">Trino-VASTDB</h3>
              </div>
              <p className="text-muted-foreground mb-4">
                Trino catalog and query demonstrations
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 rounded-full bg-purple-600" />
                  <span>List Catalogs</span>
                </div>
              </div>
            </div>
          </Link>
        </div>

        {/* Architecture Diagram */}
        <div className="mt-8">
          <ArchitectureDiagram />
        </div>

        {/* Quick Start */}
        <div className="mt-8 p-6 bg-muted/50 rounded-lg">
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
