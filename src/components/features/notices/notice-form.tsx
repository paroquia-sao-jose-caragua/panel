'use client';

import React from 'react';
import { FieldLabel } from '@/components/ui/field';
import {
  Root as InputRoot,
  Control as InputControl,
} from '@/components/common/input';
import { Select, SelectItem } from '@/components/common/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { ImageLightbox } from '@/components/ui/image-lightbox';
import type { NoticeCoverPosition, NoticeScope } from '@/entities/notice';
import { Trash2, Calendar, CalendarDays } from 'lucide-react';
import { NoticeCoverField } from './notice-cover-field';
import { getNoticeImageUrl, NoticeImageUpload } from './notice-image-field';

export const NOTICE_CATEGORIES = [
  'Comunicado',
  'Celebrações',
  'Institucional',
  'Pastoral',
  'Eventos',
  'Liturgia',
  'Datas especiais',
];

export interface NoticeFormValues {
  scope: NoticeScope;
  title: string;
  summary: string;
  description: string;
  category: string;
  imageId: string;
  coverImageId: string;
  coverPosition: NoticeCoverPosition;
  featured: boolean;
  actionText: string;
  actionUrl: string;
  eventDate: string;
  eventTime: string;
  eventLocation: string;
  active: boolean;
  startsAt: string;
  endsAt: string;
}

interface NoticeFormProps {
  values: NoticeFormValues;
  onChange: (
    field: keyof NoticeFormValues,
    value: NoticeFormValues[keyof NoticeFormValues]
  ) => void;
  errors?: Record<string, string>;
}

/**
 * Converte ISO UTC para string "YYYY-MM-DDTHH:mm" no fuso de Brasília (UTC-03:00).
 */
export function toLocalDateTimeInput(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';

  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? '00';
  const hour = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')}T${hour}:${get('minute')}`;
}

/**
 * Converte "YYYY-MM-DDTHH:mm" (horário de Brasília, UTC-03:00) para ISO UTC.
 */
export function toIsoOrNull(localDateTime: string): string | null {
  if (!localDateTime) return null;
  const normalized =
    localDateTime.length === 16 ? `${localDateTime}:00-03:00` : localDateTime;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}

export function validateNoticeFormValues(
  values: NoticeFormValues
): Record<string, string> {
  const newErrors: Record<string, string> = {};

  if (!values.category.trim()) {
    newErrors.category = 'Categoria é obrigatória';
  }
  if (!values.title.trim()) {
    newErrors.title = 'Título é obrigatório';
  }
  if (!values.summary.trim()) {
    newErrors.summary = 'Resumo é obrigatório';
  }
  if (!values.description.trim()) {
    newErrors.description = 'Conteúdo completo é obrigatório';
  }
  if (!values.startsAt) {
    newErrors.startsAt = 'Data de início da exibição é obrigatória';
  }
  if (!values.endsAt) {
    newErrors.endsAt = 'Data de encerramento da exibição é obrigatória';
  }

  if (values.startsAt && values.endsAt) {
    const startIso = toIsoOrNull(values.startsAt);
    const endIso = toIsoOrNull(values.endsAt);
    if (!startIso) {
      newErrors.startsAt = 'Data de início inválida';
    }
    if (!endIso) {
      newErrors.endsAt = 'Data de encerramento inválida';
    }
    if (startIso && endIso && new Date(endIso) <= new Date(startIso)) {
      newErrors.endsAt =
        'A data de encerramento deve ser posterior à data de início';
    }
  }

  return newErrors;
}

export function NoticeForm({ values, onChange, errors }: NoticeFormProps) {
  // Avisos antigos podem ter uma categoria fora da lista; ela é preservada
  const categories =
    values.category && !NOTICE_CATEGORIES.includes(values.category)
      ? [...NOTICE_CATEGORIES, values.category]
      : NOTICE_CATEGORIES;

  return (
    <div className="space-y-6">
      {/* Conteúdo principal */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-5 shadow-2xs space-y-4">
        <div className="space-y-2">
          <FieldLabel>
            Abrangência do Aviso <span className="text-red-500">*</span>
          </FieldLabel>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                value: 'parish' as const,
                label: 'Paroquial',
                description: 'Aviso da Paróquia São José',
              },
              {
                value: 'diocesan' as const,
                label: 'Diocesano',
                description: 'Comunicado da Diocese de Caraguatatuba',
              },
            ].map((option) => {
              const selected = values.scope === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onChange('scope', option.value)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-brand-700 bg-brand-50/60 text-zinc-900'
                      : 'border-zinc-200 hover:border-zinc-300 bg-white'
                  }`}
                >
                  <div className="font-semibold text-sm">{option.label}</div>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {option.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <FieldLabel htmlFor="notice-category">
            Categoria <span className="text-red-500">*</span>
          </FieldLabel>
          <Select
            value={values.category}
            // O Radix pode emitir '' quando o valor chega depois da tela
            onValueChange={(val) => val && onChange('category', val)}
            placeholder="Selecione uma categoria"
          >
            {categories.map((category) => (
              <SelectItem key={category} value={category} text={category} />
            ))}
          </Select>
          {errors?.category && (
            <p className="text-xs text-red-600 font-medium">
              {errors.category}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <FieldLabel htmlFor="notice-title">
            Título do Aviso <span className="text-red-500">*</span>
          </FieldLabel>
          <InputRoot>
            <InputControl
              id="notice-title"
              placeholder="Ex: Encerramento da Catequese 2026"
              value={values.title}
              onChange={(e) => onChange('title', e.target.value)}
              maxLength={255}
            />
          </InputRoot>
          {errors?.title && (
            <p className="text-xs text-red-600 font-medium">{errors.title}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <FieldLabel htmlFor="notice-summary">
            Resumo <span className="text-red-500">*</span>
          </FieldLabel>
          <InputRoot>
            <InputControl
              id="notice-summary"
              placeholder="Texto breve exibido nos cards e no sininho do site"
              value={values.summary}
              onChange={(e) => onChange('summary', e.target.value)}
              maxLength={500}
            />
          </InputRoot>
          {errors?.summary && (
            <p className="text-xs text-red-600 font-medium">{errors.summary}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <FieldLabel htmlFor="notice-description">
            Conteúdo completo <span className="text-red-500">*</span>
          </FieldLabel>
          <Textarea
            id="notice-description"
            rows={6}
            placeholder="Escreva todos os detalhes, orientações e informações completas do comunicado..."
            value={values.description}
            onChange={(e) => onChange('description', e.target.value)}
          />
          {errors?.description && (
            <p className="text-xs text-red-600 font-medium">
              {errors.description}
            </p>
          )}
        </div>
      </div>

      <NoticeCoverField
        imageId={values.coverImageId}
        position={values.coverPosition}
        onImageChange={(id) => onChange('coverImageId', id)}
        onPositionChange={(position) => onChange('coverPosition', position)}
      />

      {/* Arte oficial */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-5 shadow-2xs space-y-3">
        <FieldLabel>Arte oficial (opcional)</FieldLabel>
        <p className="text-xs text-zinc-500">
          Cartaz completo, exibido inteiro na página do aviso.
        </p>
        {values.imageId ? (
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-32 aspect-[2/3] rounded-lg overflow-hidden border border-zinc-200 bg-[#f6efe2] shrink-0">
              <ImageLightbox
                src={getNoticeImageUrl(values.imageId)}
                alt={values.title || 'Arte oficial do aviso'}
                className="w-full h-full object-contain"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={() => onChange('imageId', '')}
            >
              <Trash2 className="w-4 h-4 mr-1.5" />
              Remover arte
            </Button>
          </div>
        ) : (
          <NoticeImageUpload
            label="Clique para enviar a arte oficial"
            hint="PNG, JPG ou WEBP, até 5MB"
            onUploaded={(id) => onChange('imageId', id)}
          />
        )}
      </div>

      {/* Dados opcionais do evento */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-5 shadow-2xs space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-800">
          <CalendarDays className="w-4 h-4 text-zinc-500" />
          Informações do Evento (opcional)
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <FieldLabel htmlFor="notice-event-date">Data do evento</FieldLabel>
            <InputRoot>
              <InputControl
                id="notice-event-date"
                placeholder="Ex: 13 de dezembro"
                value={values.eventDate}
                onChange={(e) => onChange('eventDate', e.target.value)}
                maxLength={100}
              />
            </InputRoot>
          </div>
          <div className="space-y-1.5">
            <FieldLabel htmlFor="notice-event-time">Horário</FieldLabel>
            <InputRoot>
              <InputControl
                id="notice-event-time"
                placeholder="Ex: 9h30"
                value={values.eventTime}
                onChange={(e) => onChange('eventTime', e.target.value)}
                maxLength={50}
              />
            </InputRoot>
          </div>
          <div className="space-y-1.5">
            <FieldLabel htmlFor="notice-event-location">Local</FieldLabel>
            <InputRoot>
              <InputControl
                id="notice-event-location"
                placeholder="Ex: Igreja Matriz São José"
                value={values.eventLocation}
                onChange={(e) => onChange('eventLocation', e.target.value)}
                maxLength={255}
              />
            </InputRoot>
          </div>
        </div>
      </div>

      {/* Botão de Ação (opcional) */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-5 shadow-2xs space-y-4">
        <FieldLabel>Botão / Link de Ação (opcional)</FieldLabel>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <FieldLabel htmlFor="notice-action-text">Texto do botão</FieldLabel>
            <InputRoot>
              <InputControl
                id="notice-action-text"
                placeholder="Ex: Fazer inscrição"
                value={values.actionText}
                onChange={(e) => onChange('actionText', e.target.value)}
                maxLength={100}
              />
            </InputRoot>
          </div>
          <div className="space-y-1.5">
            <FieldLabel htmlFor="notice-action-url">Link de destino</FieldLabel>
            <InputRoot>
              <InputControl
                id="notice-action-url"
                placeholder="https://... ou /agenda"
                value={values.actionUrl}
                onChange={(e) => onChange('actionUrl', e.target.value)}
                maxLength={500}
              />
            </InputRoot>
          </div>
        </div>
      </div>

      {/* Vigência e Publicação */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-5 shadow-2xs space-y-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-zinc-800">
          <Calendar className="w-4 h-4 text-zinc-500" />
          Período de exibição e publicação (horário de Brasília)
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <FieldLabel htmlFor="notice-starts-at">
              Início da exibição <span className="text-red-500">*</span>
            </FieldLabel>
            <InputRoot>
              <InputControl
                id="notice-starts-at"
                type="datetime-local"
                value={values.startsAt}
                onChange={(e) => onChange('startsAt', e.target.value)}
              />
            </InputRoot>
            {errors?.startsAt && (
              <p className="text-xs text-red-600 font-medium">
                {errors.startsAt}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <FieldLabel htmlFor="notice-ends-at">
              Encerramento da exibição <span className="text-red-500">*</span>
            </FieldLabel>
            <InputRoot>
              <InputControl
                id="notice-ends-at"
                type="datetime-local"
                value={values.endsAt}
                onChange={(e) => onChange('endsAt', e.target.value)}
              />
            </InputRoot>
            {errors?.endsAt && (
              <p className="text-xs text-red-600 font-medium">
                {errors.endsAt}
              </p>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-zinc-100">
          <label className="flex items-center justify-between gap-3 p-3 rounded-lg border border-zinc-200 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-zinc-900">
                Publicar aviso
              </div>
              <div className="text-xs text-zinc-500">
                Quando desativado, fica salvo como rascunho
              </div>
            </div>
            <Switch
              checked={values.active}
              onCheckedChange={(checked) => onChange('active', checked)}
            />
          </label>

          <label className="mt-3 flex items-center justify-between gap-3 p-3 rounded-lg border border-zinc-200 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-zinc-900">
                Destacar na página inicial
              </div>
              <div className="text-xs text-zinc-500">
                Substitui o destaque atual. Sem nenhum destaque no ar, o site
                usa o aviso publicado mais recentemente.
              </div>
            </div>
            <Switch
              checked={values.featured}
              onCheckedChange={(checked) => onChange('featured', checked)}
            />
          </label>
        </div>
      </div>
    </div>
  );
}
