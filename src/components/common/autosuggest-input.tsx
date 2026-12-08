'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import {
  Root as InputRoot,
  Control as InputControl,
} from '@/components/common/input';

interface AutosuggestInputProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  maxLength?: number;
}

export function AutosuggestInput({
  id,
  value,
  onChange,
  options,
  placeholder,
  maxLength,
}: AutosuggestInputProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredOptions = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!query) return options;
    const matches = options.filter((opt) =>
      opt.toLowerCase().includes(query)
    );
    return matches.length > 0 ? matches : options;
  }, [options, value]);

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(e) => {
        if (!containerRef.current?.contains(e.relatedTarget as Node)) {
          setOpen(false);
        }
      }}
    >
      <InputRoot>
        <InputControl
          id={id}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            if (!open) setOpen(true);
          }}
        />
        <button
          type="button"
          tabIndex={-1}
          aria-label="Mostrar sugestões de categoria"
          onClick={() => setOpen((prev) => !prev)}
          className="text-zinc-400 hover:text-zinc-700 transition-colors cursor-pointer p-0.5"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </InputRoot>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1.5 z-50 max-h-56 overflow-y-auto rounded-xl border border-zinc-200 bg-white p-1.5 shadow-lg"
        >
          {filteredOptions.map((option) => {
            const isSelected =
              option.toLowerCase() === value.trim().toLowerCase();
            return (
              <li key={option}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onChange(option);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-amber-50 text-amber-900 font-semibold'
                      : 'text-zinc-800 hover:bg-zinc-100'
                  }`}
                >
                  <span>{option}</span>
                  {isSelected && <Check className="w-4 h-4 text-amber-700" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
