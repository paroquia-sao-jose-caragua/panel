'use client';

import React from 'react';
import Link from 'next/link';
import { FormHeader } from '@/components/common/form-header';
import { FormFooter } from '@/components/common/form-footer';
import { CoverImage } from '@/components/common/cover-image';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Root as InputRoot,
  Control as InputControl,
} from '@/components/common/input';
import { useEditAbout } from '@/components/features/churches/edit-about/use-edit-about';
import { ROUTES } from '@/constants/routes';

export default function EditCommunityAboutPage() {
  const { formik, isPending, community } = useEditAbout();

  return (
    <div className="w-full lg:col-start-2 min-h-screen flex flex-col bg-zinc-50/40">
      {/* Header */}
      <FormHeader
        backHref={ROUTES.COMMUNITIES.DETAILS(community?.slug || '')}
        title="Textos da Comunidade"
        subtitle={community?.name}
        leading={<CoverImage url={community?.coverUrl} className="h-16 w-20 rounded-xl" />}
        maxWidthClassName="max-w-4xl"
      />

      {/* Main Content Form */}
      <main className="w-full max-w-4xl px-4 pt-8 pb-28 mx-auto lg:px-8 flex-1">
        <form onSubmit={formik.handleSubmit} className="flex flex-col gap-8">
          {/* Subtítulo Hero */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs space-y-3">
            <h2 className="font-semibold text-zinc-900 text-base">
              Subtítulo de Destaque (Cabeçalho)
            </h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Frase de acolhida ou lema exibido logo abaixo do nome da comunidade no site público.
            </p>
            <Textarea
              name="heroSubtitle"
              value={formik.values.heroSubtitle || ''}
              onChange={formik.handleChange}
              placeholder="Ex: Uma comunidade viva de fé, esperança e fraternidade a serviço do Evangelho..."
              className="min-h-20 text-sm"
            />
          </div>

          {/* Seção Sobre e História Principal */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs space-y-4">
            <h2 className="font-semibold text-zinc-900 text-base">
              História e Sobre a Comunidade
            </h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Apresente a história completa, missão, pastorais e vida comunitária. O texto é exibido com tipografia editorial no site.
            </p>

            <div>
              <label className="block mb-1.5 text-sm font-semibold text-zinc-700">
                Título da Seção
              </label>
              <InputRoot>
                <InputControl
                  name="aboutTitle"
                  value={formik.values.aboutTitle || ''}
                  onChange={formik.handleChange}
                  placeholder="Ex: Sobre a Comunidade, Conheça Nossa História..."
                />
              </InputRoot>
            </div>

            <div>
              <label className="block mb-1.5 text-sm font-semibold text-zinc-700">
                Descrição Completa da História
              </label>
              <Textarea
                name="aboutDescription"
                value={formik.values.aboutDescription || ''}
                onChange={formik.handleChange}
                placeholder="Escreva a história da comunidade, como tudo começou, os momentos marcantes, as atividades comunitárias..."
                className="min-h-[280px] sm:min-h-[360px] text-sm font-serif leading-relaxed"
              />
            </div>
          </div>

          {/* Resumo Histórico / Destaques */}
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-xs space-y-3">
            <h2 className="font-semibold text-zinc-900 text-base">
              Resumo Histórico e Marcos
            </h2>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Marcos cronológicos, data de fundação ou resumo dos momentos mais relevantes da comunidade.
            </p>
            <Textarea
              name="historySummary"
              value={formik.values.historySummary || ''}
              onChange={formik.handleChange}
              placeholder="Ex: Fundação em 1985, construção da capela em 1992, celebração do jubileu de prata..."
              className="min-h-[140px] text-sm"
            />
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
    </div>
  );
}
