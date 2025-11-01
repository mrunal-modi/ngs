'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FileIcon, FolderIcon, Download, RefreshCw, Home, Upload, X } from 'lucide-react';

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
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Function to load objects
  const loadObjects = async (newPrefix: string = prefix) => {
    setLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({
        bucket,
        prefix: newPrefix
      });

      const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
      const response = await fetch(
        `${API_URL}/api/s3/objects?${params}`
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
    const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
    const params = new URLSearchParams({
      bucket,
      key
    });

    const url = `${API_URL}/api/s3/download?${params}`;
    window.open(url, '_blank');
  };

  // Function to handle file upload
  const uploadFile = async (file: File) => {
    setUploading(true);
    setError(null);
    setUploadProgress(`Uploading ${file.name}...`);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
      const formData = new FormData();
      formData.append('file', file);

      const key = prefix + file.name;
      const params = new URLSearchParams({
        bucket,
        key
      });

      const response = await fetch(
        `${API_URL}/api/s3/upload?${params}`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result = await response.json();
      setUploadProgress(`Uploaded ${file.name} successfully!`);

      // Refresh the file list after successful upload
      setTimeout(() => {
        loadObjects();
        setUploadProgress(null);
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload file');
      setUploadProgress(null);
      console.error('Error uploading file:', err);
    } finally {
      setUploading(false);
    }
  };

  // Handle file input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      uploadFile(file);
    }
  };

  // Handle drag events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  // Handle file drop
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      uploadFile(file);
    }
  };

  // Trigger file input click
  const handleUploadClick = () => {
    fileInputRef.current?.click();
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

      {/* Upload Progress */}
      {uploadProgress && (
        <Card className="p-4 mb-4 border-green-500 bg-green-50">
          <p className="text-green-600">{uploadProgress}</p>
        </Card>
      )}

      {/* Upload Dropzone */}
      <Card
        className={`p-6 mb-4 border-2 border-dashed transition-colors ${
          dragActive
            ? 'border-primary bg-primary/5'
            : 'border-muted-foreground/25 hover:border-primary/50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center justify-center gap-3">
          <Upload className={`h-10 w-10 ${dragActive ? 'text-primary' : 'text-muted-foreground'}`} />
          <div className="text-center">
            <p className="font-medium mb-1">
              {dragActive ? 'Drop file here' : 'Upload file to S3'}
            </p>
            <p className="text-sm text-muted-foreground">
              Drag and drop a file here, or click to browse
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleUploadClick}
            disabled={uploading}
          >
            {uploading ? 'Uploading...' : 'Choose File'}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      </Card>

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
