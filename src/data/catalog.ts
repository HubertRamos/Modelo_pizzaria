import rawMenu from './menu.json';
import type {
  ComboOffer,
  MenuCategory,
  MenuItem,
  OptionChoice,
  PizzaCrustOption,
  PizzaSizeOption,
  RawMenuItem,
} from '../types/menu';

import heroWoodfireImg from '../assets/images/hero_woodfire_pizza_1796417818276.jpg';
import pizzaCalabresaImg from '../assets/images/pizza_tradicional_calabresa_1796417818955.jpg';
import pizzaBurrataImg from '../assets/images/pizza_especial_burrata_1796417818598.jpg';
import pizzaDoceImg from '../assets/images/pizza_doce_chocolate_1796417819998.jpg';
import comboMesaImg from '../assets/images/combo_pizzaria_mesa_1796417820754.jpg';
import sobreFornoImg from '../assets/images/sobre_forno_lenha_1796417820837.jpg';

const IMAGE_REGISTRY: Record<string, string> = {
  hero_woodfire: heroWoodfireImg,
  pizza_calabresa: pizzaCalabresaImg,
  pizza_burrata: pizzaBurrataImg,
  pizza_doce: pizzaDoceImg,
  combo_mesa: comboMesaImg,
  sobre_forno: sobreFornoImg,
};

export const HERO_IMAGE = heroWoodfireImg;
export const COMBO_HERO_IMAGE = comboMesaImg;
export const ABOUT_PRIMARY_IMAGE = sobreFornoImg;
export const ABOUT_SECONDARY_IMAGE = pizzaBurrataImg;

export const DRIFT_WALL_IMAGES = [
  { image: heroWoodfireImg, alt: 'Pizza napolitana saída do forno a lenha' },
  { image: pizzaCalabresaImg, alt: 'Pizza de calabresa curada e cebola roxa' },
  { image: pizzaBurrataImg, alt: 'Pizza de burrata fresca com presunto de Parma' },
  { image: pizzaDoceImg, alt: 'Pizza doce com ganache belga e morangos' },
  { image: comboMesaImg, alt: 'Mesa com pizzas artesanais e bebidas' },
  { image: sobreFornoImg, alt: 'Massa de fermentação natural diante do forno' },
];

export const PIZZA_SIZES: PizzaSizeOption[] = [
  {
    id: 'broto',
    label: 'Broto',
    slices: 4,
    diameterCm: 25,
    multiplier: 0.7,
    allowTwoFlavors: false,
  },
  {
    id: 'media',
    label: 'Média',
    slices: 6,
    diameterCm: 30,
    multiplier: 0.88,
    allowTwoFlavors: true,
  },
  {
    id: 'grande',
    label: 'Grande',
    slices: 8,
    diameterCm: 35,
    multiplier: 1,
    allowTwoFlavors: true,
  },
  {
    id: 'familia',
    label: 'Família',
    slices: 12,
    diameterCm: 40,
    multiplier: 1.25,
    allowTwoFlavors: true,
  },
];

export const PIZZA_CRUSTS: PizzaCrustOption[] = [
  { id: 'borda-tradicional', label: 'Borda tradicional (sem recheio)', priceDelta: 0 },
  { id: 'borda-catupiry', label: 'Borda recheada com Catupiry original', priceDelta: 12 },
  { id: 'borda-cheddar', label: 'Borda recheada com Cheddar cremoso', priceDelta: 11 },
  { id: 'borda-parmesao', label: 'Borda crocante de Parmesão e ervas', priceDelta: 8 },
  { id: 'borda-chocolate', label: 'Borda recheada com Chocolate ao leite', priceDelta: 13, sweetOnly: true },
];

export const PIZZA_EXTRAS: OptionChoice[] = [
  { id: 'extra-burrata', label: 'Burrata inteira fresca', priceDelta: 24 },
  { id: 'extra-parma', label: 'Presunto de Parma adicional', priceDelta: 18 },
  { id: 'extra-catupiry', label: 'Cobertura extra de Catupiry', priceDelta: 10 },
  { id: 'extra-rucula', label: 'Rúcula fresca & tomate-cereja', priceDelta: 8 },
  { id: 'extra-trufado', label: 'Finalização com azeite trufado', priceDelta: 9 },
];

export const MENU_CATALOG: {
  currency: string;
  isDemoCatalog: boolean;
  demoNotice: string;
  categories: MenuCategory[];
  items: MenuItem[];
} = {
  currency: rawMenu.currency,
  isDemoCatalog: rawMenu.isDemoCatalog,
  demoNotice: rawMenu.demoNotice,
  categories: rawMenu.categories as MenuCategory[],
  items: (rawMenu.items as RawMenuItem[]).map((item) => ({
    ...item,
    image: IMAGE_REGISTRY[item.imageKey] ?? heroWoodfireImg,
  })),
};

export const PIZZA_ITEMS: MenuItem[] = MENU_CATALOG.items.filter(
  (item) => item.kind === 'pizza'
);

export const COMBO_OFFERS: (ComboOffer & { image: string })[] = [
  {
    id: 'combo-classico-noite',
    name: 'Combo Clássico da Noite',
    kicker: 'Pizza Grande + Refrigerante 2L',
    description:
      'Escolha qualquer Pizza Grande Tradicional para dividir na mesa acompanhada de um Refrigerante 2 Litros bem gelado.',
    includes: ['1 Pizza Grande Tradicional (8 fatias)', '1 Refrigerante 2 Litros à escolha'],
    price: 72,
    compareAtPrice: 82,
    imageKey: 'pizza_calabresa',
    image: pizzaCalabresaImg,
    imageAlt: 'Pizza grande artesanal com borda dourada para o Combo Clássico da Noite',
    pizzaSlots: 1,
    allowedPizzaCategories: ['tradicionais'],
    drinkChoices: ['Coca-Cola Original 2L', 'Coca-Cola Sem Açúcar 2L', 'Guaraná Antarctica 2L'],
  },
  {
    id: 'combo-dupla-forneria',
    name: 'Dupla da Forneria',
    kicker: '2 Pizzas Grandes',
    description:
      'Ideal para reunir os amigos: duas Pizzas Grandes com fermentação de 48h combinando sabores tradicionais ou especiais.',
    includes: ['2 Pizzas Grandes (16 fatias no total)', 'Escolha livre entre Tradicionais e Especiais'],
    price: 124,
    compareAtPrice: 146,
    imageKey: 'combo_mesa',
    image: comboMesaImg,
    imageAlt: 'Duas pizzas grandes servidas à mesa em tábuas de madeira',
    pizzaSlots: 2,
    allowedPizzaCategories: ['tradicionais', 'especiais'],
  },
  {
    id: 'combo-familia-completa',
    name: 'Combo Família Completa',
    kicker: '2 Pizzas Grandes + Pizza Doce + 2L',
    description:
      'A experiência completa do forno a lenha para a família toda: duas pizzas salgadas grandes, uma pizza broto doce e refrigerante.',
    includes: [
      '2 Pizzas Grandes (Tradicionais ou Especiais)',
      '1 Pizza Broto Doce (4 fatias)',
      '1 Refrigerante 2 Litros',
    ],
    price: 159,
    compareAtPrice: 192,
    imageKey: 'combo_mesa',
    image: comboMesaImg,
    imageAlt: 'Mesa completa com pizzas salgadas, sobremesa e bebidas geladas',
    pizzaSlots: 3,
    allowedPizzaCategories: ['tradicionais', 'especiais', 'doces'],
    drinkChoices: ['Coca-Cola Original 2L', 'Coca-Cola Sem Açúcar 2L', 'Guaraná Antarctica 2L'],
  },
  {
    id: 'combo-pizza-tiramisu',
    name: 'Noite Pizza & Tiramisù',
    kicker: 'Pizza Média Especial/Premium + 2 Tiramisù',
    description:
      'Um jantar italiano a dois: uma Pizza Média da linha Especial ou Premium acompanhada de duas porções do nosso tiramisù artesanal.',
    includes: [
      '1 Pizza Média Especial ou Premium (6 fatias)',
      '2 Porções de Tiramisù Clássico (160g cada)',
    ],
    price: 109,
    compareAtPrice: 128,
    imageKey: 'pizza_burrata',
    image: pizzaBurrataImg,
    imageAlt: 'Pizza artesanal com burrata fresca acompanhada de sobremesa italiana',
    pizzaSlots: 1,
    allowedPizzaCategories: ['especiais', 'premium'],
    dessertIncluded: '2x Tiramisù Clássico da Casa',
  },
];

export const MENU_ITEM_MAP = new Map<string, MenuItem>(
  MENU_CATALOG.items.map((item) => [item.id, item])
);

export const COMBO_ITEM_MAP = new Map(
  COMBO_OFFERS.map((combo) => [combo.id, combo])
);
