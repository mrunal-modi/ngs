'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ChevronLeft, ChevronRight, ChevronRight as ArrowForward } from 'lucide-react';
import { getSidebarApps, type AppDefinition } from '@/lib/apps';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  isMobile: boolean;
}

export default function Sidebar({ isOpen, toggleSidebar, closeSidebar, isMobile }: SidebarProps) {
  const pathname = usePathname();
  const [sideMenuState, setSideMenuState] = useState<{
    app: AppDefinition | null;
    anchorEl: HTMLElement | null;
    open: boolean;
  }>({
    app: null,
    anchorEl: null,
    open: false,
  });
  const sideMenuTimeoutRef = useRef<NodeJS.Timeout>();

  const sidebarApps = getSidebarApps();

  const handleSideMenuOpen = (event: React.MouseEvent<HTMLElement>, app: AppDefinition) => {
    if (!app.children || app.children.length === 0) return;

    if (sideMenuTimeoutRef.current) {
      clearTimeout(sideMenuTimeoutRef.current);
    }

    setSideMenuState({
      app,
      anchorEl: event.currentTarget,
      open: true,
    });
  };

  const handleSideMenuClose = () => {
    sideMenuTimeoutRef.current = setTimeout(() => {
      setSideMenuState({ app: null, anchorEl: null, open: false });
    }, 200);
  };

  const renderAppItems = (apps: AppDefinition[]) => {
    return apps.map((app) => {
      const hasChildren = app.children && app.children.length > 0;
      const isActive = pathname.startsWith(app.path);
      const hasActiveChild = hasChildren && app.children!.some((child) => pathname.startsWith(child.path));

      // Handle click for apps that should open in new tab
      const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (app.openInNewTab && app.externalUrl) {
          e.preventDefault();
          window.open(app.externalUrl, '_blank');
          if (isMobile) {
            closeSidebar();
          }
        } else if (isMobile) {
          closeSidebar();
        }
      };

      return (
        <li key={app.id} className="list-none p-0">
          <Link
            href={app.path}
            onMouseEnter={(e) => handleSideMenuOpen(e, app)}
            onMouseLeave={handleSideMenuClose}
            onClick={handleClick}
            className={cn(
              'flex items-center px-4 py-2 min-h-10 transition-colors duration-200 relative',
              'text-foreground no-underline hover:bg-accent',
              (isActive || hasActiveChild) &&
                "before:content-[''] before:absolute before:left-0 before:w-[3px] before:h-[60%] before:bg-primary before:rounded-r",
              isOpen ? 'justify-start' : 'justify-center'
            )}
          >
            <span
              className={cn(
                'flex items-center justify-center transition-colors',
                isActive || hasActiveChild ? 'text-primary' : 'text-foreground'
              )}
            >
              {React.cloneElement(app.icon, { size: 18 })}
            </span>
            {isOpen && (
              <>
                <span className="text-[13px] font-medium ml-2">{app.title}</span>
                {hasChildren && <ArrowForward size={10} className="ml-auto" />}
              </>
            )}
          </Link>
        </li>
      );
    });
  };

  // Calculate side menu position
  const getSideMenuStyle = () => {
    if (!sideMenuState.anchorEl) return {};

    const rect = sideMenuState.anchorEl.getBoundingClientRect();
    return {
      position: 'fixed' as const,
      top: rect.top,
      left: isOpen ? 220 : 48,
      zIndex: 1300,
    };
  };

  return (
    <>
      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full transition-all duration-200 ease-in-out',
          'bg-sidebar border-r border-border flex flex-col',
          'z-[1200]',
          isOpen ? 'w-[220px]' : 'w-12',
          isMobile && !isOpen && 'hidden'
        )}
      >
        {/* Logo Section */}
        <div className="flex items-center justify-between p-2 h-14 border-b border-border">
          {isOpen && (
            <Link href="/" className="flex items-center gap-2 px-2">
              <img
                src="/128px-VAST_Data_logo.svg.png"
                alt="VAST Logo"
                className="h-8 w-auto"
              />
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="ml-auto h-8 w-8"
          >
            {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
          </Button>
        </div>

        {/* Navigation Section */}
        <nav className="flex-1 overflow-y-auto py-2">
          <ul className="space-y-1 m-0 p-0">{renderAppItems(sidebarApps)}</ul>
        </nav>

        <Separator />

        {/* Footer Section */}
        <div className="p-2">
          {isOpen && (
            <div className="px-2 py-1 text-xs text-muted-foreground">
              VAST Demo Stack
            </div>
          )}
        </div>
      </aside>

      {/* Side Menu (Flyout for children) */}
      {sideMenuState.open && sideMenuState.app && sideMenuState.app.children && (
        <div
          style={getSideMenuStyle()}
          onMouseEnter={() => {
            if (sideMenuTimeoutRef.current) {
              clearTimeout(sideMenuTimeoutRef.current);
            }
          }}
          onMouseLeave={handleSideMenuClose}
          className="bg-card border border-border rounded-md shadow-lg p-2 min-w-[200px]"
        >
          {sideMenuState.app.children.map((child) => {
            const isActive = pathname.startsWith(child.path);
            return (
              <Link
                key={child.id}
                href={child.path}
                onClick={closeSidebar}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-md transition-colors',
                  'hover:bg-accent text-foreground no-underline',
                  isActive && 'bg-accent text-primary'
                )}
              >
                {React.cloneElement(child.icon, { size: 16 })}
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{child.title}</span>
                  <span className="text-xs text-muted-foreground">{child.description}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Mobile Backdrop */}
      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[1100]"
          onClick={closeSidebar}
        />
      )}
    </>
  );
}
