import { useEffect, useMemo, useState } from 'react';
import { CATEGORIES, SERVICES, SALON, serviceById } from '../lib/data.js';
import { useStore, daySlots, isSlotFree } from '../lib/store.jsx';
import { openDaysFrom, todaySP, dayChip, minToHHMM, longDate, money, durationLabel } from '../lib/time.js';
import {
  googleCalendarUrl,
  downloadICS,
  waLink,
  bookingReceiptMessage,
  maskPhone,
  isValidPhone,
} from '../lib/calendar.js';
import { Icon, WhatsAppIcon, GoogleG } from '../lib/ui.jsx';

const STEPS = ['Serviço', 'Data e horário', 'Seus dados', 'Confirmação'];

function Stepper({ step }) {
  return (
    <ol className="stepper" aria-label="Etapas do agendamento">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const state = n < step ? 'done' : n === step ? 'current' : 'todo';
        return (
          <li key={label} className={`step ${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="step-num">{state === 'done' ? <Icon name="check" size={14} /> : n}</span>
            <span className="step-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export default function Booking({ preset, onOpenPanel }) {
  const { state, addAppointment } = useStore();
  const [step, setStep] = useState(1);
  const [cat, setCat] = useState(CATEGORIES[0].id);
  const [serviceId, setServiceId] = useState(null);
  const [date, setDate] = useState(null);
  const [start, setStart] = useState(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [notice, setNotice] = useState('');
  const [booked, setBooked] = useState(null);

  const service = serviceId ? serviceById(serviceId) : null;
  const days = useMemo(() => openDaysFrom(todaySP(), 12), []);

  const hasVacancy = (d, duration) => daySlots(state, d, duration).some((x) => x.status === 'livre');
  const firstFreeDay = (duration) => days.find((d) => hasVacancy(d, duration)) || days[0];

  // Pré-seleção vinda do cardápio de serviços ou dos horários do topo da página.
  useEffect(() => {
    if (!preset) return;
    setBooked(null);
    setNotice('');
    if (!preset.serviceId) {
      setStep(1);
      return;
    }
    const s = serviceById(preset.serviceId);
    setServiceId(s.id);
    setCat(s.cat);
    if (preset.date && preset.start != null && isSlotFree(state, preset.date, preset.start, s.duration)) {
      setDate(preset.date);
      setStart(preset.start);
      setStep(3);
    } else {
      setDate(firstFreeDay(s.duration));
      setStart(null);
      setStep(2);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preset?.nonce]);

  const slots = useMemo(() => (service && date ? daySlots(state, date, service.duration) : []), [state, service, date]);
  const freeCountByDay = useMemo(() => {
    if (!service) return {};
    const map = {};
    for (const d of days) map[d] = daySlots(state, d, service.duration).filter((s) => s.status === 'livre').length;
    return map;
  }, [state, service, days]);

  // Se o horário escolhido deixou de estar livre (ex.: bloqueado no painel), limpa a seleção.
  useEffect(() => {
    if (step === 2 && start != null && service && date && !isSlotFree(state, date, start, service.duration)) setStart(null);
  }, [state, step, start, service, date]);

  const chooseService = (id) => {
    const s = serviceById(id);
    setServiceId(id);
    setStart(null);
    setDate((d) => (d && hasVacancy(d, s.duration) ? d : firstFreeDay(s.duration)));
    setStep(2);
  };

  const nameOk = name.trim().length >= 3;
  const phoneOk = isValidPhone(phone);

  const confirm = (e) => {
    e.preventDefault();
    setTouched(true);
    if (!nameOk || !phoneOk) return;
    if (!isSlotFree(state, date, start, service.duration)) {
      setNotice('Esse horário acabou de ser preenchido. Escolha outro, por favor.');
      setStart(null);
      setStep(2);
      return;
    }
    const appt = addAppointment({ serviceId: service.id, date, start, clientName: name.trim(), phone });
    setBooked(appt);
    setStep(4);
  };

  const restart = () => {
    setBooked(null);
    setServiceId(null);
    setStart(null);
    setDate(null);
    setName('');
    setPhone('');
    setTouched(false);
    setNotice('');
    setStep(1);
  };

  const morning = slots.filter((s) => s.start < 12 * 60);
  const afternoon = slots.filter((s) => s.start >= 12 * 60);

  const renderSlotGroup = (title, list) =>
    list.length > 0 && (
      <div className="slot-group" key={title}>
        <p className="slot-group-title">{title}</p>
        <div className="slot-grid">
          {list.map((s) => {
            const free = s.status === 'livre';
            return (
              <button
                key={s.start}
                type="button"
                className={`slot ${start === s.start ? 'selected' : ''} ${free ? '' : 'unavailable'}`}
                disabled={!free}
                aria-pressed={start === s.start}
                aria-label={`${minToHHMM(s.start)}${free ? '' : ' indisponível'}`}
                onClick={() => {
                  setStart(s.start);
                  setNotice('');
                }}
              >
                {minToHHMM(s.start)}
              </button>
            );
          })}
        </div>
      </div>
    );

  return (
    <section className="section section-alt" id="agendar">
      <div className="container">
        <div className="section-head reveal">
          <p className="eyebrow">Agendamento online</p>
          <h1 className="booking-h1">Escolha, confirme e pronto: o lembrete já vai para o seu celular</h1>
          <p className="section-sub">Sem troca de mensagens. Horários atualizados em tempo real com a agenda do salão.</p>
        </div>

        <div className="booking reveal">
          <Stepper step={step} />

          <div className="booking-body">
            <div className="booking-main">
              <div className="step-anim" key={step}>
              {step === 1 && (
                <div className="bk-step">
                  <h3 className="bk-title">1. Qual serviço você deseja?</h3>
                  <div className="chips" role="tablist" aria-label="Categorias">
                    {CATEGORIES.map((c) => (
                      <button key={c.id} role="tab" aria-selected={cat === c.id} className={`chip ${cat === c.id ? 'active' : ''}`} onClick={() => setCat(c.id)}>
                        {c.short}
                      </button>
                    ))}
                  </div>
                  <div className="bk-services">
                    {SERVICES.filter((s) => s.cat === cat).map((s) => (
                      <button key={s.id} className={`bk-service ${serviceId === s.id ? 'selected' : ''}`} onClick={() => chooseService(s.id)}>
                        <span className="bks-name">{s.name}</span>
                        <span className="bks-meta">
                          {durationLabel(s.duration)} · <strong>{money(s.price)}</strong>
                        </span>
                        <Icon name="arrow" size={16} className="bks-arrow" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && service && (
                <div className="bk-step">
                  <h3 className="bk-title">2. Escolha o dia e o horário</h3>
                  {notice && <p className="alert">{notice}</p>}
                  <div className="day-strip" role="listbox" aria-label="Dias disponíveis">
                    {days.map((d) => {
                      const c = dayChip(d);
                      const n = freeCountByDay[d] ?? 0;
                      return (
                        <button
                          key={d}
                          role="option"
                          aria-selected={date === d}
                          className={`day ${date === d ? 'selected' : ''} ${n === 0 ? 'full' : ''}`}
                          onClick={() => {
                            setDate(d);
                            setStart(null);
                          }}
                        >
                          <span className="day-wd">{c.wd}</span>
                          <span className="day-num">{c.day}</span>
                          <span className="day-month">{c.month}</span>
                          <span className="day-free">{n === 0 ? 'lotado' : `${n} vagas`}</span>
                        </button>
                      );
                    })}
                  </div>

                  {slots.length === 0 || slots.every((s) => s.status !== 'livre') ? (
                    <p className="empty">Sem horários livres para {service.name.toLowerCase()} neste dia. Tente outra data.</p>
                  ) : (
                    <>
                      {renderSlotGroup('Manhã', morning)}
                      {renderSlotGroup('Tarde', afternoon)}
                    </>
                  )}

                  <div className="bk-nav">
                    <button className="btn btn-ghost" onClick={() => setStep(1)}>
                      <Icon name="back" size={16} /> Trocar serviço
                    </button>
                    <button className="btn btn-dark" disabled={start == null} onClick={() => setStep(3)}>
                      Continuar <Icon name="arrow" size={16} />
                    </button>
                  </div>
                </div>
              )}

              {step === 3 && service && (
                <form className="bk-step" onSubmit={confirm} noValidate>
                  <h3 className="bk-title">3. Seus dados para a confirmação</h3>
                  <label className="field">
                    <span>Nome completo</span>
                    <input
                      type="text"
                      autoComplete="name"
                      placeholder="Ex.: Maria Oliveira"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      aria-invalid={touched && !nameOk}
                    />
                    {touched && !nameOk && <small className="field-error">Informe seu nome.</small>}
                  </label>
                  <label className="field">
                    <span>WhatsApp</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      placeholder="(11) 99999-9999"
                      value={phone}
                      onChange={(e) => setPhone(maskPhone(e.target.value))}
                      aria-invalid={touched && !phoneOk}
                    />
                    {touched && !phoneOk && <small className="field-error">Informe um celular válido com DDD.</small>}
                  </label>
                  <p className="fine-print">Usamos seu WhatsApp só para confirmar ou remarcar este horário.</p>
                  <div className="bk-nav">
                    <button type="button" className="btn btn-ghost" onClick={() => setStep(2)}>
                      <Icon name="back" size={16} /> Voltar
                    </button>
                    <button type="submit" className="btn btn-dark">
                      Confirmar agendamento <Icon name="check" size={16} />
                    </button>
                  </div>
                </form>
              )}

              {step === 4 && booked && service && (
                <div className="bk-step bk-done">
                  <div className="done-badge" aria-hidden="true">
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path className="check-draw" d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  </div>
                  <h3 className="bk-title">Horário confirmado, {booked.clientName.split(' ')[0]}!</h3>
                  <p className="done-sub">
                    {service.name} · {longDate(booked.date)} às {minToHHMM(booked.start)}
                    <br />
                    Código <strong>{booked.code}</strong>
                  </p>

                  <p className="done-cta-title">
                    <Icon name="bell" size={16} /> Salve na sua agenda e receba o lembrete 2h antes:
                  </p>
                  <div className="done-actions">
                    <a className="btn btn-outline btn-block" href={googleCalendarUrl(booked, service)} target="_blank" rel="noopener noreferrer">
                      <GoogleG size={18} /> Adicionar ao Google Agenda
                    </a>
                    <button className="btn btn-outline btn-block" onClick={() => downloadICS(booked, service)}>
                      <Icon name="download" size={18} /> Salvar na Agenda do Celular (.ics)
                    </button>
                    <a
                      className="btn btn-whatsapp btn-block"
                      href={waLink(SALON.whatsappNumber, bookingReceiptMessage(booked, service))}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <WhatsAppIcon /> Enviar Comprovante no WhatsApp
                    </a>
                  </div>
                  <p className="fine-print">O arquivo .ics abre direto no Calendário do iPhone, Samsung Calendar, Google Agenda (Android) e Outlook.</p>

                  <div className="demo-callout">
                    <Icon name="sparkle" size={16} />
                    <span>Demo: este agendamento já está no painel do salão.</span>
                    <button className="link-btn" onClick={onOpenPanel}>
                      Abrir Painel do Salão →
                    </button>
                  </div>
                  <button className="btn btn-ghost" onClick={restart}>
                    Fazer outro agendamento
                  </button>
                </div>
              )}
              </div>
            </div>

            <aside className="booking-summary" aria-label="Resumo do agendamento">
              <p className="sum-title">Resumo</p>
              <dl>
                <div>
                  <dt>Serviço</dt>
                  <dd>{service ? service.name : '—'}</dd>
                </div>
                <div>
                  <dt>Data</dt>
                  <dd>{date && step > 1 ? longDate(date) : '—'}</dd>
                </div>
                <div>
                  <dt>Horário</dt>
                  <dd>{start != null && service && step > 1 ? `${minToHHMM(start)} – ${minToHHMM(start + service.duration)}` : '—'}</dd>
                </div>
                <div>
                  <dt>Duração</dt>
                  <dd>{service ? durationLabel(service.duration) : '—'}</dd>
                </div>
              </dl>
              <div className="sum-total">
                <span>Valor estimado</span>
                <strong>{service ? money(service.price) : 'R$ 0'}</strong>
              </div>
              <p className="sum-foot">
                <Icon name="pin" size={14} /> {SALON.street} – {SALON.district}
              </p>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
