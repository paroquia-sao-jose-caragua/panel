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
import { useSearchParams } from 'next/navigation';
import dayjs from 'dayjs';
import 'dayjs/locale/pt-br';
import { ptBR } from 'react-day-picker/locale';
import { useQuery } from '@tanstack/react-query';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  X,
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
import { listCalendarSchedules } from '@/api/calendar/list';
import { useCommunities } from '@/api/communities/use-communities';
import useCalendarStore from '@/stores/useCalendarStore';
import { MassScheduleItem } from '@/components/features/calendar/mass-schedule-item';
import { EventScheduleItem } from '@/components/features/calendar/event-schedule-item';
import { MassScheduleExceptionItem } from '@/components/features/calendar/mass-schedule-exception-item';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

dayjs.locale('pt-br');

function ParochialCalendarContent() {
  const searchParams = useSearchParams();
  const queryDate = searchParams?.get('date');

  const { communities, isPending: isLoadingCommunities } = useCommunities();
  const { calendar, setCalendar } = useCalendarStore();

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
    communityId?: string;
    scheduleType?: 'all' | 'mass' | 'event';
  }>({
    scheduleType: 'all',
  });
  const [openFilter, setOpenFilter] = useState(false);
  const [tempCommunityId, setTempCommunityId] = useState<string>('all');
  const [tempScheduleType, setTempScheduleType] = useState<
    'all' | 'mass' | 'event'
  >('all');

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

  // Month & year for the API query derived from selectedDate
  const selectedMonth = useMemo(
    () => dayjs(selectedDate).month() + 1,
    [selectedDate]
  );
  const selectedYear = useMemo(
    () => dayjs(selectedDate).year(),
    [selectedDate]
  );

  const { isPending, data } = useQuery({
    queryKey: [
      'calendar-schedules',
      selectedYear,
      selectedMonth,
      filters.communityId,
    ],
    queryFn: () =>
      listCalendarSchedules({
        month: selectedMonth,
        year: selectedYear,
        communityId: filters.communityId,
      }),
    refetchOnWindowFocus: false,
  });

  // Sync fetched calendar data with store so item actions (cancel/reschedule/delete) update immediately
  useEffect(() => {
    if (data?.calendar) {
      setCalendar(data.calendar);
    }
  }, [data?.calendar, setCalendar]);

  // Filter schedules by scheduleType if specified
  const filteredCalendarData = useMemo(() => {
    if (!calendar || calendar.length === 0) return [];
    if (!filters.scheduleType || filters.scheduleType === 'all') {
      return calendar;
    }

    return calendar.map((day) => {
      const filteredActive = day.schedules.active.filter((s) => {
        if (filters.scheduleType === 'mass') return s.type === 'mass';
        if (filters.scheduleType === 'event') return s.type === 'event';
        return true;
      });

      const filteredExceptions = day.schedules.exceptions.filter((s) => {
        if (filters.scheduleType === 'mass') return s.type === 'mass';
        if (filters.scheduleType === 'event') return s.type === 'event';
        return true;
      });

      return {
        ...day,
        schedules: {
          active: filteredActive,
          exceptions: filteredExceptions,
        },
      };
    });
  }, [calendar, filters.scheduleType]);

  // Active schedule counts per date for horizontal strip indicator dots
  const activeCountByDate = useMemo(() => {
    const map = new Map<string, number>();
    filteredCalendarData.forEach((day) => {
      if (day.date) {
        map.set(day.date, day.schedules.active.length);
      }
    });
    return map;
  }, [filteredCalendarData]);

  // Schedules for the currently selected day
  const selectedDayGroup = useMemo(() => {
    return filteredCalendarData.find((day) => day.date === selectedDate);
  }, [filteredCalendarData, selectedDate]);

  const activeSchedules = selectedDayGroup?.schedules.active ?? [];
  const exceptionSchedules = selectedDayGroup?.schedules.exceptions ?? [];
  const totalDaySchedules = activeSchedules.length + exceptionSchedules.length;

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
  const hasActiveFilters = Boolean(
    filters.communityId ||
      (filters.scheduleType && filters.scheduleType !== 'all')
  );

  const selectedCommunityName = communities.find(
    (c) => c.id === filters.communityId
  )?.name;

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
  const handleOpenFilter = () => {
    setTempCommunityId(filters.communityId ?? 'all');
    setTempScheduleType(filters.scheduleType ?? 'all');
    setOpenFilter(true);
  };

  const handleApplyFilter = () => {
    setFilters({
      communityId: tempCommunityId === 'all' ? undefined : tempCommunityId,
      scheduleType: tempScheduleType,
    });
    setOpenFilter(false);
  };

  const handleClearFilter = () => {
    setFilters({ scheduleType: 'all' });
    setTempCommunityId('all');
    setTempScheduleType('all');
    setOpenFilter(false);
  };

  return (
    <>
      <AppHeader
        links={[
          {
            key: 'programacao-e-eventos',
            href: ROUTES.CALENDAR.HOME,
            title: 'Programação & Eventos',
            icon: CalendarIcon,
          },
          {
            key: 'calendario',
            href: ROUTES.CALENDAR.VIEW,
            title: 'Calendário Paroquial',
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
                  startMonth={new Date(dayjs().year() - 1, 0)}
                  endMonth={new Date(dayjs().year() + 1, 11)}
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
              const hasSchedules = (activeCountByDate.get(dateStr) || 0) > 0;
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
                        : hasSchedules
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

            {selectedCommunityName && (
              <div className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1 text-sm font-medium text-zinc-800 bg-white border border-zinc-200/80 shadow-2xs">
                <span className="text-zinc-500">Comunidade:</span>
                <span className="font-semibold text-zinc-900">
                  {selectedCommunityName}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="text-zinc-400 hover:text-zinc-800 ml-0.5"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, communityId: undefined }))
                  }
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            {filters.scheduleType && filters.scheduleType !== 'all' && (
              <div className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1 text-sm font-medium text-zinc-800 bg-white border border-zinc-200/80 shadow-2xs">
                <span className="text-zinc-500">Tipo:</span>
                <span className="font-semibold text-zinc-900">
                  {filters.scheduleType === 'mass'
                    ? 'Missas Recorrentes'
                    : 'Eventos Pontuais'}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="text-zinc-400 hover:text-zinc-800 ml-0.5"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, scheduleType: 'all' }))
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

        {/* Conteúdo do Dia: Header outside cards with title, count, and primary add-event action */}
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-zinc-200/80">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-2xl font-semibold text-zinc-900 capitalize font-serif">
                  {selectedDateLabel}
                </h2>
                {isCurrentSelectedToday && (
                  <Badge className="bg-[#11291f] text-white border-transparent font-sans text-xs sm:text-sm px-2.5 py-0.5 font-semibold rounded-full shadow-xs">
                    Hoje
                  </Badge>
                )}
              </div>
              <p className="text-sm text-zinc-500 font-medium mt-0.5">
                {activeSchedules.length === 0
                  ? '0 compromissos ativos'
                  : `${activeSchedules.length} ${
                      activeSchedules.length === 1
                        ? 'compromisso ativo'
                        : 'compromissos ativos'
                    }`}
              </p>
            </div>

            <Button
              asChild
              size="sm"
              className="shrink-0 shadow-2xs"
            >
              <Link href={ROUTES.CALENDAR.ADD_EVENT_WITH_DATE(selectedDate)}>
                <Plus className="h-4 w-4" />
                <span>Adicionar Evento</span>
              </Link>
            </Button>
          </div>

          {/* Schedules of Selected Day */}
          {isPending ? (
            <div className="space-y-3">
              <Skeleton className="h-28 w-full rounded-2xl" />
              <Skeleton className="h-28 w-full rounded-2xl" />
            </div>
          ) : totalDaySchedules === 0 ? (
            /* Empty state for the day */
            <div className="bg-white border border-dashed border-zinc-200/90 rounded-2xl p-10 sm:p-14 text-center shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center mx-auto mb-2">
                <Clock className="w-6 h-6 text-zinc-400" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-zinc-900">
                  Nenhum compromisso programado nesta data
                </h3>
                <p className="text-sm sm:text-sm text-zinc-500 max-w-md mx-auto">
                  Não há missas ou eventos registrados para este dia. Clique em
                  &quot;Adicionar Evento&quot; para criar um novo compromisso.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Active Schedule Cards List */}
              {activeSchedules.length > 0 && (
                <ul className="space-y-3">
                  {activeSchedules.map((schedule, idx) =>
                    schedule.type === 'mass' ? (
                      <MassScheduleItem
                        key={`${selectedDate}-${schedule.type}-active-${schedule.massScheduleId}-${idx}`}
                        exceptionDate={selectedDate}
                        schedule={schedule}
                      />
                    ) : (
                      <EventScheduleItem
                        key={`${selectedDate}-${schedule.type}-active-${schedule.eventScheduleId}-${idx}`}
                        schedule={schedule}
                      />
                    )
                  )}
                </ul>
              )}

              {/* Exceptions (Cancelled Recurring Masses) */}
              {exceptionSchedules.length > 0 && (
                <div className="w-full pt-2">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm font-bold text-zinc-500 uppercase tracking-wider">
                      Atendimentos Recorrentes Cancelados (
                      {exceptionSchedules.length})
                    </span>
                  </div>
                  <ul className="space-y-3">
                    {exceptionSchedules.map((schedule, idx) => (
                      <MassScheduleExceptionItem
                        key={`${selectedDate}-${schedule.type}-exception-${schedule.exception.id}-${idx}`}
                        schedule={schedule}
                      />
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Filter Dialog */}
      <Dialog open={openFilter} onOpenChange={setOpenFilter}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Filtrar Calendário</DialogTitle>
            <DialogDescription>
              Filtre a programação por comunidade ou tipo de compromisso.
            </DialogDescription>
          </DialogHeader>

          <DialogBody>
            <FieldGroup className="gap-4">
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                Comunidade
              </label>
              <Select
                name="communityId"
                placeholder="Todas as comunidades"
                value={tempCommunityId}
                onValueChange={(val) => setTempCommunityId(val)}
              >
                <SelectItem value="all" text="Todas as comunidades" />
                {isLoadingCommunities && (
                  <SelectItem
                    value="loading"
                    text="Carregando comunidades..."
                    disabled
                  />
                )}
                {!isLoadingCommunities &&
                  communities.map((c) => (
                    <SelectItem
                      key={c.id}
                      value={c.id}
                      text={
                        c.type === 'parish_church'
                          ? `Paróquia ${c.name}`
                          : `Capela ${c.name}`
                      }
                    />
                  ))}
              </Select>
            </div>

            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                Tipo de Compromisso
              </label>
              <Select
                name="scheduleType"
                placeholder="Todos os tipos"
                value={tempScheduleType}
                onValueChange={(val) =>
                  setTempScheduleType(val as 'all' | 'mass' | 'event')
                }
              >
                <SelectItem value="all" text="Todos (Missas e Eventos)" />
                <SelectItem value="mass" text="Apenas Missas Recorrentes" />
                <SelectItem value="event" text="Apenas Eventos Pontuais" />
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
    </>
  );
}

export default function ParochialCalendarPage() {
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
      <ParochialCalendarContent />
    </Suspense>
  );
}
