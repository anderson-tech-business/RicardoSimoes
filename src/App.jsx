import { useCallback, useEffect, useState } from 'react';
import { useReveal } from './lib/ui.jsx';
import { useStore } from './lib/store.jsx';
import { readView, pushView } from './lib/router.js';
import { serviceById } from './lib/data.js';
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
import BookingIntro from './components/BookingIntro.jsx';

// Link direto com serviço escolhido: /agendar?servico=balayage
const presetFromUrl = () => {
  const id = new URLSearchParams(window.location.search).get('servico');
  return id && serviceById(id) ? { serviceId: id, nonce: Date.now() } : null;
};

export default function App() {
  const [view, setView] = useState(readView);
  const [preset, setPreset] = useState(presetFromUrl);
  const [toast, setToast] = useState(null);
  const { lastBookingId } = useStore();
  useReveal();

  const navigate = useCallback((next, hash = '') => {
    setView(next);
    pushView(next, hash);
    if (hash) {
      requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' })));
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    if (window.location.search.includes('modo=painel')) window.history.replaceState(null, '', '/painel');
    const onPop = () => {
      setView(readView());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Abre a tela de agendamento já com serviço (e opcionalmente data/horário) escolhidos.
  const goBook = useCallback(
    (sel = {}) => {
      setPreset({ ...sel, nonce: Date.now() });
      navigate('agendar');
    },
    [navigate]
  );

  useEffect(() => {
    if (!lastBookingId) return undefined;
    setToast({ id: lastBookingId });
    const t = setTimeout(() => setToast(null), 9000);
    return () => clearTimeout(t);
  }, [lastBookingId]);

  const isClient = view !== 'painel';

  return (
    <>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <Navbar view={view} onNavigate={navigate} onBook={() => goBook()} />
      <main id="conteudo" className="view-fade" key={view}>
        {view === 'site' && (
          <>
            <Hero onBook={goBook} />
            <Services onBook={goBook} />
            <Gallery onBook={goBook} />
            <Ambiente />
            <Reviews />
            <Location />
          </>
        )}
        {view === 'agendar' && (
          <>
            <BookingIntro onBack={() => navigate('site')} />
            <Booking preset={preset} onOpenPanel={() => navigate('painel')} />
          </>
        )}
        {view === 'painel' && <Dashboard onOpenClient={() => navigate('agendar')} />}
      </main>
      <Footer view={view} onNavigate={navigate} onBook={() => goBook()} />
      {view === 'site' && <MobileBar onBook={() => goBook()} />}
      {toast && isClient && (
        <Toast
          onClose={() => setToast(null)}
          onAction={() => {
            setToast(null);
            navigate('painel');
          }}
        />
      )}
    </>
  );
}
