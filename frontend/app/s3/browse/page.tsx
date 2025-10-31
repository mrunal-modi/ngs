'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FileIcon, FolderIcon, Download, RefreshCw, Home } from 'lucide-react';

interface S3Object {
  key: string;
  size: number;
  last_modified: string;
}

interface S3ListResponse {
  bucket: string;
  prefix: string;
  total: number;
  objects: S3Object[];
}

export default function S3BrowsePage() {
  const [bucket, setBucket] = useState('mmodi-jupyter-notebooks');
  const [prefix, setPrefix] = useState('');
  const [objects, setObjects] = useState<S3Object[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Function to load objects
  const loadObjects = async (newPrefix: string = prefix) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        bucket,
        prefix: newPrefix
      });

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/s3/objects?${params}`
      );

      if (!response.ok) {
        throw new Error(`Failed to list objects: ${response.statusText}`);
      }

      const data: S3ListResponse = await response.json();
      setObjects(data.objects);
      setPrefix(newPrefix);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load objects');
      console.error('Error loading objects:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load objects on mount
  useEffect(() => {
    loadObjects();
  }, []);

  // Function to navigate to folder
  const navigateToFolder = (key: string) => {
    loadObjects(key);
  };

  // Function to go up one level
  const navigateUp = () => {
    if (!prefix) return;

    const parts = prefix.split('/').filter(p => p);
    parts.pop(); // Remove last part
    const newPrefix = parts.length > 0 ? parts.join('/') + '/' : '';
    loadObjects(newPrefix);
  };

  // Function to go to root
  const navigateToRoot = () => {
    loadObjects('');
  };

  // Function to download file
  const downloadFile = (key: string) => {
    const params = new URLSearchParams({
      bucket,
      key
    });

    const url = `${process.env.NEXT_PUBLIC_API_URL}/api/s3/download?${params}`;
    window.open(url, '_blank');
  };

  // Function to format file size
  const formatSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  // Function to format date
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  // Group objects into folders and files
  const groupedObjects = () => {
    const folders = new Set<string>();
    const files: S3Object[] = [];

    objects.forEach(obj => {
      const relativePath = obj.key.substring(prefix.length);
      const parts = relativePath.split('/');

      if (parts.length > 1 && parts[0]) {
        // This is in a subfolder
        folders.add(parts[0] + '/');
      } else if (parts[0]) {
        // This is a file in current directory
        files.push(obj);
      }
    });

    return { folders: Array.from(folders), files };
  };

  const { folders, files } = groupedObjects();

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">S3 Browser</h1>
        <p className="text-muted-foreground">
          Browse and download files from VAST S3 storage
        </p>
      </div>

      {/* Current Path */}
      <Card className="p-4 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 flex-1 min-w-0">
            <span className="text-sm font-medium">Bucket:</span>
            <code className="text-sm bg-muted px-2 py-1 rounded">{bucket}</code>
            {prefix && (
              <>
                <span className="text-muted-foreground">/</span>
                <code className="text-sm bg-muted px-2 py-1 rounded truncate">
                  {prefix}
                </code>
              </>
            )}
          </div>

          <div className="flex gap-2 ml-4">
            {prefix && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={navigateToRoot}
                  disabled={loading}
                >
                  <Home className="h-4 w-4 mr-1" />
                  Root
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={navigateUp}
                  disabled={loading}
                >
                  Up
                </Button>
              </>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadObjects()}
              disabled={loading}
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </Card>

      {/* Error Message */}
      {error && (
        <Card className="p-4 mb-4 border-red-500 bg-red-50">
          <p className="text-red-600">{error}</p>
        </Card>
      )}

      {/* Content */}
      <Card className="p-6">
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading...</p>
          </div>
        ) : (
          <div className="space-y-2">
            {/* Folders */}
            {folders.map((folder) => (
              <div
                key={folder}
                className="flex items-center justify-between p-3 hover:bg-muted rounded-lg cursor-pointer transition-colors"
                onClick={() => navigateToFolder(prefix + folder)}
              >
                <div className="flex items-center gap-3">
                  <FolderIcon className="h-5 w-5 text-blue-500" />
                  <span className="font-medium">{folder}</span>
                </div>
                <span className="text-sm text-muted-foreground">Folder</span>
              </div>
            ))}

            {/* Files */}
            {files.map((file) => {
              const fileName = file.key.split('/').pop() || file.key;
              return (
                <div
                  key={file.key}
                  className="flex items-center justify-between p-3 hover:bg-muted rounded-lg transition-colors"
                >
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <FileIcon className="h-5 w-5 text-gray-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{fileName}</div>
                      <div className="text-sm text-muted-foreground">
                        {formatSize(file.size)} • {formatDate(file.last_modified)}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadFile(file.key)}
                    className="ml-4 flex-shrink-0"
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Download
                  </Button>
                </div>
              );
            })}

            {/* Empty State */}
            {folders.length === 0 && files.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>No files or folders found</p>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Stats */}
      {!loading && (folders.length > 0 || files.length > 0) && (
        <div className="mt-4 text-sm text-muted-foreground text-center">
          {folders.length} folder{folders.length !== 1 ? 's' : ''} • {files.length} file{files.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}
