// Integração com agendas: Google Agenda (link pré-preenchido), arquivo .ics (iPhone, Samsung, Android, Outlook) e WhatsApp.
import { SALON } from './data.js';
import { spToDate, minToHHMM, longDate, durationLabel, money } from './time.js';

const pad = (n) => String(n).padStart(2, '0');

// 20261205T100000 (hora local de São Paulo, usada com ctz=America/Sao_Paulo)
function localStamp(ymd, minutes) {
  return `${ymd.replace(/-/g, '')}T${pad(Math.floor(minutes / 60))}${pad(minutes % 60)}00`;
}

// 20261205T130000Z (UTC, formato mais compatível para .ics)
function utcStamp(date) {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

export function eventInfo(appt, service) {
  const start = appt.start;
  const end = appt.start + service.duration;
  return {
    title: `${service.name} · ${SALON.name}`,
    start,
    end,
    details:
      `Seu horário no ${SALON.name} está confirmado.\n\n` +
      `Serviço: ${service.name} (${durationLabel(service.duration)})\n` +
      `Valor: ${money(service.price)}\n` +
      `Data: ${longDate(appt.date)}, das ${minToHHMM(start)} às ${minToHHMM(end)}\n` +
      `Cliente: ${appt.clientName}\n\n` +
      `Precisa remarcar? Fale com a gente no WhatsApp ${SALON.whatsappDisplay}: https://wa.me/${SALON.whatsappNumber}\n` +
      `Código do agendamento: ${appt.code}`,
  };
}

export function googleCalendarUrl(appt, service) {
  const ev = eventInfo(appt, service);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: ev.title,
    dates: `${localStamp(appt.date, ev.start)}/${localStamp(appt.date, ev.end)}`,
    ctz: SALON.timeZone,
    details: ev.details,
    location: SALON.fullAddress,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeICS(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
}

// Dobra linhas em no máximo 75 octetos (RFC 5545 §3.1), sem quebrar caracteres acentuados.
function foldLine(line) {
  const enc = new TextEncoder();
  if (enc.encode(line).length <= 75) return line;
  const out = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    const limit = out.length === 0 ? 75 : 74; // linhas de continuação começam com espaço
    if (bytes + b > limit) {
      out.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += b;
  }
  out.push(current);
  return out.join('\r\n ');
}

export function buildICS(appt, service) {
  const ev = eventInfo(appt, service);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ricardo Simoes Cabeleireiros//Agendamento Online//PT-BR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${appt.id}@ricardosimoes-cabeleireiros`,
    `DTSTAMP:${utcStamp(new Date())}`,
    `DTSTART:${utcStamp(spToDate(appt.date, ev.start))}`,
    `DTEND:${utcStamp(spToDate(appt.date, ev.end))}`,
    `SUMMARY:${escapeICS(ev.title)}`,
    `LOCATION:${escapeICS(SALON.fullAddress)}`,
    `DESCRIPTION:${escapeICS(ev.details)}`,
    `URL:https://wa.me/${SALON.whatsappNumber}`,
    'STATUS:CONFIRMED',
    'TRANSP:OPAQUE',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeICS(`Lembrete: ${service.name} às ${minToHHMM(ev.start)} no ${SALON.name}`)}`,
    'TRIGGER:-PT2H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(foldLine).join('\r\n') + '\r\n';
}

export function downloadICS(appt, service) {
  const blob = new Blob([buildICS(appt, service)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `agendamento-ricardo-simoes-${appt.date}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export const waLink = (number, text) => `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

export function bookingReceiptMessage(appt, service) {
  return (
    `Olá! Acabei de agendar pelo site do ${SALON.name} ✂️\n\n` +
    `*Comprovante de agendamento* (${appt.code})\n` +
    `• Serviço: ${service.name}\n` +
    `• Data: ${longDate(appt.date)}\n` +
    `• Horário: ${minToHHMM(appt.start)} às ${minToHHMM(appt.start + service.duration)}\n` +
    `• Valor: ${money(service.price)}\n` +
    `• Nome: ${appt.clientName}\n` +
    `• WhatsApp: ${appt.phone}\n\n` +
    `Até lá!`
  );
}

// Telefone brasileiro: apenas dígitos → máscara (11) 99999-9999
export function maskPhone(value) {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export const phoneDigits = (masked) => masked.replace(/\D/g, '');
export const isValidPhone = (masked) => /^\d{2}9\d{8}$/.test(phoneDigits(masked));
export const phoneToWa = (masked) => `55${phoneDigits(masked)}`;
