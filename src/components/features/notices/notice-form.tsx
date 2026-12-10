'use client';

import React, { useState } from 'react';
import { FieldLabel } from '@/components/ui/field';
import {
  Root as InputRoot,
  Control as InputControl,
} from '@/components/common/input';
import { AutosuggestInput } from '@/components/common/autosuggest-input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { ImageLightbox } from '@/components/ui/image-lightbox';
import { uploadFileWithProgress } from '@/api/attachments/images/upload';
import { apiBaseUrl } from '@/api/utils/api';
import type { NoticeScope } from '@/entities/notice';
import {
  ImagePlus,
  Trash2,
  Calendar,
  CalendarDays,
} from 'lucide-react';

export const NOTICE_CATEGORY_SUGGESTIONS = [
  'Comunicado',
  'Catequese',
  'Celebração',
  'Festa',
  'Solenidade',
  'Pastoral',
  'Formação',
  'Urgente',
];

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export interface NoticeFormValues {
  scope: NoticeScope;
  title: string;
  summary: string;
  description: string;
  category: string;
  imageId: string;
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
  if (!values.imageId) {
    newErrors.imageId = 'Cartaz do aviso é obrigatório';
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
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');

  const getImageUrl = (id: string) => {
    if (!id) return '';
    if (
      id.startsWith('blob:') ||
      id.startsWith('http://') ||
      id.startsWith('https://') ||
      id.startsWith('/')
    ) {
      return id;
    }
    return `${apiBaseUrl}/attachments/${id}`;
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setUploadError('Formato inválido. Envie uma imagem PNG, JPG ou WEBP.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setUploadError('A imagem deve ter no máximo 5MB.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    setProgress(0);
    setUploadError('');
    try {
      const res = await uploadFileWithProgress(file, setProgress);
      onChange('imageId', res.attachmentId);
    } catch (err: unknown) {
      setUploadError(typeof err === 'string' ? err : 'Erro ao enviar imagem');
    } finally {
      setUploading(false);
    }
  };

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
          <AutosuggestInput
            id="notice-category"
            value={values.category}
            onChange={(val) => onChange('category', val)}
            options={NOTICE_CATEGORY_SUGGESTIONS}
            placeholder="Selecione ou digite uma categoria (ex: Catequese, Festa)"
            maxLength={100}
          />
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

      {/* Cartaz obrigatório */}
      <div className="bg-white border border-zinc-200/80 rounded-xl p-5 shadow-2xs space-y-3">
        <FieldLabel>
          Cartaz do Aviso <span className="text-red-500">*</span>
        </FieldLabel>
        {values.imageId ? (
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="w-32 aspect-[2/3] rounded-lg overflow-hidden border border-zinc-200 bg-[#f6efe2] shrink-0">
              <ImageLightbox
                src={getImageUrl(values.imageId)}
                alt={values.title || 'Cartaz do aviso'}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="space-y-2">
              <p className="text-xs text-zinc-600">
                Cartaz anexado ao aviso (proporção recomendada 2:3).
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                onClick={() => onChange('imageId', '')}
              >
                <Trash2 className="w-4 h-4 mr-1.5" />
                Remover cartaz
              </Button>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-300 rounded-xl p-6 cursor-pointer hover:border-brand-500 hover:bg-brand-50/20 transition-colors">
            {uploading ? (
              <div className="flex flex-col items-center gap-2 text-sm text-zinc-600">
                <Spinner className="w-5 h-5" />
                <span>Enviando cartaz... {progress}%</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-1.5 text-center">
                <ImagePlus className="w-6 h-6 text-zinc-400" />
                <span className="text-sm font-medium text-zinc-700">
                  Clique para enviar o cartaz do aviso
                </span>
                <span className="text-xs text-zinc-500">
                  PNG, JPG ou WEBP (até 5MB · ideal vertical 2:3)
                </span>
              </div>
            )}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
            />
          </label>
        )}
        {(uploadError || errors?.imageId) && (
          <p className="text-xs text-red-600 font-medium">
            {uploadError || errors?.imageId}
          </p>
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
        </div>
      </div>
    </div>
  );
}
