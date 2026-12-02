'use client';

import React, { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ptBR } from 'date-fns/locale';
import {
  BarChart3,
  Calendar as CalendarIcon,
  FileText,
  Monitor,
  RefreshCw,
  Settings,
  ShieldAlert,
  Smartphone,
  Tablet,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppHeader } from '@/components/common/header';
import { TypographyH1 } from '@/components/ui/typography/h1';
import { Describe } from '@/components/ui/typography/describe';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { ROUTES } from '@/constants/routes';
import { getSiteVisitStats, type SiteVisitPeriod } from '@/api/site-visits';
import useAuthStore from '@/stores/useAuthStore';

const ALLOWED_ROLES = new Set(['admin', 'secretary', 'user']);

const PERIOD_OPTIONS: {
  label: string;
  value: SiteVisitPeriod;
  chartLabel: string;
  inPeriodLabel: string;
}[] = [
  {
    label: 'Hoje',
    value: 'today',
    chartLabel: 'Hoje',
    inPeriodLabel: 'hoje',
  },
  {
    label: 'Ontem',
    value: 'yesterday',
    chartLabel: 'Ontem',
    inPeriodLabel: 'ontem',
  },
  {
    label: '7 dias',
    value: '7d',
    chartLabel: 'Últimos 7 dias',
    inPeriodLabel: 'nos últimos 7 dias',
  },
  {
    label: '14 dias',
    value: '14d',
    chartLabel: 'Últimos 14 dias',
    inPeriodLabel: 'nos últimos 14 dias',
  },
  {
    label: '30 dias',
    value: '30d',
    chartLabel: 'Últimos 30 dias',
    inPeriodLabel: 'nos últimos 30 dias',
  },
];

function formatShortDate(isoDate: string) {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}`;
}

function formatFullDate(isoDate: string) {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

function toIsoDate(date: Date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function parseIsoDate(isoDate: string) {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function getFriendlyPathLabel(path: string) {
  if (path === '/') return 'Página Inicial';
  if (path.startsWith('/agendamentos/acompanhar')) return 'Acompanhar Agendamento';
  if (path.startsWith('/agendamentos')) return 'Agendamento Online';
  if (path.startsWith('/agenda')) return 'Agenda e Missas';
  if (path.startsWith('/liturgia')) return 'Liturgia Diária';
  if (path.startsWith('/comunidades')) return 'Comunidades';
  if (path.startsWith('/clerigos')) return 'Clérigos';
  if (path.startsWith('/quero-contribuir')) return 'Quero Contribuir';
  if (path.startsWith('/mural-de-avisos')) return 'Mural de Avisos';
  if (path.startsWith('/contato')) return 'Contato';
  return path;
}

export default function SiteVisitsPage() {
  const { user: currentUser } = useAuthStore();
  const [period, setPeriod] = useState<SiteVisitPeriod>('30d');
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [datePopoverOpen, setDatePopoverOpen] = useState(false);

  const selectedPeriod = useMemo(() => {
    if (selectedDate) {
      const formatted = formatFullDate(selectedDate);
      return {
        label: formatted,
        chartLabel: `Dia ${formatted}`,
        inPeriodLabel: `em ${formatted}`,
      };
    }

    return (
      PERIOD_OPTIONS.find((option) => option.value === period) ??
      PERIOD_OPTIONS[PERIOD_OPTIONS.length - 1]
    );
  }, [period, selectedDate]);

  const isAuthorized = Boolean(
    currentUser?.role && ALLOWED_ROLES.has(currentUser.role)
  );

  const { data, isPending, isFetching, refetch } = useQuery({
    queryKey: [
      'site-visit-stats',
      selectedDate ? `date:${selectedDate}` : period,
    ],
    queryFn: () =>
      getSiteVisitStats(selectedDate ? { date: selectedDate } : { period }),
    enabled: isAuthorized,
    refetchOnWindowFocus: false,
  });

  const stats = data?.stats;

  const chartData = useMemo(() => {
    return (stats?.dailySeries || []).map((item) => ({
      date: item.date,
      label: formatShortDate(item.date),
      acessos: item.totalCount ?? item.count,
      unicos: item.uniqueCount ?? item.count,
      paginas: item.pageViews ?? item.count,
    }));
  }, [stats?.dailySeries]);

  const totalDevicesInPeriod = useMemo(() => {
    if (!stats) return 0;
    return (
      stats.deviceBreakdown.mobile +
      stats.deviceBreakdown.desktop +
      stats.deviceBreakdown.tablet
    );
  }, [stats]);

  const periodMetrics = useMemo(() => {
    const series = stats?.dailySeries || [];
    const uniqueCount =
      stats?.periodUniqueCount ??
      series.reduce((acc, item) => acc + (item.uniqueCount ?? item.count), 0);
    const accessCount =
      stats?.periodAccessCount ??
      series.reduce((acc, item) => acc + (item.totalCount ?? item.count), 0);
    const pageViews =
      stats?.periodPageViews ??
      series.reduce((acc, item) => acc + (item.pageViews ?? item.count), 0);

    const periodDays = Math.max(stats?.periodDays || series.length || 1, 1);
    const avgDailyUnique = Math.round(uniqueCount / periodDays);
    const pagesPerAccess =
      accessCount > 0 ? (pageViews / accessCount).toFixed(1).replace('.', ',') : '0';

    const calcDelta = (current: number, previous?: number) => {
      if (previous === undefined || previous === 0) return null;
      return Math.round(((current - previous) / previous) * 100);
    };

    const uniqueDelta = calcDelta(uniqueCount, stats?.previousUniqueCount);
    const pageViewsDelta = calcDelta(pageViews, stats?.previousPageViews);

    const mobile = stats?.deviceBreakdown.mobile ?? 0;
    const desktop = stats?.deviceBreakdown.desktop ?? 0;
    const tablet = stats?.deviceBreakdown.tablet ?? 0;
    const totalDevices = mobile + desktop + tablet;

    const mobilePct = totalDevices > 0 ? Math.round((mobile / totalDevices) * 100) : 0;
    const desktopPct = totalDevices > 0 ? Math.round((desktop / totalDevices) * 100) : 0;
    const tabletPct = totalDevices > 0 ? Math.round((tablet / totalDevices) * 100) : 0;

    const deviceCandidates = [
      { key: 'mobile' as const, label: 'Celular', count: mobile, pct: mobilePct },
      { key: 'desktop' as const, label: 'Computador', count: desktop, pct: desktopPct },
      { key: 'tablet' as const, label: 'Tablet', count: tablet, pct: tabletPct },
    ].sort((a, b) => b.count - a.count);

    const dominantDevice = totalDevices > 0 ? deviceCandidates[0] : null;

    const topPath = stats?.topPaths?.[0] ?? null;
    const topPathPct =
      topPath && pageViews > 0 ? Math.round((topPath.count / pageViews) * 100) : 0;

    return {
      uniqueCount,
      accessCount,
      pageViews,
      periodDays,
      avgDailyUnique,
      pagesPerAccess,
      uniqueDelta,
      pageViewsDelta,
      mobilePct,
      desktopPct,
      tabletPct,
      dominantDevice,
      topPath,
      topPathPct,
    };
  }, [stats]);

  const maxPathCount = useMemo(() => {
    if (!stats?.topPaths?.length) return 1;
    return Math.max(...stats.topPaths.map((p) => p.count), 1);
  }, [stats?.topPaths]);

  if (!isAuthorized) {
    return (
      <>
        <AppHeader
          links={[
            {
              key: 'settings',
              href: ROUTES.SETTINGS.HOME,
              title: 'Configurações',
              icon: Settings,
            },
            {
              key: 'site-visits',
              href: ROUTES.SETTINGS.SITE_VISITS,
              title: 'Acessos ao Site',
              icon: BarChart3,
            },
          ]}
        />
        <main className="max-w-325 w-full px-4 pt-8 pb-16 lg:col-start-2 lg:px-8 mx-auto">
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-10 text-center space-y-3 shadow-2xs">
            <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto" />
            <h2 className="text-lg font-bold text-zinc-900">
              Acesso restrito
            </h2>
            <p className="text-sm text-zinc-500 max-w-md mx-auto">
              Apenas administradores e a secretaria têm permissão para visualizar
              as estatísticas de acesso ao site público.
            </p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <AppHeader
        links={[
          {
            key: 'settings',
            href: ROUTES.SETTINGS.HOME,
            title: 'Configurações',
            icon: Settings,
          },
          {
            key: 'site-visits',
            href: ROUTES.SETTINGS.SITE_VISITS,
            title: 'Acessos ao Site',
            icon: BarChart3,
          },
        ]}
      />

      <main className="max-w-325 w-full px-4 pt-4 pb-16 lg:col-start-2 lg:px-8 lg:pt-8 mx-auto space-y-6">
        {/* Header */}
        <div>
          <TypographyH1>Acessos ao Site</TypographyH1>
          <Describe className="mt-1">
            Acessos totais, visitantes únicos e páginas mais lidas no site
            público (contabilizados após 5s de permanência, sem dados pessoais
            e com filtro automático de robôs).
          </Describe>
        </div>

        {/* Period Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex flex-wrap rounded-xl border border-zinc-200 bg-white p-1 shadow-2xs">
            {PERIOD_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  setSelectedDate(null);
                  setPeriod(option.value);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition cursor-pointer ${
                  !selectedDate && period === option.value
                    ? 'bg-[#18351E] text-white shadow-2xs'
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <Popover open={datePopoverOpen} onOpenChange={setDatePopoverOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className={`gap-1.5 h-9 rounded-xl ${
                  selectedDate
                    ? 'bg-[#18351E] text-white border-[#18351E] hover:bg-[#18351E]/90 hover:text-white'
                    : 'bg-white text-zinc-700 border-zinc-200'
                }`}
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>
                  {selectedDate
                    ? formatFullDate(selectedDate)
                    : 'Dia específico'}
                </span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                locale={ptBR}
                selected={selectedDate ? parseIsoDate(selectedDate) : undefined}
                disabled={{ after: new Date() }}
                onSelect={(date) => {
                  if (date) {
                    setSelectedDate(toIsoDate(date));
                    setDatePopoverOpen(false);
                  }
                }}
              />
            </PopoverContent>
          </Popover>

          {selectedDate && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedDate(null)}
              className="gap-1 h-9 text-xs text-zinc-500 hover:text-zinc-900"
            >
              <X className="w-3.5 h-3.5" />
              <span>Limpar data</span>
            </Button>
          )}

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="gap-1.5 h-9"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`}
            />
            <span className="hidden sm:inline">Atualizar</span>
          </Button>
        </div>

        {/* Summary KPI Cards (reactive to selected filter) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {isPending ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))
          ) : (
            <>
              {/* 1. Acessos únicos */}
              <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Acessos únicos
                  </span>
                  <div className="size-8 rounded-lg bg-[#fef8ed] text-[#B8872E] flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <p className="text-2xl font-bold text-zinc-900 leading-tight">
                      {periodMetrics.uniqueCount}
                    </p>
                    {periodMetrics.uniqueDelta !== null && (
                      <span
                        className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                          periodMetrics.uniqueDelta >= 0
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {periodMetrics.uniqueDelta >= 0 ? '+' : ''}
                        {periodMetrics.uniqueDelta}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 mt-1 truncate">
                    {periodMetrics.periodDays > 1
                      ? `${periodMetrics.accessCount} acessos totais · ${periodMetrics.avgDailyUnique}/dia`
                      : `${periodMetrics.accessCount} acessos totais ${selectedPeriod.inPeriodLabel}`}
                  </p>
                </div>
              </div>

              {/* 2. Total de páginas acessadas */}
              <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Páginas acessadas
                  </span>
                  <div className="size-8 rounded-lg bg-[#fef8ed] text-[#B8872E] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <p className="text-2xl font-bold text-zinc-900 leading-tight">
                      {periodMetrics.pageViews}
                    </p>
                    {periodMetrics.pageViewsDelta !== null && (
                      <span
                        className={`text-xs font-semibold px-1.5 py-0.5 rounded-md ${
                          periodMetrics.pageViewsDelta >= 0
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {periodMetrics.pageViewsDelta >= 0 ? '+' : ''}
                        {periodMetrics.pageViewsDelta}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500 mt-1 truncate">
                    {periodMetrics.pagesPerAccess} páginas por acesso
                  </p>
                </div>
              </div>

              {/* 3. Acessos por dispositivo */}
              <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Por dispositivo
                  </span>
                  <div className="size-8 rounded-lg bg-[#fef8ed] text-[#B8872E] flex items-center justify-center shrink-0">
                    {periodMetrics.dominantDevice?.key === 'desktop' ? (
                      <Monitor className="w-4 h-4" />
                    ) : periodMetrics.dominantDevice?.key === 'tablet' ? (
                      <Tablet className="w-4 h-4" />
                    ) : (
                      <Smartphone className="w-4 h-4" />
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-2xl font-bold text-zinc-900 leading-tight truncate">
                    {periodMetrics.dominantDevice
                      ? `${periodMetrics.dominantDevice.label} · ${periodMetrics.dominantDevice.pct}%`
                      : 'Sem dados'}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1 truncate">
                    {periodMetrics.mobilePct}% celular · {periodMetrics.desktopPct}% PC ·{' '}
                    {periodMetrics.tabletPct}% tablet
                  </p>
                </div>
              </div>

              {/* 4. Página mais acessada */}
              <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 shadow-2xs space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Página mais acessada
                  </span>
                  <div className="size-8 rounded-lg bg-[#fef8ed] text-[#B8872E] flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                </div>
                <div>
                  <p
                    className="text-xl font-bold text-zinc-900 leading-tight truncate"
                    title={
                      periodMetrics.topPath
                        ? getFriendlyPathLabel(periodMetrics.topPath.path)
                        : undefined
                    }
                  >
                    {periodMetrics.topPath
                      ? getFriendlyPathLabel(periodMetrics.topPath.path)
                      : '—'}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1 truncate">
                    {periodMetrics.topPath
                      ? `${periodMetrics.topPath.count} visualizações (${periodMetrics.topPathPct}%)`
                      : `Nenhuma página ${selectedPeriod.inPeriodLabel}`}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Discrete Historical Reference */}
        {!isPending && stats && (
          <p className="text-xs text-zinc-500 px-1">
            Acumulado geral desde o início:{' '}
            <strong className="font-semibold text-zinc-700">
              {stats.totalCount}
            </strong>{' '}
            acessos únicos ·{' '}
            <strong className="font-semibold text-zinc-700">
              {stats.totalAccessCount}
            </strong>{' '}
            acessos totais ·{' '}
            <strong className="font-semibold text-zinc-700">
              {stats.totalPageViews}
            </strong>{' '}
            páginas vistas
          </p>
        )}

        {/* Daily Visits Chart */}
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="pb-3 border-b border-zinc-100">
            <h2 className="text-lg font-bold text-zinc-900">
              Evolução diária de acessos
            </h2>
            <p className="text-xs text-zinc-500">
              {selectedPeriod.chartLabel} — comparativo entre acessos totais,
              visitantes únicos e visualizações de páginas
            </p>
          </div>

          {isPending ? (
            <Skeleton className="h-72 w-full rounded-xl" />
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e4e4e7"
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: '#71717a' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e4e4e7' }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12, fill: '#71717a' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#f4f4f5' }}
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e4e4e7',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                      fontSize: '13px',
                    }}
                    labelFormatter={(label) => `Dia ${label}`}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Bar
                    dataKey="acessos"
                    name="Acessos totais"
                    fill="#B8872E"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="unicos"
                    name="Visitantes únicos"
                    fill="#18351E"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="paginas"
                    name="Páginas vistas"
                    fill="#3b82f6"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Bottom 2-Column Breakdown: Devices + Top Pages */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Device Breakdown */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="pb-3 border-b border-zinc-100">
              <h2 className="text-lg font-bold text-zinc-900">
                Acessos por dispositivo
              </h2>
              <p className="text-xs text-zinc-500">
                Distribuição dos acessos {selectedPeriod.inPeriodLabel}
              </p>
            </div>

            {isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
              </div>
            ) : (
              <div className="space-y-4">
                {[
                  {
                    key: 'mobile',
                    label: 'Celular',
                    count: stats?.deviceBreakdown.mobile ?? 0,
                    icon: Smartphone,
                    barClass: 'bg-emerald-700',
                  },
                  {
                    key: 'desktop',
                    label: 'Computador',
                    count: stats?.deviceBreakdown.desktop ?? 0,
                    icon: Monitor,
                    barClass: 'bg-[#B8872E]',
                  },
                  {
                    key: 'tablet',
                    label: 'Tablet',
                    count: stats?.deviceBreakdown.tablet ?? 0,
                    icon: Tablet,
                    barClass: 'bg-blue-600',
                  },
                ].map((device) => {
                  const pct =
                    totalDevicesInPeriod > 0
                      ? Math.round((device.count / totalDevicesInPeriod) * 100)
                      : 0;
                  const Icon = device.icon;

                  return (
                    <div key={device.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-2 font-medium text-zinc-800">
                          <Icon className="w-4 h-4 text-zinc-500" />
                          {device.label}
                        </span>
                        <span className="font-semibold text-zinc-900">
                          {device.count}{' '}
                          <span className="text-xs font-normal text-zinc-500">
                            ({pct}%)
                          </span>
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${device.barClass}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Top Pages */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="pb-3 border-b border-zinc-100">
              <h2 className="text-lg font-bold text-zinc-900">
                Páginas mais acessadas
              </h2>
              <p className="text-xs text-zinc-500">
                Páginas com pelo menos 5s de leitura {selectedPeriod.inPeriodLabel}
              </p>
            </div>

            {isPending ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
                <Skeleton className="h-10 w-full rounded-xl" />
              </div>
            ) : !stats?.topPaths?.length ? (
              <div className="py-8 text-center text-sm text-zinc-500">
                Ainda não há visualizações registradas neste período.
              </div>
            ) : (
              <div className="space-y-3">
                {stats.topPaths.map((item) => {
                  const pct = Math.round((item.count / maxPathCount) * 100);
                  return (
                    <div key={item.path} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-sm">
                        <div className="min-w-0">
                          <span className="font-medium text-zinc-800 block truncate">
                            {getFriendlyPathLabel(item.path)}
                          </span>
                          <span className="text-xs text-zinc-400 font-mono block truncate">
                            {item.path}
                          </span>
                        </div>
                        <span className="font-bold text-zinc-900 shrink-0">
                          {item.count}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-zinc-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#18351E]/80"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}
