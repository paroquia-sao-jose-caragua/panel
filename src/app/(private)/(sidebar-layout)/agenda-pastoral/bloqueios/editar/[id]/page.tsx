'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import dayjs from 'dayjs';
import { CalendarCheck } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AppHeader } from '@/components/common/header';
import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Select, SelectItem } from '@/components/common/select';
import {
  usePastoralAgents,
  useMyPastoralAgent,
} from '@/api/appointments/use-appointments';
import {
  getAgentBlockedDates,
  addAgentBlockedDate,
  removeAgentBlockedDate,
} from '@/api/appointments/agents';
import type { AgentBlockedDate } from '@/entities/pastoral-agent';
import { ROUTES } from '@/constants/routes';
import useAuthStore from '@/stores/useAuthStore';
import { showAlert } from '@/utils/showAlert';
import { cn } from '@/lib/utils';

const PRESET_REASONS = [
  'Férias',
  'Retiro Espiritual',
  'Compromisso Externo',
  'Recesso Paroquial',
];

export default function EditarBloqueioPage() {
  const params = useParams();
  const blockId = typeof params?.id === 'string' ? params.id : '';
  const router = useRouter();
  const queryClient = useQueryClient();

  const { user } = useAuthStore();
  const isPastoralAgent = user?.role === 'pastoral_agent';
  const { agent: myAgent } = useMyPastoralAgent(isPastoralAgent);
  const { agents, isPending: isLoadingAgents } = usePastoralAgents();

  const { data: allBlocks, isPending: isLoadingBlocks } = useQuery({
    queryKey: ['all-blocked-dates', agents?.map((a) => a.id).join(',')],
    queryFn: async () => {
      if (!agents || agents.length === 0) return [];
      const results: Array<AgentBlockedDate & { agentName: string; agentRole: string }> = [];

      await Promise.all(
        agents.map(async (agent) => {
          try {
            const res = await getAgentBlockedDates(agent.id);
            if (res?.blockedDates) {
              res.blockedDates.forEach((b) => {
                results.push({
                  ...b,
                  agentName: `${agent.title ? `${agent.title} ` : ''}${agent.name}`,
                  agentRole: agent.actingRole,
                });
              });
            }
          } catch {
            // Ignore individual agent fetch failures
          }
        })
      );

      return results.sort((a, b) => a.blockedDate.localeCompare(b.blockedDate));
    },
    enabled: !!agents && agents.length > 0,
  });

  // Reconstruct the consecutive block group matching the route id
  const targetGroup = useMemo(() => {
    if (!allBlocks || allBlocks.length === 0 || !blockId) return null;

    const sorted = [...allBlocks].sort((a, b) => {
      if (a.agentId !== b.agentId) return a.agentId.localeCompare(b.agentId);
      return a.blockedDate.localeCompare(b.blockedDate);
    });

    const groups: Array<{
      id: string;
      agentId: string;
      startDate: string;
      endDate: string;
      startTime: string | null;
      endTime: string | null;
      reason: string;
      blockIds: string[];
    }> = [];

    sorted.forEach((block) => {
      const prev = groups[groups.length - 1];
      const blockReason = block.reason || 'Compromisso externo';
      const isConsecutive =
        prev &&
        prev.agentId === block.agentId &&
        prev.reason === blockReason &&
        dayjs(block.blockedDate).diff(dayjs(prev.endDate), 'day') === 1 &&
        !block.startTime &&
        !prev.startTime;

      if (isConsecutive) {
        prev.endDate = block.blockedDate;
        prev.blockIds.push(block.id);
      } else {
        groups.push({
          id: block.id,
          agentId: block.agentId,
          startDate: block.blockedDate,
          endDate: block.blockedDate,
          startTime: block.startTime ?? null,
          endTime: block.endTime ?? null,
          reason: blockReason,
          blockIds: [block.id],
        });
      }
    });

    return (
      groups.find((g) => g.id === blockId || g.blockIds.includes(blockId)) ||
      null
    );
  }, [allBlocks, blockId]);

  const [formAgentId, setFormAgentId] = useState<string>('');
  const [startDate, setStartDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [timeMode, setTimeMode] = useState<'all_day' | 'specific_time'>('all_day');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('12:00');
  const [reason, setReason] = useState('Férias');
  const [customReason, setCustomReason] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (targetGroup && !isInitialized) {
      setFormAgentId(targetGroup.agentId);
      setStartDate(targetGroup.startDate);
      setEndDate(targetGroup.endDate);
      if (targetGroup.startTime && targetGroup.endTime) {
        setTimeMode('specific_time');
        setStartTime(targetGroup.startTime);
        setEndTime(targetGroup.endTime);
      } else {
        setTimeMode('all_day');
      }

      if (PRESET_REASONS.includes(targetGroup.reason)) {
        setReason(targetGroup.reason);
        setCustomReason('');
      } else {
        setReason('Outro');
        setCustomReason(targetGroup.reason);
      }
      setIsInitialized(true);
    }
  }, [targetGroup, isInitialized]);

  const handleUpdateBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetGroup) return;

    const effectiveAgent = isPastoralAgent && myAgent ? myAgent.id : formAgentId;

    if (!effectiveAgent) {
      showAlert('Selecione um agente pastoral.');
      return;
    }
    if (!startDate || !endDate) {
      showAlert('Informe as datas de início e término.');
      return;
    }

    const start = dayjs(startDate);
    const end = dayjs(endDate);

    if (end.isBefore(start)) {
      showAlert('A data final não pode ser anterior à data inicial.');
      return;
    }

    const finalReason =
      reason === 'Outro'
        ? customReason.trim() || 'Compromisso externo'
        : reason;

    setIsSubmitting(true);
    try {
      // Remove existing blocks from the group first
      await Promise.all(
        targetGroup.blockIds.map((bid) =>
          removeAgentBlockedDate(targetGroup.agentId, bid)
        )
      );

      // Recreate with the updated date range, agent, time, and reason
      const diffDays = end.diff(start, 'day');
      const datesToBlock: string[] = [];

      for (let i = 0; i <= diffDays; i++) {
        datesToBlock.push(start.add(i, 'day').format('YYYY-MM-DD'));
      }

      await Promise.all(
        datesToBlock.map((dateStr) =>
          addAgentBlockedDate(effectiveAgent, {
            blockedDate: dateStr,
            startTime: timeMode === 'specific_time' ? startTime : null,
            endTime: timeMode === 'specific_time' ? endTime : null,
            reason: finalReason,
          })
        )
      );

      await queryClient.invalidateQueries({ queryKey: ['all-blocked-dates'] });
      showAlert('Bloqueio atualizado com sucesso!');
      router.push(ROUTES.APPOINTMENTS.BLOCKS);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao atualizar bloqueio';
      showAlert(`Erro ao atualizar bloqueio: ${msg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = isLoadingAgents || isLoadingBlocks;

  return (
    <div className="w-full lg:col-start-2">
      <AppHeader
        links={[
          {
            key: 'agendamentos',
            href: ROUTES.APPOINTMENTS.HOME,
            title: 'Agenda Pastoral',
            icon: CalendarCheck,
          },
          {
            key: 'bloqueios',
            href: ROUTES.APPOINTMENTS.BLOCKS,
            title: 'Bloqueios',
          },
          {
            key: 'bloqueios-editar',
            href: ROUTES.APPOINTMENTS.BLOCKS_EDIT(blockId),
            title: 'Editar Bloqueio',
          },
        ]}
      />

      <FormHeader
        backHref={ROUTES.APPOINTMENTS.BLOCKS}
        title="Editar Bloqueio"
        subtitle="Atualize o agente pastoral, o intervalo de datas, o horário ou o motivo deste bloqueio de agenda."
        maxWidthClassName="max-w-220"
      />

      <main className="max-w-220 w-full px-4 pt-6 pb-28 lg:px-8 lg:pt-8 mx-auto space-y-6">
        {isLoading ? (
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-12 flex flex-col items-center justify-center gap-3 shadow-xs">
            <Spinner className="text-[#B8872E] w-6 h-6" />
            <p className="text-sm font-medium text-zinc-600">
              Carregando bloqueio...
            </p>
          </div>
        ) : !targetGroup ? (
          <div className="bg-white border border-dashed border-zinc-300 rounded-2xl p-12 text-center shadow-xs space-y-3">
            <h3 className="text-base font-bold text-zinc-800">
              Bloqueio não encontrado
            </h3>
            <p className="text-sm text-zinc-500 max-w-md mx-auto">
              O bloqueio solicitado não foi localizado ou já foi removido.
            </p>
            <Button asChild variant="outline" size="sm">
              <Link href={ROUTES.APPOINTMENTS.BLOCKS}>Voltar aos Bloqueios</Link>
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleUpdateBlock}
            className="bg-white border border-zinc-200/90 rounded-2xl p-6 shadow-xs space-y-5"
          >
            {!isPastoralAgent && (
              <div>
                <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                  Agente Pastoral *
                </label>
                <Select
                  name="agentId"
                  value={formAgentId}
                  onValueChange={(val) => setFormAgentId(val)}
                  placeholder="Selecione o padre ou ministro"
                >
                  {(agents || []).map((agent) => (
                    <SelectItem
                      key={agent.id}
                      value={agent.id}
                      text={`${agent.title ? `${agent.title} ` : ''}${agent.name}`}
                    />
                  ))}
                </Select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                  A partir de *
                </label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                  Até *
                </label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                Horário
              </label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant={timeMode === 'all_day' ? 'secondary' : 'outline'}
                  size="default"
                  onClick={() => setTimeMode('all_day')}
                  className={cn(
                    'w-full font-semibold',
                    timeMode === 'all_day'
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-900 hover:bg-emerald-100'
                      : 'text-zinc-600'
                  )}
                >
                  Dia inteiro
                </Button>

                <Button
                  type="button"
                  variant={timeMode === 'specific_time' ? 'secondary' : 'outline'}
                  size="default"
                  onClick={() => setTimeMode('specific_time')}
                  className={cn(
                    'w-full font-semibold',
                    timeMode === 'specific_time'
                      ? 'bg-emerald-50 border-emerald-600 text-emerald-900 hover:bg-emerald-100'
                      : 'text-zinc-600'
                  )}
                >
                  Horário específico
                </Button>
              </div>
            </div>

            {timeMode === 'specific_time' && (
              <div className="grid grid-cols-2 gap-3 p-4 bg-zinc-50 rounded-xl border border-zinc-100">
                <div>
                  <label className="text-xs font-semibold text-zinc-600 block mb-1">
                    Horário Inicial
                  </label>
                  <Input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-zinc-600 block mb-1">
                    Horário Final
                  </label>
                  <Input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                Motivo *
              </label>
              <Select
                name="reason"
                placeholder="Selecione o motivo"
                value={reason}
                onValueChange={(val) => setReason(val)}
              >
                <SelectItem value="Férias" text="Férias" />
                <SelectItem value="Retiro Espiritual" text="Retiro Espiritual" />
                <SelectItem value="Compromisso Externo" text="Compromisso Externo" />
                <SelectItem value="Recesso Paroquial" text="Recesso Paroquial" />
                <SelectItem value="Outro" text="Outro motivo" />
              </Select>
            </div>

            {reason === 'Outro' && (
              <div>
                <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                  Especifique o motivo
                </label>
                <Input
                  value={customReason}
                  onChange={(e) => setCustomReason(e.target.value)}
                  placeholder="Ex: Reunião diocesana, viagem..."
                />
              </div>
            )}

            <FormFooter innerClassName="max-w-220">
              <Button asChild variant="outline" size="lg" disabled={isSubmitting}>
                <Link href={ROUTES.APPOINTMENTS.BLOCKS}>Cancelar</Link>
              </Button>
              <Button
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                loadingText="Salvando..."
              >
                Salvar
              </Button>
            </FormFooter>
          </form>
        )}
      </main>
    </div>
  );
}
