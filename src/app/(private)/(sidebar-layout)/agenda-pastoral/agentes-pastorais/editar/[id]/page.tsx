'use client';

import React, { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Trash2, Clock, CalendarOff } from 'lucide-react';
import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Step } from '@/components/ui/stepper';
import { Skeleton } from '@/components/ui/skeleton';
import { DeleteConfirmationDialog } from '@/components/common/dialog/confirm-dialog';
import { AgentInfoStep } from '@/components/features/pastoral-agents/agent-info-step';
import { AgentConfirmStep } from '@/components/features/pastoral-agents/agent-confirm-step';
import type { PastoralAgentFormValues } from '@/components/features/pastoral-agents/types';
import { usePastoralAgents } from '@/api/appointments/use-appointments';
import { ROUTES } from '@/constants/routes';

export default function EditPastoralAgentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { agents, isPending: isLoadingAgents, saveAgent, isSaving, deleteAgent, isDeleting } =
    usePastoralAgents();

  const [activeStep, setActiveStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDeleteAgent, setConfirmDeleteAgent] = useState(false);

  const [values, setValues] = useState<PastoralAgentFormValues>({
    name: '',
    title: 'Pe.',
    actingRole: 'Pároco',
    phone: '',
    email: '',
    communityId: null,
    serviceIds: [],
    userId: null,
    acceptsAppointments: true,
    active: true,
  });

  const agent = agents.find((a) => a.id === id);

  useEffect(() => {
    if (agent) {
      setValues({
        name: agent.name,
        title: agent.title || '',
        actingRole: agent.actingRole,
        phone: agent.phone,
        email: agent.email || '',
        communityId: agent.communityId,
        serviceIds: agent.services?.map((s) => s.id) || [],
        userId: agent.userId || null,
        acceptsAppointments: agent.acceptsAppointments,
        active: agent.active,
      });
    }
  }, [agent]);

  const handleChange = useCallback(
    <K extends keyof PastoralAgentFormValues>(
      field: K,
      value: PastoralAgentFormValues[K]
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
      if (!values.name.trim()) {
        newErrors.name = 'Nome completo é obrigatório';
      }
      if (!values.actingRole.trim()) {
        newErrors.actingRole = 'Função pastoral é obrigatória';
      }
      if (!values.phone.trim()) {
        newErrors.phone = 'WhatsApp / Telefone é obrigatório';
      }
      if (Object.keys(newErrors).length > 0) {
        setErrors(newErrors);
        return;
      }
      setActiveStep(2);
    }
  }, [activeStep, values]);

  const handlePrevStep = useCallback(() => {
    setActiveStep((prev) => Math.max(1, prev - 1));
  }, []);

  const handleSubmit = useCallback(async () => {
    await saveAgent({
      id,
      name: values.name.trim(),
      title: values.title.trim() || null,
      actingRole: values.actingRole.trim(),
      phone: values.phone.trim(),
      email: values.email?.trim() || null,
      communityId: values.communityId || null,
      serviceIds: values.serviceIds,
      userId: values.userId || null,
      acceptsAppointments: values.acceptsAppointments,
      active: values.active,
    });

    router.replace(ROUTES.PASTORAL_AGENTS.HOME);
  }, [id, saveAgent, values, router]);

  const handleDelete = useCallback(async () => {
    await deleteAgent(id);
    setConfirmDeleteAgent(false);
    router.replace(ROUTES.PASTORAL_AGENTS.HOME);
  }, [id, deleteAgent, router]);

  return (
    <div className="w-full lg:col-start-2">
      <FormHeader
        backHref={ROUTES.PASTORAL_AGENTS.HOME}
        title="Editar Agente Pastoral"
        subtitle={agent?.name ? `${agent.title ? `${agent.title} ` : ''}${agent.name}` : 'Carregando dados...'}
        maxWidthClassName="max-w-220"
        rightAction={
          <div className="flex items-center gap-2">
            <Link href={ROUTES.PASTORAL_AGENTS.SCHEDULE(id)}>
              <Button variant="outline" size="sm">
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                Grade de Horários
              </Button>
            </Link>
            <Link href={ROUTES.PASTORAL_AGENTS.BLOCKED_DATES(id)}>
              <Button variant="outline" size="sm">
                <CalendarOff className="w-3.5 h-3.5 mr-1.5" />
                Bloqueios
              </Button>
            </Link>
          </div>
        }
        stepper={
          <>
            <Step
              variant={activeStep === 1 ? 'active' : activeStep > 1 ? 'completed' : 'pending'}
              step={1}
              label="Dados do Agente"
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
        {isLoadingAgents ? (
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </div>
        ) : (
          <>
            {activeStep === 1 && (
              <>
                <AgentInfoStep values={values} onChange={handleChange} errors={errors} />

                <FormFooter innerClassName="max-w-220">
                  <Link href={ROUTES.PASTORAL_AGENTS.HOME}>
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
                <AgentConfirmStep mode="edit" values={values} />

                <FormFooter innerClassName="max-w-220">
                  <Button variant="outline" size="lg" onClick={handlePrevStep}>
                    Voltar
                  </Button>
                  <Button
                    size="lg"
                    isLoading={isSaving}
                    loadingText="Salvando..."
                    onClick={handleSubmit}
                  >
                    Salvar
                  </Button>
                </FormFooter>
              </>
            )}

            {/* DANGER ZONE: Exclusão no Footer */}
            <div className="mt-14 pt-8 border-t border-zinc-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <span className="text-sm font-semibold text-zinc-500 uppercase tracking-wider block">
                  Gerenciamento do Registro
                </span>
                <p className="text-sm text-zinc-400 mt-0.5">
                  Excluir este agente removerá permanentemente seus vínculos de atendimento e configurações da paróquia.
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDeleteAgent(true)}
                className="text-sm text-zinc-400 hover:text-red-600 hover:bg-red-50 gap-1.5 h-8 px-3 transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Excluir Agente</span>
              </Button>
            </div>

            <DeleteConfirmationDialog
              open={confirmDeleteAgent}
              onOpenChange={setConfirmDeleteAgent}
              title="Excluir Agente Pastoral"
              itemName={values.name || 'Agente pastoral'}
              description={`Tem certeza que deseja excluir "${values.name || 'este agente'}"? Esta ação é irreversível e removerá todos os horários e serviços vinculados.`}
              isPending={isDeleting}
              onConfirm={handleDelete}
            />
          </>
        )}
      </main>
    </div>
  );
}
