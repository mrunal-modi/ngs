'use client';

import { useState, useEffect } from 'react';

interface Catalog {
  name: string;
  type: string;
  schemas: string[];
}

export default function ListCatalogsPage() {
  const [catalogs, setCatalogs] = useState<Catalog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedCatalog, setExpandedCatalog] = useState<string | null>(null);

  useEffect(() => {
    loadCatalogs();
  }, []);

  const loadCatalogs = async () => {
    setLoading(true);
    setError(null);
    try {
      // Call backend API to get Trino catalogs
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/trino/catalogs`);
      if (!response.ok) throw new Error('Failed to fetch catalogs');
      const data = await response.json();
      setCatalogs(data.catalogs || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load catalogs');
    } finally {
      setLoading(false);
    }
  };

  const toggleCatalog = (catalogName: string) => {
    setExpandedCatalog(expandedCatalog === catalogName ? null : catalogName);
  };

  return (
    <div className="p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Trino - List Catalogs</h1>
        <p className="text-muted-foreground mb-6">
          Browse Trino catalogs and schemas connected to VASTDB
        </p>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-3 text-muted-foreground">Loading catalogs...</span>
          </div>
        )}

        {error && (
          <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-md">
            <p className="font-semibold">Error loading catalogs</p>
            <p className="text-sm">{error}</p>
            <button
              onClick={loadCatalogs}
              className="mt-2 px-4 py-2 bg-destructive text-destructive-foreground rounded-md text-sm hover:bg-destructive/90"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && (
          <div className="space-y-4">
            {catalogs.length === 0 ? (
              <div className="bg-card border border-border rounded-lg p-8 text-center text-muted-foreground">
                No catalogs found
              </div>
            ) : (
              catalogs.map((catalog) => (
                <div key={catalog.name} className="bg-card border border-border rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleCatalog(catalog.name)}
                    className="w-full px-6 py-4 flex items-center justify-between hover:bg-muted/50 transition-colors text-left"
                  >
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{catalog.name}</h3>
                      <p className="text-sm text-muted-foreground mt-1">
                        Type: <span className="font-mono">{catalog.type}</span>
                        {' • '}
                        {catalog.schemas.length} schema{catalog.schemas.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <svg
                      className={`w-5 h-5 text-muted-foreground transition-transform ${
                        expandedCatalog === catalog.name ? 'rotate-180' : ''
                      }`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {expandedCatalog === catalog.name && (
                    <div className="border-t border-border bg-muted/30">
                      <div className="px-6 py-4">
                        <h4 className="text-sm font-semibold text-foreground mb-3">Schemas:</h4>
                        <ul className="space-y-2">
                          {catalog.schemas.map((schema) => (
                            <li
                              key={schema}
                              className="flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
                                />
                              </svg>
                              <code className="font-mono">{schema}</code>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}

            {catalogs.length > 0 && (
              <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  Total: {catalogs.length} catalog{catalogs.length !== 1 ? 's' : ''}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
