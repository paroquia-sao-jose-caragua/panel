'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AppHeader } from '@/components/common/header';
import { TypographyH1 } from '@/components/ui/typography/h1';
import { Describe } from '@/components/ui/typography/describe';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { DeleteConfirmationDialog } from '@/components/common/dialog/confirm-dialog';
import { listNotices, deleteNotice, reorderNotices } from '@/api/notices';
import { ROUTES } from '@/constants/routes';
import { showAlert } from '@/utils/showAlert';
import type { Notice } from '@/entities/notice';
import {
  ArrowDown,
  ArrowUp,
  Bell,
  CalendarDays,
  Plus,
  Star,
  Pencil,
  Trash2,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';

export default function NoticesPage() {
  const queryClient = useQueryClient();
  const [noticeToDelete, setNoticeToDelete] = useState<Notice | null>(null);

  const siteBaseUrl =
    process.env.NEXT_PUBLIC_SITE_BASE_URL || 'http://localhost:3001';

  const { data, isPending } = useQuery({
    queryKey: ['notices'],
    queryFn: listNotices,
  });

  const notices = data?.notices ?? [];

  const isOnline = (notice: Notice) => {
    const now = new Date();
    return (
      notice.active &&
      !(notice.startsAt && new Date(notice.startsAt) > now) &&
      !(notice.endsAt && new Date(notice.endsAt) < now)
    );
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteNotice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
      showAlert('Aviso excluído com sucesso.');
      setNoticeToDelete(null);
    },
    onError: () => {
      showAlert('Não foi possível excluir o aviso.');
    },
  });

  const reorderMutation = useMutation({
    mutationFn: reorderNotices,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notices'] });
    },
    onError: () => {
      showAlert('Não foi possível reordenar os avisos.');
    },
  });

  const handleMove = (index: number, direction: 'up' | 'down') => {
    const newItems = [...notices];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newItems.length) return;

    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;

    reorderMutation.mutate(newItems.map((item) => item.id));
  };

  const getStatusBadge = (notice: Notice) => {
    const now = new Date();
    const startsAt = notice.startsAt ? new Date(notice.startsAt) : null;
    const endsAt = notice.endsAt ? new Date(notice.endsAt) : null;

    if (!notice.active) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-600">
          <XCircle className="w-3.5 h-3.5" />
          Rascunho
        </span>
      );
    }
    if (startsAt && startsAt > now) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
          <Clock className="w-3.5 h-3.5" />
          Agendado
        </span>
      );
    }
    if (endsAt && endsAt < now) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
          <Clock className="w-3.5 h-3.5" />
          Expirado
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Em andamento
      </span>
    );
  };

  const getCategoryBadge = (category: string) => (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#ECD6BD]/40 text-[#8c6218] border border-[#D6A64A]/50">
      {category}
    </span>
  );

  const formatDate = (iso?: string | null) => {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <>
      <AppHeader
        links={[
          {
            key: 'programacao-e-eventos',
            href: ROUTES.CALENDAR.HOME,
            title: 'Programação & Eventos',
            icon: CalendarDays,
          },
          {
            key: 'mural-de-avisos',
            href: ROUTES.NOTICES.HOME,
            title: 'Mural de Avisos',
            icon: Bell,
          },
        ]}
      />

      <main className="max-w-325 w-full px-4 pt-4 pb-16 lg:col-start-2 lg:px-8 lg:pt-8 mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <TypographyH1>Avisos e Comunicados</TypographyH1>
            <Describe>
              Publique comunicados paroquiais e diocesanos. Avisos em andamento
              aparecem no sininho do site, na página inicial e em Avisos e Comunicados.
            </Describe>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" asChild>
              <a
                href={`${siteBaseUrl}/mural-de-avisos`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="w-4 h-4 mr-1.5" />
                Ver no site
              </a>
            </Button>
            <Button asChild>
              <Link href={ROUTES.NOTICES.ADD}>
                <Plus className="w-4 h-4 mr-1.5" />
                Novo Aviso
              </Link>
            </Button>
          </div>
        </div>

        {isPending ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : notices.length === 0 ? (
          <div className="bg-white border border-zinc-200/80 rounded-2xl p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mx-auto text-zinc-500">
              <Bell className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-900">
              Nenhum aviso publicado ainda
            </h2>
            <p className="text-sm text-zinc-500 max-w-md mx-auto">
              Crie avisos paroquiais com período de exibição para informar a
              comunidade pelo sininho e pelo Mural de Avisos.
            </p>
            <div className="pt-2">
              <Button asChild>
                <Link href={ROUTES.NOTICES.ADD}>
                  <Plus className="w-4 h-4 mr-1.5" />
                  Publicar primeiro aviso
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {notices.map((notice, index) => (
              <div
                key={notice.id}
                className="bg-white border border-zinc-200/80 rounded-xl p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                  {/* Controles de ordenação (mesmo padrão de Banners) */}
                  <div className="flex sm:flex-col items-center gap-1 shrink-0 bg-zinc-50 p-1 rounded-xl border border-zinc-100">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleMove(index, 'up')}
                      disabled={index === 0 || reorderMutation.isPending}
                      className="text-zinc-400 hover:text-zinc-700"
                      title="Mover para cima"
                      aria-label={`Mover "${notice.title}" para cima`}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </Button>
                    <span className="text-sm font-bold text-zinc-500 px-1">
                      {index + 1}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleMove(index, 'down')}
                      disabled={
                        index === notices.length - 1 ||
                        reorderMutation.isPending
                      }
                      className="text-zinc-400 hover:text-zinc-700"
                      title="Mover para baixo"
                      aria-label={`Mover "${notice.title}" para baixo`}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      {notice.scope === 'diocesan' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#18351E] text-[#ffe7c2]">
                          Diocese
                        </span>
                      )}
                      {getCategoryBadge(notice.category)}
                      {getStatusBadge(notice)}
                      {notice.featured && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-brand-50 text-brand-700">
                          <Star className="w-3.5 h-3.5" />
                          {isOnline(notice)
                            ? 'Destaque'
                            : 'Destaque (fora do ar)'}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-zinc-900 truncate">
                      {notice.title}
                    </h3>

                    <p className="text-sm text-zinc-600 line-clamp-2">
                      {notice.summary || notice.description}
                    </p>

                    {(notice.startsAt || notice.endsAt) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                        {notice.startsAt && (
                          <span>Início: {formatDate(notice.startsAt)}</span>
                        )}
                        {notice.endsAt && (
                          <span>Expira em: {formatDate(notice.endsAt)}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={ROUTES.NOTICES.EDIT(notice.id)}>
                      <Pencil className="w-4 h-4 mr-1.5" />
                      Editar
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => setNoticeToDelete(notice)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <DeleteConfirmationDialog
        open={Boolean(noticeToDelete)}
        onOpenChange={(open) => !open && setNoticeToDelete(null)}
        title="Excluir aviso"
        description={`Tem certeza que deseja excluir o aviso "${noticeToDelete?.title}"? Esta ação não pode ser desfeita.`}
        onConfirm={() => {
          if (noticeToDelete) {
            deleteMutation.mutate(noticeToDelete.id);
          }
        }}
        isPending={deleteMutation.isPending}
      />
    </>
  );
}
