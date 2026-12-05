// Fotos e vídeos ilustrativos (banco gratuito Unsplash, licença Unsplash). Substituir por fotos reais do salão.
const BASE = import.meta.env.BASE_URL;

export const img = (name) => ({
  src: `${BASE}media/${name}-1200.webp`,
  srcSet: `${BASE}media/${name}-640.webp 640w, ${BASE}media/${name}-1200.webp 1200w`,
});

export const VIDEOS = {
  hero: { src: `${BASE}media/hero.mp4`, poster: `${BASE}media/hero-poster.webp` },
  ambiente: { src: `${BASE}media/ambiente.mp4`, poster: `${BASE}media/ambiente-poster.webp` },
};

export const CATEGORY_IMAGES = {
  cortes: { name: 'hero-escova', alt: 'Cabeleireira finalizando o cabelo de uma cliente com secador e escova' },
  coloracao: { name: 'balayage', alt: 'Cabelo longo loiro com mechas iluminadas' },
  tratamentos: { name: 'lavatorio', alt: 'Cliente no lavatório recebendo tratamento capilar' },
  escova: { name: 'penteado', alt: 'Profissional montando um penteado preso' },
};

// Galeria de inspirações: cada foto leva ao agendamento do serviço correspondente.
export const GALLERY = [
  { name: 'balayage', service: 'balayage', title: 'Balayage iluminado', alt: 'Cabelo longo com balayage loiro' },
  { name: 'ondas', service: 'escova', title: 'Ondas naturais', alt: 'Mulher de costas com cabelo castanho em ondas' },
  { name: 'cachos', service: 'hidratacao', title: 'Cachos definidos', alt: 'Mulher com cabelo crespo volumoso' },
  { name: 'lilas', service: 'tonalizacao', title: 'Tom fantasia', alt: 'Cabelo longo lilás com ondas' },
  { name: 'penteado', service: 'penteado', title: 'Penteado para eventos', alt: 'Penteado preso sendo finalizado' },
  { name: 'cor-fantasia', service: 'coloracao', title: 'Coloração vibrante', alt: 'Cabelo rosa em movimento' },
];
