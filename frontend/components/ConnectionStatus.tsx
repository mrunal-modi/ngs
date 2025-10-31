'use client';

import { type HealthResponse } from '@/lib/api';

interface ConnectionStatusProps {
  health: HealthResponse | null;
  error: string | null;
  loading: boolean;
  onRetry: () => void;
}

export default function ConnectionStatus({
  health,
  error,
  loading,
  onRetry,
}: ConnectionStatusProps) {
  if (loading) {
    return (
      <div
        style={{
          padding: '1.5rem',
          background: '#e3f2fd',
          border: '1px solid #2196f3',
          borderRadius: '8px',
        }}
      >
        <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ animation: 'spin 1s linear infinite' }}>⟳</span>
          Connecting to backend...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          padding: '1.5rem',
          background: '#ffebee',
          border: '1px solid #f44336',
          borderRadius: '8px',
        }}
      >
        <p style={{ marginBottom: '1rem', fontWeight: 'bold', color: '#c62828' }}>
          ✗ Connection Failed
        </p>
        <p style={{ marginBottom: '1rem', color: '#666' }}>{error}</p>
        <button
          onClick={onRetry}
          style={{
            padding: '0.5rem 1rem',
            background: '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '1rem',
          }}
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (health?.status === 'healthy') {
    return (
      <div
        style={{
          padding: '1.5rem',
          background: '#e8f5e9',
          border: '1px solid #4caf50',
          borderRadius: '8px',
        }}
      >
        <p style={{ marginBottom: '0.5rem', fontWeight: 'bold', color: '#2e7d32' }}>
          ✓ Connected to Backend
        </p>
        <div style={{ fontSize: '0.9rem', color: '#666' }}>
          <p>Data path: <code>{health.data_path}</code></p>
          <p>
            Status:{' '}
            {health.data_path_exists ? (
              <span style={{ color: '#2e7d32' }}>✓ Accessible</span>
            ) : (
              <span style={{ color: '#f44336' }}>✗ Not accessible</span>
            )}
          </p>
        </div>
      </div>
    );
  }

  return null;
}
