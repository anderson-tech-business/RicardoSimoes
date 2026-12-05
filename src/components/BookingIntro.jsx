import { SALON } from '../lib/data.js';
import { Icon, Stars } from '../lib/ui.jsx';

// Faixa de confiança no topo da tela de agendamento.
export default function BookingIntro({ onBack }) {
  return (
    <div className="booking-intro">
      <div className="container bi-inner">
        <button className="link-btn bi-back" onClick={onBack}>
          <Icon name="back" size={16} /> Voltar ao site
        </button>
        <ul className="bi-facts">
          <li>
            <Stars size={13} /> <strong>{SALON.rating.toLocaleString('pt-BR')}</strong> · {SALON.reviews} avaliações
          </li>
          <li>
            <Icon name="pin" size={14} /> {SALON.street} – {SALON.district}
          </li>
          <li>
            <Icon name="clock" size={14} /> Ter. a sex. 09h30–19h · Sáb. 09h–19h
          </li>
        </ul>
      </div>
    </div>
  );
}
