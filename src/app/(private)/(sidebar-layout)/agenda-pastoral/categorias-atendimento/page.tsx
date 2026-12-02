'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Tag,
  Plus,
  Pencil,
  Clock,
  MapPin,
  CalendarCheck,
  Cross,
  Home,
  HeartHandshake,
} from 'lucide-react';
import { AppHeader } from '@/components/common/header';
import { TypographyH1 } from '@/components/ui/typography/h1';
import { Describe } from '@/components/ui/typography/describe';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Switch } from '@/components/ui/switch';
import { useAppointmentServices } from '@/api/appointments/use-appointments';
import { ROUTES } from '@/constants/routes';
import { showAlert } from '@/utils/showAlert';
import type {
  AppointmentService,
  AppointmentServiceCategory,
} from '@/entities/appointment-service';

export default function AppointmentServicesPage() {
  const { services, isPending, saveService } = useAppointmentServices({
    all: true,
  });
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const serviceList = services || [];

  const handleToggleActive = async (
    service: AppointmentService,
    checked: boolean
  ) => {
    setTogglingId(service.id);
    try {
      await saveService({
        id: service.id,
        title: service.title,
        category: service.category,
        description: service.description,
        defaultDurationMinutes: service.defaultDurationMinutes,
        requiresAddress: service.requiresAddress,
        active: checked,
      });
      showAlert(
        checked
          ? `Categoria "${service.title}" ativada.`
          : `Categoria "${service.title}" desativada.`
      );
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Falha ao atualizar status';
      showAlert(`Erro ao atualizar categoria: ${msg}`);
    } finally {
      setTogglingId(null);
    }
  };

  const getCategoryMeta = (category: AppointmentServiceCategory) => {
    switch (category) {
      case 'clergy_sacramental':
        return {
          label: 'Sacramental',
          sub: 'Exclusivo Padres',
          icon: Cross,
        };
      case 'home_visit':
        return {
          label: 'Visita Domiciliar',
          sub: 'Em Residência',
          icon: Home,
        };
      case 'pastoral':
      default:
        return {
          label: 'Pastoral & Escuta',
          sub: 'Aberto / Geral',
          icon: HeartHandshake,
        };
    }
  };

  return (
    <>
      <AppHeader
        links={[
          {
            key: 'agendamentos-hub',
            href: ROUTES.APPOINTMENTS.HOME,
            title: 'Atendimentos',
            icon: CalendarCheck,
          },
          {
            key: 'categorias',
            href: ROUTES.APPOINTMENT_SERVICES.HOME,
            title: 'Categorias de Atendimento',
          },
        ]}
      />
      <main className="max-w-325 w-full min-w-0 px-4 pt-4 pb-16 lg:col-start-2 lg:px-8 lg:pt-8 mx-auto space-y-6">

      {/* Header and Actions */}
      <div className="space-y-2">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <TypographyH1>Categorias de Atendimento</TypographyH1>

          <Link href={ROUTES.APPOINTMENT_SERVICES.ADD}>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Nova Categoria
            </Button>
          </Link>
        </div>

        <Describe>
          Configure os tipos de atendimento pastoral, confissões e visitas domiciliares oferecidos aos fiéis da Paróquia.
        </Describe>
      </div>

      {/* Services List / Cards */}
      {isPending ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="p-5 rounded-2xl bg-white border border-zinc-200 space-y-3">
              <Skeleton className="h-6 w-3/4 rounded-md" />
              <Skeleton className="h-4 w-1/2 rounded-md" />
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-md" />
                <Skeleton className="h-6 w-24 rounded-md" />
              </div>
              <Skeleton className="h-12 w-full rounded-md" />
            </div>
          ))}
        </div>
      ) : serviceList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center space-y-3">
          <Tag className="w-12 h-12 text-zinc-300 mx-auto" />
          <h3 className="text-base font-bold text-zinc-900">
            Nenhuma categoria de atendimento encontrada
          </h3>
          <p className="text-sm text-zinc-500 max-w-md mx-auto">
            Comece criando a primeira categoria de atendimento pastoral para permitir agendamentos.
          </p>
          <div className="pt-2">
            <Link href={ROUTES.APPOINTMENT_SERVICES.ADD}>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Cadastrar Categoria
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {serviceList.map((service) => {
            const meta = getCategoryMeta(service.category);
            const Icon = meta.icon;
            const isToggling = togglingId === service.id;

            return (
              <div
                key={service.id}
                className="bg-white rounded-2xl border border-zinc-200 shadow-2xs hover:shadow-xs transition-all p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Title */}
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 leading-snug">
                      {service.title}
                    </h3>
                    <span className="text-sm text-zinc-500 font-medium">
                      {meta.sub}
                    </span>
                  </div>

                  {/* Description */}
                  {service.description && (
                    <p className="text-sm text-zinc-600 line-clamp-3 leading-relaxed">
                      {service.description}
                    </p>
                  )}

                  {/* Details Badges */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="flex items-center gap-1 text-[11px] text-zinc-600 bg-zinc-50 px-2.5 py-1 rounded-lg border border-zinc-200 font-medium">
                      <Icon className="w-3.5 h-3.5 text-zinc-400" />
                      {meta.label}
                    </span>

                    <span className="flex items-center gap-1 text-[11px] text-zinc-600 bg-zinc-50 px-2.5 py-1 rounded-lg border border-zinc-200 font-medium">
                      <Clock className="w-3.5 h-3.5 text-zinc-400" />
                      {service.defaultDurationMinutes} min
                    </span>

                    {service.requiresAddress ? (
                      <span className="flex items-center gap-1 text-[11px] text-zinc-600 bg-zinc-50 px-2.5 py-1 rounded-lg border border-zinc-200 font-medium">
                        <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                        Requer Endereço
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] text-zinc-500 bg-zinc-50 px-2.5 py-1 rounded-lg border border-zinc-200">
                        Local Paroquial
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <Switch
                      checked={service.active}
                      disabled={isToggling}
                      onCheckedChange={(checked) =>
                        handleToggleActive(service, checked)
                      }
                      aria-label={`Ativar ou desativar categoria ${service.title}`}
                    />
                    <span className="text-xs font-medium text-zinc-600">
                      {service.active ? 'Ativa' : 'Inativa'}
                    </span>
                  </label>

                  <Link href={ROUTES.APPOINTMENT_SERVICES.EDIT(service.id)}>
                    <Button variant="outline" size="sm">
                      <Pencil className="w-3.5 h-3.5 mr-1.5" />
                      Editar
                    </Button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
    </>
  );
}
