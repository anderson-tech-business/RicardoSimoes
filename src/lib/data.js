// Dados do negócio e catálogo de serviços (valores de demonstração — ajustáveis com o salão).

export const SALON = {
  name: 'Ricardo Simões Cabeleireiros',
  shortName: 'Ricardo Simões',
  street: 'R. Cap. Manoel Caetano, 296 B',
  district: 'Centro',
  city: 'Mogi das Cruzes',
  state: 'SP',
  cep: '08710-190',
  fullAddress: 'R. Cap. Manoel Caetano, 296 B – Centro, Mogi das Cruzes – SP, 08710-190',
  whatsappDisplay: '(11) 99418-4799',
  whatsappNumber: '5511994184799',
  rating: 4.9,
  reviews: 785,
  hoursLabel: 'Terça a sexta, 09h30 às 19h · Sábado, 09h às 19h',
  since: 2009,
  timeZone: 'America/Sao_Paulo',
};

export const MAPS_QUERY = encodeURIComponent(`${SALON.name}, ${SALON.fullAddress}`);
export const MAPS_LINK = `https://www.google.com/maps/search/?api=1&query=${MAPS_QUERY}`;
export const MAPS_EMBED = `https://www.google.com/maps?q=${MAPS_QUERY}&output=embed`;

// Agenda (horário publicado no Google): terça a sexta 09h30–19h, sábado 09h–19h; grade de 30 min.
export const OPEN_WEEKDAYS = [2, 3, 4, 5, 6];
export const OPEN_MIN = 9 * 60; // abertura aos sábados
export const OPEN_MIN_WEEKDAY = 9 * 60 + 30; // abertura de terça a sexta
export const CLOSE_MIN = 19 * 60;
export const SLOT_STEP = 30;
// Atendimentos simultâneos possíveis (profissionais/cadeiras disponíveis por horário).
export const CAPACITY = 2;

export const CATEGORIES = [
  { id: 'cortes', label: 'Cortes & Finalização', short: 'Cortes' },
  { id: 'coloracao', label: 'Coloração & Mechas', short: 'Coloração' },
  { id: 'tratamentos', label: 'Tratamentos & Reconstrução', short: 'Tratamentos' },
  { id: 'escova', label: 'Escova & Penteados', short: 'Escova' },
];

export const SERVICES = [
  // Cortes & Finalização
  { id: 'corte-fem', cat: 'cortes', name: 'Corte Feminino', desc: 'Consultoria de visagismo, lavagem e finalização.', duration: 60, price: 120 },
  { id: 'corte-masc', cat: 'cortes', name: 'Corte Masculino', desc: 'Tesoura e máquina, com acabamento e finalização.', duration: 40, price: 70 },
  { id: 'corte-escova', cat: 'cortes', name: 'Corte + Escova', desc: 'Corte personalizado com escova modelada.', duration: 90, price: 170 },
  { id: 'franja', cat: 'cortes', name: 'Franja & Acabamento', desc: 'Manutenção rápida entre um corte e outro.', duration: 30, price: 40 },
  // Coloração & Mechas
  { id: 'raiz', cat: 'coloracao', name: 'Coloração de Raiz', desc: 'Retoque de raiz com cobertura de brancos.', duration: 90, price: 180 },
  { id: 'coloracao', cat: 'coloracao', name: 'Coloração Completa', desc: 'Cor uniforme da raiz às pontas, com selagem.', duration: 120, price: 260 },
  { id: 'mechas', cat: 'coloracao', name: 'Mechas / Luzes', desc: 'Iluminação com papel, tonalização inclusa.', duration: 180, price: 450 },
  { id: 'balayage', cat: 'coloracao', name: 'Balayage', desc: 'Degradê natural feito à mão livre.', duration: 210, price: 590 },
  { id: 'tonalizacao', cat: 'coloracao', name: 'Tonalização / Matização', desc: 'Neutraliza tons amarelados e devolve o brilho.', duration: 60, price: 140 },
  // Tratamentos & Reconstrução
  { id: 'hidratacao', cat: 'tratamentos', name: 'Hidratação Profunda', desc: 'Reposição de água e maciez imediata.', duration: 45, price: 110 },
  { id: 'reconstrucao', cat: 'tratamentos', name: 'Reconstrução Capilar', desc: 'Reposição de massa para fios danificados.', duration: 60, price: 160 },
  { id: 'cauterizacao', cat: 'tratamentos', name: 'Cauterização', desc: 'Sela a cutícula e reduz o frizz e a quebra.', duration: 60, price: 180 },
  { id: 'progressiva', cat: 'tratamentos', name: 'Progressiva / Alinhamento', desc: 'Fios alinhados e sem volume por semanas.', duration: 180, price: 380 },
  // Escova & Penteados
  { id: 'escova', cat: 'escova', name: 'Escova Modelada', desc: 'Movimento e brilho para o dia a dia.', duration: 45, price: 70 },
  { id: 'escova-prancha', cat: 'escova', name: 'Escova + Prancha', desc: 'Liso polido com proteção térmica.', duration: 60, price: 90 },
  { id: 'penteado', cat: 'escova', name: 'Penteado para Eventos', desc: 'Formaturas, festas e madrinhas.', duration: 90, price: 250 },
  { id: 'noiva', cat: 'escova', name: 'Penteado de Noiva', desc: 'Inclui teste prévio e fixação de acessórios.', duration: 150, price: 650 },
];

export const serviceById = (id) => SERVICES.find((s) => s.id === id);
export const categoryById = (id) => CATEGORIES.find((c) => c.id === id);

// Depoimentos de exemplo para a demonstração (substituir pelas avaliações reais do Google na versão final).
export const REVIEWS = [
  {
    name: 'Fernanda A.',
    when: 'há 2 semanas',
    service: 'Mechas / Luzes',
    text: 'Saí apaixonada pelas luzes! Atendimento atencioso do começo ao fim, entenderam exatamente o tom que eu queria. Já marquei a manutenção.',
  },
  {
    name: 'Juliana M.',
    when: 'há 1 mês',
    service: 'Corte Feminino',
    text: 'Melhor corte que já fiz em Mogi. Ambiente limpo, pontualidade e um cuidado enorme com o cabelo. Recomendo de olhos fechados.',
  },
  {
    name: 'Patrícia S.',
    when: 'há 3 semanas',
    service: 'Reconstrução Capilar',
    text: 'Meu cabelo estava muito danificado depois de uma química e em uma sessão já senti diferença. Equipe super profissional e preço justo.',
  },
];

// Nomes usados apenas nos agendamentos de exemplo do painel.
export const SAMPLE_CLIENTS = [
  'Ana Paula Ribeiro', 'Beatriz Nogueira', 'Camila Duarte', 'Daniela Prado', 'Eduarda Lima', 'Fabiana Moraes',
  'Gabriela Tavares', 'Helena Castro', 'Isabela Rocha', 'Joana Martins', 'Larissa Campos', 'Luciana Ferraz',
  'Mariana Okada', 'Natália Barros', 'Paula Fontes', 'Renata Sakamoto', 'Sabrina Teixeira', 'Tatiane Melo',
  'Vanessa Pires', 'Viviane Lopes', 'Marcos Andrade', 'Rafael Nakamura', 'Thiago Mendes', 'Lucas Vieira',
  'Cristina Yamada', 'Débora Fonseca', 'Aline Coutinho', 'Priscila Rezende', 'Simone Arantes', 'Kátia Moreira',
];
