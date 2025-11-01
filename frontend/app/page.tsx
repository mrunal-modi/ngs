'use client';

import { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from "@/components/ui/button";
import UnifiedArchitectureDiagram from '@/components/UnifiedArchitectureDiagram';

export default function HomePage() {
  const [showHelp, setShowHelp] = useState(false);

  return (
    <div className="p-4 h-screen overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-4">
        {/* Header with Help */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Demo Use Cases</h1>
            <p className="text-sm text-muted-foreground">
              Multiprotocol storage demos
            </p>
          </div>

          <div className="flex items-center gap-2">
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

        {/* Unified Architecture Diagram */}
        <div>
          <UnifiedArchitectureDiagram />
        </div>
      </div>
    </div>
  );
}
