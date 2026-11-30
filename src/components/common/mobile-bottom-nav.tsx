'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BarChart3,
  Building2,
  Calendar,
  Church,
  FileText,
  Home,
  Lock,
  Megaphone,
  Menu,
  Smartphone,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import useAuthStore from '@/stores/useAuthStore';
import { useSidebarStore } from '@/stores/useSidebarStore';
import type { PanelArea } from '@/stores/useAreaStore';
import {
  useAppointments,
  useMyPastoralAgent,
} from '@/api/appointments/use-appointments';
import { isAppointmentExpired } from '@/utils/appointment';

interface BottomNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: number;
}

const INTERNAL_FORM_SEGMENTS = [
  '/adicionar',
  '/editar',
  '/novo',
  '/sobre',
  '/padroeiro',
  '/galeria',
  '/doacoes',
  '/alterar-senha',
  '/redefinir-senha',
  '/papel',
  '/enviar-notificacao',
  '/whatsapp',
  '/horarios',
];

export function isMobileInternalFormPage(pathname?: string | null): boolean {
  if (!pathname) return false;
  if (INTERNAL_FORM_SEGMENTS.some((segment) => pathname.includes(segment))) {
    return true;
  }
  if (/\/agentes-pastorais\/[^/]+\/bloqueios/.test(pathname)) {
    return true;
  }
  return false;
}

export function MobileBottomNav() {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { isMobileOpen, toggleMobileOpen, setMobileOpen } = useSidebarStore();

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

  const navItems: BottomNavItem[] = useMemo(() => {
    switch (effectiveArea) {
      case 'agenda':
        return [
          {
            label: 'Início',
            href: ROUTES.APPOINTMENTS.HOME,
            icon: Home,
            exact: true,
          },
          {
            label: 'Agenda',
            href: ROUTES.APPOINTMENTS.AGENDA,
            icon: Calendar,
          },
          {
            label: 'Solicitações',
            href: ROUTES.APPOINTMENTS.LIST,
            icon: FileText,
            badge: pendingCount > 0 ? pendingCount : undefined,
          },
        ];

      case 'events':
        return [
          {
            label: 'Início',
            href: ROUTES.CALENDAR.HOME,
            icon: Home,
            exact: true,
          },
          {
            label: 'Calendário',
            href: ROUTES.CALENDAR.VIEW,
            icon: Calendar,
          },
          {
            label: 'Banners',
            href: ROUTES.ANNOUNCEMENTS.HOME,
            icon: Megaphone,
          },
        ];

      case 'settings': {
        const isAdmin = user?.role === 'admin';
        const canSeeSiteVisits =
          user?.role === 'admin' ||
          user?.role === 'secretary' ||
          user?.role === 'user';

        return [
          {
            label: 'Início',
            href: ROUTES.SETTINGS.HOME,
            icon: Home,
            exact: true,
          },
          isAdmin
            ? {
                label: 'Usuários',
                href: ROUTES.SETTINGS.USERS,
                icon: Users,
              }
            : {
                label: 'Acesso',
                href: ROUTES.SETTINGS.MANAGE_LOGIN,
                icon: Lock,
              },
          canSeeSiteVisits
            ? {
                label: 'Acessos',
                href: ROUTES.SETTINGS.SITE_VISITS,
                icon: BarChart3,
              }
            : {
                label: 'Dispositivos',
                href: ROUTES.SETTINGS.DEVICES,
                icon: Smartphone,
              },
        ];
      }

      case 'parish':
      default:
        return [
          {
            label: 'Comunidades',
            href: ROUTES.COMMUNITIES.HOME,
            icon: Church,
            exact: true,
          },
          {
            label: 'Clérigos',
            href: ROUTES.CLERGY.HOME,
            icon: Users,
          },
          {
            label: 'Secretaria',
            href: ROUTES.SECRETARIAT.HOME,
            icon: Building2,
          },
        ];
    }
  }, [effectiveArea, pendingCount, user?.role]);

  if (isMobileInternalFormPage(pathname)) {
    return null;
  }

  const isItemActive = (item: BottomNavItem) => {
    const cleanPath = pathname.replace(/\/$/, '') || '/';
    const cleanHref = item.href.replace(/\/$/, '') || '/';
    if (item.exact) {
      return cleanPath === cleanHref;
    }
    return cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
  };

  const hasActiveTab = navItems.some(isItemActive);
  const isMenuActive = isMobileOpen || !hasActiveTab;

  return (
    <nav
      aria-label="Navegação principal mobile"
      className="lg:hidden print:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-zinc-200/90 shadow-[0_-4px_20px_rgba(0,0,0,0.04)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-lg mx-auto flex items-center justify-around px-2 py-1.5 min-h-16">
        {navItems.map((item) => {
          const active = !isMobileOpen && isItemActive(item);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'relative flex flex-col items-center justify-center flex-1 py-1.5 px-2 rounded-xl transition-all duration-200 select-none outline-none group',
                active
                  ? 'bg-brand-700/10 text-brand-900 font-semibold'
                  : 'text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100/60 active:scale-95'
              )}
            >
              <div className="relative flex items-center justify-center">
                <Icon
                  className={cn(
                    'w-5 h-5 transition-transform duration-200 group-hover:scale-105',
                    active ? 'stroke-[2.5px] text-brand-800' : 'stroke-[1.8px]'
                  )}
                />
                {item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-3 inline-flex items-center justify-center min-w-4 h-4 px-1 text-[10px] font-bold text-white bg-amber-600 rounded-full shadow-xs">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </div>
              <span
                className={cn(
                  'text-[11px] tracking-tight mt-1 transition-colors truncate max-w-full',
                  active ? 'font-bold text-brand-800' : 'font-medium'
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={toggleMobileOpen}
          aria-expanded={isMobileOpen}
          aria-label={isMobileOpen ? 'Fechar menu' : 'Abrir menu'}
          className={cn(
            'relative flex flex-col items-center justify-center flex-1 py-1.5 px-2 rounded-xl transition-all duration-200 select-none outline-none cursor-pointer group',
            isMenuActive
              ? 'bg-brand-700/10 text-brand-900 font-semibold'
              : 'text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100/60 active:scale-95'
          )}
        >
          <Menu
            className={cn(
              'w-5 h-5 transition-transform duration-200 group-hover:scale-105',
              isMenuActive ? 'stroke-[2.5px] text-brand-800' : 'stroke-[1.8px]'
            )}
          />
          <span
            className={cn(
              'text-[11px] tracking-tight mt-1 transition-colors',
              isMenuActive ? 'font-bold text-brand-800' : 'font-medium'
            )}
          >
            Menu
          </span>
        </button>
      </div>
    </nav>
  );
}
