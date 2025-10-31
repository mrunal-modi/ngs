/**
 * API client for VAST Demo Stack backend
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface FileInfo {
  name: string;
  path: string;
  size: number;
  is_dir: boolean;
}

export interface DirectoryListing {
  path: string;
  files: FileInfo[];
  total_count: number;
}

export interface BAMStats {
  file_path: string;
  total_reads: number;
  mapped_reads: number;
  unmapped_reads: number;
  chromosomes: string[];
}

export interface HealthResponse {
  status: string;
  data_path_exists: boolean;
  data_path: string;
}

class APIClient {
  private baseURL: string;

  constructor(baseURL: string = API_URL) {
    this.baseURL = baseURL;
  }

  private async fetch<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`);
    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Unknown error' }));
      throw new Error(error.detail || `HTTP ${response.status}`);
    }
    return response.json();
  }

  async healthCheck(): Promise<HealthResponse> {
    return this.fetch<HealthResponse>('/');
  }

  async listFiles(path: string = '/'): Promise<DirectoryListing> {
    const encodedPath = encodeURIComponent(path);
    return this.fetch<DirectoryListing>(`/api/files?path=${encodedPath}`);
  }

  async searchFiles(pattern: string, extension?: string): Promise<{
    pattern: string;
    extension: string | null;
    results: FileInfo[];
    count: number;
    limited: boolean;
  }> {
    const params = new URLSearchParams({ pattern });
    if (extension) params.append('extension', extension);
    return this.fetch(`/api/files/search?${params}`);
  }

  async getBAMStats(filePath: string): Promise<BAMStats> {
    const encoded = encodeURIComponent(filePath);
    return this.fetch<BAMStats>(`/api/bam/stats?file_path=${encoded}`);
  }

  async getBAMCoverage(
    filePath: string,
    chromosome: string,
    start: number,
    end: number
  ): Promise<{
    file_path: string;
    chromosome: string;
    start: number;
    end: number;
    coverage: Array<{ position: number; depth: number }>;
  }> {
    const params = new URLSearchParams({
      file_path: filePath,
      chromosome,
      start: start.toString(),
      end: end.toString(),
    });
    return this.fetch(`/api/bam/coverage?${params}`);
  }
}

export const api = new APIClient();
