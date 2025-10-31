'use client';

import { useState, useEffect } from 'react';
import { api, type FileInfo, type DirectoryListing } from '@/lib/api';

export default function FileExplorer() {
  const [currentPath, setCurrentPath] = useState('/');
  const [listing, setListing] = useState<DirectoryListing | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchPattern, setSearchPattern] = useState('');
  const [searchExtension, setSearchExtension] = useState('');
  const [searchResults, setSearchResults] = useState<any>(null);

  useEffect(() => {
    loadDirectory(currentPath);
  }, [currentPath]);

  const loadDirectory = async (path: string) => {
    setLoading(true);
    setError(null);
    setSearchResults(null);
    try {
      const data = await api.listFiles(path);
      setListing(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load directory');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchPattern.trim()) return;

    setLoading(true);
    setError(null);
    try {
      const results = await api.searchFiles(
        searchPattern,
        searchExtension || undefined
      );
      setSearchResults(results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  };

  const navigateUp = () => {
    const parts = currentPath.split('/').filter(Boolean);
    parts.pop();
    setCurrentPath('/' + parts.join('/'));
  };

  const navigateToDir = (file: FileInfo) => {
    if (file.is_dir) {
      setCurrentPath('/' + file.path);
    }
  };

  return (
    <div style={{ background: 'white', borderRadius: '8px', padding: '1.5rem', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
      <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>File Explorer</h2>

      {/* Search Bar */}
      <form onSubmit={handleSearch} style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
        <input
          type="text"
          placeholder="Search files..."
          value={searchPattern}
          onChange={(e) => setSearchPattern(e.target.value)}
          style={{
            flex: 1,
            padding: '0.5rem',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '1rem',
          }}
        />
        <input
          type="text"
          placeholder="Extension (e.g., .bam)"
          value={searchExtension}
          onChange={(e) => setSearchExtension(e.target.value)}
          style={{
            width: '150px',
            padding: '0.5rem',
            border: '1px solid #ddd',
            borderRadius: '4px',
            fontSize: '1rem',
          }}
        />
        <button
          type="submit"
          style={{
            padding: '0.5rem 1.5rem',
            background: '#2196f3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1rem',
          }}
        >
          Search
        </button>
        {searchResults && (
          <button
            type="button"
            onClick={() => {
              setSearchResults(null);
              setSearchPattern('');
              setSearchExtension('');
            }}
            style={{
              padding: '0.5rem 1rem',
              background: '#666',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '1rem',
            }}
          >
            Clear
          </button>
        )}
      </form>

      {/* Breadcrumb Navigation */}
      {!searchResults && (
        <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={navigateUp}
            disabled={currentPath === '/'}
            style={{
              padding: '0.25rem 0.75rem',
              background: currentPath === '/' ? '#ccc' : '#666',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: currentPath === '/' ? 'not-allowed' : 'pointer',
              fontSize: '0.9rem',
            }}
          >
            ↑ Up
          </button>
          <span style={{ color: '#666' }}>Path:</span>
          <code style={{ background: '#f5f5f5', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
            {currentPath || '/'}
          </code>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <p style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>
          Loading...
        </p>
      )}

      {/* Error State */}
      {error && (
        <div
          style={{
            padding: '1rem',
            background: '#ffebee',
            border: '1px solid #f44336',
            borderRadius: '4px',
            color: '#c62828',
          }}
        >
          {error}
        </div>
      )}

      {/* Search Results */}
      {searchResults && !loading && (
        <div>
          <h3 style={{ marginBottom: '1rem' }}>
            Search Results ({searchResults.count} files)
            {searchResults.limited && <span style={{ color: '#ff9800' }}> - Limited to 100</span>}
          </h3>
          <FileList files={searchResults.results} onNavigate={navigateToDir} formatFileSize={formatFileSize} />
        </div>
      )}

      {/* Directory Listing */}
      {!searchResults && listing && !loading && (
        <div>
          <p style={{ marginBottom: '1rem', color: '#666' }}>
            {listing.total_count} items
          </p>
          <FileList files={listing.files} onNavigate={navigateToDir} formatFileSize={formatFileSize} />
        </div>
      )}
    </div>
  );
}

function FileList({
  files,
  onNavigate,
  formatFileSize,
}: {
  files: FileInfo[];
  onNavigate: (file: FileInfo) => void;
  formatFileSize: (bytes: number) => string;
}) {
  if (files.length === 0) {
    return <p style={{ padding: '2rem', textAlign: 'center', color: '#999' }}>No files found</p>;
  }

  return (
    <div style={{ border: '1px solid #ddd', borderRadius: '4px', overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
            <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Name</th>
            <th style={{ padding: '0.75rem', textAlign: 'left', fontWeight: '600' }}>Type</th>
            <th style={{ padding: '0.75rem', textAlign: 'right', fontWeight: '600' }}>Size</th>
          </tr>
        </thead>
        <tbody>
          {files.map((file, index) => (
            <tr
              key={file.path}
              onClick={() => onNavigate(file)}
              style={{
                borderBottom: index < files.length - 1 ? '1px solid #eee' : 'none',
                cursor: file.is_dir ? 'pointer' : 'default',
                background: 'white',
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => {
                if (file.is_dir) e.currentTarget.style.background = '#f5f5f5';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'white';
              }}
            >
              <td style={{ padding: '0.75rem' }}>
                <span style={{ marginRight: '0.5rem' }}>
                  {file.is_dir ? '📁' : '📄'}
                </span>
                {file.name}
              </td>
              <td style={{ padding: '0.75rem', color: '#666', fontSize: '0.9rem' }}>
                {file.is_dir ? 'Directory' : 'File'}
              </td>
              <td style={{ padding: '0.75rem', textAlign: 'right', color: '#666', fontSize: '0.9rem' }}>
                {file.is_dir ? '-' : formatFileSize(file.size)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
