export const BUSINESS_INFO = {
  name: 'Tomato Pizzaria',
  shortName: 'Tomato',
  tagline: 'Forneria Artesanal',
  segment: 'Pizzaria Artesanal · Forno a Lenha',
  city: 'São Paulo - SP',
  neighborhood: 'Vila Nova',
  demoBadge: 'Conteúdo demonstrativo',
  address: 'Rua das Oliveiras, 480, Vila Nova, São Paulo - SP, 04512-030 (endereço demonstrativo)',
  streetLine: 'Rua das Oliveiras, 480',
  cityLine: 'Vila Nova, São Paulo - SP · CEP 04512-030',
  hoursSummary: 'Ter a Dom · 18h às 23h30',
  hoursSchedule: [
    { days: 'Terça a Quinta', hours: '18h00 às 23h30' },
    { days: 'Sexta e Sábado', hours: '18h00 às 00h30' },
    { days: 'Domingo', hours: '18h00 às 23h00' },
    { days: 'Segunda-feira', hours: 'Fechado (maturação da massa)' },
  ],
  phoneDisplay: '(11) 99420-3810',
  whatsappNumber: '5511994203810',
  whatsappUrl: 'https://wa.me/5511994203810',
  instagramHandle: '@tomatopizzaria.modelo',
  instagramUrl: 'https://instagram.com',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=Vila+Nova+Conceicao,+Sao+Paulo+-+SP&t=&z=15&ie=UTF8&iwloc=&output=embed',
  mapsDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Vila+Nova+Conceicao+Sao+Paulo+SP',
  deliveryInfo: {
    fee: 9.9,
    freeThreshold: 120,
    estimatedMinutes: '35 a 45 min',
    pickupEstimatedMinutes: '20 a 25 min',
    radiusNote: 'Entrega em até 6 km da Vila Nova (simulação demonstrativa)',
  },
  pillars: [
    {
      id: 'fermentacao',
      number: '01',
      title: 'Fermentação de 48h',
      description: 'Massa leve e aerada preparada com farinha italiana tipo 00 e longa maturação a frio.',
    },
    {
      id: 'forno',
      number: '02',
      title: 'Forno a lenha 450°C',
      description: 'Assamento rápido em pedra refratária para bordas douradas, crocantes por fora e macias por dentro.',
    },
    {
      id: 'insumos',
      number: '03',
      title: 'Ingredientes frescos',
      description: 'Tomate pelati italiano, fior di latte artesanal, embutidos selecionados e manjericão colhido no dia.',
    },
  ],
} as const;

export const ORDER_CONFIG = {
  storageKey: 'tomato_pizzaria_cart_v1',
  maxQuantityPerItem: 15,
} as const;
