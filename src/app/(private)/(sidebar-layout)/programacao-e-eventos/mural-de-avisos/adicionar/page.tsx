'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { Button } from '@/components/ui/button';
import {
  NoticeForm,
  toIsoOrNull,
  type NoticeFormValues,
} from '@/components/features/notices/notice-form';
import { createNotice } from '@/api/notices';
import { ROUTES } from '@/constants/routes';
import { showAlert } from '@/utils/showAlert';

export default function AddNoticePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [values, setValues] = useState<NoticeFormValues>({
    title: '',
    summary: '',
    description: '',
    variant: 'info',
    imageId: '',
    actionText: '',
    actionUrl: '',
    pinned: false,
    active: true,
    startsAt: '',
    endsAt: '',
  });

  const handleChange = (
    field: keyof NoticeFormValues,
    value: NoticeFormValues[keyof NoticeFormValues]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const createMutation = useMutation({
    mutationFn: createNotice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      showAlert('Aviso publicado com sucesso!');
      router.replace(ROUTES.NOTICES.HOME);
    },
    onError: (err: Error) => {
      showAlert(err?.message || 'Erro ao publicar aviso.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!values.title.trim()) {
      newErrors.title = 'Título é obrigatório';
    }
    if (!values.description.trim()) {
      newErrors.description = 'Descrição é obrigatória';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    createMutation.mutate({
      title: values.title.trim(),
      summary: values.summary.trim() || null,
      description: values.description.trim(),
      variant: values.variant,
      imageId: values.imageId || null,
      actionText: values.actionText.trim() || null,
      actionUrl: values.actionUrl.trim() || null,
      pinned: values.pinned,
      active: values.active,
      startsAt: toIsoOrNull(values.startsAt),
      endsAt: toIsoOrNull(values.endsAt),
    });
  };

  return (
    <div className="w-full lg:col-start-2">
      <FormHeader
        backHref={ROUTES.NOTICES.HOME}
        title="Novo Aviso no Mural"
      />

      <main className="mx-auto w-full max-w-200 px-4 lg:px-8 pt-8 pb-28">
        <form onSubmit={handleSubmit} className="space-y-6">
          <NoticeForm
            values={values}
            onChange={handleChange}
            errors={errors}
          />

          <FormFooter>
            <Button type="button" variant="outline" size="lg" asChild>
              <Link href={ROUTES.NOTICES.HOME}>Cancelar</Link>
            </Button>
            <Button type="submit" size="lg" isLoading={createMutation.isPending}>
              Publicar
            </Button>
          </FormFooter>
        </form>
      </main>
    </div>
  );
}
