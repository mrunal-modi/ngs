'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
} from '@/components/ui/breadcrumb';

interface BreadcrumbsProps {
  customLabels?: Record<string, string>;
  maxItems?: number;
  showOnHome?: boolean;
  className?: string;
}

// Predefined labels for common routes
const BREADCRUMB_LABELS: Record<string, string> = {
  // Main sections
  vastpy: 'VAST API',
  trino: 'Trino SQL',
  s3: 'S3 Browser',
  jupyter: 'Jupyter',
  comparison: 'Comparison',

  // VAST API sub-sections
  views: 'Views',
  'list-views': 'List Views',
  snapshots: 'Snapshots',
  chargeback: 'Chargeback',

  // Trino sub-sections
  catalog: 'Catalog',
  'list-catalogs': 'List Catalogs',

  // S3 sub-sections
  browse: 'Browse',
  upload: 'Upload',
};

function getBreadcrumbLabel(
  segment: string,
  isLast: boolean,
  customLabels?: Record<string, string>
): string {
  // Check custom labels first
  if (customLabels && customLabels[segment]) {
    return customLabels[segment];
  }

  // Check if it's a MongoDB ObjectId (24 hex characters)
  if (/^[a-f0-9]{24}$/i.test(segment)) {
    return 'Details';
  }

  // Check if it's a UUID
  if (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      segment
    )
  ) {
    return 'Details';
  }

  // Check predefined labels
  if (BREADCRUMB_LABELS[segment]) {
    return BREADCRUMB_LABELS[segment];
  }

  // Default: capitalize and replace hyphens/underscores with spaces
  return segment
    .split(/[-_]/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function Breadcrumbs({
  customLabels,
  maxItems = 4,
  showOnHome = false,
  className,
}: BreadcrumbsProps) {
  const pathname = usePathname();

  const breadcrumbItems = useMemo(() => {
    if (!pathname) return [];

    const segments = pathname.split('/').filter(Boolean);

    // Don't show breadcrumbs on home page unless explicitly requested
    if (segments.length === 0 && !showOnHome) {
      return [];
    }

    const items = segments.map((segment, index) => {
      const href = '/' + segments.slice(0, index + 1).join('/');
      const isLast = index === segments.length - 1;
      const label = getBreadcrumbLabel(segment, isLast, customLabels);

      return {
        label,
        href,
        isLast,
      };
    });

    return [{ label: '/', href: '/', isLast: false }, ...items];
  }, [pathname, customLabels, showOnHome]);

  // Don't render if no breadcrumbs
  if (breadcrumbItems.length === 0) {
    return null;
  }

  // Truncation logic
  const shouldTruncate = breadcrumbItems.length > maxItems;
  const visibleItems = shouldTruncate
    ? [
        ...breadcrumbItems.slice(0, 1), // First item (Home)
        ...breadcrumbItems.slice(-(maxItems - 2)), // Last (maxItems - 2) items
      ]
    : breadcrumbItems;

  return (
    <div className={`h-14 border-b border-border bg-background px-4 sm:px-6 flex items-center ${className || ''}`}>
      <Breadcrumb className="hidden sm:flex">
        <BreadcrumbList>
          {visibleItems.map((item, index) => {
            const isLast = item.isLast;
            const showEllipsis =
              shouldTruncate && index === 1 && breadcrumbItems.length > maxItems;

            return (
              <React.Fragment key={item.href}>
                {showEllipsis && (
                  <>
                    <BreadcrumbItem>
                      <BreadcrumbEllipsis />
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                  </>
                )}
                <BreadcrumbItem>
                  {isLast ? (
                    <BreadcrumbPage>{item.label}</BreadcrumbPage>
                  ) : (
                    <BreadcrumbLink asChild>
                      <Link href={item.href}>
                        {item.href === '/' ? <Home size={16} /> : item.label}
                      </Link>
                    </BreadcrumbLink>
                  )}
                </BreadcrumbItem>
                {!isLast && <BreadcrumbSeparator />}
              </React.Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}
