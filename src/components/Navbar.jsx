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

export default function Navbar({ mode, onMode, onBook }) {
  const ref = useScrolled();
  return (
    <header className="navbar" ref={ref}>
      <div className="container nav-inner">
        <a className="brand" href="#topo" onClick={() => mode !== 'cliente' && onMode('cliente')}>
          <span className="brand-mark" aria-hidden="true">RS</span>
          <span className="brand-text">
            Ricardo Simões
            <small>Cabeleireiros</small>
          </span>
        </a>
        {mode === 'cliente' && (
          <nav className="nav-links" aria-label="Seções">
            <a href="#servicos">Serviços</a>
            <a href="#galeria">Inspirações</a>
            <a href="#salao">O Salão</a>
            <a href="#avaliacoes">Avaliações</a>
            <a href="#localizacao">Localização</a>
          </nav>
        )}
        <div className="nav-actions">
          <ModeSwitch mode={mode} onMode={onMode} />
          {mode === 'cliente' && (
            <button className="btn btn-dark btn-sm nav-cta" onClick={onBook}>
              Agendar Horário
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
