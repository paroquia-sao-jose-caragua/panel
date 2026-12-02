export const ROUTES = {
  HOME: '/programacao-e-eventos',
  AUTH: {
    LOGIN: '/entrar',
    FORGOT_PASSWORD: '/esqueci-minha-senha',
    RESET_PASSWORD: '/redefinir-senha',
  },
  SETTINGS: {
    HOME: '/configuracoes',
    MANAGE_LOGIN: '/configuracoes/acesso',
    CHANGE_PASSWORD: '/configuracoes/acesso/alterar-senha',
    USERS: '/configuracoes/usuarios',
    NEW_USER: '/configuracoes/usuarios/novo',
    EDIT_USER: (id: string) => `/configuracoes/usuarios/${id}/editar`,
    RESET_USER_PASSWORD: (id: string) =>
      `/configuracoes/usuarios/${id}/redefinir-senha`,
    EDIT_USER_ROLE: (id: string) => `/configuracoes/usuarios/${id}/papel`,
    DEVICES: '/configuracoes/dispositivos',
    SEND_PUSH: '/configuracoes/dispositivos/enviar-notificacao',
    SITE_VISITS: '/configuracoes/acessos-site',
  },
  COMMUNITIES: {
    HOME: '/dados-institucionais',
    ADD: '/dados-institucionais/adicionar-comunidade',
    DETAILS: (slug: string) => `/dados-institucionais/${slug}`,
    EDIT: (slug: string) => `/dados-institucionais/${slug}/editar`,
    ABOUT: (slug: string) => `/dados-institucionais/${slug}/sobre`,
    PATRON: (slug: string) => `/dados-institucionais/${slug}/padroeiro`,
    GALLERY: (slug: string) => `/dados-institucionais/${slug}/galeria`,
    MASS_SCHEDULES: {
      ADD_ORDINARY: (slug: string) =>
        `/dados-institucionais/${slug}/adicionar-missa-regular`,
      EDIT_ORDINARY: (slug: string, id: string) =>
        `/dados-institucionais/${slug}/missa-regular/${id}/editar`,
      ADD_DEVOTIONAL: (slug: string) =>
        `/dados-institucionais/${slug}/adicionar-missa-devocional`,
      EDIT_DEVOTIONAL: (slug: string, id: string) =>
        `/dados-institucionais/${slug}/missa-devocional/${id}/editar`,
    },
  },
  CLERGY: {
    HOME: '/dados-institucionais/clerigos',
    ADD: '/dados-institucionais/clerigos/adicionar',
    EDIT: (id: string) => `/dados-institucionais/clerigos/editar/${id}`,
  },
  ANNOUNCEMENTS: {
    HOME: '/programacao-e-eventos/banners',
    ADD: '/programacao-e-eventos/banners/adicionar',
    EDIT: (id: string) => `/programacao-e-eventos/banners/editar/${id}`,
    ALERT: '/programacao-e-eventos/faixa-de-alerta',
    EDIT_ALERT: '/programacao-e-eventos/faixa-de-alerta/editar',
  },
  NOTICES: {
    HOME: '/programacao-e-eventos/mural-de-avisos',
    ADD: '/programacao-e-eventos/mural-de-avisos/adicionar',
    EDIT: (id: string) => `/programacao-e-eventos/mural-de-avisos/editar/${id}`,
  },
  CALENDAR: {
    HOME: '/programacao-e-eventos',
    VIEW: '/programacao-e-eventos/calendario',
    RECURRING: '/programacao-e-eventos/programacao-recorrente',
    ADD_EVENT: '/programacao-e-eventos/adicionar-evento',
    ADD_EVENT_WITH_DATE: (date: string) =>
      `/programacao-e-eventos/adicionar-evento?date=${date}`,
    EDIT_EVENT: (id: string) => `/programacao-e-eventos/evento/${id}/editar`,
  },
  SECRETARIAT: {
    HOME: '/dados-institucionais/secretaria',
    EDIT: '/dados-institucionais/secretaria/editar',
    DONATIONS: '/dados-institucionais/secretaria/doacoes',
  },
  PASTORALS: '/dados-institucionais/pastorais',
  APPOINTMENTS: {
    HOME: '/agenda-pastoral',
    AGENDA: '/agenda-pastoral/agenda',
    AGENDA_EDIT: (id: string) => `/agenda-pastoral/agenda/editar/${id}`,
    MANAGE: '/agenda-pastoral/gerenciar',
    LIST: '/agenda-pastoral/solicitacoes',
    SOLICITACOES_EDIT: (id: string) => `/agenda-pastoral/solicitacoes/editar/${id}`,
    ADD: '/agenda-pastoral/adicionar',
    ADD_WITH_DATE: (date: string) => `/agenda-pastoral/adicionar?date=${date}`,
    EDIT: (id: string) => `/agenda-pastoral/editar/${id}`,
    REPORT: '/agenda-pastoral/relatorio',
    DETAILS: (id: string) => `/agenda-pastoral/${id}`,
    WHATSAPP: (
      id: string,
      template?: 'confirmation' | 'cancellation' | 'reminder'
    ) =>
      template
        ? `/agenda-pastoral/${id}/whatsapp?template=${template}`
        : `/agenda-pastoral/${id}/whatsapp`,
    BLOCKS: '/agenda-pastoral/bloqueios',
    BLOCKS_ADD: '/agenda-pastoral/bloqueios/adicionar',
    BLOCKS_EDIT: (id: string) => `/agenda-pastoral/bloqueios/editar/${id}`,
    ARCHIVE: '/agenda-pastoral/arquivos',
    ARCHIVE_EDIT: (id: string) => `/agenda-pastoral/arquivos/editar/${id}`,
    ONLINE_SETTINGS: '/agenda-pastoral/atendimentos-online',
  },
  PASTORAL_AGENTS: {
    HOME: '/agenda-pastoral/agentes-pastorais',
    ADD: '/agenda-pastoral/agentes-pastorais/adicionar',
    EDIT: (id: string) => `/agenda-pastoral/agentes-pastorais/editar/${id}`,
    SCHEDULE: (id: string) =>
      `/agenda-pastoral/agentes-pastorais/${id}/horarios`,
    BLOCKED_DATES: (id: string) =>
      `/agenda-pastoral/agentes-pastorais/${id}/bloqueios`,
  },
  APPOINTMENT_SERVICES: {
    HOME: '/agenda-pastoral/categorias-atendimento',
    ADD: '/agenda-pastoral/categorias-atendimento/adicionar',
    EDIT: (id: string) =>
      `/agenda-pastoral/categorias-atendimento/editar/${id}`,
  },
  MY_AGENDA: {
    HOME: '/minha-agenda',
    SCHEDULE: '/minha-agenda/agenda',
    SCHEDULE_WITH_DATE: (date: string) => `/minha-agenda/agenda?date=${date}`,
    REQUESTS: '/minha-agenda/solicitacoes',
    PROFILE: '/minha-agenda/perfil',
    NEW: '/minha-agenda/novo',
    NEW_WITH_DATE: (date: string) => `/minha-agenda/novo?date=${date}`,
    DETAILS: (id: string) => `/minha-agenda/${id}`,
    ARCHIVE: '/minha-agenda/arquivo',
    SETTINGS: {
      AVAILABILITY: '/minha-agenda/configuracoes/disponibilidade',
      BLOCKS: '/minha-agenda/configuracoes/bloqueios',
      NEW_BLOCK: '/minha-agenda/configuracoes/bloqueios/novo',
      NEW_BLOCK_WITH_DATE: (date: string) =>
        `/minha-agenda/configuracoes/bloqueios/novo?date=${date}`,
    },
  },
  HELP: {
    HOME: '/ajuda',
    APPOINTMENTS: '/ajuda/atendimentos',
    SECRETARIAT: '/ajuda/secretaria',
    COMMUNITIES: '/ajuda/comunidades',
    CLERGY: '/ajuda/clerigos',
    ANNOUNCEMENTS: '/ajuda/avisos',
    USERS: '/ajuda/usuarios',
    FIRST_STEPS: '/ajuda/primeiros-passos',
    FAQ: '/ajuda/faq',
  },
} as const;
