'use client';

import {
  Calendar,
  Church,
  Megaphone,
  X,
  Users,
  Building2,
  PanelLeftClose,
  PanelLeftOpen,
  Home,
  FileText,
  CalendarOff,
  Tag,
  FileSpreadsheet,
  AlertCircle,
  Repeat,
  Archive,
  Globe,
  Lock,
  Smartphone,
  Bell,
  BarChart3,
} from 'lucide-react';
import * as Collapsible from '@radix-ui/react-collapsible';
import { Button } from '@/components/ui/button';
import { AreaSelector } from '@/components/common/header/area-selector';
import { NavItem } from './nav-item';
import { Profile } from './profile';
import { useEffect, useMemo } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import useAuthStore from '@/stores/useAuthStore';
import { useSidebarStore } from '@/stores/useSidebarStore';
import type { PanelArea } from '@/stores/useAreaStore';
import { useAppointments, useMyPastoralAgent } from '@/api/appointments/use-appointments';
import { ROUTES } from '@/constants/routes';
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { isAppointmentExpired } from '@/utils/appointment';
import { isMobileInternalFormPage } from '@/utils/is-mobile-internal-form-page';
import { getBreadcrumbsForPath } from '@/utils/get-breadcrumbs-for-path';
import { MobileMenuSheet } from '@/components/common/mobile-menu-sheet';

export const AppSidebar = () => {
  const pathname = usePathname();
  const { user } = useAuthStore();
  const { isCollapsed, toggleCollapsed, isMobileOpen, setMobileOpen } =
    useSidebarStore();
  const { user: currentUser } = useAuthStore();

  const handleClose = () => setMobileOpen(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname, setMobileOpen]);

  const isPastoralAgent = user?.role === 'pastoral_agent';
  const { agent: myAgent } = useMyPastoralAgent(isPastoralAgent);

  // Determine effective area from pathname and role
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

  // Query pending appointments to show badge on "Solicitações" (only future requests)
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

  const hideMobileHeader = isMobileInternalFormPage(pathname);
  const mobileSubBreadcrumbs = useMemo(() => {
    const all = getBreadcrumbsForPath(pathname);
    return all.length > 1 ? all.slice(1) : [];
  }, [pathname]);

  return (
    <>
      <Collapsible.Root
        open={false}
        className={cn(
          'print:hidden fixed top-0 right-0 left-0 z-30 flex-col border-b border-brand-700/30 bg-brand-gradient transition-all duration-300',
          hideMobileHeader ? 'hidden lg:flex' : 'flex',
          'h-13',
          'lg:h-auto lg:right-auto lg:bottom-0 lg:z-20 lg:gap-3 lg:border-b-0 lg:border-r lg:pt-4 lg:pb-5',
          isCollapsed ? 'lg:w-20' : 'lg:w-72'
        )}
      >
        {/* Sidebar Header / Logo */}
        <div
          className={cn(
            'flex items-center justify-between gap-2 h-13 shrink-0 px-3.5 lg:h-auto lg:px-5',
            isCollapsed && 'lg:justify-center lg:px-2'
          )}
        >
          {/* Mobile Header: Always centered (AreaSelector on home, AreaSelector + breadcrumbs on subpages) */}
          <div className="flex items-center justify-center gap-1 flex-1 min-w-0 lg:hidden">
            <AreaSelector
              variant="mobile-title"
              compact={mobileSubBreadcrumbs.length > 0}
              onAreaChange={handleClose}
            />

            {mobileSubBreadcrumbs.length > 0 && (
              <nav
                aria-label="Navegação"
                className="flex items-center gap-1 min-w-0 overflow-hidden"
              >
                {mobileSubBreadcrumbs.map((crumb, index) => {
                  const isLast = index === mobileSubBreadcrumbs.length - 1;
                  return (
                    <div
                      key={`mobile-crumb-${crumb.key}`}
                      className="flex items-center gap-1 min-w-0"
                    >
                      <span className="text-brand-400/70 text-xs shrink-0">
                        /
                      </span>
                      {isLast || !crumb.href || crumb.href === '#' ? (
                        <span className="text-base font-bold font-serif tracking-tight text-white truncate">
                          {crumb.title}
                        </span>
                      ) : (
                        <Link
                          href={crumb.href}
                          className="text-sm font-medium text-brand-200 hover:text-white truncate transition-colors"
                        >
                          {crumb.title}
                        </Link>
                      )}
                    </div>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Desktop Logo: Swaps icon/full mark based on isCollapsed */}
          <img
            src={isCollapsed ? '/logo-icon-212x212.png' : '/logo-mark-dark.png'}
            alt="Paróquia São José"
            className={cn(
              'hidden lg:block transition-all duration-200 object-contain',
              isCollapsed
                ? 'w-10 h-10 rounded-full shrink-0'
                : 'h-16 w-auto'
            )}
          />
        </div>

        <Collapsible.Content
          forceMount
          className="hidden lg:flex flex-1 flex-col gap-4 overflow-y-auto px-3"
        >
        <div className="h-px bg-brand-700/30 my-1 mx-1" />

        {/* Area 1: AGENDA PASTORAL */}
        {effectiveArea === 'agenda' && (
          <div className="space-y-4">
            {/* Group 1: Agenda Pastoral / Operação */}
            <div className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Agenda Pastoral
                </div>
              )}
              <NavItem
                title="Agenda"
                icon={Calendar}
                exactMatch
                links={[
                  {
                    title: 'Agenda',
                    href: ROUTES.APPOINTMENTS.HOME,
                  },
                ]}
                onLinkClick={handleClose}
              />
              <NavItem
                title="Solicitações"
                icon={FileText}
                badge={pendingCount > 0 ? pendingCount : undefined}
                links={[
                  {
                    title: 'Solicitações',
                    href: ROUTES.APPOINTMENTS.LIST,
                  },
                ]}
                onLinkClick={handleClose}
              />
              <NavItem
                title="Bloqueios"
                icon={CalendarOff}
                links={[
                  {
                    title: 'Bloqueios',
                    href: ROUTES.APPOINTMENTS.BLOCKS,
                  },
                ]}
                onLinkClick={handleClose}
              />
              <NavItem
                title="Arquivos"
                icon={Archive}
                links={[
                  {
                    title: 'Arquivos',
                    href: ROUTES.APPOINTMENTS.ARCHIVE,
                  },
                ]}
                onLinkClick={handleClose}
              />
            </div>

            {/* Non-agent configuration section */}
            {!isPastoralAgent && (
              <>
                <div className="h-px bg-brand-700/30 mx-1" />

                {/* Group 2: Configuração */}
                <div className="space-y-1">
                  {!isCollapsed && (
                    <div className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                      Configuração
                    </div>
                  )}
                  <NavItem
                    title="Agentes pastorais"
                    icon={Users}
                    links={[
                      {
                        title: 'Agentes pastorais',
                        href: ROUTES.PASTORAL_AGENTS.HOME,
                      },
                    ]}
                    onLinkClick={handleClose}
                  />
                  <NavItem
                    title="Categorias de atendimento"
                    icon={Tag}
                    links={[
                      {
                        title: 'Categorias de atendimento',
                        href: ROUTES.APPOINTMENT_SERVICES.HOME,
                      },
                    ]}
                    onLinkClick={handleClose}
                  />
                  <NavItem
                    title="Atendimentos online"
                    icon={Globe}
                    links={[
                      {
                        title: 'Atendimentos online',
                        href: ROUTES.APPOINTMENTS.ONLINE_SETTINGS,
                      },
                    ]}
                    onLinkClick={handleClose}
                  />
                </div>

                <div className="h-px bg-brand-700/30 mx-1" />

                {/* Group 3: Relatórios */}
                <div className="space-y-1">
                  {!isCollapsed && (
                    <div className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                      Relatórios
                    </div>
                  )}
                  <NavItem
                    title="Pauta de agendamentos"
                    icon={FileSpreadsheet}
                    links={[
                      {
                        title: 'Pauta de agendamentos',
                        href: ROUTES.APPOINTMENTS.REPORT,
                      },
                    ]}
                    onLinkClick={handleClose}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {/* Area 2: AGENDA PAROQUIAL */}
        {effectiveArea === 'events' && (
          <div className="space-y-4">
            {/* Group 1: Agenda Paroquial */}
            <div className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Agenda Paroquial
                </div>
              )}
              <NavItem
                title="Agenda"
                icon={Calendar}
                exactMatch
                links={[
                  {
                    title: 'Agenda',
                    href: ROUTES.CALENDAR.HOME,
                  },
                ]}
                onLinkClick={handleClose}
              />
              <NavItem
                title="Missas Recorrentes"
                icon={Repeat}
                exactMatch
                links={[
                  {
                    title: 'Missas Recorrentes',
                    href: ROUTES.CALENDAR.RECURRING,
                  },
                ]}
                onLinkClick={handleClose}
              />
            </div>

            <div className="h-px bg-brand-700/30 mx-1" />

            {/* Group 2: Comunicação & Avisos */}
            <div className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Comunicação & Avisos
                </div>
              )}
              <NavItem
                title="Mural de Avisos"
                icon={Bell}
                exactMatch
                links={[
                  {
                    title: 'Mural de Avisos',
                    href: ROUTES.NOTICES.HOME,
                  },
                ]}
                onLinkClick={handleClose}
              />
              <NavItem
                title="Banners"
                icon={Megaphone}
                exactMatch
                links={[
                  {
                    title: 'Banners',
                    href: ROUTES.ANNOUNCEMENTS.HOME,
                  },
                ]}
                onLinkClick={handleClose}
              />
              <NavItem
                title="Faixa de Alerta"
                icon={AlertCircle}
                exactMatch
                links={[
                  {
                    title: 'Faixa de Alerta',
                    href: ROUTES.ANNOUNCEMENTS.ALERT,
                  },
                ]}
                onLinkClick={handleClose}
              />
            </div>
          </div>
        )}

        {/* Area 3: DADOS DA PARÓQUIA */}
        {effectiveArea === 'parish' && (
          <div className="space-y-4">
            <div className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Dados Institucionais
                </div>
              )}
              <NavItem
                title="Início"
                icon={Church}
                exactMatch
                links={[
                  {
                    title: 'Comunidades & Capelas',
                    href: ROUTES.COMMUNITIES.HOME,
                  },
                ]}
                onLinkClick={handleClose}
              />
              <NavItem
                title="Clérigos"
                icon={Users}
                links={[
                  {
                    title: 'Clérigos',
                    href: ROUTES.CLERGY.HOME,
                  },
                ]}
                onLinkClick={handleClose}
              />
              <NavItem
                title="Secretaria & Doações"
                icon={Building2}
                links={[
                  {
                    title: 'Secretaria & Doações',
                    href: ROUTES.SECRETARIAT.HOME,
                  },
                ]}
                onLinkClick={handleClose}
              />
            </div>
          </div>
        )}

         {/* Area 4: COMUNICAÇÃO */}

        {/* Area 5: CONFIGURAÇÕES */}
        {effectiveArea === 'settings' && (
          <div className="space-y-4">
            <div className="space-y-1">
              {!isCollapsed && (
                <div className="px-3 pt-1 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/60">
                  Configurações
                </div>
              )}
              <NavItem
                title="Home"
                icon={Home}
                exactMatch
                links={[
                  {
                    title: 'Home',
                    href: ROUTES.SETTINGS.HOME,
                  },
                ]}
                onLinkClick={handleClose}
              />
              <NavItem
                title="Gerenciar Acesso"
                icon={Lock}
                links={[
                  {
                    title: 'Gerenciar Acesso',
                    href: ROUTES.SETTINGS.MANAGE_LOGIN,
                  },
                ]}
                onLinkClick={handleClose}
              />

              {currentUser?.role === 'admin' && (
                <NavItem
                  title="Gestão de Usuários"
                  icon={Users}
                  links={[
                    {
                      title: 'Gestão de Usuários & Permissões',
                      href: ROUTES.SETTINGS.USERS,
                    },
                  ]}
                  onLinkClick={handleClose}
                />
              )}

              {currentUser?.role === 'admin' && (
                <NavItem
                  title="Dispositivos Conectados"
                  icon={Smartphone}
                  links={[
                    {
                      title: 'Dispositivos Conectados',
                      href: ROUTES.SETTINGS.DEVICES,
                    },
                  ]}
                  onLinkClick={handleClose}
                />
              )}

              {(currentUser?.role === 'admin' ||
                currentUser?.role === 'secretary' ||
                currentUser?.role === 'user') && (
                <NavItem
                  title="Acessos ao Site"
                  icon={BarChart3}
                  links={[
                    {
                      title: 'Acessos ao Site',
                      href: ROUTES.SETTINGS.SITE_VISITS,
                    },
                  ]}
                  onLinkClick={handleClose}
                />
              )}
            </div>
          </div>
        )}

        {/* Bottom Section: Settings & User Profile & Collapse Button */}
        <div className="mt-auto space-y-2 pt-2">
          <div className="h-px bg-brand-700/30 mx-1 mb-2" />

          {/* Mobile Profile Display */}
          <div className="lg:hidden pt-2">
            <Profile />
          </div>

          {/* Desktop Collapse Toggle */}
          <div className="hidden lg:block pt-1">
            {isCollapsed ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={toggleCollapsed}
                    className="w-full flex items-center justify-center text-brand-300 hover:text-white hover:bg-brand-700/40 transition-colors rounded-xl p-2.5 cursor-pointer"
                  >
                    <PanelLeftOpen className="h-5 w-5 shrink-0" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  className="bg-brand-900 text-brand-100 border border-brand-700 shadow-md"
                >
                  Expandir menu
                </TooltipContent>
              </Tooltip>
            ) : (
              <Button
                type="button"
                variant="ghost"
                onClick={toggleCollapsed}
                className="w-full flex items-center gap-3 hover:text-white hover:bg-brand-700/40 transition-colors rounded-xl px-3 py-2 text-sm font-medium cursor-pointer justify-start"
              >
                <PanelLeftClose className="h-4 w-4 shrink-0 text-brand-300" />
                <span className="text-brand-100">Recolher menu</span>
              </Button>
            )}
          </div>
        </div>
        </Collapsible.Content>
      </Collapsible.Root>

      <MobileMenuSheet />
    </>
  );
};
