import { REVIEWS, SALON, MAPS_LINK } from '../lib/data.js';
import { Stars, GoogleG } from '../lib/ui.jsx';

export default function Reviews() {
  return (
    <section className="section" id="avaliacoes">
      <div className="container">
        <div className="reviews-head reveal">
          <div>
            <p className="eyebrow">Avaliações</p>
            <h2>Quem senta na nossa cadeira volta — e indica</h2>
          </div>
          <div className="rating-panel">
            <GoogleG size={28} />
            <div>
              <div className="rating-big">
                {SALON.rating.toLocaleString('pt-BR')}
                <Stars size={18} />
              </div>
              <p>
                <strong>{SALON.reviews}+</strong> avaliações verificadas no Google
              </p>
            </div>
          </div>
        </div>

        <div className="review-grid">
          {REVIEWS.map((r, i) => (
            <figure className="review-card reveal" style={{ '--i': i }} key={r.name}>
              <div className="rc-top">
                <Stars size={14} />
                <span className="rc-when">{r.when}</span>
              </div>
              <blockquote>“{r.text}”</blockquote>
              <figcaption>
                <span className="avatar" aria-hidden="true">
                  {r.name.charAt(0)}
                </span>
                <span>
                  <strong>{r.name}</strong>
                  <small>{r.service}</small>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="reviews-foot reveal">
          <a className="btn btn-outline" href={MAPS_LINK} target="_blank" rel="noopener noreferrer">
            Ver todas as avaliações no Google
          </a>
          <p className="fine-print">Depoimentos ilustrativos nesta demonstração; a versão final exibe avaliações reais do perfil no Google.</p>
        </div>
      </div>
    </section>
  );
}
