'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import * as BaseSelect from '@radix-ui/react-select';
import { Check } from 'lucide-react';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

export interface SelectProps extends SelectPrimitive.SelectProps {
  children: ReactNode;
  placeholder: string;
}

function Select({ children, placeholder, ...props }: SelectProps) {
  return (
    <SelectPrimitive.Root {...props}>
      <SelectPrimitive.Trigger className="flex h-11.5 w-full items-center justify-between gap-2 rounded-xl border border-input px-3.5 py-2 outline-none focus:border-brand-300 focus:ring-4 focus:ring-brand-100 data-placeholder:text-zinc-600 bg-white">
        <SelectPrimitive.Value
          className="text-zinc-900"
          placeholder={placeholder}
        />
        <SelectPrimitive.Icon>
          <ChevronDown className="h-4 w-4 text-zinc-400 shrink-0" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          side="bottom"
          position="popper"
          sideOffset={8}
          className="animate-slide-down-and-fade z-50 w-(--radix-select-trigger-width) overflow-hidden rounded-xl border border-input bg-white shadow-sm"
        >
          <SelectPrimitive.Viewport className="max-h-60 overflow-y-auto">
            {children}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

export type SelectItemProps = BaseSelect.SelectItemProps & {
  text: string;
  description?: string;
};

function SelectItem({ text, description, ...props }: SelectItemProps) {
  return (
    <BaseSelect.Item
      className="flex flex-col items-start gap-0.5 px-3 py-2.5 outline-none data-highlighted:bg-zinc-50"
      {...props}
    >
      <div className="flex items-center w-full justify-between">
        <BaseSelect.ItemText asChild>
          <span className="text-zinc-900 text-left">{text}</span>
        </BaseSelect.ItemText>

        <BaseSelect.ItemIndicator>
          <Check className="h-4 w-4 text-brand-500" />
        </BaseSelect.ItemIndicator>
      </div>

      {description && (
        <span className="text-sm text-zinc-500">{description}</span>
      )}
    </BaseSelect.Item>
  );
}

export { Select, SelectItem };
