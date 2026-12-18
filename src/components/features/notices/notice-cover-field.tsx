'use client';

import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FieldLabel } from '@/components/ui/field';
import type { NoticeCoverPosition } from '@/entities/notice';
import { getNoticeImageUrl, NoticeImageUpload } from './notice-image-field';

const POSITIONS: {
  value: NoticeCoverPosition;
  label: string;
  className: string;
}[] = [
  { value: 'top', label: 'Topo', className: 'object-top' },
  { value: 'center', label: 'Centro', className: 'object-center' },
  { value: 'bottom', label: 'Base', className: 'object-bottom' },
];

interface NoticeCoverFieldProps {
  imageId: string;
  position: NoticeCoverPosition;
  onImageChange: (imageId: string) => void;
  onPositionChange: (position: NoticeCoverPosition) => void;
}

export function NoticeCoverField({
  imageId,
  position,
  onImageChange,
  onPositionChange,
}: NoticeCoverFieldProps) {
  const url = getNoticeImageUrl(imageId);
  const positionClass = POSITIONS.find((p) => p.value === position)?.className;

  return (
    <div className="bg-white border border-zinc-200/80 rounded-xl p-5 shadow-2xs space-y-3">
      <FieldLabel>Imagem de capa (opcional)</FieldLabel>
      <p className="text-xs text-zinc-500">
        Aparece na página inicial e na lista de avisos do site.
      </p>

      {!imageId ? (
        <NoticeImageUpload
          label="Clique para enviar a capa"
          hint="PNG, JPG ou WEBP, até 5MB · ideal panorâmica (21:9), 1680×720 ou maior, com o assunto no centro"
          onUploaded={onImageChange}
        />
      ) : (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <figure className="w-full sm:flex-1 space-y-1">
              <div className="aspect-[21/9] rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100">
                <img
                  src={url}
                  alt="Pré-visualização do destaque"
                  className={`w-full h-full object-cover ${positionClass}`}
                />
              </div>
              <figcaption className="text-xs text-zinc-500">
                Como destaque
              </figcaption>
            </figure>
            <figure className="w-28 space-y-1 shrink-0">
              <div className="aspect-square rounded-lg overflow-hidden border border-zinc-200 bg-zinc-100">
                <img
                  src={url}
                  alt="Pré-visualização da miniatura"
                  className={`w-full h-full object-cover ${positionClass}`}
                />
              </div>
              <figcaption className="text-xs text-zinc-500">
                Na lista
              </figcaption>
            </figure>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-600">Enquadramento:</span>
              {POSITIONS.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  size="sm"
                  variant={position === option.value ? 'default' : 'outline'}
                  aria-pressed={position === option.value}
                  onClick={() => onPositionChange(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={() => onImageChange('')}
            >
              <Trash2 className="w-4 h-4 mr-1.5" />
              Remover capa
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
