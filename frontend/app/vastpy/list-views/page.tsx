'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronLeft, ChevronRight, Filter, FolderOpen } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

interface VastView {
  id: number;
  name: string;
  path: string;
  size: number;
  protocol: string;
  created: string;
  quota_gb: number;
  policy: string;
}

interface Pagination {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
}

export default function ListViewsPage() {
  const router = useRouter();
  const [views, setViews] = useState<VastView[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    page_size: 20,
    total: 0,
    total_pages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [protocolFilter, setProtocolFilter] = useState('');

  useEffect(() => {
    loadViews();
  }, [pagination.page, searchTerm, protocolFilter]);

  const loadViews = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        page_size: pagination.page_size.toString(),
      });

      if (searchTerm) params.append('search', searchTerm);
      if (protocolFilter) params.append('protocol', protocolFilter);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || ''}/api/vast/views?${params}`
      );

      if (!response.ok) throw new Error('Failed to fetch views');

      const data = await response.json();
      setViews(data.views || []);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load views');
    } finally {
      setLoading(false);
    }
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    if (bytes < 1024 * 1024 * 1024 * 1024)
      return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    return `${(bytes / (1024 * 1024 * 1024 * 1024)).toFixed(2)} TB`;
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPagination((prev) => ({ ...prev, page: 1 })); // Reset to page 1 on search
  };

  const handleProtocolFilter = (protocol: string) => {
    setProtocolFilter(protocol === protocolFilter ? '' : protocol);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const goToPage = (page: number) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  const handleViewClick = (view: VastView) => {
    // Only allow browsing S3-enabled views
    if (view.protocol.includes('S3')) {
      // Extract bucket name from view name (or use a mapping)
      const bucketName = view.name.replace(/-/g, '-'); // Adjust this based on your naming convention
      router.push(`/s3/browse?bucket=${bucketName}`);
    }
  };

  const isS3Enabled = (protocol: string) => {
    return protocol.includes('S3');
  };

  return (
    <div className="p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">VAST Views</h1>
          <p className="text-muted-foreground mt-1">
            Browse and manage storage views from VAST Management System
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or path..."
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          {/* Protocol Filter */}
          <div className="flex gap-2">
            <Button
              variant={protocolFilter === '' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleProtocolFilter('')}
            >
              All
            </Button>
            {['NFS', 'S3', 'SMB', 'NFS+S3'].map((protocol) => (
              <Button
                key={protocol}
                variant={protocolFilter === protocol ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleProtocolFilter(protocol)}
              >
                {protocol}
              </Button>
            ))}
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            <span className="ml-3 text-muted-foreground">Loading views...</span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-destructive/10 border border-destructive text-destructive px-4 py-3 rounded-md">
            <p className="font-semibold">Error loading views</p>
            <p className="text-sm">{error}</p>
            <Button
              onClick={loadViews}
              variant="destructive"
              size="sm"
              className="mt-2"
            >
              Retry
            </Button>
          </div>
        )}

        {/* Table */}
        {!loading && !error && (
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Path</TableHead>
                  <TableHead>Protocol</TableHead>
                  <TableHead className="text-right">Size</TableHead>
                  <TableHead className="text-right">Quota</TableHead>
                  <TableHead>Policy</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {views.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      No results found
                    </TableCell>
                  </TableRow>
                ) : (
                  views.map((view) => (
                    <TableRow
                      key={view.id}
                      className={isS3Enabled(view.protocol) ? 'cursor-pointer hover:bg-muted' : ''}
                      onClick={() => handleViewClick(view)}
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {view.name}
                          {isS3Enabled(view.protocol) && (
                            <FolderOpen className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-sm text-muted-foreground">
                        {view.path}
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                          {view.protocol}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        {formatSize(view.size)}
                      </TableCell>
                      <TableCell className="text-right">
                        {view.quota_gb} GB
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {view.policy}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {view.created}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex items-center justify-between px-4 py-3 border-t">
              <div className="text-sm text-muted-foreground">
                Showing {views.length === 0 ? 0 : (pagination.page - 1) * pagination.page_size + 1} to{' '}
                {Math.min(pagination.page * pagination.page_size, pagination.total)} of{' '}
                {pagination.total} views
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(pagination.page - 1)}
                  disabled={pagination.page === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: Math.min(5, pagination.total_pages) }, (_, i) => {
                    let pageNum;
                    if (pagination.total_pages <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.page >= pagination.total_pages - 2) {
                      pageNum = pagination.total_pages - 4 + i;
                    } else {
                      pageNum = pagination.page - 2 + i;
                    }

                    return (
                      <Button
                        key={pageNum}
                        variant={pagination.page === pageNum ? 'default' : 'outline'}
                        size="sm"
                        className="w-9 h-9 p-0"
                        onClick={() => goToPage(pageNum)}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(pagination.page + 1)}
                  disabled={pagination.page === pagination.total_pages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
