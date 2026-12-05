import { useMemo, useState } from 'react';
import { SALON, CATEGORIES, SERVICES, serviceById, CLOSE_MIN, SLOT_STEP, CAPACITY } from '../lib/data.js';
import { useStore, blockKey, isSlotFree } from '../lib/store.jsx';
import {
  todaySP,
  nowMinutesSP,
  nextOpenDay,
  weekStart,
  addDays,
  isOpenDay,
  openMin,
  openDaysFrom,
  minToHHMM,
  longDate,
  relativeDayLabel,
  shortDate,
  money,
  durationLabel,
} from '../lib/time.js';
import { waLink, phoneToWa } from '../lib/calendar.js';
import { Icon, WhatsAppIcon } from '../lib/ui.jsx';

const STATUS = {
  confirmado: { label: 'Confirmado', cls: 'badge-confirmed' },
  concluido: { label: 'Concluído', cls: 'badge-done' },
  cancelado: { label: 'Cancelado', cls: 'badge-cancelled' },
};

const FILTERS = [
  { id: 'todos', label: 'Todos' },
  { id: 'confirmado', label: 'Confirmados' },
  { id: 'concluido', label: 'Concluídos' },
  { id: 'cancelado', label: 'Cancelados' },
];

const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const sumPrice = (list) => list.reduce((acc, a) => acc + serviceById(a.serviceId).price, 0);
const active = (a) => a.status !== 'cancelado';
const byTime = (a, b) => (a.date === b.date ? a.start - b.start : a.date < b.date ? -1 : 1);

function clientMessage(a) {
  const s = serviceById(a.serviceId);
  const first = a.clientName.split(' ')[0];
  if (a.status === 'concluido') {
    return `Olá, ${first}! Aqui é do ${SALON.name}. Obrigado pela visita de hoje! 💛 Se puder, conta pra gente como foi deixando uma avaliação no Google — ajuda muito o nosso trabalho.`;
  }
  if (a.status === 'cancelado') {
    return `Olá, ${first}! Aqui é do ${SALON.name}. Vimos que seu horário de ${s.name} foi cancelado. Quer remarcar? Temos horários livres nesta semana.`;
  }
  return `Olá, ${first}! Aqui é do ${SALON.name}. Passando para confirmar seu horário: ${s.name}, ${relativeDayLabel(a.date).toLowerCase()} (${longDate(a.date)}) às ${minToHHMM(a.start)}. Até lá! ✂️`;
}

function Kpi({ icon, label, value, sub, children, index = 0 }) {
  return (
    <div className="kpi reveal" style={{ '--i': index }}>
      <div className="kpi-top">
        <span className="kpi-icon">
          <Icon name={icon} size={18} />
        </span>
        <span className="kpi-label">{label}</span>
      </div>
      <p className="kpi-value">{value}</p>
      {children}
      {sub && <p className="kpi-sub">{sub}</p>}
    </div>
  );
}

function Bars({ rows, format }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="bars">
      {rows.map((r) => (
        <li key={r.label}>
          <div className="bar-row">
            <span className="bar-label">{r.label}</span>
            <span className="bar-value">{format(r)}</span>
          </div>
          <div className="bar-track" aria-hidden="true">
            <div className="bar-fill" style={{ transform: `scaleX(${r.value / max})` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Dashboard({ onOpenClient }) {
  const { state, setStatus, toggleBlock, resetDemo, lastBookingId } = useStore();
  const today = todaySP();
  const nowMin = nowMinutesSP();
  const refDay = nextOpenDay(today);
  const refIsToday = refDay === today;

  const [view, setView] = useState('dia');
  // Ao chegar logo após um agendamento feito na Visão Cliente, abre direto no dia dele.
  const [day, setDay] = useState(() => state.appointments.find((a) => a.id === lastBookingId)?.date || refDay);
  const [filter, setFilter] = useState('todos');
  const [query, setQuery] = useState('');
  const [blockDay, setBlockDay] = useState(refDay);

  const appts = state.appointments;
  const week = weekStart(refDay);
  const weekEnd = addDays(week, 6);

  // ---------- KPIs ----------
  const kpi = useMemo(() => {
    const dayList = appts.filter((a) => a.date === refDay);
    const dayActive = dayList.filter(active);
    const weekActive = appts.filter((a) => a.date >= week && a.date <= weekEnd && active(a));
    const bookedMin = dayActive.reduce((acc, a) => acc + serviceById(a.serviceId).duration, 0);
    const blockedSlots = state.blocks.filter((b) => b.startsWith(refDay)).length;
    const capacityMin = Math.max(1, (CLOSE_MIN - openMin(refDay) - blockedSlots * SLOT_STEP) * CAPACITY);
    const future = appts.filter(
      (a) => a.status === 'confirmado' && (a.date > today || (a.date === today && a.start > nowMin))
    );
    const withReminder = future.filter((a) => a.reminder);
    return {
      dayCount: dayActive.length,
      dayDone: dayList.filter((a) => a.status === 'concluido').length,
      dayOnline: dayActive.filter((a) => a.source === 'online').length,
      dayRevenue: sumPrice(dayActive),
      weekRevenue: sumPrice(weekActive),
      weekCount: weekActive.length,
      occupancy: Math.min(100, Math.round((bookedMin / capacityMin) * 100)),
      reminders: withReminder.length,
      reminderPct: future.length ? Math.round((withReminder.length / future.length) * 100) : 0,
    };
  }, [appts, state.blocks, refDay, week, weekEnd, today, nowMin]);

  // ---------- Agenda ----------
  const visibleDays = view === 'dia' ? [day] : openDaysFrom(weekStart(day), 5);
  const listed = useMemo(() => {
    const q = query.trim().toLowerCase();
    return appts
      .filter((a) => visibleDays.includes(a.date))
      .filter((a) => filter === 'todos' || a.status === filter)
      .filter((a) => !q || a.clientName.toLowerCase().includes(q) || serviceById(a.serviceId).name.toLowerCase().includes(q) || a.phone.includes(q))
      .sort(byTime);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appts, filter, query, view, day]);

  const counts = useMemo(() => {
    const scope = appts.filter((a) => visibleDays.includes(a.date));
    return {
      todos: scope.length,
      confirmado: scope.filter((a) => a.status === 'confirmado').length,
      concluido: scope.filter((a) => a.status === 'concluido').length,
      cancelado: scope.filter((a) => a.status === 'cancelado').length,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appts, view, day]);

  const grouped = visibleDays
    .map((d) => ({ date: d, items: listed.filter((a) => a.date === d) }))
    .filter((g) => view === 'dia' || g.items.length > 0);

  const shiftDay = (dir) => {
    if (view === 'semana') {
      setDay(addDays(weekStart(day), dir * 7 + 1));
      return;
    }
    let d = addDays(day, dir);
    for (let i = 0; i < 7 && !isOpenDay(d); i++) d = addDays(d, dir);
    setDay(d);
  };

  // ---------- Análises da semana ----------
  const analytics = useMemo(() => {
    const weekActive = appts.filter((a) => a.date >= week && a.date <= weekEnd && active(a));
    const bySvc = SERVICES.map((s) => {
      const list = weekActive.filter((a) => a.serviceId === s.id);
      return { label: s.name, value: list.length, revenue: sumPrice(list) };
    })
      .filter((r) => r.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
    const byCat = CATEGORIES.map((c) => {
      const list = weekActive.filter((a) => serviceById(a.serviceId).cat === c.id);
      return { label: c.label, value: sumPrice(list), count: list.length };
    }).sort((a, b) => b.value - a.value);
    const total = byCat.reduce((acc, r) => acc + r.value, 0);
    const online = weekActive.filter((a) => a.source === 'online').length;
    return { bySvc, byCat, total, onlinePct: weekActive.length ? Math.round((online / weekActive.length) * 100) : 0 };
  }, [appts, week, weekEnd]);

  // ---------- Bloqueio de horários ----------
  const blockDays = openDaysFrom(refDay, 6);
  const blockGrid = useMemo(() => {
    const out = [];
    const dayAppts = appts.filter((a) => a.date === blockDay && active(a));
    for (let t = openMin(blockDay); t < CLOSE_MIN; t += SLOT_STEP) {
      const load = dayAppts.filter((a) => a.start <= t && t < a.start + serviceById(a.serviceId).duration).length;
      out.push({
        start: t,
        load,
        blocked: state.blocks.includes(blockKey(blockDay, t)),
        past: blockDay === today && t + SLOT_STEP <= nowMin,
      });
    }
    return out;
  }, [appts, state.blocks, blockDay, today, nowMin]);

  const confirmReset = () => {
    if (window.confirm('Restaurar a agenda de exemplo? Agendamentos feitos durante a demonstração serão apagados.')) resetDemo();
  };

  return (
    <section className="dashboard">
      <div className="container">
        <div className="dash-head reveal">
          <div>
            <p className="eyebrow">Painel do Salão · Demonstração</p>
            <h1 className="dash-title">{nowMin < 720 ? 'Bom dia' : nowMin < 1080 ? 'Boa tarde' : 'Boa noite'}, Ricardo.</h1>
            <p className="dash-sub">
              {refIsToday ? 'Hoje' : 'Próximo dia de atendimento'}: <strong>{longDate(refDay)}</strong>
              {!refIsToday && <span className="muted"> (o salão não abre hoje)</span>}
            </p>
          </div>
          <div className="dash-head-actions">
            <button className="btn btn-outline btn-sm" onClick={onOpenClient}>
              <Icon name="user" size={16} /> Testar agendamento como cliente
            </button>
            <button className="btn btn-ghost btn-sm" onClick={confirmReset}>
              <Icon name="refresh" size={16} /> Restaurar demo
            </button>
          </div>
        </div>

        <div className="demo-banner reveal">
          <Icon name="sparkle" size={16} />
          <span>
            Dados de exemplo + todos os agendamentos feitos na <strong>Visão Cliente</strong>, sincronizados em tempo real (inclusive entre abas).
          </span>
        </div>

        <div className="kpi-grid">
          <Kpi
            icon="calendar" index={0}
            label={refIsToday ? 'Agendamentos hoje' : 'Agendamentos do dia'}
            value={kpi.dayCount}
            sub={`${kpi.dayDone} concluídos · ${kpi.dayOnline} marcados pelo site`}
          />
          <Kpi icon="chart" index={1} label="Faturamento previsto" value={money(kpi.dayRevenue)} sub={`Semana: ${money(kpi.weekRevenue)} em ${kpi.weekCount} atendimentos`} />
          <Kpi icon="clock" index={2} label="Taxa de ocupação" value={`${kpi.occupancy}%`} sub={`${CAPACITY} profissionais · ${minToHHMM(openMin(refDay)).replace(':', 'h')} às 19h`}>
            <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={kpi.occupancy} aria-label="Ocupação do dia">
              <div style={{ transform: `scaleX(${kpi.occupancy / 100})` }} />
            </div>
          </Kpi>
          <Kpi icon="bell" index={3} label="Lembretes ativos" value={kpi.reminders} sub={`${kpi.reminderPct}% dos próximos horários com lembrete 2h antes — menos faltas`} />
        </div>

        <div className="dash-grid">
          <div className="panel agenda reveal">
            <div className="panel-head">
              <h2>Agenda</h2>
              <div className="segmented" role="tablist" aria-label="Período">
                <button role="tab" aria-selected={view === 'dia'} className={view === 'dia' ? 'active' : ''} onClick={() => setView('dia')}>
                  Dia
                </button>
                <button role="tab" aria-selected={view === 'semana'} className={view === 'semana' ? 'active' : ''} onClick={() => setView('semana')}>
                  Semana
                </button>
              </div>
            </div>

            <div className="agenda-nav">
              <button className="icon-btn" onClick={() => shiftDay(-1)} aria-label={view === 'dia' ? 'Dia anterior' : 'Semana anterior'}>
                <Icon name="back" size={16} />
              </button>
              <span className="agenda-range">
                {view === 'dia' ? cap(longDate(day)) : `Semana de ${shortDate(addDays(weekStart(day), 1))} a ${shortDate(addDays(weekStart(day), 5))}`}
              </span>
              <button className="icon-btn" onClick={() => shiftDay(1)} aria-label={view === 'dia' ? 'Próximo dia' : 'Próxima semana'}>
                <Icon name="arrow" size={16} />
              </button>
              {day !== refDay && (
                <button className="link-btn" onClick={() => setDay(refDay)}>
                  {refIsToday ? 'Hoje' : 'Próximo dia'}
                </button>
              )}
            </div>

            <div className="agenda-filters">
              <div className="chips">
                {FILTERS.map((f) => (
                  <button key={f.id} className={`chip ${filter === f.id ? 'active' : ''}`} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}>
                    {f.label} <span className="chip-count">{counts[f.id]}</span>
                  </button>
                ))}
              </div>
              <label className="search">
                <Icon name="search" size={16} />
                <input type="search" placeholder="Buscar cliente ou serviço" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar cliente ou serviço" />
              </label>
            </div>

            <div className="appt-groups">
              {grouped.length === 0 && <p className="empty">Nenhum agendamento encontrado para este filtro.</p>}
              {grouped.map((g) => (
                <div key={g.date} className="appt-group">
                  {view === 'semana' && (
                    <p className="group-title">
                      {relativeDayLabel(g.date)} <span>· {g.items.length} atendimentos · {money(sumPrice(g.items.filter(active)))}</span>
                    </p>
                  )}
                  {!isOpenDay(g.date) && <p className="empty">Salão fechado neste dia.</p>}
                  {isOpenDay(g.date) && g.items.length === 0 && <p className="empty">Nenhum agendamento para este filtro.</p>}
                  <ul className="appt-list">
                    {g.items.map((a) => {
                      const s = serviceById(a.serviceId);
                      const st = STATUS[a.status];
                      const isNew = !a.demo;
                      const canRestore = a.status === 'cancelado' && isSlotFree(state, a.date, a.start, s.duration);
                      return (
                        <li key={a.id} className={`appt ${a.status} ${isNew ? 'is-new' : ''} ${a.id === lastBookingId ? 'just-booked' : ''}`}>
                          <div className="appt-time">
                            <strong>{minToHHMM(a.start)}</strong>
                            <span>{minToHHMM(a.start + s.duration)}</span>
                          </div>
                          <div className="appt-info">
                            <p className="appt-client">
                              {a.clientName}
                              {isNew && <span className="badge badge-new">Novo · Site</span>}
                            </p>
                            <p className="appt-service">
                              {s.name} · {durationLabel(s.duration)} · <strong>{money(s.price)}</strong>
                            </p>
                            <p className="appt-meta">
                              <Icon name="phone" size={13} /> {a.phone}
                              <span className="dot-sep">·</span>
                              {a.source === 'online' ? 'Agendado pelo site' : 'Agendado via WhatsApp'}
                              {a.reminder && a.status === 'confirmado' && (
                                <>
                                  <span className="dot-sep">·</span>
                                  <Icon name="bell" size={13} /> lembrete
                                </>
                              )}
                            </p>
                          </div>
                          <span key={a.status} className={`badge appt-badge status-pop ${st.cls}`}>{st.label}</span>
                          <div className="appt-side">
                            <div className="appt-actions">
                              {a.status === 'confirmado' && (
                                <>
                                  <button className="btn btn-xs btn-dark" onClick={() => setStatus(a.id, 'concluido')}>
                                    <Icon name="check" size={14} /> Concluído
                                  </button>
                                  <button className="btn btn-xs btn-ghost danger" onClick={() => setStatus(a.id, 'cancelado')}>
                                    <Icon name="x" size={14} /> Cancelar
                                  </button>
                                </>
                              )}
                              {a.status === 'concluido' && (
                                <button className="btn btn-xs btn-ghost" onClick={() => setStatus(a.id, 'confirmado')}>
                                  Desfazer
                                </button>
                              )}
                              {a.status === 'cancelado' && (
                                <button
                                  className="btn btn-xs btn-ghost"
                                  disabled={!canRestore}
                                  title={canRestore ? 'Reativar agendamento' : 'O horário já foi ocupado ou bloqueado'}
                                  onClick={() => setStatus(a.id, 'confirmado')}
                                >
                                  Reativar
                                </button>
                              )}
                              <a
                                className="btn btn-xs btn-whatsapp"
                                href={waLink(phoneToWa(a.phone), clientMessage(a))}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Chamar ${a.clientName} no WhatsApp`}
                              >
                                <WhatsAppIcon size={14} /> WhatsApp
                              </a>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="dash-side">
            <div className="panel reveal">
              <div className="panel-head">
                <h2>Serviços mais agendados</h2>
                <span className="muted small">esta semana</span>
              </div>
              {analytics.bySvc.length ? (
                <Bars rows={analytics.bySvc} format={(r) => `${r.value}× · ${money(r.revenue)}`} />
              ) : (
                <p className="empty">Sem agendamentos nesta semana.</p>
              )}
            </div>

            <div className="panel reveal">
              <div className="panel-head">
                <h2>Faturamento por categoria</h2>
                <span className="muted small">{money(analytics.total)}</span>
              </div>
              <Bars rows={analytics.byCat} format={(r) => money(r.value)} />
              <p className="panel-note">
                <Icon name="sparkle" size={14} /> {analytics.onlinePct}% dos atendimentos da semana foram marcados pelo site, sem troca de mensagens.
              </p>
            </div>

            <div className="panel reveal" id="bloquear">
              <div className="panel-head">
                <h2>Bloquear horário</h2>
                <Icon name="lock" size={16} />
              </div>
              <p className="panel-note top">Toque para bloquear ou liberar. O horário some (ou volta) na mesma hora na agenda online.</p>
              <div className="chips scroll">
                {blockDays.map((d) => (
                  <button key={d} className={`chip ${blockDay === d ? 'active' : ''}`} onClick={() => setBlockDay(d)}>
                    {relativeDayLabel(d)}
                  </button>
                ))}
              </div>
              <div className="block-grid">
                {blockGrid.map((b) => (
                  <button
                    key={b.start}
                    className={`block-slot ${b.blocked ? 'blocked' : ''} ${b.load >= CAPACITY ? 'full' : ''}`}
                    disabled={b.past}
                    aria-pressed={b.blocked}
                    aria-label={`${minToHHMM(b.start)}: ${b.blocked ? 'bloqueado' : `${b.load} de ${CAPACITY} ocupados`}`}
                    onClick={() => toggleBlock(blockDay, b.start)}
                  >
                    <span>{minToHHMM(b.start)}</span>
                    <small>{b.blocked ? 'Bloqueado' : b.load >= CAPACITY ? 'Lotado' : `${b.load}/${CAPACITY}`}</small>
                  </button>
                ))}
              </div>
              <div className="legend">
                <span>
                  <i className="lg-free" /> livre
                </span>
                <span>
                  <i className="lg-full" /> lotado
                </span>
                <span>
                  <i className="lg-blocked" /> bloqueado
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
