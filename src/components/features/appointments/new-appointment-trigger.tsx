'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import {
  Calendar,
  ChevronDown,
  ChevronRight,
  HeartHandshake,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';

interface NewAppointmentTriggerProps {
  date?: string;
  label?: string;
  className?: string;
  size?: 'default' | 'sm' | 'lg';
  variant?: 'default' | 'outline' | 'ghost';
  fullWidth?: boolean;
  iconOnly?: boolean;
}

export function NewAppointmentTrigger({
  date,
  label = 'Novo agendamento',
  className,
  size = 'sm',
  variant = 'default',
  fullWidth = false,
  iconOnly = false,
}: NewAppointmentTriggerProps) {
  const [sheetOpen, setSheetOpen] = useState(false);

  const buildHref = (kind: 'appointment' | 'commitment') => {
    const params = new URLSearchParams();
    params.set('kind', kind);
    if (date) {
      params.set('date', date);
    }
    return `${ROUTES.APPOINTMENTS.ADD}?${params.toString()}`;
  };

  useEffect(() => {
    if (!sheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [sheetOpen]);

  return (
    <>
      {/* Desktop (sm+): Dropdown Menu */}
      <div className={cn('hidden sm:inline-flex', fullWidth && 'sm:flex w-full')}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            {iconOnly ? (
              <Button
                type="button"
                size="icon-sm"
                variant={variant}
                aria-label={label}
                title={label}
                className={cn(
                  'rounded-full cursor-pointer shrink-0',
                  variant === 'ghost' && 'text-zinc-500 hover:text-zinc-900',
                  className
                )}
              >
                <Plus className="w-4 h-4" />
              </Button>
            ) : (
              <Button
                type="button"
                size={size}
                variant={variant}
                className={cn(
                  'gap-1.5 h-9 text-sm cursor-pointer shadow-2xs shrink-0',
                  variant === 'outline' && 'border-zinc-200 justify-between',
                  fullWidth && 'w-full',
                  className
                )}
              >
                {variant === 'default' && <Plus className="w-4 h-4" />}
                <span>{label}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-80 ml-0.5" />
              </Button>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="w-72 rounded-2xl p-1.5 shadow-lg border-zinc-200/90 z-50"
          >
            <DropdownMenuItem asChild className="rounded-xl p-2.5 cursor-pointer">
              <Link
                href={buildHref('appointment')}
                className="flex items-start gap-3"
              >
                <div className="size-9 rounded-xl bg-[#fef8ed] text-[#B8872E] border border-[#f2dfb8]/80 flex items-center justify-center shrink-0 mt-0.5">
                  <HeartHandshake className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="font-semibold text-sm text-zinc-900 block">
                    Atendimento ao Fiel
                  </span>
                  <span className="text-xs text-zinc-500 block leading-snug mt-0.5">
                    Confissão, direção espiritual ou visita a enfermos
                  </span>
                </div>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild className="rounded-xl p-2.5 cursor-pointer mt-1">
              <Link
                href={buildHref('commitment')}
                className="flex items-start gap-3"
              >
                <div className="size-9 rounded-xl bg-[#fef8ed] text-[#B8872E] border border-[#f2dfb8]/80 flex items-center justify-center shrink-0 mt-0.5">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <span className="font-semibold text-sm text-zinc-900 block">
                    Compromisso Interno
                  </span>
                  <span className="text-xs text-zinc-500 block leading-snug mt-0.5">
                    Reunião, formação, missa ou celebração
                  </span>
                </div>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Mobile (< sm): App-style Bottom Sheet Trigger */}
      <div className={cn('inline-flex sm:hidden', fullWidth && 'flex w-full')}>
        {iconOnly ? (
          <Button
            type="button"
            size="icon-sm"
            variant={variant}
            onClick={() => setSheetOpen(true)}
            aria-label={label}
            title={label}
            className={cn(
              'rounded-full cursor-pointer shrink-0',
              variant === 'ghost' && 'text-zinc-500 hover:text-zinc-900',
              className
            )}
          >
            <Plus className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            type="button"
            size={size}
            variant={variant}
            onClick={() => setSheetOpen(true)}
            className={cn(
              'gap-1.5 h-9 text-sm cursor-pointer shadow-2xs shrink-0',
              variant === 'outline' && 'border-zinc-200 justify-between',
              fullWidth && 'w-full',
              className
            )}
          >
            {variant === 'default' && <Plus className="w-4 h-4" />}
            <span>{label}</span>
            {variant === 'outline' && <ChevronRight className="w-4 h-4 text-zinc-400" />}
          </Button>
        )}
      </div>

      {/* Mobile Bottom Sheet (rendered via portal to escape sticky/backdrop-blur containing blocks) */}
      {sheetOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 sm:hidden flex flex-col justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Escolher tipo de agendamento"
          >
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px] animate-in fade-in duration-200"
              onClick={() => setSheetOpen(false)}
            />

            {/* Sheet Panel */}
            <div className="relative z-10 bg-white rounded-t-3xl shadow-2xl border-t border-zinc-200/80 px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] space-y-4 animate-in slide-in-from-bottom duration-200">
              <div className="w-10 h-1.5 rounded-full bg-zinc-300 mx-auto" />

              <div className="px-1">
                <h3 className="text-base font-bold text-zinc-900 font-serif">
                  Novo Agendamento
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Escolha o que deseja registrar na agenda pastoral
                </p>
              </div>

              <div className="space-y-2.5">
                <Link
                  href={buildHref('appointment')}
                  onClick={() => setSheetOpen(false)}
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-zinc-200/90 bg-zinc-50/50 active:scale-[0.99] active:bg-zinc-100/80 transition-all"
                >
                  <div className="size-11 rounded-xl bg-[#fef8ed] text-[#B8872E] border border-[#f2dfb8]/80 flex items-center justify-center shrink-0">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-semibold text-sm text-zinc-900 block">
                      Atendimento ao Fiel
                    </span>
                    <span className="text-xs text-zinc-500 block leading-snug mt-0.5">
                      Confissão, direção espiritual ou visita a enfermos
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                </Link>

                <Link
                  href={buildHref('commitment')}
                  onClick={() => setSheetOpen(false)}
                  className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-zinc-200/90 bg-zinc-50/50 active:scale-[0.99] active:bg-zinc-100/80 transition-all"
                >
                  <div className="size-11 rounded-xl bg-[#fef8ed] text-[#B8872E] border border-[#f2dfb8]/80 flex items-center justify-center shrink-0">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="font-semibold text-sm text-zinc-900 block">
                      Compromisso Interno
                    </span>
                    <span className="text-xs text-zinc-500 block leading-snug mt-0.5">
                      Reunião, formação, missa ou celebração
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                </Link>
              </div>

              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setSheetOpen(false)}
                className="w-full"
              >
                Cancelar
              </Button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
