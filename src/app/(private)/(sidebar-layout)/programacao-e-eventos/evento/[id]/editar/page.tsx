'use client';

import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { Button } from '@/components/ui/button';
import React, { useCallback } from 'react';
import { Separator } from '@/components/ui/separator';
import { Step } from '@/components/ui/stepper';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { InfoFormStep } from '@/components/features/event-schedules/info-form-step';
import { focusFirstFieldError } from '@/utils/focusFirstFieldError';
import { ConfirmStep } from '@/components/features/event-schedules/confirm-step';
import { useEditEventSchedule } from '@/components/features/event-schedules/use-edit-event-schedule';

export default function EditEventSchedulePage() {
  const [activeStep, setActiveStep] = React.useState(1);

  const { formik, isPending } = useEditEventSchedule();

  const handleNextStep = useCallback(async () => {
    const errors = await formik.validateForm();

    const hasErrors = Object.keys(errors).length > 0;

    if (hasErrors) {
      formik.setTouched({});

      focusFirstFieldError();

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
        backHref={ROUTES.CALENDAR.HOME}
        title="Editar Evento"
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
              <Link href={ROUTES.CALENDAR.HOME}>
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
                Salvar
              </Button>
            </FormFooter>
          </>
        )}
      </main>
    </div>
  );
}
