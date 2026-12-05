import { Icon } from '../lib/ui.jsx';

export default function Toast({ onClose, onAction }) {
  return (
    <div className="toast" role="status">
      <span className="toast-dot" aria-hidden="true" />
      <div className="toast-text">
        <strong>Agendamento sincronizado</strong>
        <span>Já aparece no Painel do Salão em tempo real.</span>
      </div>
      <button className="btn btn-sm btn-gold" onClick={onAction}>
        Ver no painel
      </button>
      <button className="icon-btn" onClick={onClose} aria-label="Fechar aviso">
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}
