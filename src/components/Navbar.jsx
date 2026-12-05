import { useScrolled } from '../lib/ui.jsx';

export function ModeSwitch({ mode, onMode, compact = false }) {
  return (
    <div className={`mode-switch ${compact ? 'is-compact' : ''}`} role="tablist" aria-label="Alternar visão da demonstração">
      <button role="tab" aria-selected={mode === 'cliente'} className={mode === 'cliente' ? 'active' : ''} onClick={() => onMode('cliente')}>
        <span className="lg-only">Visão </span>Cliente
      </button>
      <button role="tab" aria-selected={mode === 'painel'} className={mode === 'painel' ? 'active' : ''} onClick={() => onMode('painel')}>
        <span className="lg-only">Painel do </span>Salão<span className="demo-tag">Demo</span>
      </button>
    </div>
  );
}

const LINKS = [
  ['#servicos', 'Serviços'],
  ['#galeria', 'Inspirações'],
  ['#salao', 'O Salão'],
  ['#avaliacoes', 'Avaliações'],
  ['#localizacao', 'Localização'],
];

export default function Navbar({ view, onNavigate, onBook }) {
  const ref = useScrolled();
  const mode = view === 'painel' ? 'painel' : 'cliente';
  // Fora da landing, os links voltam ao site e rolam até a seção.
  const goSection = (e, hash) => {
    if (view !== 'site') {
      e.preventDefault();
      onNavigate('site', hash);
    }
  };
  return (
    <header className="navbar" ref={ref}>
      <div className="container nav-inner">
        <a
          className="brand"
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('site');
          }}
        >
          <span className="brand-mark" aria-hidden="true">RS</span>
          <span className="brand-text">
            Ricardo Simões
            <small>Cabeleireiros</small>
          </span>
        </a>
        {mode === 'cliente' && (
          <nav className="nav-links" aria-label="Seções">
            {LINKS.map(([hash, label]) => (
              <a key={hash} href={`/${hash}`} onClick={(e) => goSection(e, hash)}>
                {label}
              </a>
            ))}
          </nav>
        )}
        <div className="nav-actions">
          <ModeSwitch mode={mode} onMode={(m) => onNavigate(m === 'painel' ? 'painel' : 'site')} />
          {view === 'site' && (
            <button className="btn btn-dark btn-sm nav-cta" onClick={onBook}>
              Agendar Horário
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
