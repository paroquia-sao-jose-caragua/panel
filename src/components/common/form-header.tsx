'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { BackButton } from '@/components/common/back-button';
import { TypographyH1 } from '@/components/ui/typography/h1';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface FormHeaderProps {
  backHref: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  rightAction?: React.ReactNode;
  mobileRightAction?: React.ReactNode;
  stepper?: React.ReactNode;
  maxWidthClassName?: string;
  className?: string;
}

export function FormHeader({
  backHref,
  title,
  subtitle,
  leading,
  rightAction,
  mobileRightAction,
  stepper,
  maxWidthClassName = 'max-w-200',
  className,
}: FormHeaderProps) {
  return (
    <header
      className={cn(
        'bg-white border-b border-zinc-200/80 sticky top-0 z-30 lg:z-40 shadow-2xs',
        className
      )}
    >
      {/* Mobile (< sm): Compact app-style bar */}
      <div className="sm:hidden flex items-center justify-between px-3 py-2.5 min-h-13">
        <Button
          variant="ghost"
          size="sm"
          asChild
          className="shrink-0 -ml-1 pl-1.5 pr-3 h-9 text-zinc-700 hover:text-zinc-900"
          aria-label="Voltar"
        >
          <Link href={backHref}>
            <ArrowLeft className="h-5 w-5 stroke-2" />
          </Link>
        </Button>

        <h1 className="flex-1 text-center font-serif font-semibold text-base text-zinc-900 truncate px-1">
          {title}
        </h1>

        <div className="shrink-0 min-w-9 flex items-center justify-end">
          {mobileRightAction || <div className="w-9" />}
        </div>
      </div>

      {/* Tablet & Desktop (sm+): Full header + optional stepper */}
      <div className="hidden sm:block">
        <div
          className={cn(
            'mx-auto w-full px-4 lg:px-8 py-4',
            maxWidthClassName
          )}
        >
          <BackButton href={backHref} />

          <div
            className={cn(
              'flex flex-row items-center gap-4',
              rightAction && 'justify-between',
              (subtitle || leading || rightAction) && 'mt-1'
            )}
          >
            <div className="flex flex-row items-center gap-4 min-w-0">
              {leading}
              <div className="min-w-0">
                <TypographyH1 size="form">{title}</TypographyH1>
                {subtitle && (
                  <span className="block text-sm sm:text-md font-medium text-zinc-500">
                    {subtitle}
                  </span>
                )}
              </div>
            </div>

            {rightAction && <div className="shrink-0">{rightAction}</div>}
          </div>
        </div>

        {stepper && (
          <>
            <Separator />
            <div
              className={cn(
                'flex flex-row items-center justify-start gap-4 sm:gap-8 mx-auto w-full px-4 lg:px-8 py-4',
                maxWidthClassName
              )}
            >
              {stepper}
            </div>
          </>
        )}
      </div>
    </header>
  );
}
