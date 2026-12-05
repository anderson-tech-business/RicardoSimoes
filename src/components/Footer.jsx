import { SALON } from '../lib/data.js';
import { waLink } from '../lib/calendar.js';
import { Icon } from '../lib/ui.jsx';

export default function Footer({ view, onNavigate, onBook }) {
  const isPanel = view === 'painel';
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="footer-brand">{SALON.name}</p>
          <p className="footer-text">
            {SALON.fullAddress}
            <br />
            {SALON.hoursLabel}
          </p>
        </div>
        <div className="footer-links">
          <button className="link-btn light" onClick={onBook}>
            Agendar horário
          </button>
          <a href={waLink(SALON.whatsappNumber)} target="_blank" rel="noopener noreferrer">
            WhatsApp {SALON.whatsappDisplay}
          </a>
          <button className="link-btn light admin-link" onClick={() => onNavigate(isPanel ? 'site' : 'painel')}>
            <Icon name="lock" size={14} /> {isPanel ? 'Voltar ao site do cliente' : 'Área do Salão / Painel Admin'}
          </button>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {SALON.name}</span>
        <span>Modelo de demonstração · serviços e valores ilustrativos</span>
      </div>
    </footer>
  );
}
