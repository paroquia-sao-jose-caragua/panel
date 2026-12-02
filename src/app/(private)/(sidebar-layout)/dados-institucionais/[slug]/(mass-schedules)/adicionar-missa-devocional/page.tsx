'use client';

import React, { useCallback } from 'react';
import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { Button } from '@/components/ui/button';
import { useCommunity } from '@/api/communities/use-community';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { Separator } from '@/components/ui/separator';
import { Step } from '@/components/ui/stepper';
import { useCreateMassSchedule } from '@/components/features/mass-schedules/use-create-mass-schedule';
import { ConfirmStep } from '@/components/features/mass-schedules/devotional-mass/confirm-step';
import { InfoFormStep } from '@/components/features/mass-schedules/devotional-mass/info-form-step';
import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';
import { Spinner } from '@/components/ui/spinner';
import { TypographyH1 } from '@/components/ui/typography/h1';
import { CoverImage } from '@/components/common/cover-image';

dayjs.locale('pt-br');

export default function AddDevotionalMassPage() {
  const [activeStep, setActiveStep] = React.useState(1);

  const { community } = useCommunity();

  const { formik, isPending } = useCreateMassSchedule({ type: 'devotional' });

  const handleNextStep = useCallback(() => {
    if (!formik.isValid) {
      return;
    }

    setActiveStep((prev) => prev + 1);
  }, [formik]);

  const handlePrevStep = useCallback(() => {
    setActiveStep((prev) => prev - 1);
  }, []);

  return (
    <div className="w-full lg:col-start-2">
      <FormHeader
        backHref={ROUTES.COMMUNITIES.DETAILS(community?.slug || '')}
        title="Adicionar Missa Devocional"
        subtitle={community?.name}
        leading={<CoverImage url={community?.coverUrl} className="h-20 w-24" />}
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
            <InfoFormStep formik={formik} />
            <FormFooter>
              <Link href={ROUTES.COMMUNITIES.DETAILS(community?.slug || '')}>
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
            <ConfirmStep {...formik.values} />
            <FormFooter>
              <Button variant="outline" size="lg" onClick={handlePrevStep}>
                Voltar
              </Button>
              <Button
                size="lg"
                isLoading={isPending}
                onClick={formik.submitForm}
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
