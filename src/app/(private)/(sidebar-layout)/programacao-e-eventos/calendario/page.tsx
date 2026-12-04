'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ROUTES } from '@/constants/routes';

function AgendaParoquialRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.toString();
    router.replace(
      query ? `${ROUTES.CALENDAR.HOME}?${query}` : ROUTES.CALENDAR.HOME
    );
  }, [router, searchParams]);

  return null;
}

export default function AgendaParoquialRedirectPage() {
  return (
    <Suspense fallback={null}>
      <AgendaParoquialRedirectContent />
    </Suspense>
  );
}
