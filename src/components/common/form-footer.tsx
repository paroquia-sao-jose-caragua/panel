'use client';

import React from 'react';
import { useSidebarStore } from '@/stores/useSidebarStore';
import { cn } from '@/lib/utils';

interface FormFooterProps {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
}

export function FormFooter({
  children,
  className,
  innerClassName,
}: FormFooterProps) {
  const { isCollapsed } = useSidebarStore();

  return (
    <div
      className={cn(
        'print:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-zinc-200/80 shadow-[0_-4px_20px_rgba(0,0,0,0.04)] transition-all duration-300',
        'py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:py-4 lg:pb-4',
        isCollapsed ? 'lg:left-20' : 'lg:left-72',
        className
      )}
    >
      <div
        className={cn(
          'mx-auto w-full max-w-200 px-4 lg:px-8 flex items-center justify-between gap-3',
          innerClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}
