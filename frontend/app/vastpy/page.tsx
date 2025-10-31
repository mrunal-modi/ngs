'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function VastpyIndexPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the list-views page by default
    router.push('/vastpy/list-views');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      <span className="ml-3 text-muted-foreground">Redirecting to VAST API examples...</span>
    </div>
  );
}
