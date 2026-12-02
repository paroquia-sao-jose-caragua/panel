'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import {
  CalendarDays,
  CalendarRange,
  Church,
  ChevronDown,
  Check,
  Settings,
} from 'lucide-react';
import { useNavigate } from '@/hooks/use-navigate';
import useAuthStore from '@/stores/useAuthStore';
import { useAreaStore, type PanelArea } from '@/stores/useAreaStore';
import { ROUTES } from '@/constants/routes';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

export interface AreaSelectorProps {
  variant?: 'default' | 'header-dark';
  onAreaChange?: () => void;
}

const AREA_OPTIONS: Array<{
  id: PanelArea;
  label: string;
  description: string;
  icon: React.ElementType;
}> = [
  {
    id: 'agenda',
    label: 'Agenda Pastoral',
    description: 'Atendimentos e agentes',
    icon: CalendarDays,
  },
  {
    id: 'events',
    label: 'Programação & Eventos',
    description: 'Calendário e comunicação',
    icon: CalendarRange,
  },
  {
    id: 'parish',
    label: 'Dados da Paróquia',
    description: 'Informações institucionais',
    icon: Church,
  },
  {
    id: 'settings',
    label: 'Configurações',
    description: 'Gerenciar conta',
    icon: Settings,
  },
];

export function AreaSelector({
  variant = 'default',
  onAreaChange,
}: AreaSelectorProps = {}) {
  const pathname = usePathname();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { currentArea, setArea } = useAreaStore();

  const isDark = variant === 'header-dark';

  const isPastoralAgent = user?.role === 'pastoral_agent';

  // Derive current effective area from pathname
  const effectiveArea: PanelArea = React.useMemo(() => {
    if (
      isPastoralAgent ||
      pathname.startsWith('/agenda-pastoral') ||
      pathname.startsWith('/atendimentos')
    ) {
      return 'agenda';
    }

    if (
      pathname.startsWith('/programacao-e-eventos') ||
      pathname.startsWith('/programacao-paroquial') ||
      pathname.startsWith('/avisos')
    ) {
      return 'events';
    }

    if (pathname.startsWith('/configuracoes')) {
      return 'settings';
    }

    return 'parish';
  }, [pathname, isPastoralAgent]);

  // Keep store in sync
  React.useEffect(() => {
    if (effectiveArea !== currentArea) {
      setArea(effectiveArea);
    }
  }, [effectiveArea, currentArea, setArea]);

  const handleSelectArea = (area: PanelArea) => {
    setArea(area);
    onAreaChange?.();
    if (area === 'agenda') {
      navigate.push(ROUTES.APPOINTMENTS.HOME);
    } else if (area === 'events') {
      navigate.push(ROUTES.CALENDAR.HOME);
    } else if (area === 'settings') {
      navigate.push(ROUTES.SETTINGS.HOME);
    } else {
      navigate.push(ROUTES.COMMUNITIES.HOME);
    }
  };

  if (isPastoralAgent) {
    return (
      <div
        className={cn(
          'flex items-center gap-2 font-semibold text-sm',
          isDark
            ? 'p-0 text-white'
            : 'px-3 py-1.5 rounded-xl bg-zinc-100/80 border border-zinc-200/80 text-zinc-900'
        )}
      >
        <CalendarDays
          className={cn(
            'w-4 h-4 shrink-0',
            isDark ? 'text-brand-300' : 'text-brand-800'
          )}
        />
        <span className="truncate">Agenda Pastoral</span>
      </div>
    );
  }

  const activeOption =
    AREA_OPTIONS.find((option) => option.id === effectiveArea) ??
    AREA_OPTIONS[2];
  const ActiveIcon = activeOption.icon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn(
            'flex items-center gap-2 focus:outline-none transition-all cursor-pointer font-semibold text-sm group min-w-0',
            isDark
              ? 'p-0 bg-transparent border-0 text-white hover:text-brand-200 focus:ring-0'
              : 'gap-2.5 px-3 py-1.5 rounded-xl hover:bg-zinc-100 focus:ring-2 focus:ring-brand-500/20 border border-transparent hover:border-zinc-200/80 text-zinc-900'
          )}
          aria-label="Selecionar módulo de gerenciamento"
        >
          <ActiveIcon
            className={cn(
              'w-4 h-4 shrink-0 transition-colors',
              isDark ? 'text-brand-300' : 'text-brand-800'
            )}
          />

          <span className="truncate">{activeOption.label}</span>

          <ChevronDown
            className={cn(
              'w-3.5 h-3.5 transition-colors shrink-0',
              isDark
                ? 'text-brand-300 group-hover:text-white'
                : 'text-zinc-400 group-hover:text-zinc-700'
            )}
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align={isDark ? 'end' : 'start'}
        sideOffset={8}
        className="w-80 p-2 rounded-2xl bg-white border border-zinc-200 shadow-xl space-y-1 z-50"
      >
        <DropdownMenuLabel className="px-3 pt-2 pb-1 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
          Módulo
        </DropdownMenuLabel>

        {AREA_OPTIONS.map((option) => {
          const Icon = option.icon;
          const isSelected = effectiveArea === option.id;

          return (
            <DropdownMenuItem
              key={option.id}
              onClick={() => handleSelectArea(option.id)}
              className={cn(
                'flex items-start gap-3 p-2.5 rounded-xl transition-colors cursor-pointer',
                isSelected
                  ? 'bg-brand-700/10 text-brand-900 hover:bg-brand-700/10 focus:bg-brand-700/10 focus:text-brand-900'
                  : 'text-zinc-700 hover:bg-brand-700/10 focus:bg-brand-700/10 focus:text-brand-900'
              )}
            >
              <div
                className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors',
                  isSelected
                    ? 'bg-emerald-700 text-white! group-hover/dropdown-menu-item:text-white! group-focus/dropdown-menu-item:text-white!'
                    : 'bg-zinc-100 text-zinc-600 group-hover/dropdown-menu-item:bg-brand-700/15 group-focus/dropdown-menu-item:bg-brand-700/15 group-hover/dropdown-menu-item:text-brand-800! group-focus/dropdown-menu-item:text-brand-800!'
                )}
              >
                <Icon
                  style={isSelected ? { color: '#ffffff' } : undefined}
                  className={cn(
                    'w-4 h-4 transition-colors',
                    isSelected
                      ? 'text-white! group-hover/dropdown-menu-item:text-white! group-focus/dropdown-menu-item:text-white!'
                      : 'text-zinc-600 group-hover/dropdown-menu-item:text-brand-800! group-focus/dropdown-menu-item:text-brand-800!'
                  )}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold leading-tight text-brand-900!">
                    {option.label}
                  </span>
                  {isSelected && (
                    <Check className="w-4 h-4 text-brand-800! shrink-0" />
                  )}
                </div>
                <p className="text-sm text-zinc-500! group-focus/dropdown-menu-item:text-zinc-600! mt-0.5 line-clamp-2">
                  {option.description}
                </p>
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
