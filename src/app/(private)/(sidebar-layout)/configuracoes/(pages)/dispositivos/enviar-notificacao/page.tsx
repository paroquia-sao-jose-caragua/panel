'use client';

import { Suspense } from 'react';
import { FormHeader } from '@/components/common/form-header';
import { ROUTES } from '@/constants/routes';
import { SendPushForm } from './form';

export default function SendPushNotificationPage() {
  return (
    <div className="w-full lg:col-start-2">
      <FormHeader
        backHref={ROUTES.SETTINGS.DEVICES}
        title="Enviar Notificação Push"
        subtitle="Envie comunicados, avisos de missas ou alertas administrativos em tempo real para os dispositivos conectados."
      />

      <main className="w-full max-w-200 px-4 pt-8 pb-28 mx-auto lg:px-8">
        <Suspense fallback={<div className="p-8 text-center text-zinc-500">Carregando formulário...</div>}>
          <SendPushForm />
        </Suspense>
      </main>
    </div>
  );
}
