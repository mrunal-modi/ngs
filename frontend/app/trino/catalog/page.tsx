'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, RefreshCw, AlertCircle, ChevronRight } from 'lucide-react';

interface TrinoCatalog {
  catalog_name: string;
}

interface TrinoSchema {
  schema_name: string;
}

export default function TrinoCatalogPage() {
  const [catalogs, setCatalogs] = useState<TrinoCatalog[]>([]);
  const [selectedCatalog, setSelectedCatalog] = useState<string | null>(null);
  const [schemas, setSchemas] = useState<TrinoSchema[]>([]);
  const [loading, setLoading] = useState(false);
  const [schemasLoading, setSchemasLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  const fetchCatalogs = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/api/trino/catalogs`);
      const data = await response.json();

      if (data.error) {
        setError(data.message);
        setCatalogs([]);
      } else {
        setCatalogs(data.catalogs || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch catalogs');
    } finally {
      setLoading(false);
    }
  };

  const fetchSchemas = async (catalogName: string) => {
    setSchemasLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/trino/schemas?catalog=${catalogName}`);
      const data = await response.json();
      setSchemas(data.schemas || []);
      setSelectedCatalog(catalogName);
    } catch (err) {
      console.error('Failed to fetch schemas:', err);
      setSchemas([]);
    } finally {
      setSchemasLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalogs();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Trino-VASTDB - Catalogs</h1>
          <p className="text-muted-foreground mt-2">
            Browse Trino catalogs and schemas using VASTDB connector
          </p>
        </div>
        <Button onClick={fetchCatalogs} disabled={loading}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Configuration Required
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">{error}</p>
            <div className="bg-muted p-4 rounded-md text-sm font-mono">
              <p># Set these environment variables in the backend container:</p>
              <p>TRINO_HOST=your-trino-host</p>
              <p>TRINO_PORT=8080</p>
              <p>TRINO_USER=admin</p>
            </div>
          </CardContent>
        </Card>
      )}

      {loading && !error && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Loading catalogs...</span>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Catalogs List */}
        <Card>
          <CardHeader>
            <CardTitle>Catalogs</CardTitle>
            <CardDescription>Click a catalog to view its schemas</CardDescription>
          </CardHeader>
          <CardContent>
            {catalogs.length === 0 && !loading && !error ? (
              <div className="text-center py-4 text-muted-foreground">No catalogs found</div>
            ) : (
              <div className="space-y-2">
                {catalogs.map((catalog) => (
                  <button
                    key={catalog.catalog_name}
                    onClick={() => fetchSchemas(catalog.catalog_name)}
                    className={`w-full text-left px-4 py-3 rounded-md border transition-colors flex items-center justify-between ${
                      selectedCatalog === catalog.catalog_name
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'hover:bg-accent hover:border-accent-foreground/20'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Table className="h-4 w-4" />
                      <span className="font-medium">{catalog.catalog_name}</span>
                    </div>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Schemas List */}
        <Card>
          <CardHeader>
            <CardTitle>Schemas</CardTitle>
            <CardDescription>
              {selectedCatalog ? `Schemas in ${selectedCatalog}` : 'Select a catalog to view schemas'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {schemasLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : schemas.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {selectedCatalog ? 'No schemas found' : 'Select a catalog'}
              </div>
            ) : (
              <div className="space-y-2">
                {schemas.map((schema) => (
                  <div
                    key={schema.schema_name}
                    className="px-4 py-3 rounded-md border bg-card hover:bg-accent transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Table className="h-4 w-4 text-muted-foreground" />
                      <span className="font-mono text-sm">{schema.schema_name}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {!loading && !error && catalogs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-muted-foreground">
                  Total catalogs: <span className="font-bold text-foreground">{catalogs.length}</span>
                </p>
              </div>
              {selectedCatalog && (
                <div>
                  <p className="text-sm text-muted-foreground">
                    Schemas in {selectedCatalog}:{' '}
                    <span className="font-bold text-foreground">{schemas.length}</span>
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
