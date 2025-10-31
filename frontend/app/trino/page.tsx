'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function TrinoIndexPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the list-catalogs page by default
    router.push('/trino/list-catalogs');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      <span className="ml-3 text-muted-foreground">Redirecting to Trino catalogs...</span>
    </div>
  );
}
