'use client';

import React, { useState, useRef } from 'react';
import Link from 'next/link';
import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { CoverImage } from '@/components/common/cover-image';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import {
  Root as InputRoot,
  Control as InputControl,
} from '@/components/common/input';
import { useEditPatron } from '@/components/features/churches/edit-patron/use-edit-patron';
import { uploadFileWithProgress } from '@/api/attachments/images/upload';
import { User, Upload, Trash2 } from 'lucide-react';
import { DeleteConfirmationDialog } from '@/components/common/dialog/confirm-dialog';
import { ROUTES } from '@/constants/routes';

export default function EditCommunityPatronPage() {
  const { formik, isPending, community } = useEditPatron();

  const [confirmRemovePhoto, setConfirmRemovePhoto] = useState(false);
  const [uploadingPatron, setUploadingPatron] = useState(false);
  const [patronProgress, setPatronProgress] = useState(0);
  const [patronError, setPatronError] = useState('');
  const patronInputRef = useRef<HTMLInputElement>(null);

  const handlePatronPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPatron(true);
    setPatronProgress(0);
    setPatronError('');
    try {
      const res = await uploadFileWithProgress(file, setPatronProgress);
      formik.setFieldValue('patronPhotoId', res.attachmentId);
      formik.setFieldValue('patronPhotoUrl', URL.createObjectURL(file));
    } catch (err: unknown) {
      setPatronError(typeof err === 'string' ? err : 'Erro no upload da foto do padroeiro');
    } finally {
      setUploadingPatron(false);
      if (patronInputRef.current) patronInputRef.current.value = '';
    }
  };

  const handleRemovePatronPhoto = () => {
    formik.setFieldValue('patronPhotoId', '');
    formik.setFieldValue('patronPhotoUrl', '');
  };

  return (
    <div className="w-full lg:col-start-2 min-h-screen flex flex-col bg-zinc-50/40">
      {/* Header */}
      <FormHeader
        backHref={ROUTES.COMMUNITIES.DETAILS(community?.slug || '')}
        title="Padroeiro(a) da Comunidade"
        subtitle={community?.name}
        leading={<CoverImage url={community?.coverUrl} className="h-16 w-20 rounded-xl" />}
        maxWidthClassName="max-w-4xl"
      />

      {/* Main Content Form */}
      <main className="w-full max-w-4xl px-4 pt-8 pb-28 mx-auto lg:px-8 flex-1">
        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-8">
          {/* Card: Nome do Padroeiro e Foto */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs space-y-6">
            <h2 className="font-semibold text-zinc-900 text-base">
              Identificação do Padroeiro(a)
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              {/* Left: Foto do Padroeiro */}
              <div className="sm:col-span-4 flex flex-col items-center sm:items-start gap-3">
                <span className="block text-sm font-semibold text-zinc-700">
                  Foto ou Imagem do Padroeiro(a)
                </span>

                <input
                  type="file"
                  ref={patronInputRef}
                  onChange={handlePatronPhotoUpload}
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                />

                <div className="relative group size-32 rounded-2xl overflow-hidden border border-zinc-200 bg-[#fef8ed] flex items-center justify-center shadow-xs">
                  {formik.values.patronPhotoUrl ? (
                    <>
                      <img
                        src={formik.values.patronPhotoUrl}
                        alt="Foto do Padroeiro"
                        className="w-full h-full object-cover"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon-xs"
                        onClick={() => setConfirmRemovePhoto(true)}
                        className="absolute top-2 right-2 rounded-full shadow"
                        title="Remover foto do padroeiro"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </>
                  ) : (
                    <User className="w-12 h-12 text-[#B8872E]/60 stroke-1" />
                  )}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploadingPatron}
                  onClick={() => patronInputRef.current?.click()}
                  className="w-full max-w-32 gap-1.5 text-sm cursor-pointer"
                >
                  {uploadingPatron ? (
                    <>
                      <Spinner className="w-3.5 h-3.5 mr-1" />
                      <span>{patronProgress}%</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      <span>{formik.values.patronPhotoUrl ? 'Alterar foto' : 'Enviar foto'}</span>
                    </>
                  )}
                </Button>

                {patronError && (
                  <span className="text-sm text-red-600 text-center sm:text-left">
                    {patronError}
                  </span>
                )}
              </div>

              {/* Right: Nome do Padroeiro */}
              <div className="sm:col-span-8 space-y-4">
                <div>
                  <label className="block mb-1.5 text-sm font-semibold text-zinc-700">
                    Nome do Padroeiro(a)
                  </label>
                  <InputRoot error={formik.errors.patronName} touched={formik.touched.patronName}>
                    <InputControl
                      name="patronName"
                      value={formik.values.patronName || ''}
                      onChange={formik.handleChange}
                      placeholder="Ex: São José, Santa Teresinha do Menino Jesus..."
                    />
                  </InputRoot>
                  <p className="text-[11px] text-zinc-500 mt-1.5">
                    Nome do santo ou santa protetor(a) que dá nome ou acolhe a comunidade.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Card: Biografia e História do Padroeiro */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs space-y-4">
            <h2 className="font-semibold text-zinc-900 text-base">
              História, Vida e Devoção do Padroeiro(a)
            </h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Conte a história de vida do padroeiro(a), virtudes, testemunho de fé e a importância da sua devoção para a comunidade.
            </p>

            <div>
              <Textarea
                name="patronDescription"
                value={formik.values.patronDescription || ''}
                onChange={formik.handleChange}
                placeholder="Descreva a vida, os milagres, o exemplo e a oração ou devoção ao padroeiro..."
                className="min-h-[260px] sm:min-h-[340px] text-sm font-serif leading-relaxed"
              />
            </div>
          </div>

          <FormFooter innerClassName="max-w-4xl">
            <Button asChild type="button" variant="outline" size="lg">
              <Link href={ROUTES.COMMUNITIES.DETAILS(community?.slug || '')}>
                Cancelar
              </Link>
            </Button>

            <Button
              type="submit"
              size="lg"
              isLoading={isPending}
              loadingText="Salvando..."
            >
              Salvar
            </Button>
          </FormFooter>
        </form>
      </main>

      <DeleteConfirmationDialog
        open={confirmRemovePhoto}
        onOpenChange={setConfirmRemovePhoto}
        title="Remover Foto do Padroeiro"
        description="Tem certeza que deseja remover a foto do padroeiro(a)? Para persistir a alteração, lembre-se de salvar o formulário."
        confirmText="Remover"
        onConfirm={() => {
          handleRemovePatronPhoto();
          setConfirmRemovePhoto(false);
        }}
      />
    </div>
  );
}
