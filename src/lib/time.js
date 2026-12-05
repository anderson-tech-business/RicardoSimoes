// Utilitários de data/hora sempre no fuso de São Paulo, usando strings 'AAAA-MM-DD' e minutos desde 00h.
import { SALON, OPEN_WEEKDAYS, OPEN_MIN, OPEN_MIN_WEEKDAY } from './data.js';

const TZ = SALON.timeZone;

function spParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t)?.value;
  return { date: `${get('year')}-${get('month')}-${get('day')}`, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

export const todaySP = () => spParts().date;
export const nowMinutesSP = () => spParts().minutes;

const toUTCNoon = (ymd) => new Date(`${ymd}T12:00:00Z`);

export function addDays(ymd, n) {
  const d = toUTCNoon(ymd);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const weekday = (ymd) => toUTCNoon(ymd).getUTCDay();
export const isOpenDay = (ymd) => OPEN_WEEKDAYS.includes(weekday(ymd));
// Minuto de abertura do dia (sábado abre mais cedo).
export const openMin = (ymd) => (weekday(ymd) === 6 ? OPEN_MIN : OPEN_MIN_WEEKDAY);

// Segunda-feira da semana da data informada.
export function weekStart(ymd) {
  const wd = weekday(ymd);
  return addDays(ymd, wd === 0 ? -6 : 1 - wd);
}

export function nextOpenDay(ymd) {
  let d = ymd;
  for (let i = 0; i < 8 && !isOpenDay(d); i++) d = addDays(d, 1);
  return d;
}

export function openDaysFrom(ymd, count) {
  const out = [];
  let d = ymd;
  for (let guard = 0; out.length < count && guard < 60; guard++) {
    if (isOpenDay(d)) out.push(d);
    d = addDays(d, 1);
  }
  return out;
}

export const minToHHMM = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const hhmmToMin = (s) => {
  const [h, m] = s.split(':').map(Number);
  return h * 60 + m;
};

const fmt = (opts) => new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', ...opts });
const clean = (s) => s.replace(/\./g, '');

// "sáb", "05", "dez"
export function dayChip(ymd) {
  const d = toUTCNoon(ymd);
  return {
    wd: clean(fmt({ weekday: 'short' }).format(d)),
    day: fmt({ day: '2-digit' }).format(d),
    month: clean(fmt({ month: 'short' }).format(d)),
  };
}

// "sábado, 5 de dezembro"
export const longDate = (ymd) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(toUTCNoon(ymd));
// "05/12"
export const shortDate = (ymd) => fmt({ day: '2-digit', month: '2-digit' }).format(toUTCNoon(ymd));

export function relativeDayLabel(ymd) {
  const t = todaySP();
  if (ymd === t) return 'Hoje';
  if (ymd === addDays(t, 1)) return 'Amanhã';
  const wd = dayChip(ymd).wd;
  return `${wd.charAt(0).toUpperCase() + wd.slice(1)}, ${shortDate(ymd)}`;
}

export function durationLabel(min) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`;
}

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
export const money = (v) => BRL.format(v);

// Converte data/hora local de São Paulo (UTC−03:00, sem horário de verão desde 2019) para Date UTC.
export function spToDate(ymd, minutes) {
  const [y, mo, d] = ymd.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, d, Math.floor(minutes / 60) + 3, minutes % 60));
}
