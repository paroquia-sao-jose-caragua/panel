'use client';

import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { Button } from '@/components/ui/button';
import { useCommunity } from '@/api/communities/use-community';
import { Separator } from '@/components/ui/separator';
import { Step } from '@/components/ui/stepper';
import { InfoFormStep } from '@/components/features/churches/edit-church/info-form-step';
import { ConfirmStep } from '@/components/features/churches/edit-church/confirm-step';
import { useEditChurch } from '@/components/features/churches/edit-church/use-edit-church';
import Link from 'next/link';
import React, { useCallback } from 'react';
import { formatFullAddress } from '@/utils/formatFullAddress';
import { CoverImage } from '@/components/common/cover-image';
import { ROUTES } from '@/constants/routes';

export default function EditChurchPage() {
  const [activeStep, setActiveStep] = React.useState(1);
  const { community } = useCommunity();
  const { formik, isPending } = useEditChurch();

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
        title="Editar Igreja"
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
            <ConfirmStep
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
                loadingText="Salvando..."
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
