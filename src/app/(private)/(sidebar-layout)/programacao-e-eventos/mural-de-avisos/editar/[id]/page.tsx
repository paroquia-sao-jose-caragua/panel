'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  NoticeForm,
  toIsoOrNull,
  toLocalDateTimeInput,
  validateNoticeFormValues,
  type NoticeFormValues,
} from '@/components/features/notices/notice-form';
import { getNotice, editNotice } from '@/api/notices';
import { ROUTES } from '@/constants/routes';
import { showAlert } from '@/utils/showAlert';

export default function EditNoticePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const id = params?.id;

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

  const { data, isPending } = useQuery({
    queryKey: ['notice', id],
    queryFn: () => getNotice(id),
    enabled: Boolean(id),
  });

  useEffect(() => {
    if (data?.notice) {
      const n = data.notice;
      setValues({
        scope: n.scope || 'parish',
        title: n.title || '',
        summary: n.summary || '',
        description: n.description || '',
        category: n.category || 'Comunicado',
        imageId: n.imageId || '',
        coverImageId: n.coverImageId || '',
        coverPosition: n.coverPosition || 'center',
        featured: Boolean(n.featured),
        actionText: n.actionText || '',
        actionUrl: n.actionUrl || '',
        eventDate: n.eventDate || '',
        eventTime: n.eventTime || '',
        eventLocation: n.eventLocation || '',
        active: Boolean(n.active),
        startsAt: toLocalDateTimeInput(n.startsAt),
        endsAt: toLocalDateTimeInput(n.endsAt),
      });
    }
  }, [data]);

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

  const editMutation = useMutation({
    mutationFn: (payload: Parameters<typeof editNotice>[1]) =>
      editNotice(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      queryClient.invalidateQueries({ queryKey: ['notice', id] });
      showAlert('Aviso atualizado com sucesso!');
      router.replace(ROUTES.NOTICES.HOME);
    },
    onError: (err: Error) => {
      showAlert(err?.message || 'Erro ao atualizar aviso.');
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

    editMutation.mutate({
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
        title="Editar Aviso do Mural"
      />

      <main className="mx-auto w-full max-w-200 px-4 lg:px-8 pt-8 pb-28">
        {isPending ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        ) : (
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
              <Button type="submit" size="lg" isLoading={editMutation.isPending}>
                Salvar
              </Button>
            </FormFooter>
          </form>
        )}
      </main>
    </div>
  );
}
