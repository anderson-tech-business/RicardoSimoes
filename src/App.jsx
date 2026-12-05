import { useCallback, useEffect, useState } from 'react';
import { useReveal } from './lib/ui.jsx';
import { useStore } from './lib/store.jsx';
import Navbar from './components/Navbar.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import Booking from './components/Booking.jsx';
import Reviews from './components/Reviews.jsx';
import Gallery from './components/Gallery.jsx';
import Ambiente from './components/Ambiente.jsx';
import Location from './components/Location.jsx';
import Footer from './components/Footer.jsx';
import Dashboard from './components/Dashboard.jsx';
import Toast from './components/Toast.jsx';
import MobileBar from './components/MobileBar.jsx';

const readMode = () => (new URLSearchParams(window.location.search).get('modo') === 'painel' ? 'painel' : 'cliente');

export default function App() {
  const [mode, setMode] = useState(readMode);
  const [preset, setPreset] = useState(null);
  const [toast, setToast] = useState(null);
  const { lastBookingId } = useStore();
  useReveal();

  const switchMode = useCallback((next) => {
    setMode(next);
    const url = new URL(window.location.href);
    if (next === 'painel') url.searchParams.set('modo', 'painel');
    else url.searchParams.delete('modo');
    url.hash = '';
    window.history.replaceState(null, '', url);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPop = () => setMode(readMode());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Abre o agendamento já com serviço (e opcionalmente data/horário) escolhidos.
  const goBook = useCallback(
    (sel = {}) => {
      if (mode !== 'cliente') switchMode('cliente');
      setPreset({ ...sel, nonce: Date.now() });
      requestAnimationFrame(() =>
        requestAnimationFrame(() => document.getElementById('agendar')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
      );
    },
    [mode, switchMode]
  );

  useEffect(() => {
    if (!lastBookingId) return undefined;
    setToast({ id: lastBookingId });
    const t = setTimeout(() => setToast(null), 9000);
    return () => clearTimeout(t);
  }, [lastBookingId]);

  return (
    <>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <Navbar mode={mode} onMode={switchMode} onBook={() => goBook()} />
      <main id="conteudo" className="view-fade" key={mode}>
        {mode === 'cliente' ? (
          <>
            <Hero onBook={goBook} />
            <Services onBook={goBook} />
            <Gallery onBook={goBook} />
            <Booking preset={preset} onOpenPanel={() => switchMode('painel')} />
            <Ambiente />
            <Reviews />
            <Location />
          </>
        ) : (
          <Dashboard onOpenClient={() => switchMode('cliente')} />
        )}
      </main>
      <Footer mode={mode} onMode={switchMode} onBook={() => goBook()} />
      {mode === 'cliente' && <MobileBar onBook={() => goBook()} />}
      {toast && mode === 'cliente' && (
        <Toast
          onClose={() => setToast(null)}
          onAction={() => {
            setToast(null);
            switchMode('painel');
          }}
        />
      )}
    </>
  );
}
