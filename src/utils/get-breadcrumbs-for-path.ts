import type { BreadcrumbLinkItem } from '@/components/common/header';
import { ROUTES } from '@/constants/routes';

function formatSegmentTitle(segment: string): string {
  return segment
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export function getBreadcrumbsForPath(pathname: string): BreadcrumbLinkItem[] {
  const cleanPath = pathname.split('?')[0].replace(/\/$/, '') || '/';

  // Root or Dados Institucionais Home
  if (
    cleanPath === '/' ||
    cleanPath === '' ||
    cleanPath === ROUTES.COMMUNITIES.HOME
  ) {
    return [
      {
        key: 'dados-institucionais',
        href: ROUTES.COMMUNITIES.HOME,
        title: 'Comunidades & Capelas',
        icon: 'church',
      },
    ];
  }

  // ==========================================
  // 1. CONFIGURAÇÕES
  // ==========================================
  if (cleanPath === ROUTES.SETTINGS.HOME) {
    return [
      {
        key: 'settings',
        href: ROUTES.SETTINGS.HOME,
        title: 'Configurações',
        icon: 'settings',
      },
    ];
  }
  if (cleanPath === ROUTES.SETTINGS.CHANGE_PASSWORD) {
    return [
      {
        key: 'settings',
        href: ROUTES.SETTINGS.HOME,
        title: 'Configurações',
        icon: 'settings',
      },
      {
        key: 'alterar-senha',
        href: ROUTES.SETTINGS.CHANGE_PASSWORD,
        title: 'Alterar Senha',
      },
    ];
  }
  if (cleanPath === ROUTES.SETTINGS.USERS) {
    return [
      {
        key: 'settings',
        href: ROUTES.SETTINGS.HOME,
        title: 'Configurações',
        icon: 'settings',
      },
      {
        key: 'users',
        href: ROUTES.SETTINGS.USERS,
        title: 'Gestão de Usuários',
        icon: 'users',
      },
    ];
  }
  if (cleanPath === ROUTES.SETTINGS.NEW_USER) {
    return [
      {
        key: 'settings',
        href: ROUTES.SETTINGS.HOME,
        title: 'Configurações',
        icon: 'settings',
      },
      {
        key: 'users',
        href: ROUTES.SETTINGS.USERS,
        title: 'Gestão de Usuários',
        icon: 'users',
      },
      { key: 'novo', href: ROUTES.SETTINGS.NEW_USER, title: 'Novo Usuário' },
    ];
  }
  if (
    cleanPath.startsWith('/configuracoes/usuarios/') &&
    cleanPath.endsWith('/editar')
  ) {
    return [
      {
        key: 'settings',
        href: ROUTES.SETTINGS.HOME,
        title: 'Configurações',
        icon: 'settings',
      },
      {
        key: 'users',
        href: ROUTES.SETTINGS.USERS,
        title: 'Gestão de Usuários',
        icon: 'users',
      },
      { key: 'editar', href: '#', title: 'Editar Usuário' },
    ];
  }
  if (
    cleanPath.startsWith('/configuracoes/usuarios/') &&
    cleanPath.endsWith('/papel')
  ) {
    return [
      {
        key: 'settings',
        href: ROUTES.SETTINGS.HOME,
        title: 'Configurações',
        icon: 'settings',
      },
      {
        key: 'users',
        href: ROUTES.SETTINGS.USERS,
        title: 'Gestão de Usuários',
        icon: 'users',
      },
      { key: 'papel', href: '#', title: 'Alterar Permissão' },
    ];
  }
  if (
    cleanPath.startsWith('/configuracoes/usuarios/') &&
    cleanPath.endsWith('/redefinir-senha')
  ) {
    return [
      {
        key: 'settings',
        href: ROUTES.SETTINGS.HOME,
        title: 'Configurações',
        icon: 'settings',
      },
      {
        key: 'users',
        href: ROUTES.SETTINGS.USERS,
        title: 'Gestão de Usuários',
        icon: 'users',
      },
      { key: 'redefinir', href: '#', title: 'Redefinir Senha' },
    ];
  }
  if (cleanPath === ROUTES.SETTINGS.DEVICES) {
    return [
      {
        key: 'settings',
        href: ROUTES.SETTINGS.HOME,
        title: 'Configurações',
        icon: 'settings',
      },
      {
        key: 'dispositivos',
        href: ROUTES.SETTINGS.DEVICES,
        title: 'Dispositivos',
        icon: 'smartphone',
      },
    ];
  }
  if (cleanPath === ROUTES.SETTINGS.SEND_PUSH) {
    return [
      {
        key: 'settings',
        href: ROUTES.SETTINGS.HOME,
        title: 'Configurações',
        icon: 'settings',
      },
      {
        key: 'dispositivos',
        href: ROUTES.SETTINGS.DEVICES,
        title: 'Dispositivos',
        icon: 'smartphone',
      },
      {
        key: 'notificacao',
        href: ROUTES.SETTINGS.SEND_PUSH,
        title: 'Enviar Notificação',
      },
    ];
  }
  if (cleanPath === ROUTES.SETTINGS.SITE_VISITS) {
    return [
      {
        key: 'settings',
        href: ROUTES.SETTINGS.HOME,
        title: 'Configurações',
        icon: 'settings',
      },
      {
        key: 'acessos-site',
        href: ROUTES.SETTINGS.SITE_VISITS,
        title: 'Acessos ao Site',
      },
    ];
  }

  // ==========================================
  // 2. DADOS INSTITUCIONAIS
  // ==========================================
  // Clergy
  if (cleanPath === ROUTES.CLERGY.HOME || cleanPath === '/clerigos') {
    return [
      {
        key: 'clerigos',
        href: ROUTES.CLERGY.HOME,
        title: 'Clérigos',
        icon: 'users',
      },
    ];
  }
  if (cleanPath === ROUTES.CLERGY.ADD || cleanPath === '/clerigos/adicionar') {
    return [
      {
        key: 'clerigos',
        href: ROUTES.CLERGY.HOME,
        title: 'Clérigos',
        icon: 'users',
      },
      { key: 'adicionar', href: ROUTES.CLERGY.ADD, title: 'Novo Clérigo' },
    ];
  }
  if (cleanPath.includes('/clerigos/editar/')) {
    return [
      {
        key: 'clerigos',
        href: ROUTES.CLERGY.HOME,
        title: 'Clérigos',
        icon: 'users',
      },
      { key: 'editar', href: '#', title: 'Editar Clérigo' },
    ];
  }

  // Secretariat
  if (cleanPath === ROUTES.SECRETARIAT.HOME || cleanPath === '/secretaria') {
    return [
      {
        key: 'secretaria',
        href: ROUTES.SECRETARIAT.HOME,
        title: 'Secretaria Paroquial',
        icon: 'building',
      },
    ];
  }
  if (
    cleanPath === ROUTES.SECRETARIAT.EDIT ||
    cleanPath === '/secretaria/editar'
  ) {
    return [
      {
        key: 'secretaria',
        href: ROUTES.SECRETARIAT.HOME,
        title: 'Secretaria Paroquial',
        icon: 'building',
      },
      { key: 'editar', href: ROUTES.SECRETARIAT.EDIT, title: 'Editar Dados' },
    ];
  }
  if (
    cleanPath === ROUTES.SECRETARIAT.DONATIONS ||
    cleanPath === '/secretaria/doacoes'
  ) {
    return [
      {
        key: 'secretaria',
        href: ROUTES.SECRETARIAT.HOME,
        title: 'Secretaria Paroquial',
        icon: 'building',
      },
      {
        key: 'doacoes',
        href: ROUTES.SECRETARIAT.DONATIONS,
        title: 'Doações & Dízimo',
      },
    ];
  }

  // Pastorals
  if (cleanPath === ROUTES.PASTORALS || cleanPath === '/pastorais') {
    return [
      {
        key: 'pastorais',
        href: ROUTES.PASTORALS,
        title: 'Pastorais',
        icon: 'users',
      },
    ];
  }

  // Community creation
  if (
    cleanPath === ROUTES.COMMUNITIES.ADD ||
    cleanPath === '/adicionar-comunidade'
  ) {
    return [
      {
        key: 'dados-institucionais',
        href: ROUTES.HOME,
        title: 'Comunidades & Capelas',
        icon: 'church',
      },
      {
        key: 'adicionar',
        href: ROUTES.COMMUNITIES.ADD,
        title: 'Nova Comunidade',
      },
    ];
  }

  // ==========================================
  // 3. AGENDA PAROQUIAL (PROGRAMAÇÃO & EVENTOS)
  // ==========================================
  // Início do módulo (Agenda Paroquial)
  if (
    cleanPath === ROUTES.CALENDAR.HOME ||
    cleanPath === '/programacao-e-eventos/calendario' ||
    cleanPath === '/programacao-paroquial'
  ) {
    return [
      {
        key: 'agenda-paroquial',
        href: ROUTES.CALENDAR.HOME,
        title: 'Agenda Paroquial',
        icon: 'calendar',
      },
    ];
  }

  // Missas Recorrentes
  if (cleanPath === ROUTES.CALENDAR.RECURRING) {
    return [
      {
        key: 'agenda-paroquial',
        href: ROUTES.CALENDAR.HOME,
        title: 'Agenda Paroquial',
        icon: 'calendar',
      },
      {
        key: 'recorrente',
        href: ROUTES.CALENDAR.RECURRING,
        title: 'Missas Recorrentes',
      },
    ];
  }

  // Novo Evento
  if (
    cleanPath === ROUTES.CALENDAR.ADD_EVENT ||
    cleanPath === '/programacao-paroquial/adicionar-evento'
  ) {
    return [
      {
        key: 'programacao-e-eventos',
        href: ROUTES.CALENDAR.HOME,
        title: 'Programação & Eventos',
        icon: 'calendar',
      },
      {
        key: 'calendario',
        href: ROUTES.CALENDAR.VIEW,
        title: 'Calendário',
      },
      {
        key: 'adicionar-evento',
        href: ROUTES.CALENDAR.ADD_EVENT,
        title: 'Novo Evento',
      },
    ];
  }

  // Editar Evento
  if (cleanPath.includes('/evento/') && cleanPath.endsWith('/editar')) {
    return [
      {
        key: 'programacao-e-eventos',
        href: ROUTES.CALENDAR.HOME,
        title: 'Programação & Eventos',
        icon: 'calendar',
      },
      {
        key: 'calendario',
        href: ROUTES.CALENDAR.VIEW,
        title: 'Calendário',
      },
      { key: 'editar', href: '#', title: 'Editar Evento' },
    ];
  }

  // Banners
  if (cleanPath === ROUTES.ANNOUNCEMENTS.HOME || cleanPath === '/avisos') {
    return [
      {
        key: 'programacao-e-eventos',
        href: ROUTES.CALENDAR.HOME,
        title: 'Programação & Eventos',
        icon: 'calendar',
      },
      {
        key: 'banners',
        href: ROUTES.ANNOUNCEMENTS.HOME,
        title: 'Banners em Destaque',
        icon: 'megaphone',
      },
    ];
  }
  if (
    cleanPath === ROUTES.ANNOUNCEMENTS.ADD ||
    cleanPath === '/avisos/adicionar'
  ) {
    return [
      {
        key: 'programacao-e-eventos',
        href: ROUTES.CALENDAR.HOME,
        title: 'Programação & Eventos',
        icon: 'calendar',
      },
      {
        key: 'banners',
        href: ROUTES.ANNOUNCEMENTS.HOME,
        title: 'Banners em Destaque',
        icon: 'megaphone',
      },
      {
        key: 'adicionar',
        href: ROUTES.ANNOUNCEMENTS.ADD,
        title: 'Novo Banner',
      },
    ];
  }
  if (
    cleanPath.includes('/banners/editar/') ||
    cleanPath.includes('/avisos/editar/')
  ) {
    return [
      {
        key: 'programacao-e-eventos',
        href: ROUTES.CALENDAR.HOME,
        title: 'Programação & Eventos',
        icon: 'calendar',
      },
      {
        key: 'banners',
        href: ROUTES.ANNOUNCEMENTS.HOME,
        title: 'Banners em Destaque',
        icon: 'megaphone',
      },
      { key: 'editar', href: '#', title: 'Editar Banner' },
    ];
  }

  // Faixa de Alerta
  if (
    cleanPath === ROUTES.ANNOUNCEMENTS.ALERT ||
    cleanPath === '/programacao-e-eventos/faixa-de-alerta'
  ) {
    return [
      {
        key: 'programacao-e-eventos',
        href: ROUTES.CALENDAR.HOME,
        title: 'Programação & Eventos',
        icon: 'calendar',
      },
      {
        key: 'alerta',
        href: ROUTES.ANNOUNCEMENTS.ALERT,
        title: 'Faixa de Alerta',
        icon: 'alert-triangle',
      },
    ];
  }
  if (
    cleanPath === ROUTES.ANNOUNCEMENTS.EDIT_ALERT ||
    cleanPath === '/programacao-e-eventos/faixa-de-alerta/editar'
  ) {
    return [
      {
        key: 'programacao-e-eventos',
        href: ROUTES.CALENDAR.HOME,
        title: 'Programação & Eventos',
        icon: 'calendar',
      },
      {
        key: 'alerta',
        href: ROUTES.ANNOUNCEMENTS.ALERT,
        title: 'Faixa de Alerta',
        icon: 'alert-triangle',
      },
      {
        key: 'alerta-editar',
        href: ROUTES.ANNOUNCEMENTS.EDIT_ALERT,
        title: 'Editar Faixa',
      },
    ];
  }

  // Mural de Avisos
  if (cleanPath === ROUTES.NOTICES.HOME) {
    return [
      {
        key: 'programacao-e-eventos',
        href: ROUTES.CALENDAR.HOME,
        title: 'Programação & Eventos',
        icon: 'calendar',
      },
      {
        key: 'mural-de-avisos',
        href: ROUTES.NOTICES.HOME,
        title: 'Mural de Avisos',
      },
    ];
  }
  if (cleanPath === ROUTES.NOTICES.ADD) {
    return [
      {
        key: 'programacao-e-eventos',
        href: ROUTES.CALENDAR.HOME,
        title: 'Programação & Eventos',
        icon: 'calendar',
      },
      {
        key: 'mural-de-avisos',
        href: ROUTES.NOTICES.HOME,
        title: 'Mural de Avisos',
      },
      {
        key: 'mural-adicionar',
        href: ROUTES.NOTICES.ADD,
        title: 'Novo Aviso',
      },
    ];
  }
  if (
    cleanPath.startsWith(`${ROUTES.NOTICES.HOME}/editar/`)
  ) {
    return [
      {
        key: 'programacao-e-eventos',
        href: ROUTES.CALENDAR.HOME,
        title: 'Programação & Eventos',
        icon: 'calendar',
      },
      {
        key: 'mural-de-avisos',
        href: ROUTES.NOTICES.HOME,
        title: 'Mural de Avisos',
      },
      {
        key: 'mural-editar',
        href: '#',
        title: 'Editar Aviso',
      },
    ];
  }

  // ==========================================
  // 4. AGENDA PASTORAL
  // ==========================================
  const isAgendaHome =
    cleanPath === ROUTES.APPOINTMENTS.HOME || cleanPath === '/atendimentos';
  if (isAgendaHome) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Início',
        icon: 'calendar-check',
      },
    ];
  }
  if (
    cleanPath === ROUTES.APPOINTMENTS.AGENDA ||
    cleanPath === '/atendimentos/agenda'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      { key: 'agenda', href: ROUTES.APPOINTMENTS.AGENDA, title: 'Agenda' },
    ];
  }
  if (
    cleanPath === ROUTES.APPOINTMENTS.BLOCKS_ADD ||
    cleanPath === '/agenda-pastoral/bloqueios/adicionar'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'bloqueios',
        href: ROUTES.APPOINTMENTS.BLOCKS,
        title: 'Bloqueios',
      },
      {
        key: 'bloqueios-adicionar',
        href: ROUTES.APPOINTMENTS.BLOCKS_ADD,
        title: 'Novo Bloqueio',
      },
    ];
  }
  if (
    cleanPath === ROUTES.APPOINTMENTS.BLOCKS ||
    cleanPath === '/atendimentos/bloqueios'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'bloqueios',
        href: ROUTES.APPOINTMENTS.BLOCKS,
        title: 'Bloqueios',
      },
    ];
  }
  if (
    cleanPath === ROUTES.APPOINTMENTS.MANAGE ||
    cleanPath === '/atendimentos/gerenciar'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'gerenciar',
        href: ROUTES.APPOINTMENTS.MANAGE,
        title: 'Gerenciar',
      },
    ];
  }
  if (
    cleanPath === ROUTES.APPOINTMENTS.LIST ||
    cleanPath === '/atendimentos/solicitacoes'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'solicitacoes',
        href: ROUTES.APPOINTMENTS.LIST,
        title: 'Solicitações',
      },
    ];
  }
  if (
    cleanPath === ROUTES.APPOINTMENTS.ADD ||
    cleanPath === '/atendimentos/adicionar'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'solicitacoes',
        href: ROUTES.APPOINTMENTS.LIST,
        title: 'Solicitações',
      },
      {
        key: 'adicionar',
        href: ROUTES.APPOINTMENTS.ADD,
        title: 'Novo Agendamento',
      },
    ];
  }
  if (
    cleanPath === ROUTES.APPOINTMENTS.REPORT ||
    cleanPath === '/atendimentos/relatorio'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'relatorio',
        href: ROUTES.APPOINTMENTS.REPORT,
        title: 'Pauta de Agendamentos',
      },
    ];
  }
  if (
    cleanPath === ROUTES.APPOINTMENTS.ARCHIVE ||
    cleanPath === '/agenda-pastoral/arquivos'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'arquivos',
        href: ROUTES.APPOINTMENTS.ARCHIVE,
        title: 'Arquivos',
      },
    ];
  }
  if (
    cleanPath === ROUTES.APPOINTMENTS.ONLINE_SETTINGS ||
    cleanPath === '/agenda-pastoral/atendimentos-online'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'atendimentos-online',
        href: ROUTES.APPOINTMENTS.ONLINE_SETTINGS,
        title: 'Atendimentos Online',
      },
    ];
  }
  if (
    cleanPath.endsWith('/whatsapp') &&
    cleanPath.startsWith('/agenda-pastoral/')
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'whatsapp',
        href: cleanPath,
        title: 'Notificar via WhatsApp',
      },
    ];
  }
  if (
    cleanPath.includes('/editar/') &&
    (cleanPath.startsWith('/agenda-pastoral') ||
      cleanPath.startsWith('/atendimentos'))
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'solicitacoes',
        href: ROUTES.APPOINTMENTS.LIST,
        title: 'Solicitações',
      },
      { key: 'editar', href: '#', title: 'Editar Agendamento' },
    ];
  }

  // Pastoral Agents
  if (
    cleanPath === ROUTES.PASTORAL_AGENTS.HOME ||
    cleanPath === '/atendimentos/agentes-pastorais'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'agentes-pastorais',
        href: ROUTES.PASTORAL_AGENTS.HOME,
        title: 'Agentes Pastorais',
      },
    ];
  }
  if (
    cleanPath === ROUTES.PASTORAL_AGENTS.ADD ||
    cleanPath === '/atendimentos/agentes-pastorais/adicionar'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'agentes-pastorais',
        href: ROUTES.PASTORAL_AGENTS.HOME,
        title: 'Agentes Pastorais',
      },
      {
        key: 'adicionar',
        href: ROUTES.PASTORAL_AGENTS.ADD,
        title: 'Novo Agente',
      },
    ];
  }
  if (cleanPath.includes('/agentes-pastorais/editar/')) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'agentes-pastorais',
        href: ROUTES.PASTORAL_AGENTS.HOME,
        title: 'Agentes Pastorais',
      },
      { key: 'editar', href: '#', title: 'Editar Agente' },
    ];
  }
  if (
    cleanPath.includes('/agentes-pastorais/') &&
    cleanPath.endsWith('/horarios')
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'agentes-pastorais',
        href: ROUTES.PASTORAL_AGENTS.HOME,
        title: 'Agentes Pastorais',
      },
      { key: 'horarios', href: '#', title: 'Horários' },
    ];
  }
  if (
    cleanPath.includes('/agentes-pastorais/') &&
    cleanPath.endsWith('/bloqueios')
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'agentes-pastorais',
        href: ROUTES.PASTORAL_AGENTS.HOME,
        title: 'Agentes Pastorais',
      },
      { key: 'bloqueios', href: '#', title: 'Bloqueios' },
    ];
  }

  // Appointment Services
  if (
    cleanPath === ROUTES.APPOINTMENT_SERVICES.HOME ||
    cleanPath === '/atendimentos/categorias-atendimento'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'categorias-atendimento',
        href: ROUTES.APPOINTMENT_SERVICES.HOME,
        title: 'Categorias de Atendimento',
      },
    ];
  }
  if (
    cleanPath === ROUTES.APPOINTMENT_SERVICES.ADD ||
    cleanPath === '/atendimentos/categorias-atendimento/adicionar'
  ) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'categorias-atendimento',
        href: ROUTES.APPOINTMENT_SERVICES.HOME,
        title: 'Categorias de Atendimento',
      },
      {
        key: 'adicionar',
        href: ROUTES.APPOINTMENT_SERVICES.ADD,
        title: 'Nova Categoria',
      },
    ];
  }
  if (cleanPath.includes('/categorias-atendimento/editar/')) {
    return [
      {
        key: 'agendamentos',
        href: ROUTES.APPOINTMENTS.HOME,
        title: 'Agenda Pastoral',
        icon: 'calendar-check',
      },
      {
        key: 'categorias-atendimento',
        href: ROUTES.APPOINTMENT_SERVICES.HOME,
        title: 'Categorias de Atendimento',
      },
      { key: 'editar', href: '#', title: 'Editar Categoria' },
    ];
  }

  // ==========================================
  // Subpaths of Dados Institucionais (e.g. /dados-institucionais/[slug], /[slug])
  // ==========================================
  const parts = cleanPath.split('/').filter(Boolean);
  if (parts.length > 0) {
    const knownAreaPrefixes = [
      'dados-institucionais',
      'programacao-e-eventos',
      'agenda-pastoral',
      'configuracoes',
    ];
    const hasAreaPrefix = knownAreaPrefixes.includes(parts[0]);
    const slugIdx = hasAreaPrefix ? 1 : 0;

    if (parts.length > slugIdx) {
      const items: BreadcrumbLinkItem[] = [
        {
          key: 'dados-institucionais',
          href: ROUTES.HOME,
          title: 'Comunidades & Capelas',
          icon: 'church',
        },
      ];

      const slug = parts[slugIdx];
      items.push({
        key: 'church',
        href: ROUTES.COMMUNITIES.DETAILS(slug),
        title: formatSegmentTitle(slug),
      });

      if (parts.length > slugIdx + 1) {
        const subAction = parts[parts.length - 1];
        items.push({
          key: `sub-${subAction}`,
          href: '#',
          title: formatSegmentTitle(subAction),
        });
      }

      return items;
    }
  }

  return [
    {
      key: 'dados-institucionais',
      href: ROUTES.HOME,
      title: 'Comunidades & Capelas',
      icon: 'church',
    },
  ];
}
