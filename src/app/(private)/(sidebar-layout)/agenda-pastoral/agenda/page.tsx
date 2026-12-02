'use client';

import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
  Suspense,
} from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';
import { ptBR } from 'react-day-picker/locale';
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  X,
  Calendar as CalendarIcon,
  Clock,
  ArrowLeft,
} from 'lucide-react';
import { AppHeader } from '@/components/common/header';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { FieldGroup } from '@/components/ui/field';
import { Select, SelectItem } from '@/components/common/select';
import { Input } from '@/components/ui/input';
import { BackButton } from '@/components/common/back-button';
import {
  useAppointments,
  usePastoralAgents,
  useAppointmentServices,
  useMyPastoralAgent,
} from '@/api/appointments/use-appointments';
import { AppointmentCalendarItem } from '@/components/features/appointments/appointment-calendar-item';
import { NewAppointmentTrigger } from '@/components/features/appointments/new-appointment-trigger';
import type { Appointment } from '@/entities/appointment';
import { ROUTES } from '@/constants/routes';
import useAuthStore from '@/stores/useAuthStore';
import { cn } from '@/lib/utils';

dayjs.locale('pt-br');

function AppointmentsAgendaContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryDate = searchParams?.get('date');

  const { user } = useAuthStore();
  const isPastoralAgent = user?.role === 'pastoral_agent';
  const isStaffSecretaryOrAdmin =
    user?.role === 'admin' || user?.role === 'secretary';

  const { agent: myAgent } = useMyPastoralAgent(isPastoralAgent);
  const { agents, isPending: isLoadingAgents } = usePastoralAgents();
  const { services, isPending: isLoadingServices } = useAppointmentServices();

  const todayStr = useMemo(() => dayjs().format('YYYY-MM-DD'), []);

  // Selected date state (defaults to queryDate if valid, otherwise today)
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    if (queryDate && dayjs(queryDate).isValid()) {
      return queryDate;
    }
    return dayjs().format('YYYY-MM-DD');
  });

  const selectedDateRef = useRef(selectedDate);
  useEffect(() => {
    selectedDateRef.current = selectedDate;
  }, [selectedDate]);

  // Strip scrolling and element refs
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const dayRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const isProgrammaticScroll = useRef<boolean>(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Desktop mouse dragging support
  const isMouseDownRef = useRef<boolean>(false);
  const startXRef = useRef<number>(0);
  const scrollLeftStartRef = useRef<number>(0);
  const hasDraggedRef = useRef<boolean>(false);

  // Calendar popover state
  const [openCalendarPicker, setOpenCalendarPicker] = useState(false);

  // Secondary filters state
  const [filters, setFilters] = useState<{
    agentId?: string;
    serviceId?: string;
  }>({});
  const [openFilter, setOpenFilter] = useState(false);
  const [tempAgentId, setTempAgentId] = useState<string>('all');
  const [tempServiceId, setTempServiceId] = useState<string>('all');

  // Cancellation and WhatsApp state
  const [cancellingAppointment, setCancellingAppointment] =
    useState<Appointment | null>(null);
  const [cancellationReason, setCancellationReason] = useState('');
  const [processingAppointmentId, setProcessingAppointmentId] = useState<
    string | null
  >(null);

  // Rolling list of days (past 60 to next 120 days)
  const daysList = useMemo(() => {
    const today = dayjs();
    const selected = dayjs(selectedDate);
    const defaultStart = today.subtract(60, 'day');
    const defaultEnd = today.add(120, 'day');

    const start = selected.isBefore(defaultStart)
      ? selected.subtract(30, 'day')
      : defaultStart;
    const end = selected.isAfter(defaultEnd)
      ? selected.add(30, 'day')
      : defaultEnd;

    const count = end.diff(start, 'day');
    const list = [];
    for (let i = 0; i <= count; i++) {
      list.push(start.add(i, 'day'));
    }
    return list;
  }, [Math.floor(dayjs(selectedDate).diff(dayjs(), 'day') / 60)]);

  // Stable query window of appointments around current date
  const { queryStartDate, queryEndDate } = useMemo(() => {
    const d = dayjs(selectedDate);
    return {
      queryStartDate: d.subtract(45, 'day').format('YYYY-MM-DD'),
      queryEndDate: d.add(75, 'day').format('YYYY-MM-DD'),
    };
  }, [Math.floor(dayjs(selectedDate).diff(dayjs(), 'day') / 45)]);

  const effectiveAgentId = isPastoralAgent ? myAgent?.id : filters.agentId;

  // Query appointments for the visible window
  const { appointments, isPending, updateStatus } = useAppointments({
    startDate: queryStartDate,
    endDate: queryEndDate,
    status: 'confirmed',
    agentId: effectiveAgentId,
  });

  // Client-side filtering by service if selected
  const filteredAppointments = useMemo(() => {
    let list = (appointments || []).filter(
      (app) => app.status === 'confirmed'
    );
    if (filters.serviceId) {
      list = list.filter((app) => app.serviceId === filters.serviceId);
    }
    return list;
  }, [appointments, filters.serviceId]);

  // Appointment counts per date for horizontal strip indicators
  const confirmedByDate = useMemo(() => {
    const map = new Map<string, number>();
    filteredAppointments.forEach((app) => {
      if (app.appointmentDate) {
        map.set(
          app.appointmentDate,
          (map.get(app.appointmentDate) || 0) + 1
        );
      }
    });
    return map;
  }, [filteredAppointments]);

  // Appointments for the currently selected day
  const dayAppointments = useMemo(() => {
    return filteredAppointments
      .filter((app) => app.appointmentDate === selectedDate)
      .sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  }, [filteredAppointments, selectedDate]);

  // Dynamic month title derived from selected date
  const monthTitle = useMemo(() => {
    const raw = dayjs(selectedDate).locale('pt-br').format('MMMM YYYY');
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }, [selectedDate]);

  // Formatted label for selected date, e.g. "Sábado, 3 de outubro"
  const selectedDateLabel = useMemo(() => {
    const d = dayjs(selectedDate).locale('pt-br');
    const raw = d.format('dddd, D [de] MMMM');
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }, [selectedDate]);

  const isCurrentSelectedToday = selectedDate === todayStr;
  const hasActiveFilters = Boolean(filters.agentId || filters.serviceId);

  // Center a given date element in the container
  const centerDateInView = useCallback(
    (dateStr: string, smooth: boolean = true) => {
      const container = scrollContainerRef.current;
      const element = dayRefs.current.get(dateStr);
      if (!container || !element) return;

      isProgrammaticScroll.current = true;
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      const containerRect = container.getBoundingClientRect();
      const elementRect = element.getBoundingClientRect();
      const containerCenter = containerRect.left + containerRect.width / 2;
      const elementCenter = elementRect.left + elementRect.width / 2;
      const diff = elementCenter - containerCenter;

      if (Math.abs(diff) > 1) {
        container.scrollTo({
          left: container.scrollLeft + diff,
          behavior: smooth ? 'smooth' : ('instant' as ScrollBehavior),
        });
      }

      scrollTimeoutRef.current = setTimeout(
        () => {
          isProgrammaticScroll.current = false;
        },
        smooth ? 450 : 100
      );
    },
    []
  );

  // Initial centering
  useEffect(() => {
    const targetDate =
      queryDate && dayjs(queryDate).isValid()
        ? queryDate
        : selectedDateRef.current;

    const frame = requestAnimationFrame(() => {
      centerDateInView(targetDate, false);
    });
    const timer = setTimeout(() => {
      centerDateInView(targetDate, false);
    }, 100);
    const timer2 = setTimeout(() => {
      centerDateInView(targetDate, false);
    }, 250);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      clearTimeout(timer2);
    };
  }, [centerDateInView, queryDate]);

  // Sync when query parameter 'date' changes
  useEffect(() => {
    if (queryDate && dayjs(queryDate).isValid()) {
      setSelectedDate(queryDate);
      centerDateInView(queryDate, false);
    }
  }, [queryDate, centerDateInView]);

  // Center date on window resize
  useEffect(() => {
    const handleResize = () => {
      centerDateInView(selectedDateRef.current, false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [centerDateInView]);

  // Click on a date in the strip
  const handleDateClick = useCallback(
    (dateStr: string) => {
      if (hasDraggedRef.current) return;
      setSelectedDate(dateStr);
      centerDateInView(dateStr, true);
    },
    [centerDateInView]
  );

  // Chevron step back/forward
  const handlePrevDay = useCallback(() => {
    const prevDate = dayjs(selectedDateRef.current)
      .subtract(1, 'day')
      .format('YYYY-MM-DD');
    setSelectedDate(prevDate);
    centerDateInView(prevDate, true);
  }, [centerDateInView]);

  const handleNextDay = useCallback(() => {
    const nextDate = dayjs(selectedDateRef.current)
      .add(1, 'day')
      .format('YYYY-MM-DD');
    setSelectedDate(nextDate);
    centerDateInView(nextDate, true);
  }, [centerDateInView]);

  const handlePrevMonth = useCallback(() => {
    const prevMonthDate = dayjs(selectedDateRef.current)
      .subtract(1, 'month')
      .format('YYYY-MM-DD');
    setSelectedDate(prevMonthDate);
    requestAnimationFrame(() => centerDateInView(prevMonthDate, true));
  }, [centerDateInView]);

  const handleNextMonth = useCallback(() => {
    const nextMonthDate = dayjs(selectedDateRef.current)
      .add(1, 'month')
      .format('YYYY-MM-DD');
    setSelectedDate(nextMonthDate);
    requestAnimationFrame(() => centerDateInView(nextMonthDate, true));
  }, [centerDateInView]);

  const handleGoToToday = useCallback(() => {
    setSelectedDate(todayStr);
    centerDateInView(todayStr, true);
  }, [todayStr, centerDateInView]);

  // Scroll detection
  const handleScroll = useCallback(() => {
    if (isProgrammaticScroll.current) return;

    if (scrollTimeoutRef.current) {
      clearTimeout(scrollTimeoutRef.current);
    }

    scrollTimeoutRef.current = setTimeout(() => {
      if (isProgrammaticScroll.current) return;

      const container = scrollContainerRef.current;
      if (!container) return;

      const containerRect = container.getBoundingClientRect();
      const containerCenter = containerRect.left + containerRect.width / 2;

      let closestDate = selectedDateRef.current;
      let minDistance = Infinity;

      dayRefs.current.forEach((el, dateStr) => {
        const elRect = el.getBoundingClientRect();
        const elCenter = elRect.left + elRect.width / 2;
        const distance = Math.abs(elCenter - containerCenter);
        if (distance < minDistance) {
          minDistance = distance;
          closestDate = dateStr;
        }
      });

      if (closestDate && closestDate !== selectedDateRef.current) {
        setSelectedDate(closestDate);
      }
    }, 100);
  }, []);

  // Mouse drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    isMouseDownRef.current = true;
    startXRef.current = e.pageX - container.offsetLeft;
    scrollLeftStartRef.current = container.scrollLeft;
    hasDraggedRef.current = false;
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isMouseDownRef.current) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const x = e.pageX - container.offsetLeft;
    const walk = x - startXRef.current;
    if (Math.abs(walk) > 5) {
      hasDraggedRef.current = true;
    }
    container.scrollLeft = scrollLeftStartRef.current - walk;
  };

  const handleMouseUpOrLeave = () => {
    if (isMouseDownRef.current) {
      isMouseDownRef.current = false;
      if (hasDraggedRef.current) {
        handleScroll();
      }
    }
  };

  // Filter dialog handlers
  const handleApplyFilter = () => {
    setFilters({
      agentId: tempAgentId === 'all' ? undefined : tempAgentId,
      serviceId: tempServiceId === 'all' ? undefined : tempServiceId,
    });
    setOpenFilter(false);
  };

  const handleClearFilter = () => {
    setFilters({});
    setTempAgentId('all');
    setTempServiceId('all');
    setOpenFilter(false);
  };

  // Cancellation submission
  const handleCancelSubmit = async () => {
    if (!cancellingAppointment) return;
    const finalReason =
      cancellationReason.trim() || 'Houve um imprevisto na agenda pastoral';

    setProcessingAppointmentId(cancellingAppointment.id);
    try {
      await updateStatus({
        id: cancellingAppointment.id,
        status: 'cancelled',
        cancellationReason: finalReason,
      });

      const cancelledId = cancellingAppointment.id;
      setCancellingAppointment(null);
      setCancellationReason('');

      if (isStaffSecretaryOrAdmin) {
        router.push(ROUTES.APPOINTMENTS.WHATSAPP(cancelledId, 'cancellation'));
      }
    } finally {
      setProcessingAppointmentId(null);
    }
  };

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
            key: 'agenda',
            href: ROUTES.APPOINTMENTS.AGENDA,
            title: 'Agenda',
          },
        ]}
      />

      {/* 1. Sticky Full-Width Horizontal Date Strip Navigation */}
      <section className="sticky top-13 lg:top-16 z-20 w-full bg-white/95 backdrop-blur-md border-b border-t-0 border-x-0 rounded-none border-zinc-200/90 shadow-2xs px-4 py-3 sm:px-6 sm:py-3.5 lg:px-8 space-y-2.5 overflow-x-clip">
        {/* Top Bar of Date Strip: Left "Hoje" back button, perfectly centered "< [icon month] >" */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="justify-self-start">
            {!isCurrentSelectedToday && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleGoToToday}
                className="text-brand-800 bg-brand-50 hover:bg-brand-100 border-brand-200/80"
              >
                <ArrowLeft className="w-3 h-3 text-brand-700" />
                <span>Hoje</span>
              </Button>
            )}
          </div>

          <div className="justify-self-center flex items-center gap-1 sm:gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handlePrevMonth}
              aria-label="Mês anterior"
              className="hidden sm:inline-flex text-zinc-500 hover:text-zinc-900"
            >
              <ChevronLeft className="w-5 h-5" />
            </Button>

            {/* Popover triggered by clicking icon + month title */}
            <Popover
              open={openCalendarPicker}
              onOpenChange={setOpenCalendarPicker}
            >
              <PopoverTrigger asChild>
                <button
                  type="button"
                  title="Escolher uma data específica"
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-1 rounded-full hover:bg-zinc-100 active:bg-zinc-200/70 transition-colors cursor-pointer"
                >
                  <CalendarIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                  <span className="text-base sm:text-lg font-bold text-zinc-900 tracking-tight capitalize font-serif whitespace-nowrap">
                    {monthTitle}
                  </span>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="center">
                <Calendar
                  mode="single"
                  selected={dayjs(selectedDate).toDate()}
                  defaultMonth={dayjs(selectedDate).toDate()}
                  captionLayout="dropdown"
                  lang="pt-BR"
                  locale={ptBR}
                  onSelect={(date) => {
                    if (date) {
                      const dateStr = dayjs(date).format('YYYY-MM-DD');
                      setSelectedDate(dateStr);
                      centerDateInView(dateStr, true);
                      setOpenCalendarPicker(false);
                    }
                  }}
                />
              </PopoverContent>
            </Popover>

            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={handleNextMonth}
              aria-label="Próximo mês"
              className="hidden sm:inline-flex text-zinc-500 hover:text-zinc-900"
            >
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>

          <div aria-hidden="true" />
        </div>

        {/* Rolling Days Strip */}
        <div className="relative flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={handlePrevDay}
            aria-label="Dia anterior"
            className="hidden sm:flex shrink-0 text-zinc-500 hover:text-zinc-900 shadow-2xs"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <div
            ref={scrollContainerRef}
            onScroll={handleScroll}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUpOrLeave}
            onMouseLeave={handleMouseUpOrLeave}
            className="flex items-center gap-1.5 overflow-x-auto select-none py-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden cursor-grab active:cursor-grabbing flex-1"
          >
            {/* Left spacer so the active day centers accurately */}
            <div
              className="shrink-0 pointer-events-none"
              style={{ width: 'calc(50% - 36px)' }}
              aria-hidden="true"
            />

            {daysList.map((d) => {
              const dateStr = d.format('YYYY-MM-DD');
              const isSelected = dateStr === selectedDate;
              const hasAppointments = (confirmedByDate.get(dateStr) || 0) > 0;
              const isToday = dateStr === todayStr;

              const weekDayName = d.locale('pt-br').format('ddd');
              const capWeekDay =
                weekDayName.charAt(0).toUpperCase() +
                weekDayName.slice(1, 3);

              return (
                <button
                  key={dateStr}
                  ref={(el) => {
                    if (el) {
                      dayRefs.current.set(dateStr, el);
                    } else {
                      dayRefs.current.delete(dateStr);
                    }
                  }}
                  type="button"
                  onClick={() => handleDateClick(dateStr)}
                  className={cn(
                    'flex flex-col items-center py-2 px-2.5 rounded-xl transition-all cursor-pointer relative select-none shrink-0 box-content min-w-[52px]',
                    isSelected
                      ? 'bg-[#11291f] text-white shadow-xs scale-105 z-10'
                      : isToday
                      ? 'bg-brand-50 text-brand-900 font-semibold border border-brand-200/80 hover:bg-brand-100'
                      : 'hover:bg-zinc-100 text-zinc-600'
                  )}
                >
                  <span
                    className={cn(
                      'text-[10px] font-semibold mb-0.5 tracking-tight',
                      isSelected ? 'text-[#D6A64A]' : 'text-zinc-400'
                    )}
                  >
                    {capWeekDay}
                  </span>

                  <span
                    className={cn(
                      'text-base font-bold tracking-tight',
                      isSelected ? 'text-white' : 'text-zinc-800',
                      isToday && !isSelected && 'text-brand-800 underline'
                    )}
                  >
                    {d.format('DD')}
                  </span>

                  {/* Indicator dot */}
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full mt-1 transition-opacity',
                      isSelected
                        ? 'bg-[#D6A64A]'
                        : hasAppointments
                        ? 'bg-emerald-600'
                        : 'opacity-0'
                    )}
                  />
                </button>
              );
            })}

            {/* Right spacer so the active day centers accurately */}
            <div
              className="shrink-0 pointer-events-none"
              style={{ width: 'calc(50% - 36px)' }}
              aria-hidden="true"
            />
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            onClick={handleNextDay}
            aria-label="Próximo dia"
            className="hidden sm:flex shrink-0 text-zinc-500 hover:text-zinc-900 shadow-2xs"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </section>

      <main className="max-w-325 w-full px-4 pt-6 sm:pt-7 pb-16 lg:col-start-2 lg:px-8 lg:pt-8 mx-auto">

        {/* Active Filters Tag (Discrete) */}
        {hasActiveFilters && (
          <div className="flex items-center flex-wrap gap-2 mb-5">
            <span className="text-sm font-semibold text-zinc-500 uppercase tracking-wider">
              Filtro ativo:
            </span>

            {filters.agentId && (
              <div className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1 text-sm font-medium text-zinc-800 bg-white border border-zinc-200/80 shadow-2xs">
                <span className="text-zinc-500">Agente:</span>
                <span className="font-semibold text-zinc-900">
                  {agents?.find((a) => a.id === filters.agentId)?.name ||
                    'Agente'}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="text-zinc-400 hover:text-zinc-800 ml-0.5"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, agentId: undefined }))
                  }
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            {filters.serviceId && (
              <div className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1 text-sm font-medium text-zinc-800 bg-white border border-zinc-200/80 shadow-2xs">
                <span className="text-zinc-500">Categoria:</span>
                <span className="font-semibold text-zinc-900">
                  {services?.find((s) => s.id === filters.serviceId)?.title ||
                    'Categoria'}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="text-zinc-400 hover:text-zinc-800 ml-0.5"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, serviceId: undefined }))
                  }
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={handleClearFilter}
              className="h-auto p-0 text-brand-800 font-semibold ml-1"
            >
              Limpar todos
            </Button>
          </div>
        )}

        {/* Conteúdo do Dia: Header outside cards with title, count, and primary action */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-200/80">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-2xl font-semibold text-zinc-900 capitalize font-serif">
                  {selectedDateLabel}
                </h2>
                {isCurrentSelectedToday && (
                  <Badge
                    className="bg-[#11291f] text-white border-transparent font-sans text-xs sm:text-sm px-2.5 py-0.5 font-semibold rounded-full shadow-xs"
                  >
                    Hoje
                  </Badge>
                )}
              </div>
              <p className="text-sm text-zinc-500 font-medium mt-0.5">
                {dayAppointments.length === 0
                  ? '0 agendamentos confirmados'
                  : `${dayAppointments.length} ${
                      dayAppointments.length === 1
                        ? 'agendamento confirmado'
                        : 'agendamentos confirmados'
                    }`}
              </p>
            </div>

            <div className="shrink-0">
              <NewAppointmentTrigger date={selectedDate} />
            </div>
          </div>

          {/* Appointments of Selected Day */}
          {isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-20 w-full rounded-2xl" />
              <Skeleton className="h-20 w-full rounded-2xl" />
            </div>
          ) : dayAppointments.length === 0 ? (
            /* 7. Dia sem atendimentos */
            <div className="bg-white border border-dashed border-zinc-200/90 rounded-2xl p-10 sm:p-14 text-center shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto mb-2">
                <Clock className="w-6 h-6 text-zinc-400" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-zinc-900">
                  Nenhum agendamento confirmado nesta data
                </h3>
                <p className="text-sm sm:text-sm text-zinc-500 max-w-md mx-auto">
                  Os horários livres continuam disponíveis conforme sua grade semanal.
                </p>
              </div>
            </div>
          ) : (
            /* 6. Cards dos Atendimentos */
            <ul className="space-y-3">
              {dayAppointments.map((app) => (
                <AppointmentCalendarItem
                  key={app.id}
                  appointment={app}
                  onCancel={(appointment) => {
                    setCancellingAppointment(appointment);
                    setCancellationReason('');
                  }}
                  onOpenWhatsApp={(appointment) => {
                    router.push(
                      ROUTES.APPOINTMENTS.WHATSAPP(appointment.id, 'reminder')
                    );
                  }}
                  onOpenDetails={(appointment) => {
                    router.push(ROUTES.APPOINTMENTS.DETAILS(appointment.id));
                  }}
                  isStaff={isStaffSecretaryOrAdmin}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      {/* 8. Filtros Dialog */}
      <Dialog open={openFilter} onOpenChange={setOpenFilter}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Filtros da Agenda</DialogTitle>
            <DialogDescription>
              Filtre os agendamentos por agente pastoral responsável ou categoria de atendimento.
            </DialogDescription>
          </DialogHeader>

          <DialogBody>
            <FieldGroup className="gap-4">
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                Agente Pastoral
              </label>
              <Select
                name="agentId"
                placeholder="Todos os agentes pastorais"
                value={tempAgentId}
                onValueChange={(val) => setTempAgentId(val)}
              >
                <SelectItem value="all" text="Todos os agentes pastorais" />
                {isLoadingAgents && (
                  <SelectItem value="loading" text="Carregando agentes..." disabled />
                )}
                {!isLoadingAgents &&
                  (agents || []).map((agent) => (
                    <SelectItem
                      key={agent.id}
                      value={agent.id}
                      text={`${agent.title ? `${agent.title} ` : ''}${agent.name}`}
                    />
                  ))}
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                Categoria / Serviço
              </label>
              <Select
                name="serviceId"
                placeholder="Todas as categorias"
                value={tempServiceId}
                onValueChange={(val) => setTempServiceId(val)}
              >
                <SelectItem value="all" text="Todas as categorias" />
                {isLoadingServices && (
                  <SelectItem value="loading" text="Carregando categorias..." disabled />
                )}
                {!isLoadingServices &&
                  (services || []).map((service) => (
                    <SelectItem
                      key={service.id}
                      value={service.id}
                      text={service.title}
                    />
                  ))}
              </Select>
            </div>
            </FieldGroup>
          </DialogBody>

          <DialogFooter>
            <Button variant="outline" type="button" onClick={handleClearFilter}>
              Limpar Filtros
            </Button>
            <Button
              type="button"
              className="bg-[#11291f] text-white hover:bg-[#1a3d2e]"
              onClick={handleApplyFilter}
              disabled={isPending}
            >
              Aplicar Filtros
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cancellation Dialog */}
      <Dialog
        open={!!cancellingAppointment}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            setCancellingAppointment(null);
            setCancellationReason('');
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {cancellingAppointment?.kind === 'commitment'
                ? 'Cancelar Compromisso'
                : 'Cancelar Atendimento'}
            </DialogTitle>
            <DialogDescription>
              {cancellingAppointment?.kind === 'commitment' ? (
                <>
                  Informe o motivo do cancelamento do compromisso{' '}
                  <strong className="text-zinc-900">
                    {cancellingAppointment?.title || 'Compromisso'}
                  </strong>
                  .
                </>
              ) : (
                <>
                  Informe o motivo do cancelamento do atendimento de{' '}
                  <strong className="text-zinc-900">
                    {cancellingAppointment?.requesterName || 'Fiel'}
                  </strong>
                  .
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <DialogBody>
            <FieldGroup>
              <Input
                name="reason"
                placeholder="Ex: Imprevisto com o sacerdote, recesso paroquial..."
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
              />
            </FieldGroup>
          </DialogBody>

          <DialogFooter>
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                setCancellingAppointment(null);
                setCancellationReason('');
              }}
              disabled={!!processingAppointmentId}
            >
              Voltar
            </Button>
            <Button
              variant="destructive"
              type="button"
              onClick={handleCancelSubmit}
              isLoading={!!processingAppointmentId}
              loadingText="Cancelando..."
            >
              Confirmar Cancelamento
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function AppointmentsAgendaPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-325 w-full px-4 pt-4 pb-16 lg:col-start-2 lg:px-8 lg:pt-8 mx-auto space-y-4">
          <Skeleton className="h-10 w-48 rounded-xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      }
    >
      <AppointmentsAgendaContent />
    </Suspense>
  );
}
