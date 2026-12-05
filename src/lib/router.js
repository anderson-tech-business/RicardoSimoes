// Roteamento mínimo por caminho: "/" (site), "/agendar" (agendamento) e "/painel" (painel do salão).
export const ROUTES = { site: '/', agendar: '/agendar', painel: '/painel' };

export function readView() {
  const { pathname, search } = window.location;
  const legacy = new URLSearchParams(search).get('modo'); // compatibilidade com links antigos ?modo=painel
  if (legacy === 'painel' || pathname.startsWith('/painel')) return 'painel';
  if (pathname.startsWith('/agendar')) return 'agendar';
  return 'site';
}

export function pushView(view, hash = '') {
  const url = `${ROUTES[view]}${hash}`;
  if (window.location.pathname + window.location.search + window.location.hash !== url) {
    window.history.pushState({ view }, '', url);
  }
}
