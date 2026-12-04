export type CategoryId =
  | 'todos'
  | 'tradicionais'
  | 'especiais'
  | 'premium'
  | 'doces'
  | 'bebidas'
  | 'sobremesas';

export type PizzaSizeId = 'broto' | 'media' | 'grande' | 'familia';

export interface PizzaSizeOption {
  id: PizzaSizeId;
  label: string;
  slices: number;
  diameterCm: number;
  multiplier: number;
  allowTwoFlavors: boolean;
}

export interface PizzaCrustOption {
  id: string;
  label: string;
  priceDelta: number;
  sweetOnly?: boolean;
}

export interface MenuCategory {
  id: CategoryId;
  label: string;
}

export interface OptionChoice {
  id: string;
  label: string;
  priceDelta: number;
}

export interface OptionGroup {
  id: string;
  label: string;
  type: 'single' | 'multiple';
  required: boolean;
  options: OptionChoice[];
}

export interface RawMenuItem {
  id: string;
  category: Exclude<CategoryId, 'todos'>;
  categoryLabel: string;
  kind: 'pizza' | 'drink' | 'dessert' | 'combo';
  name: string;
  shortDescription: string;
  description: string;
  ingredients: string[];
  /** Preço base de referência (Pizza Grande 8 fatias ou valor unitário para bebidas/sobremesas/combos) */
  price: number;
  /** Preços explícitos por tamanho quando aplicável */
  sizePrices?: Partial<Record<PizzaSizeId, number>>;
  badgeText?: string;
  servingInfo?: string;
  imageKey: string;
  imageAlt: string;
  isDemo: boolean;
  optionGroups: OptionGroup[];
}

export interface MenuItem extends RawMenuItem {
  image: string;
}

export interface ComboOffer {
  id: string;
  name: string;
  kicker: string;
  description: string;
  includes: string[];
  price: number;
  compareAtPrice: number;
  imageKey: string;
  imageAlt: string;
  pizzaSlots: number;
  allowedPizzaCategories: Array<Exclude<CategoryId, 'todos'>>;
  drinkChoices?: string[];
  dessertIncluded?: string;
}

export interface SelectedOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface CartEntry {
  lineKey: string;
  itemId: string;
  nameOverride?: string;
  unitPriceOverride?: number;
  quantity: number;
  selectedOptions: SelectedOption[];
  itemNotes: string;
}

export interface CartLineSummary {
  lineKey: string;
  itemId: string;
  name: string;
  image: string;
  imageAlt: string;
  basePrice: number;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  selectedOptions: SelectedOption[];
  itemNotes: string;
}

export interface CartSummary {
  lines: CartLineSummary[];
  itemCount: number;
  subtotal: number;
  total: number;
}

export type OrderModality = 'Delivery' | 'Retirada';
export type PaymentMethod = 'PIX' | 'Cartão na entrega' | 'Dinheiro';

export interface CheckoutPayload {
  customerName: string;
  customerPhone: string;
  modality: OrderModality;
  address: string;
  complement: string;
  paymentMethod: PaymentMethod;
  changeFor: string;
  notes: string;
  deliveryFee: number;
}
