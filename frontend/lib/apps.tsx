/**
 * App definitions for VAST Demo Stack
 */
import { Database, Server, FileText, BarChart3, FolderOpen, Camera, DollarSign } from 'lucide-react';
import type { ReactElement } from 'react';

export interface AppDefinition {
  id: string;
  title: string;
  description: string;
  icon: ReactElement;
  path: string;
  color: string;
  children?: AppDefinition[];
  showInSidebar?: boolean;
}

// Define all apps for the VAST Demo Stack
export const vastApps: AppDefinition[] = [
  {
    id: 'home',
    title: 'Home',
    description: 'Dashboard and overview',
    icon: <BarChart3 size={18} />,
    path: '/',
    color: '#3b82f6',
    showInSidebar: true,
  },
  {
    id: 'vastpy',
    title: 'VASTPY',
    description: 'VAST Storage Management API demos',
    icon: <Database size={18} />,
    path: '/vastpy',
    color: '#10b981',
    showInSidebar: true,
    children: [
      {
        id: 'vastpy-list-views',
        title: 'Views',
        description: 'Browse all storage views',
        icon: <FileText size={18} />,
        path: '/vastpy/list-views',
        color: '#10b981',
      },
      {
        id: 'vastpy-snapshots',
        title: 'Snapshots',
        description: 'Browse storage snapshots',
        icon: <Camera size={18} />,
        path: '/vastpy/snapshots',
        color: '#10b981',
      },
      {
        id: 'vastpy-chargeback',
        title: 'Chargeback',
        description: 'View quotas and usage for chargeback',
        icon: <DollarSign size={18} />,
        path: '/vastpy/chargeback',
        color: '#10b981',
      },
    ],
  },
  {
    id: 'trino',
    title: 'Trino-VASTDB',
    description: 'Trino catalog and query demos',
    icon: <Server size={18} />,
    path: '/trino',
    color: '#8b5cf6',
    showInSidebar: true,
    children: [
      {
        id: 'trino-list-catalogs',
        title: 'List Catalogs',
        description: 'Browse Trino catalogs and schemas',
        icon: <Database size={18} />,
        path: '/trino/list-catalogs',
        color: '#8b5cf6',
      },
    ],
  },
  {
    id: 's3',
    title: 'S3 Browser',
    description: 'Browse and download files from VAST S3',
    icon: <FolderOpen size={18} />,
    path: '/s3/browse',
    color: '#f97316',
    showInSidebar: true,
  },
];

export function getSidebarApps(): AppDefinition[] {
  return vastApps.filter(app => app.showInSidebar);
}

export function getAppById(id: string): AppDefinition | undefined {
  // Search in top-level apps
  const topLevel = vastApps.find(app => app.id === id);
  if (topLevel) return topLevel;

  // Search in children
  for (const app of vastApps) {
    if (app.children) {
      const child = app.children.find(c => c.id === id);
      if (child) return child;
    }
  }

  return undefined;
}
