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
