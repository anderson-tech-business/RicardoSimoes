// Estado compartilhado entre Visão Cliente e Painel do Salão, persistido em localStorage
// e sincronizado entre abas (evento "storage"), para a demo parecer um sistema real e integrado.
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SERVICES, SAMPLE_CLIENTS, serviceById, CLOSE_MIN, SLOT_STEP, CAPACITY } from './data.js';
import { todaySP, nowMinutesSP, weekStart, addDays, isOpenDay, openMin, minToHHMM } from './time.js';

const STORAGE_KEY = 'rs-salon-demo:v2';

// ---------- Disponibilidade ----------

export const blockKey = (date, start) => `${date}|${minToHHMM(start)}`;

function activeOn(appointments, date) {
  return appointments.filter((a) => a.date === date && a.status !== 'cancelado');
}

// Quantos atendimentos ocupam o bloco de 30 min que começa em `m`.
function loadAt(dayAppts, m) {
  let n = 0;
  for (const a of dayAppts) {
    const s = serviceById(a.serviceId);
    if (a.start <= m && m < a.start + s.duration) n++;
  }
  return n;
}

/**
 * Lista os horários de início de um dia para um serviço com `duration` minutos.
 * status: 'livre' | 'ocupado' | 'bloqueado' | 'passado'
 */
export function daySlots(state, date, duration, { includePast = false } = {}) {
  if (!isOpenDay(date)) return [];
  const today = todaySP();
  const nowMin = nowMinutesSP();
  const dayAppts = activeOn(state.appointments, date);
  const blocked = new Set(state.blocks);
  const out = [];
  for (let t = openMin(date); t + duration <= CLOSE_MIN; t += SLOT_STEP) {
    let status = 'livre';
    if (date < today || (date === today && t <= nowMin + 30)) status = 'passado';
    else {
      for (let m = t; m < t + duration; m += SLOT_STEP) {
        if (blocked.has(blockKey(date, m))) {
          status = 'bloqueado';
          break;
        }
        if (loadAt(dayAppts, m) >= CAPACITY) status = 'ocupado';
      }
    }
    if (status === 'passado' && !includePast) continue;
    out.push({ start: t, status });
  }
  return out;
}

export function isSlotFree(state, date, start, duration) {
  return daySlots(state, date, duration).some((s) => s.start === start && s.status === 'livre');
}

// ---------- Dados de exemplo ----------

function rng(seedStr) {
  let h = 2166136261;
  for (const c of seedStr) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SERVICE_WEIGHTS = {
  'corte-fem': 9, 'corte-masc': 5, 'corte-escova': 5, franja: 2, raiz: 6, coloracao: 3, mechas: 3, balayage: 2,
  tonalizacao: 3, hidratacao: 5, reconstrucao: 3, cauterizacao: 2, progressiva: 2, escova: 6, 'escova-prancha': 3,
  penteado: 2, noiva: 1,
};

function pickWeighted(rand) {
  const total = Object.values(SERVICE_WEIGHTS).reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (const s of SERVICES) {
    r -= SERVICE_WEIGHTS[s.id] || 1;
    if (r <= 0) return s;
  }
  return SERVICES[0];
}

const randomPhone = (rand) => {
  const n = () => Math.floor(rand() * 10);
  const ddd = rand() < 0.75 ? '11' : '12';
  return `(${ddd}) 9${n()}${n()}${n()}${n()}-${n()}${n()}${n()}${n()}`;
};

export const newCode = () => `RS-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

// Gera agenda realista para a semana atual e a próxima (terça a sábado).
function seedAppointments(week) {
  const rand = rng(week);
  const today = todaySP();
  const nowMin = nowMinutesSP();
  const list = [];
  for (let offset = 0; offset < 14; offset++) {
    const date = addDays(week, offset);
    if (!isOpenDay(date)) continue;
    const isSaturday = offset % 7 === 5;
    const distance = Math.max(0, (Date.parse(date) - Date.parse(today)) / 86400000);
    // Dias mais próximos e sábados ficam mais cheios; dias distantes ainda têm bastante vaga.
    const target = Math.round((isSaturday ? 11 : 8) * (distance > 6 ? 0.55 : 1) + rand() * 3);
    let attempts = 0;
    let placed = 0;
    while (placed < target && attempts < 120) {
      attempts++;
      const service = pickWeighted(rand);
      const dayOpen = openMin(date);
      const steps = (CLOSE_MIN - dayOpen - service.duration) / SLOT_STEP;
      if (steps < 0) continue;
      const start = dayOpen + Math.floor(rand() * (steps + 1)) * SLOT_STEP;
      const dayAppts = list.filter((a) => a.date === date);
      let fits = true;
      for (let m = start; m < start + service.duration; m += SLOT_STEP) {
        if (loadAt(dayAppts, m) >= CAPACITY) fits = false;
      }
      if (!fits) continue;
      const past = date < today || (date === today && start + service.duration <= nowMin);
      const r = rand();
      const status = past ? (r < 0.07 ? 'cancelado' : 'concluido') : r < 0.05 ? 'cancelado' : 'confirmado';
      list.push({
        id: `seed-${date}-${placed}`,
        code: `RS-${Math.floor(rand() * 46656 * 36).toString(36).toUpperCase().padStart(4, '0')}`,
        serviceId: service.id,
        date,
        start,
        clientName: SAMPLE_CLIENTS[Math.floor(rand() * SAMPLE_CLIENTS.length)],
        phone: randomPhone(rand),
        status,
        source: rand() < 0.62 ? 'online' : 'whatsapp',
        reminder: rand() < 0.85,
        createdAt: Date.parse(`${addDays(date, -1 - Math.floor(rand() * 5))}T15:00:00Z`),
        demo: true,
      });
      placed++;
    }
  }
  return list;
}

function freshState(previous) {
  const week = weekStart(todaySP());
  const today = todaySP();
  const keepLive = (previous?.appointments || []).filter((a) => !a.demo && a.date >= week);
  const keepBlocks = (previous?.blocks || []).filter((b) => b.slice(0, 10) >= today);
  return { week, appointments: [...seedAppointments(week), ...keepLive], blocks: keepBlocks };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.week === weekStart(todaySP())) return parsed;
      return freshState(parsed); // semana virou: nova agenda de exemplo, mantém agendamentos reais
    }
  } catch {
    /* armazenamento indisponível: segue só em memória */
  }
  return freshState(null);
}

// ---------- Contexto ----------

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [state, setState] = useState(loadState);
  const [lastBookingId, setLastBookingId] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* modo privado / cota cheia */
    }
  }, [state]);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          /* ignora valor inválido */
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addAppointment = useCallback((data) => {
    const appt = {
      id: newId(),
      code: newCode(),
      status: 'confirmado',
      source: 'online',
      reminder: true,
      createdAt: Date.now(),
      demo: false,
      ...data,
    };
    setState((s) => ({ ...s, appointments: [...s.appointments, appt] }));
    setLastBookingId(appt.id);
    return appt;
  }, []);

  const setStatus = useCallback((id, status) => {
    setState((s) => ({ ...s, appointments: s.appointments.map((a) => (a.id === id ? { ...a, status } : a)) }));
  }, []);

  const toggleBlock = useCallback((date, start) => {
    const key = blockKey(date, start);
    setState((s) => ({
      ...s,
      blocks: s.blocks.includes(key) ? s.blocks.filter((b) => b !== key) : [...s.blocks, key],
    }));
  }, []);

  const resetDemo = useCallback(() => {
    setState(() => {
      const week = weekStart(todaySP());
      return { week, appointments: seedAppointments(week), blocks: [] };
    });
    setLastBookingId(null);
  }, []);

  const value = useMemo(
    () => ({ state, addAppointment, setStatus, toggleBlock, resetDemo, lastBookingId }),
    [state, addAppointment, setStatus, toggleBlock, resetDemo, lastBookingId]
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore precisa estar dentro de <StoreProvider>');
  return ctx;
}
