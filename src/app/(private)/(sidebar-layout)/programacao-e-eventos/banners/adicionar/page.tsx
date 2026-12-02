'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Step } from '@/components/ui/stepper';
import { Spinner } from '@/components/ui/spinner';
import Link from 'next/link';
import { AnnouncementFormStep, type AnnouncementFormValues } from '@/components/features/announcements/announcement-form-step';
import { AnnouncementConfirmStep } from '@/components/features/announcements/announcement-confirm-step';
import { createAnnouncement } from '@/api/announcements';
import { ROUTES } from '@/constants/routes';

export default function AddAnnouncementPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [activeStep, setActiveStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [values, setValues] = useState<AnnouncementFormValues>({
    displayMode: 'with_text',
    title: '',
    badgeText: 'AVISO IMPORTANTE',
    description: '',
    actionText: '',
    actionUrl: '',
    coverDesktopId: '',
    coverTabletId: '',
    coverMobileId: '',
    active: true,
  });

  const handleChange = (
    field: keyof AnnouncementFormValues,
    value: AnnouncementFormValues[keyof AnnouncementFormValues]
  ) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const createMutation = useMutation({
    mutationFn: createAnnouncement,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['announcements'] });
      router.replace(ROUTES.ANNOUNCEMENTS.HOME);
    },
    onError: (err: Error) => {
      alert(err?.message || 'Erro ao cadastrar banner.');
    },
  });

  const handleNextStep = useCallback(() => {
    const newErrors: Record<string, string> = {};
    if (values.displayMode !== 'image_only') {
      if (!values.title.trim()) {
        newErrors.title = 'Título é obrigatório';
      }
      if (!values.description.trim()) {
        newErrors.description = 'Descrição é obrigatória';
      }
    }
    if (!values.coverDesktopId) {
      newErrors.coverDesktopId = 'Imagem para Desktop é obrigatória';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setActiveStep(2);
  }, [values]);

  const handlePrevStep = useCallback(() => {
    setActiveStep(1);
  }, []);

  const handleSubmit = useCallback(() => {
    const isImageOnly = values.displayMode === 'image_only';
    createMutation.mutate({
      title: isImageOnly ? '' : values.title,
      badgeText: isImageOnly ? null : values.badgeText || null,
      description: isImageOnly ? '' : values.description,
      actionText: isImageOnly ? null : values.actionText || null,
      actionUrl: values.actionUrl || null,
      coverDesktopId: values.coverDesktopId,
      coverTabletId: values.coverTabletId || null,
      coverMobileId: values.coverMobileId || null,
      active: values.active,
    });
  }, [createMutation, values]);

  return (
    <div className="w-full lg:col-start-2">
      <FormHeader
        backHref={ROUTES.ANNOUNCEMENTS.HOME}
        title="Adicionar Banner / Aviso"
        stepper={
          <>
            <Step
              variant={activeStep === 1 ? 'default' : 'completed'}
              step={1}
              label="Informações"
            />
            <Separator className="flex-1 max-w-20" />
            <Step
              variant={activeStep === 1 ? 'pending' : 'default'}
              step={2}
              label="Confirmação"
            />
          </>
        }
      />

      <main className="w-full max-w-200 px-4 pt-8 pb-28 mx-auto lg:px-8">
        {activeStep === 1 && (
          <>
            <AnnouncementFormStep values={values} onChange={handleChange} errors={errors} />

            <FormFooter>
              <Link href={ROUTES.ANNOUNCEMENTS.HOME}>
                <Button variant="outline" size="lg">
                  Cancelar
                </Button>
              </Link>
              <Button size="lg" onClick={handleNextStep}>
                Continuar
              </Button>
            </FormFooter>
          </>
        )}

        {activeStep === 2 && (
          <>
            <AnnouncementConfirmStep mode="add" {...values} />

            <FormFooter>
              <Button variant="outline" size="lg" onClick={handlePrevStep}>
                Voltar
              </Button>
              <Button
                size="lg"
                isLoading={createMutation.isPending}
                onClick={handleSubmit}
              >
                Criar
              </Button>
            </FormFooter>
          </>
        )}
      </main>
    </div>
  );
}
