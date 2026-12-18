'use client';

import React, { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { uploadFileWithProgress } from '@/api/attachments/images/upload';
import { apiBaseUrl } from '@/api/utils/api';

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export function getNoticeImageUrl(id: string) {
  if (!id) return '';
  if (/^(blob:|https?:\/\/|\/)/.test(id)) return id;
  return `${apiBaseUrl}/attachments/${id}`;
}

interface NoticeImageUploadProps {
  label: string;
  hint: string;
  onUploaded: (attachmentId: string) => void;
}

/** Área de envio usada pela capa e pela arte oficial. */
export function NoticeImageUpload({
  label,
  hint,
  onUploaded,
}: NoticeImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError('Formato inválido. Envie uma imagem PNG, JPG ou WEBP.');
      e.target.value = '';
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError('A imagem deve ter no máximo 5MB.');
      e.target.value = '';
      return;
    }

    setUploading(true);
    setProgress(0);
    setError('');
    try {
      const res = await uploadFileWithProgress(file, setProgress);
      onUploaded(res.attachmentId);
    } catch (err: unknown) {
      setError(typeof err === 'string' ? err : 'Erro ao enviar imagem');
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-zinc-300 rounded-xl p-6 cursor-pointer hover:border-brand-500 hover:bg-brand-50/20 transition-colors">
        {uploading ? (
          <div className="flex flex-col items-center gap-2 text-sm text-zinc-600">
            <Spinner className="w-5 h-5" />
            <span>Enviando imagem... {progress}%</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-center">
            <ImagePlus className="w-6 h-6 text-zinc-400" />
            <span className="text-sm font-medium text-zinc-700">{label}</span>
            <span className="text-xs text-zinc-500">{hint}</span>
          </div>
        )}
        <input
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(',')}
          className="hidden"
          onChange={handleUpload}
          disabled={uploading}
        />
      </label>
      {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
    </>
  );
}
