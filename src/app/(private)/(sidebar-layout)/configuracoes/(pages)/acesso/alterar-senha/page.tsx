'use client';

import { FormHeader } from '@/components/common/form-header';
import { ROUTES } from '@/constants/routes';
import useTranslator from '@/hooks/use-translator';
import { ChangePasswordForm } from './form';

export default function ChangePasswordPage() {
  const { t } = useTranslator();

  return (
    <div className="w-full lg:col-start-2">
      <FormHeader
        backHref={ROUTES.SETTINGS.MANAGE_LOGIN}
        title={t('change-password')}
        subtitle={t('change-password-desc')}
      />

      <main className="w-full max-w-200 px-4 pt-8 pb-28 mx-auto lg:px-8">
        <ChangePasswordForm />
      </main>
    </div>
  );
}
