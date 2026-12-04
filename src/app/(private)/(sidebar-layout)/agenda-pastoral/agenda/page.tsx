'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ROUTES } from '@/constants/routes';

function AgendaPastoralRedirectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const query = searchParams.toString();
    router.replace(
      query ? `${ROUTES.APPOINTMENTS.HOME}?${query}` : ROUTES.APPOINTMENTS.HOME
    );
  }, [router, searchParams]);

  return null;
}

export default function AgendaPastoralRedirectPage() {
  return (
    <Suspense fallback={null}>
      <AgendaPastoralRedirectContent />
    </Suspense>
  );
}
