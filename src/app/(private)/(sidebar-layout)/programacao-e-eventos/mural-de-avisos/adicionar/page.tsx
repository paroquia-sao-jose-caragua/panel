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
  validateNoticeFormValues,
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
    scope: 'parish',
    title: '',
    summary: '',
    description: '',
    category: 'Comunicado',
    imageId: '',
    coverImageId: '',
    coverPosition: 'center',
    featured: false,
    actionText: '',
    actionUrl: '',
    eventDate: '',
    eventTime: '',
    eventLocation: '',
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
    const newErrors = validateNoticeFormValues(values);

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const startsAtIso = toIsoOrNull(values.startsAt)!;
    const endsAtIso = toIsoOrNull(values.endsAt)!;

    createMutation.mutate({
      scope: values.scope,
      title: values.title.trim(),
      summary: values.summary.trim(),
      description: values.description.trim(),
      category: values.category.trim(),
      imageId: values.imageId,
      coverImageId: values.coverImageId,
      coverPosition: values.coverPosition,
      featured: values.featured,
      actionText: values.actionText.trim() || null,
      actionUrl: values.actionUrl.trim() || null,
      eventDate: values.eventDate.trim() || null,
      eventTime: values.eventTime.trim() || null,
      eventLocation: values.eventLocation.trim() || null,
      active: values.active,
      startsAt: startsAtIso,
      endsAt: endsAtIso,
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
