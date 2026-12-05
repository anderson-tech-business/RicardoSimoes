import { useEffect, useRef } from 'react';

// Vídeo decorativo: sem som, em loop, pausa fora da tela e não toca para quem prefere menos movimento.
export default function AutoVideo({ src, poster, className = '', label }) {
  const ref = useRef(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduce.matches) {
      v.removeAttribute('autoplay');
      v.pause();
      return undefined;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.2 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      autoPlay
      preload="metadata"
      aria-label={label}
      disablePictureInPicture
    />
  );
}
