import { useMemo } from 'react';
import { SALON, serviceById } from '../lib/data.js';
import { useStore, daySlots } from '../lib/store.jsx';
import { openDaysFrom, todaySP, minToHHMM, relativeDayLabel, money, durationLabel } from '../lib/time.js';
import { waLink } from '../lib/calendar.js';
import { Icon, Stars, WhatsAppIcon, GoogleG } from '../lib/ui.jsx';

const FEATURED = 'corte-fem';

export default function Hero({ onBook }) {
  const { state } = useStore();
  const featured = serviceById(FEATURED);

  // Próximos horários realmente livres (lê o mesmo estado que o painel do salão).
  const nextSlots = useMemo(() => {
    const out = [];
    for (const date of openDaysFrom(todaySP(), 10)) {
      for (const s of daySlots(state, date, featured.duration)) {
        if (s.status === 'livre') out.push({ date, start: s.start });
        if (out.length >= 6) return out;
      }
    }
    return out;
  }, [state, featured.duration]);

  return (
    <section className="hero" id="topo">
      <div className="container hero-grid">
        <div className="hero-copy reveal">
          <p className="eyebrow">Desde {SALON.since} · Centro de Mogi das Cruzes</p>
          <h1>
            Referência em cabelo no coração de <em>Mogi das Cruzes</em>.
          </h1>
          <p className="lead">
            Cortes, coloração, mechas e tratamentos com o cuidado de quem é nota 4,9 no Google. Agora você agenda online em
            menos de um minuto — sem esperar resposta no WhatsApp — e recebe o lembrete direto na agenda do celular.
          </p>

          <a className="google-badge" href="#avaliacoes">
            <GoogleG size={22} />
            <span className="gb-score">{SALON.rating.toLocaleString('pt-BR')}</span>
            <Stars size={14} />
            <span className="gb-count">{SALON.reviews} avaliações no Google</span>
          </a>

          <div className="hero-ctas">
            <button className="btn btn-dark btn-lg" onClick={() => onBook()}>
              Agendar Agora <Icon name="arrow" size={18} />
            </button>
            <a
              className="btn btn-outline btn-lg"
              href={waLink(SALON.whatsappNumber, `Olá! Vim pelo site do ${SALON.name} e gostaria de tirar uma dúvida.`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon /> Falar no WhatsApp
            </a>
          </div>

          <ul className="hero-points">
            <li>
              <Icon name="clock" size={16} /> Ter. a sex. 09h30–19h · Sáb. 09h–19h
            </li>
            <li>
              <Icon name="bell" size={16} /> Lembrete automático 2h antes
            </li>
            <li>
              <Icon name="pin" size={16} /> R. Cap. Manoel Caetano, 296 B
            </li>
          </ul>
        </div>

        <aside className="hero-card reveal" aria-label="Próximos horários livres">
          <div className="hc-head">
            <span className="live-dot" aria-hidden="true" /> Agenda ao vivo
          </div>
          <h2 className="hc-title">Próximos horários livres</h2>
          <p className="hc-sub">
            {featured.name} · {durationLabel(featured.duration)} · {money(featured.price)}
          </p>
          <div className="hc-slots">
            {nextSlots.length === 0 && <p className="muted">Agenda cheia nos próximos dias — chame no WhatsApp.</p>}
            {nextSlots.map((s) => (
              <button key={`${s.date}-${s.start}`} className="hc-slot" onClick={() => onBook({ serviceId: FEATURED, date: s.date, start: s.start })}>
                <span>{relativeDayLabel(s.date)}</span>
                <strong>{minToHHMM(s.start)}</strong>
              </button>
            ))}
          </div>
          <button className="btn btn-outline btn-block" onClick={() => onBook()}>
            Ver todos os serviços e horários
          </button>
          <p className="hc-foot">
            <Icon name="calendar" size={14} /> Confirmação na hora + evento na agenda do celular
          </p>
        </aside>
      </div>
    </section>
  );
}
