'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Step } from '@/components/ui/stepper';
import {
  AppointmentInfoStep,
  focusFirstAppointmentError,
} from '@/components/features/appointments/appointment-info-step';
import { AppointmentConfirmStep } from '@/components/features/appointments/appointment-confirm-step';
import type { AppointmentFormValues } from '@/components/features/appointments/types';
import {
  useCreateAppointment,
  useAppointmentServices,
  useMyPastoralAgent,
} from '@/api/appointments/use-appointments';
import { ROUTES } from '@/constants/routes';
import useAuthStore from '@/stores/useAuthStore';

export default function AddAppointmentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dateParam = searchParams?.get('date') || '';
  const kindParam = searchParams?.get('kind');
  const initialKind: 'appointment' | 'commitment' =
    kindParam === 'commitment' ? 'commitment' : 'appointment';
  const { user } = useAuthStore();
  const isPastoralAgent = user?.role === 'pastoral_agent';

  const { agent: myAgent } = useMyPastoralAgent(isPastoralAgent);
  const { services } = useAppointmentServices();
  const { createAppointment, isCreating } = useCreateAppointment();

  const [activeStep, setActiveStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [values, setValues] = useState<AppointmentFormValues>({
    kind: initialKind,
    title: '',
    durationMinutes: 60,
    agentId: '',
    serviceId: '',
    communityId: null,
    appointmentDate: dateParam,
    startTime: '',
    requesterName: '',
    requesterPhone: '',
    requesterEmail: '',
    requesterRelationship: '',
    requesterNotes: '',
    patientName: '',
    patientAddress: '',
    isBedridden: false,
    canSwallowHost: true,
    isLucid: true,
    patientNotes: '',
    status: 'confirmed',
    privatePastoralNotes: '',
  });

  const selectedService = useMemo(() => {
    return services?.find((s) => s.id === values.serviceId) || null;
  }, [services, values.serviceId]);

  const handleChange = useCallback(
    <K extends keyof AppointmentFormValues>(
      field: K,
      value: AppointmentFormValues[K]
    ) => {
      setValues((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    },
    []
  );

  const handleNextStep = useCallback(() => {
    if (activeStep === 1) {
      const newErrors: Record<string, string> = {};

      const effectiveAgentId = isPastoralAgent ? myAgent?.id || values.agentId : values.agentId;

      if (!effectiveAgentId) {
        newErrors.agentId = 'Selecione o agente pastoral responsável';
      }
      if (!values.appointmentDate) {
        newErrors.appointmentDate = 'Informe a data';
      }
      if (!values.startTime) {
        newErrors.startTime = 'Informe o horário de início';
      }

      if (values.kind === 'commitment') {
        if (!values.title || values.title.trim().length < 2) {
          newErrors.title = 'Informe o título do compromisso';
        }
      } else {
        if (!values.serviceId) {
          newErrors.serviceId = 'Selecione a categoria / tipo de atendimento';
        }
        if (!values.requesterName.trim()) {
          newErrors.requesterName = 'Nome do solicitante é obrigatório';
        }
        if (!values.requesterPhone.trim()) {
          newErrors.requesterPhone = 'WhatsApp / Telefone é obrigatório';
        }

        if (selectedService?.requiresAddress) {
          if (!values.patientName.trim()) {
            newErrors.patientName = 'Nome do enfermo é obrigatório para visitas';
          }
          if (!values.patientAddress.trim()) {
            newErrors.patientAddress = 'Endereço completo da visita é obrigatório';
          }
        }
      }

      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        focusFirstAppointmentError(newErrors);
        return;
      }

      setActiveStep(2);
    }
  }, [activeStep, values, isPastoralAgent, myAgent, selectedService]);

  const handlePrevStep = useCallback(() => {
    setActiveStep((prev) => Math.max(1, prev - 1));
  }, []);

  const handleSubmit = useCallback(async () => {
    const effectiveAgentId = isPastoralAgent ? myAgent?.id || values.agentId : values.agentId;

    if (values.kind === 'commitment') {
      await createAppointment({
        kind: 'commitment',
        title: values.title?.trim() || '',
        agentId: effectiveAgentId,
        communityId: values.communityId || null,
        appointmentDate: values.appointmentDate,
        startTime: values.startTime,
        durationMinutes: Math.max(15, Number(values.durationMinutes) || 60),
        requesterNotes: values.requesterNotes?.trim() || null,
        status: values.status,
        privatePastoralNotes: values.privatePastoralNotes?.trim() || null,
      });
    } else {
      await createAppointment({
        kind: 'appointment',
        agentId: effectiveAgentId,
        serviceId: values.serviceId,
        communityId: values.communityId || null,
        appointmentDate: values.appointmentDate,
        startTime: values.startTime,
        requesterName: values.requesterName.trim(),
        requesterPhone: values.requesterPhone.trim(),
        requesterEmail: values.requesterEmail?.trim() || null,
        requesterRelationship: values.requesterRelationship?.trim() || null,
        requesterNotes: values.requesterNotes?.trim() || null,
        patientName: selectedService?.requiresAddress ? values.patientName?.trim() || null : null,
        patientAddress: selectedService?.requiresAddress ? values.patientAddress?.trim() || null : null,
        patientConditions: selectedService?.requiresAddress
          ? {
              isBedridden: values.isBedridden,
              canSwallowHost: values.canSwallowHost,
              isLucid: values.isLucid,
              notes: values.patientNotes?.trim() || undefined,
            }
          : null,
        status: values.status,
        privatePastoralNotes: values.privatePastoralNotes?.trim() || null,
      });
    }

    router.replace(ROUTES.APPOINTMENTS.AGENDA);
  }, [createAppointment, values, isPastoralAgent, myAgent, selectedService, router]);

  return (
    <div className="w-full lg:col-start-2">
      <FormHeader
        backHref={ROUTES.APPOINTMENTS.AGENDA}
        title={values.kind === 'commitment' ? 'Novo Compromisso' : 'Novo Atendimento'}
        subtitle={
          values.kind === 'commitment'
            ? 'Registrar compromisso interno (reunião, formação, missa ou celebração)'
            : isPastoralAgent
              ? 'Agendar novo atendimento pastoral na sua agenda'
              : 'Registrar agendamento de atendimento presencial ou visita pastoral a enfermos'
        }
        maxWidthClassName="max-w-220"
        stepper={
          <>
            <Step
              variant={activeStep === 1 ? 'active' : activeStep > 1 ? 'completed' : 'pending'}
              step={1}
              label="Dados do Agendamento"
            />
            <Step
              variant={activeStep === 2 ? 'active' : activeStep > 2 ? 'completed' : 'pending'}
              step={2}
              label="Confirmação"
            />
          </>
        }
      />

      <main className="mx-auto w-full max-w-220 px-4 lg:px-8 pt-8 pb-28">
        {activeStep === 1 && (
          <>
            <AppointmentInfoStep values={values} onChange={handleChange} errors={errors} />

            <FormFooter innerClassName="max-w-220">
              <Link href={ROUTES.APPOINTMENTS.LIST}>
                <Button variant="outline" size="lg" className="cursor-pointer">
                  Cancelar
                </Button>
              </Link>
              <Button size="lg" onClick={handleNextStep} className="cursor-pointer">
                Continuar
              </Button>
            </FormFooter>
          </>
        )}

        {activeStep === 2 && (
          <>
            <AppointmentConfirmStep values={values} />

            <FormFooter innerClassName="max-w-220">
              <Button variant="outline" size="lg" onClick={handlePrevStep} className="cursor-pointer">
                Voltar
              </Button>
              <Button
                size="lg"
                isLoading={isCreating}
                loadingText="Agendando..."
                onClick={handleSubmit}
                className="cursor-pointer"
              >
                {values.kind === 'commitment' ? 'Criar' : 'Agendar'}
              </Button>
            </FormFooter>
          </>
        )}
      </main>
    </div>
  );
}
