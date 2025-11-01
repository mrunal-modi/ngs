/**
 * App definitions for VAST Demo Stack
 */
import { Database, Server, FileText, BarChart3, FolderOpen, Camera, DollarSign, Code, BookOpen } from 'lucide-react';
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
  openInNewTab?: boolean;  // If true, open directly in new tab instead of navigating
  externalUrl?: string;     // External URL to open when openInNewTab is true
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
    id: 'vast-rest-example',
    title: 'VAST REST API',
    description: 'Interactive REST API automation example',
    icon: <FileText size={18} />,
    path: '/vast-rest-example',
    color: '#6366f1',
    showInSidebar: true,
  },
  {
    id: 'jupyter-vastpy',
    title: 'Python SDK',
    description: 'VASTPy SDK automation examples',
    icon: <Code size={18} />,
    path: '/jupyter-vastpy',
    color: '#a855f7',
    showInSidebar: true,
    openInNewTab: true,
    externalUrl: '/jupyter/tree/work/vastpy-examples',
  },
  {
    id: 'jupyter-trino',
    title: 'Trino SQL',
    description: 'SQL query examples with VASTDB',
    icon: <Database size={18} />,
    path: '/jupyter-trino',
    color: '#06b6d4',
    showInSidebar: true,
    openInNewTab: true,
    externalUrl: '/jupyter/tree/work/trino-examples',
  },
  {
    id: 's3-browser',
    title: 'S3 Browser',
    description: 'Browse VAST S3 buckets',
    icon: <FolderOpen size={18} />,
    path: '/s3-browser',
    color: '#10b981',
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
