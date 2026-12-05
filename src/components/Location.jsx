import { SALON, MAPS_LINK, MAPS_EMBED } from '../lib/data.js';
import { waLink } from '../lib/calendar.js';
import { Icon, WhatsAppIcon } from '../lib/ui.jsx';

const HOURS = [
  ['Segunda', 'Fechado'],
  ['Terça a Sexta', '09h30 às 19h'],
  ['Sábado', '09h às 19h'],
  ['Domingo', 'Fechado'],
];

export default function Location() {
  return (
    <section className="section section-alt" id="localizacao">
      <div className="container loc-grid">
        <div className="loc-info reveal">
          <p className="eyebrow">Localização</p>
          <h2>No Centro de Mogi, fácil de chegar</h2>
          <address>
            <Icon name="pin" size={18} />
            <span>
              {SALON.street} – {SALON.district}
              <br />
              {SALON.city} – {SALON.state}, CEP {SALON.cep}
            </span>
          </address>
          <table className="hours" aria-label="Horário de funcionamento">
            <tbody>
              {HOURS.map(([d, h]) => (
                <tr key={d}>
                  <th scope="row">{d}</th>
                  <td className={h === 'Fechado' ? 'closed' : ''}>{h}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="loc-ctas">
            <a className="btn btn-dark" href={MAPS_LINK} target="_blank" rel="noopener noreferrer">
              <Icon name="pin" size={16} /> Como chegar
            </a>
            <a className="btn btn-outline" href={waLink(SALON.whatsappNumber)} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon /> {SALON.whatsappDisplay}
            </a>
          </div>
        </div>
        <div className="map-wrap reveal">
          <iframe
            title={`Mapa: ${SALON.name}`}
            src={MAPS_EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
