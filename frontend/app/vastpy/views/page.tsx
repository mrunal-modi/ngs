'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Database, RefreshCw, AlertCircle, Plus } from 'lucide-react';

interface VASTView {
  id: number;
  name: string;
  path: string;
  policy: string | null;
  protocols: string[];
}

export default function VASTViewsPage() {
  const [views, setViews] = useState<VASTView[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Form state
  const [newViewName, setNewViewName] = useState('');
  const [newViewPath, setNewViewPath] = useState('');
  const [newViewProtocols, setNewViewProtocols] = useState<string[]>(['NFS']);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

  const fetchViews = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/api/vastpy/views`);
      const data = await response.json();

      if (data.error) {
        setError(data.message);
        setViews([]);
      } else {
        setViews(data.views || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch views');
    } finally {
      setLoading(false);
    }
  };

  const createView = async () => {
    if (!newViewName || !newViewPath) {
      setCreateError('Name and path are required');
      return;
    }

    setCreating(true);
    setCreateError(null);
    try {
      const response = await fetch(`${API_URL}/api/vastpy/views`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: newViewName,
          path: newViewPath,
          protocols: newViewProtocols,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to create view');
      }

      // Success! Reset form and refresh
      setNewViewName('');
      setNewViewPath('');
      setNewViewProtocols(['NFS']);
      setShowCreateForm(false);
      fetchViews();
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : 'Failed to create view');
    } finally {
      setCreating(false);
    }
  };

  const toggleProtocol = (protocol: string) => {
    setNewViewProtocols((prev) =>
      prev.includes(protocol)
        ? prev.filter((p) => p !== protocol)
        : [...prev, protocol]
    );
  };

  useEffect(() => {
    fetchViews();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">VASTPY - List Views</h1>
          <p className="text-muted-foreground mt-2">
            Browse and manage storage views using the VAST Python SDK
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => setShowCreateForm(!showCreateForm)} variant="default">
            <Plus className="mr-2 h-4 w-4" />
            Create View
          </Button>
          <Button onClick={fetchViews} disabled={loading} variant="outline">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {showCreateForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New View</CardTitle>
            <CardDescription>Create a new storage view on VAST</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label htmlFor="viewName" className="text-sm font-medium">
                  View Name *
                </label>
                <input
                  id="viewName"
                  type="text"
                  value={newViewName}
                  onChange={(e) => setNewViewName(e.target.value)}
                  placeholder="my-view"
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label htmlFor="viewPath" className="text-sm font-medium">
                  Path *
                </label>
                <input
                  id="viewPath"
                  type="text"
                  value={newViewPath}
                  onChange={(e) => setNewViewPath(e.target.value)}
                  placeholder="/my-data"
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="text-sm font-medium">Protocols</label>
                <div className="mt-2 flex gap-2">
                  {['NFS', 'SMB', 'S3'].map((protocol) => (
                    <button
                      key={protocol}
                      onClick={() => toggleProtocol(protocol)}
                      className={`rounded-md px-3 py-1 text-sm font-medium transition-colors ${
                        newViewProtocols.includes(protocol)
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      {protocol}
                    </button>
                  ))}
                </div>
              </div>

              {createError && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                  {createError}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Button onClick={createView} disabled={creating}>
                  {creating ? 'Creating...' : 'Create View'}
                </Button>
                <Button onClick={() => setShowCreateForm(false)} variant="outline">
                  Cancel
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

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
              <p># Configure VAST credentials in backend/secrets.yaml:</p>
              <p>vast_password: "your-password"</p>
              <p>s3_access_key: "your-access-key"</p>
              <p>s3_secret_key: "your-secret-key"</p>
            </div>
          </CardContent>
        </Card>
      )}

      {loading && !error && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-center py-8">
              <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-muted-foreground">Loading views...</span>
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && !error && views.length === 0 && (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8 text-muted-foreground">
              No views found
            </div>
          </CardContent>
        </Card>
      )}

      {!loading && !error && views.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {views.map((view) => (
            <Card key={view.id} className="hover:border-primary transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5 text-primary" />
                  {view.name || 'Unnamed View'}
                </CardTitle>
                <CardDescription>ID: {view.id}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Path:</span>
                    <p className="text-muted-foreground font-mono">{view.path}</p>
                  </div>
                  {view.policy && (
                    <div>
                      <span className="font-medium">Policy:</span>
                      <p className="text-muted-foreground">{view.policy}</p>
                    </div>
                  )}
                  {view.protocols && view.protocols.length > 0 && (
                    <div>
                      <span className="font-medium">Protocols:</span>
                      <div className="flex gap-1 mt-1">
                        {view.protocols.map((protocol) => (
                          <span
                            key={protocol}
                            className="inline-flex items-center rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary"
                          >
                            {protocol.toUpperCase()}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && !error && views.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Total views: <span className="font-bold text-foreground">{views.length}</span>
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
