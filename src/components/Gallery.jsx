import { GALLERY, img } from '../lib/media.js';
import { serviceById } from '../lib/data.js';
import { money } from '../lib/time.js';
import { Icon } from '../lib/ui.jsx';

export default function Gallery({ onBook }) {
  return (
    <section className="section" id="galeria">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">Inspirações</p>
          <h2>Viu um visual que é a sua cara? Agende em um toque</h2>
          <p className="section-sub">Toque na foto para reservar o serviço correspondente.</p>
        </div>
        <ul className="gallery" aria-label="Galeria de inspirações">
          {GALLERY.map((g, i) => {
            const s = serviceById(g.service);
            const im = img(g.name);
            return (
              <li key={g.name} className={`gallery-item reveal g-${i}`} style={{ '--i': i }}>
                <button className="gallery-btn" onClick={() => onBook({ serviceId: g.service })} aria-label={`${g.title}: agendar ${s.name}`}>
                  <img src={im.src} srcSet={im.srcSet} sizes="(min-width: 768px) 33vw, 78vw" alt={g.alt} loading="lazy" decoding="async" />
                  <span className="gallery-cap">
                    <strong>{g.title}</strong>
                    <span>
                      {s.name} · {money(s.price)} <Icon name="arrow" size={14} />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="fine-print">Imagens ilustrativas de banco gratuito (Unsplash). Na versão final, entram fotos reais dos trabalhos do salão.</p>
      </div>
    </section>
  );
}
