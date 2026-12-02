'use client';

import { BackButton } from '@/components/common/back-button';
import { FormHeader } from '@/components/common/form-header';
import { TypographyH1 } from '@/components/ui/typography/h1';
import { Separator } from '@/components/ui/separator';
import { ROUTES } from '@/constants/routes';
import useAuthStore from '@/stores/useAuthStore';
import useTranslator from '@/hooks/use-translator';
import { ShieldAlert } from 'lucide-react';
import { Describe } from '@/components/ui/typography/describe';
import { CreateUserForm } from './form';

export default function NewUserPage() {
  const { t } = useTranslator();
  const { user: currentUser } = useAuthStore();

  if (currentUser?.role !== 'admin') {
    return (
      <div className="w-full lg:col-start-2">
        <header className="bg-white border-b border-zinc-200/80 sticky top-0 z-30 lg:z-40 shadow-2xs">
          <div className="mx-auto w-full max-w-200 px-4 lg:px-8 py-4">
            <BackButton href={ROUTES.SETTINGS.HOME} />
          </div>
          <Separator />
        </header>
        <main className="w-full max-w-200 px-4 py-16 mx-auto lg:px-8 flex flex-col items-center text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <TypographyH1>{t('unauthorized-access')}</TypographyH1>
          <Describe>{t('error-page-desc-1')}</Describe>
        </main>
      </div>
    );
  }

  return (
    <div className="w-full lg:col-start-2">
      <FormHeader
        backHref={ROUTES.SETTINGS.HOME}
        title={t('new-user')}
        subtitle="Cadastre um novo usuário e defina seu papel de acesso ao painel."
      />

      <main className="w-full max-w-200 px-4 pt-8 pb-28 mx-auto lg:px-8">
        <CreateUserForm />
      </main>
    </div>
  );
}
