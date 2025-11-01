'use client';

import { useState, useEffect } from 'react';
import { Wifi, WifiOff, HelpCircle, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from "@/components/ui/button";
import ArchitectureDiagram from '@/components/ArchitectureDiagram';
import ThreeMethodsDiagram from '@/components/ThreeMethodsDiagram';

export default function HomePage() {
  const [health, setHealth] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    checkHealth();
  }, []);

  const checkHealth = async () => {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || ''}/`);
      const data = await response.json();
      setHealth(data);
    } catch (error) {
      console.error('Health check failed:', error);
      setHealth(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 h-screen overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Header with Connection Status and Help */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">VAST Demo Stack</h1>
            <p className="text-sm text-muted-foreground">
              Multiprotocol storage demos
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Connection Status */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-card border border-border rounded-md">
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
              ) : health?.status === 'healthy' ? (
                <Wifi className="text-green-600" size={16} />
              ) : (
                <WifiOff className="text-red-600" size={16} />
              )}
              <span className="text-xs font-medium">
                {loading ? 'Connecting...' : health?.status === 'healthy' ? 'Connected' : 'Offline'}
              </span>
            </div>

            {/* Help Toggle */}
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-2 gap-1"
              onClick={() => setShowHelp(!showHelp)}
            >
              <HelpCircle className="h-4 w-4" />
              {showHelp ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </Button>
          </div>
        </div>

        {/* Quick Start Help (Collapsible) */}
        {showHelp && (
          <div className="p-3 bg-muted/50 border border-border rounded-lg">
            <h4 className="font-semibold text-sm mb-2">Quick Start</h4>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>✅ <strong>Frontend</strong>: Web UI with sidebar navigation</p>
              <p>✅ <strong>Jupyter</strong>: Examples in <code className="bg-muted px-1 py-0.5 rounded text-[10px]">jupyter-notebooks/VAST_Demo_Examples.ipynb</code></p>
              <p>🔧 <strong>Config</strong>: Set credentials in backend .env</p>
              <p>📖 <strong>Docs</strong>: Click sidebar items to explore demos</p>
            </div>
          </div>
        )}

        {/* Three Methods Diagram */}
        <div>
          <ThreeMethodsDiagram />
        </div>

        {/* Architecture Diagram */}
        <div>
          <ArchitectureDiagram />
        </div>

        {/* Multiprotocol Benefits */}
        <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950 border border-border rounded-lg">
          <h3 className="text-sm font-semibold mb-2">Multiprotocol Benefits</h3>
          <div className="grid md:grid-cols-2 gap-3">
            <div className="flex items-start gap-2">
              <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={16} />
              <div>
                <p className="text-xs font-medium">Jupyter writes via NFS</p>
                <p className="text-[10px] text-muted-foreground">High-performance direct writes</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={16} />
              <div>
                <p className="text-xs font-medium">Frontend reads via S3</p>
                <p className="text-[10px] text-muted-foreground">Standard API, works anywhere</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
