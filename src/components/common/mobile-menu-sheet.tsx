'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import {
  AlertCircle,
  Archive,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CalendarOff,
  ChevronRight,
  Church,
  FileSpreadsheet,
  FileText,
  Globe,
  Home,
  Lock,
  LogOut,
  Megaphone,
  Repeat,
  Smartphone,
  Tag,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react';
import useAuthStore from '@/stores/useAuthStore';
import { useSidebarStore } from '@/stores/useSidebarStore';
import type { PanelArea } from '@/stores/useAreaStore';
import {
  useAppointments,
  useMyPastoralAgent,
} from '@/api/appointments/use-appointments';
import { logout } from '@/api/users/logout';
import { useNavigate } from '@/hooks/use-navigate';
import useTranslator from '@/hooks/use-translator';
import { ROUTES } from '@/constants/routes';
import { isAppointmentExpired } from '@/utils/appointment';
import { showAlert } from '@/utils/showAlert';
import { ConfirmDialog } from '@/components/common/dialog/confirm-dialog';
import { cn } from '@/lib/utils';

interface MenuItem {
  title: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: number;
}

interface MenuSection {
  label: string;
  items: MenuItem[];
}

const AREA_TITLES: Record<PanelArea, string> = {
  agenda: 'Agenda Pastoral',
  events: 'Agenda Paroquial',
  parish: 'Dados Institucionais',
  settings: 'Configurações',
};

export function MobileMenuSheet() {
  const pathname = usePathname();
  const navigate = useNavigate();
  const { t } = useTranslator();
  const { user, setLoggedOut } = useAuthStore();
  const { isMobileOpen, setMobileOpen } = useSidebarStore();
  const [logoutOpen, setLogoutOpen] = useState(false);

  const handleClose = useCallback(() => setMobileOpen(false), [setMobileOpen]);

  const isPastoralAgent = user?.role === 'pastoral_agent';
  const { agent: myAgent } = useMyPastoralAgent(isPastoralAgent);

  const effectiveArea: PanelArea = useMemo(() => {
    if (
      isPastoralAgent ||
      pathname.startsWith('/agenda-pastoral') ||
      pathname.startsWith('/atendimentos')
    ) {
      return 'agenda';
    }
    if (
      pathname.startsWith('/programacao-e-eventos') ||
      pathname.startsWith('/programacao-paroquial') ||
      pathname.startsWith('/avisos')
    ) {
      return 'events';
    }
    if (pathname.startsWith('/configuracoes')) {
      return 'settings';
    }
    return 'parish';
  }, [pathname, isPastoralAgent]);

  const { appointments: pendingAppointments } = useAppointments({
    status: 'pending',
    agentId: isPastoralAgent ? myAgent?.id : undefined,
  });

  const pendingCount = useMemo(() => {
    if (!pendingAppointments) return 0;
    return pendingAppointments.filter(
      (app) => app.status === 'pending' && !isAppointmentExpired(app)
    ).length;
  }, [pendingAppointments]);

  const { mutate: doLogout, isPending: isLoggingOut } = useMutation({
    mutationFn: logout,
    onSuccess: ({ statusCode }) => {
      if (statusCode === 200) {
        setLogoutOpen(false);
        setMobileOpen(false);
        setLoggedOut();
        navigate.replace('/entrar');
      } else {
        showAlert(t('error-logging-out'));
      }
    },
    onError: () => {
      showAlert(t('error-logging-out'));
    },
  });

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  useEffect(() => {
    if (!isMobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileOpen, setMobileOpen]);

  const sections: MenuSection[] = useMemo(() => {
    if (effectiveArea === 'agenda') {
      const list: MenuSection[] = [
        {
          label: 'Agenda Pastoral',
          items: [
            {
              title: 'Agenda',
              href: ROUTES.APPOINTMENTS.HOME,
              icon: Calendar,
              exact: true,
            },
            {
              title: 'Solicitações',
              href: ROUTES.APPOINTMENTS.LIST,
              icon: FileText,
              badge: pendingCount > 0 ? pendingCount : undefined,
            },
            {
              title: 'Bloqueios',
              href: ROUTES.APPOINTMENTS.BLOCKS,
              icon: CalendarOff,
            },
            {
              title: 'Arquivos',
              href: ROUTES.APPOINTMENTS.ARCHIVE,
              icon: Archive,
            },
          ],
        },
      ];

      if (!isPastoralAgent) {
        list.push(
          {
            label: 'Configuração',
            items: [
              {
                title: 'Agentes pastorais',
                href: ROUTES.PASTORAL_AGENTS.HOME,
                icon: Users,
              },
              {
                title: 'Categorias de atendimento',
                href: ROUTES.APPOINTMENT_SERVICES.HOME,
                icon: Tag,
              },
              {
                title: 'Atendimentos online',
                href: ROUTES.APPOINTMENTS.ONLINE_SETTINGS,
                icon: Globe,
              },
            ],
          },
          {
            label: 'Relatórios',
            items: [
              {
                title: 'Pauta de agendamentos',
                href: ROUTES.APPOINTMENTS.REPORT,
                icon: FileSpreadsheet,
              },
            ],
          }
        );
      }

      return list;
    }

    if (effectiveArea === 'events') {
      return [
        {
          label: 'Agenda Paroquial',
          items: [
            {
              title: 'Agenda',
              href: ROUTES.CALENDAR.HOME,
              icon: Calendar,
              exact: true,
            },
            {
              title: 'Missas Recorrentes',
              href: ROUTES.CALENDAR.RECURRING,
              icon: Repeat,
              exact: true,
            },
          ],
        },
        {
          label: 'Comunicação & Avisos',
          items: [
            {
              title: 'Mural de Avisos',
              href: ROUTES.NOTICES.HOME,
              icon: Bell,
            },
            {
              title: 'Banners',
              href: ROUTES.ANNOUNCEMENTS.HOME,
              icon: Megaphone,
            },
            {
              title: 'Faixa de Alerta',
              href: ROUTES.ANNOUNCEMENTS.ALERT,
              icon: AlertCircle,
            },
          ],
        },
      ];
    }

    if (effectiveArea === 'settings') {
      const items: MenuItem[] = [
        {
          title: 'Início',
          href: ROUTES.SETTINGS.HOME,
          icon: Home,
          exact: true,
        },
        {
          title: 'Gerenciar Acesso',
          href: ROUTES.SETTINGS.MANAGE_LOGIN,
          icon: Lock,
        },
      ];

      if (user?.role === 'admin') {
        items.push(
          {
            title: 'Gestão de Usuários',
            href: ROUTES.SETTINGS.USERS,
            icon: Users,
          },
          {
            title: 'Dispositivos Conectados',
            href: ROUTES.SETTINGS.DEVICES,
            icon: Smartphone,
          }
        );
      }

      if (
        user?.role === 'admin' ||
        user?.role === 'secretary' ||
        user?.role === 'user'
      ) {
        items.push({
          title: 'Acessos ao Site',
          href: ROUTES.SETTINGS.SITE_VISITS,
          icon: BarChart3,
        });
      }

      return [{ label: 'Configurações', items }];
    }

    return [
      {
        label: 'Dados Institucionais',
        items: [
          {
            title: 'Comunidades & Capelas',
            href: ROUTES.COMMUNITIES.HOME,
            icon: Church,
            exact: true,
          },
          {
            title: 'Clérigos',
            href: ROUTES.CLERGY.HOME,
            icon: Users,
          },
          {
            title: 'Secretaria & Doações',
            href: ROUTES.SECRETARIAT.HOME,
            icon: Building2,
          },
        ],
      },
    ];
  }, [effectiveArea, isPastoralAgent, pendingCount, user?.role]);

  const isItemActive = (item: MenuItem) => {
    const cleanPath = pathname.replace(/\/$/, '') || '/';
    const cleanHref = item.href.replace(/\/$/, '') || '/';
    if (item.exact) {
      return cleanPath === cleanHref;
    }
    return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
  };

  const userInitial = user?.name ? user.name.trim()[0].toUpperCase() : 'U';

  return (
    <>
      {isMobileOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
          >
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px] animate-in fade-in duration-200"
              onClick={handleClose}
            />

            {/* Bottom Sheet Surface */}
            <div className="relative z-10 flex flex-col max-h-[88vh] bg-zinc-50 rounded-t-3xl shadow-2xl border-t border-zinc-200/80 animate-in slide-in-from-bottom duration-200 overflow-hidden">
              {/* Sheet Header */}
              <div className="bg-white border-b border-zinc-200/70 px-4 pt-3 pb-3 shrink-0">
                <div className="w-10 h-1.5 rounded-full bg-zinc-300 mx-auto mb-2.5" />
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold font-serif text-zinc-900 leading-tight">
                      Menu
                    </h2>
                    <p className="text-xs text-zinc-500 truncate">
                      {AREA_TITLES[effectiveArea]}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Fechar menu"
                    className="size-8 rounded-full bg-zinc-100 text-zinc-600 hover:bg-zinc-200 active:scale-95 flex items-center justify-center transition-all cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto px-4 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-5">
                {/* User Profile Card */}
                <div className="bg-white rounded-2xl border border-zinc-200/80 p-3.5 shadow-2xs flex items-center gap-3">
                  <div className="size-10 rounded-full bg-brand-800 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-2xs">
                    {userInitial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-zinc-900 truncate">
                      {user?.name || 'Usuário'}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">
                      {user?.email}
                    </p>
                  </div>
                </div>

                {/* Grouped Navigation Cards */}
                {sections.map((section) => (
                  <div key={section.label} className="space-y-1.5">
                    <span className="px-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 block">
                      {section.label}
                    </span>

                    <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs divide-y divide-zinc-100 overflow-hidden">
                      {section.items.map((item) => {
                        const Icon = item.icon;
                        const active = isItemActive(item);

                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={handleClose}
                            className={cn(
                              'flex items-center gap-3.5 px-3.5 py-3 min-h-13 transition-colors active:bg-zinc-100/80',
                              active ? 'bg-brand-50/60' : 'hover:bg-zinc-50'
                            )}
                          >
                            <div
                              className={cn(
                                'size-9 rounded-xl flex items-center justify-center shrink-0 border',
                                active
                                  ? 'bg-brand-800 text-white border-brand-800'
                                  : 'bg-[#fef8ed] text-[#B8872E] border-[#f2dfb8]/80'
                              )}
                            >
                              <Icon className="w-4 h-4" />
                            </div>

                            <span
                              className={cn(
                                'flex-1 text-sm truncate',
                                active
                                  ? 'font-bold text-brand-900'
                                  : 'font-semibold text-zinc-800'
                              )}
                            >
                              {item.title}
                            </span>

                            {item.badge !== undefined && item.badge > 0 && (
                              <span className="min-w-5 h-5 px-1.5 rounded-full bg-rose-600 text-white text-[11px] font-bold inline-flex items-center justify-center shrink-0">
                                {item.badge > 99 ? '99+' : item.badge}
                              </span>
                            )}

                            <ChevronRight
                              className={cn(
                                'w-4 h-4 shrink-0',
                                active ? 'text-brand-700' : 'text-zinc-400'
                              )}
                            />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Logout Action Card */}
                <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-2xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setLogoutOpen(true)}
                    className="w-full flex items-center gap-3.5 px-3.5 py-3 min-h-13 text-left hover:bg-rose-50/50 active:bg-rose-50 transition-colors cursor-pointer"
                  >
                    <div className="size-9 rounded-xl bg-rose-50 text-rose-600 border border-rose-200/70 flex items-center justify-center shrink-0">
                      <LogOut className="w-4 h-4" />
                    </div>
                    <span className="flex-1 text-sm font-semibold text-rose-600">
                      Sair da conta
                    </span>
                    <ChevronRight className="w-4 h-4 text-rose-300 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Encerrar Sessão"
        description="Tem certeza que deseja sair do painel administrativo da Paróquia São José?"
        confirmText="Sim, sair"
        cancelText="Cancelar"
        variant="destructive"
        isPending={isLoggingOut}
        onConfirm={() => doLogout()}
      />
    </>
  );
}
