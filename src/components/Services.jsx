import { useState } from 'react';
import { CATEGORIES, SERVICES } from '../lib/data.js';
import { money, durationLabel } from '../lib/time.js';
import { Icon } from '../lib/ui.jsx';
import { CATEGORY_IMAGES, img } from '../lib/media.js';

export default function Services({ onBook }) {
  const [cat, setCat] = useState(CATEGORIES[0].id);
  const items = SERVICES.filter((s) => s.cat === cat);
  const cover = CATEGORY_IMAGES[cat];
  const coverImg = img(cover.name);

  return (
    <section className="section" id="servicos">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">Serviços</p>
          <h2>Um cardápio pensado para cada fase do seu cabelo</h2>
          <p className="section-sub">Escolha a categoria, veja duração e valor e agende o serviço com um toque.</p>
        </div>

        <div className="tabs reveal" role="tablist" aria-label="Categorias de serviço">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              role="tab"
              id={`tab-${c.id}`}
              aria-selected={cat === c.id}
              aria-controls="painel-servicos"
              className={`tab ${cat === c.id ? 'active' : ''}`}
              onClick={() => setCat(c.id)}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="services-body">
        <figure className="service-cover fade-in" key={`cover-${cat}`}>
          <img src={coverImg.src} srcSet={coverImg.srcSet} sizes="(min-width: 1024px) 380px, 100vw" alt={cover.alt} loading="lazy" decoding="async" />
          <figcaption>{CATEGORIES.find((c) => c.id === cat).label}</figcaption>
        </figure>
        <div className="service-list" id="painel-servicos" role="tabpanel" aria-labelledby={`tab-${cat}`} key={cat}>
          {items.map((s, i) => (
            <article className="service-card fade-in" style={{ '--i': i }} key={s.id}>
              <div className="sc-main">
                <h3>{s.name}</h3>
                <p>{s.desc}</p>
                <div className="sc-meta">
                  <span>
                    <Icon name="clock" size={14} /> {durationLabel(s.duration)}
                  </span>
                </div>
              </div>
              <div className="sc-side">
                <span className="sc-price">
                  <small>a partir de</small>
                  {money(s.price)}
                </span>
                <button className="btn btn-outline btn-sm" onClick={() => onBook({ serviceId: s.id })}>
                  Agendar
                </button>
              </div>
            </article>
          ))}
        </div>
        </div>
        <p className="fine-print">Valores de referência; podem variar conforme comprimento e volume do cabelo, confirmados na avaliação.</p>
      </div>
    </section>
  );
}
