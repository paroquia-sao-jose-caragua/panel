'use client';

import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { Button } from '@/components/ui/button';
import React, { useCallback } from 'react';
import { Separator } from '@/components/ui/separator';
import { Step } from '@/components/ui/stepper';
import Link from 'next/link';
import { ROUTES } from '@/constants/routes';
import { InfoFormStep } from '@/components/features/churches/add-church/info-form-step';
import { useCreateChurch } from '@/components/features/churches/add-church/use-create-church';
import { Spinner } from '@/components/ui/spinner';
import { InfoConfirmStep } from '@/components/features/churches/add-church/info-confirm-step';
import { formatFullAddress } from '@/utils/formatFullAddress';
import { focusFirstFieldError } from '@/utils/focusFirstFieldError';

export default function AddChurchPage() {
  const [activeStep, setActiveStep] = React.useState(1);

  const { formik, isPending } = useCreateChurch();

  const handleNextStep = useCallback(async () => {
    const errors = await formik.validateForm();

    const hasErrors = Object.keys(errors).length > 0;

    if (hasErrors) {
      formik.setTouched({
        name: true,
        type: true,
        street: true,
        number: true,
        district: true,
        city: true,
        state: true,
        zipCode: true,
        coverId: true,
      });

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
        backHref={ROUTES.COMMUNITIES.HOME}
        title="Adicionar Igreja"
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
              <Link href={ROUTES.COMMUNITIES.HOME}>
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
            <InfoConfirmStep
              name={formik.values.name}
              type={formik.values.type}
              address={formatFullAddress(formik.values) as string}
            />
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
