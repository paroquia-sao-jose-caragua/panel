'use client';

import React from 'react';
import {
  CalendarCheck,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { AppHeader } from '@/components/common/header';
import { TypographyH1 } from '@/components/ui/typography/h1';
import { Describe } from '@/components/ui/typography/describe';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { useAppointmentSettings } from '@/api/appointments/use-appointments';
import { ROUTES } from '@/constants/routes';

export default function OnlineAppointmentsSettingsPage() {
  const {
    settings,
    isPending,
    updateSettings,
    isUpdatingSettings,
  } = useAppointmentSettings();

  const handleToggleEnabled = async (checked: boolean) => {
    await updateSettings({
      enabled: checked,
      suspendedTitle: settings?.suspendedTitle,
      suspendedMessage: settings?.suspendedMessage,
    });
  };

  const isEnabled = settings?.enabled ?? false;

  return (
    <>
      <AppHeader
        links={[
          {
            key: 'agenda-pastoral',
            href: ROUTES.APPOINTMENTS.HOME,
            title: 'Agenda Pastoral',
            icon: CalendarCheck,
          },
          {
            key: 'atendimentos-online',
            href: ROUTES.APPOINTMENTS.ONLINE_SETTINGS,
            title: 'Atendimentos Online',
          },
        ]}
      />

      <main className="max-w-325 w-full px-4 pt-4 pb-16 lg:col-start-2 lg:px-8 lg:pt-8 mx-auto">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <TypographyH1>Atendimentos Online</TypographyH1>
            <Describe className="mt-1">
              Controle a disponibilidade do agendamento público pelo site da paróquia.
            </Describe>
          </div>
        </div>

        <div className="space-y-6">
          {/* Main Toggle Card */}
          {isPending ? (
            <Skeleton className="h-44 w-full rounded-2xl" />
          ) : (
            <div className="bg-white rounded-2xl border border-zinc-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-zinc-900 tracking-tight">
                    Agendamentos Públicos no Site
                  </h2>
                  <p className="text-sm text-zinc-500 mt-1 max-w-2xl leading-relaxed">
                    {isEnabled
                      ? 'Os fiéis podem acessar o site e solicitar agendamentos com os sacerdotes e ministros nos horários disponíveis.'
                      : 'O formulário público de agendamento está temporariamente desabilitado no site.'}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                  <span className="text-sm font-semibold text-zinc-600">
                    {isEnabled ? 'Habilitado' : 'Desabilitado'}
                  </span>
                  <Switch
                    checked={isEnabled}
                    onCheckedChange={handleToggleEnabled}
                    disabled={isUpdatingSettings}
                    aria-label="Habilitar ou desabilitar agendamentos online"
                  />
                </div>
              </div>

              {!isEnabled && (
                <div className="p-3.5 bg-amber-50/70 border border-amber-200/70 rounded-xl flex items-start gap-2.5 text-sm text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p>
                    Com o agendamento online desabilitado, nenhuma nova solicitação será enviada pelos paroquianos via internet. A secretaria ainda pode criar atendimentos internos normalmente.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Informational Guidance */}
          <div className="p-4 bg-zinc-50 border border-zinc-200/80 rounded-2xl flex items-start gap-3">
            <Info className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm text-zinc-600 leading-relaxed">
              <p className="font-semibold text-zinc-800">
                Como funciona na prática:
              </p>
              <ul className="list-disc pl-4 space-y-1 text-zinc-600">
                <li>
                  <strong>Atendimentos Internos:</strong> Mesmo com a opção desabilitada, a secretaria paroquial pode continuar agendando atendimentos presencialmente ou por telefone pelo painel administrativo.
                </li>
                <li>
                  <strong>Solicitações Pendentes:</strong> Solicitações que já foram enviadas antes da suspensão continuam disponíveis na aba <em>Solicitações</em> para confirmação ou cancelamento.
                </li>
                <li>
                  <strong>Ativação Imediata:</strong> Ao reativar a chave acima, o formulário público volta ao ar no site instantaneamente.
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
