import { useEffect, useState } from 'react';
import { SALON } from '../lib/data.js';
import { waLink } from '../lib/calendar.js';
import { Icon, WhatsAppIcon } from '../lib/ui.jsx';

// CTA sempre à mão no celular; some quando o próprio formulário de agendamento está na tela.
export default function MobileBar({ onBook }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    document.body.classList.add('has-mobile-bar');
    const target = document.getElementById('agendar');
    let io;
    if (target && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { threshold: 0.15 });
      io.observe(target);
    }
    return () => {
      document.body.classList.remove('has-mobile-bar');
      io?.disconnect();
    };
  }, []);

  return (
    <div className={`mobile-bar ${hidden ? 'is-hidden' : ''}`} aria-hidden={hidden}>
      <button className="btn btn-dark" onClick={onBook} tabIndex={hidden ? -1 : 0}>
        <Icon name="calendar" size={18} /> Agendar Horário
      </button>
      <a
        className="btn btn-whatsapp"
        href={waLink(SALON.whatsappNumber, `Olá! Vim pelo site do ${SALON.name} e gostaria de tirar uma dúvida.`)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        tabIndex={hidden ? -1 : 0}
      >
        <WhatsAppIcon size={20} />
      </a>
    </div>
  );
}
