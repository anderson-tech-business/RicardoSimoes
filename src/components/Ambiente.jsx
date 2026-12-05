import { SALON } from '../lib/data.js';
import { VIDEOS, img } from '../lib/media.js';
import AutoVideo from './AutoVideo.jsx';

export default function Ambiente() {
  const side = img('lavatorio');
  return (
    <section className="section section-dark" id="salao">
      <div className="container amb-grid">
        <div className="amb-copy reveal">
          <p className="eyebrow light">O salão</p>
          <h2>Desde {SALON.since} cuidando do cabelo de Mogi das Cruzes</h2>
          <p className="section-sub light">
            Um espaço no Centro pensado para você desacelerar: do diagnóstico ao acabamento, cada etapa é feita com tempo e atenção.
          </p>
          <dl className="amb-stats">
            <div>
              <dt>Desde</dt>
              <dd>{SALON.since}</dd>
            </div>
            <div>
              <dt>Nota no Google</dt>
              <dd>{SALON.rating.toLocaleString('pt-BR')} ★</dd>
            </div>
            <div>
              <dt>Avaliações</dt>
              <dd>{SALON.reviews}+</dd>
            </div>
          </dl>
        </div>
        <div className="amb-media reveal">
          <AutoVideo className="amb-video" src={VIDEOS.ambiente.src} poster={VIDEOS.ambiente.poster} label="Ambiente de um salão de beleza" />
          <img className="amb-photo" src={side.src} srcSet={side.srcSet} sizes="(min-width: 1024px) 220px, 40vw" alt="Cliente no lavatório" loading="lazy" decoding="async" />
        </div>
      </div>
    </section>
  );
}
