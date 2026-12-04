import { BUSINESS_INFO, ORDER_CONFIG } from '../config/business';
import { COMBO_ITEM_MAP, PIZZA_SIZES } from '../data/catalog';
import type {
  CartEntry,
  CartLineSummary,
  CartSummary,
  CheckoutPayload,
  MenuItem,
  PizzaSizeId,
  SelectedOption,
} from '../types/menu';

export function formatBRL(value: number): string {
  return Number(value).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}

export function getPizzaPriceForSize(item: MenuItem, sizeId: PizzaSizeId): number {
  if (item.sizePrices && typeof item.sizePrices[sizeId] === 'number') {
    return item.sizePrices[sizeId]!;
  }
  const sizeObj = PIZZA_SIZES.find((s) => s.id === sizeId);
  const multiplier = sizeObj?.multiplier ?? 1;
  return Math.round(item.price * multiplier);
}

export function computePizzaBasePrice(
  primaryPizza: MenuItem,
  secondaryPizza: MenuItem | null,
  sizeId: PizzaSizeId
): number {
  const firstPrice = getPizzaPriceForSize(primaryPizza, sizeId);
  if (!secondaryPizza || secondaryPizza.id === primaryPizza.id) {
    return firstPrice;
  }
  const secondPrice = getPizzaPriceForSize(secondaryPizza, sizeId);
  // Regra transparente de pizzaria: prevalece o maior valor entre os 2 sabores no tamanho escolhido
  return Math.max(firstPrice, secondPrice);
}

export function buildLineKey(
  itemId: string,
  selectedOptions: SelectedOption[] = [],
  itemNotes = '',
  nameOverride = ''
): string {
  const optIds = selectedOptions
    .map((o) => `${o.id}:${o.label}`)
    .sort()
    .join('|');
  const cleanNotes = itemNotes.trim().toLowerCase();
  const cleanName = nameOverride.trim().toLowerCase();
  return `${itemId}::${cleanName}::${optIds}::${cleanNotes}`;
}

export function loadStoredCart(itemMap: Map<string, MenuItem>): CartEntry[] {
  try {
    const raw = window.localStorage.getItem(ORDER_CONFIG.storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is CartEntry =>
        Boolean(entry) &&
        typeof entry.lineKey === 'string' &&
        typeof entry.itemId === 'string' &&
        (itemMap.has(entry.itemId) || COMBO_ITEM_MAP.has(entry.itemId)) &&
        Number(entry.quantity) > 0
    );
  } catch {
    return [];
  }
}

export function persistCart(entries: CartEntry[]): void {
  try {
    window.localStorage.setItem(ORDER_CONFIG.storageKey, JSON.stringify(entries));
  } catch {
    // Ignore storage quota or private mode blocks
  }
}

export function computeCartSummary(
  entries: CartEntry[],
  itemMap: Map<string, MenuItem>
): CartSummary {
  const lines: CartLineSummary[] = [];

  for (const entry of entries) {
    const product = itemMap.get(entry.itemId);
    const combo = COMBO_ITEM_MAP.get(entry.itemId);
    if (!product && !combo) continue;

    const basePrice =
      typeof entry.unitPriceOverride === 'number'
        ? entry.unitPriceOverride
        : Number(product?.price ?? combo?.price ?? 0);

    const optionsDelta =
      typeof entry.unitPriceOverride === 'number'
        ? 0
        : (entry.selectedOptions ?? []).reduce(
            (sum, opt) => sum + (Number(opt.priceDelta) || 0),
            0
          );

    const unitPrice = basePrice + optionsDelta;
    const lineTotal = unitPrice * entry.quantity;

    lines.push({
      lineKey: entry.lineKey,
      itemId: entry.itemId,
      name: entry.nameOverride || product?.name || combo?.name || 'Item',
      image: product?.image || combo?.image || '',
      imageAlt: product?.imageAlt || combo?.imageAlt || '',
      basePrice,
      unitPrice,
      quantity: entry.quantity,
      lineTotal,
      selectedOptions: entry.selectedOptions ?? [],
      itemNotes: entry.itemNotes ?? '',
    });
  }

  const itemCount = lines.reduce((acc, line) => acc + line.quantity, 0);
  const subtotal = lines.reduce((acc, line) => acc + line.lineTotal, 0);

  return {
    lines,
    itemCount,
    subtotal,
    total: subtotal,
  };
}

export function computeDeliveryFee(subtotal: number, modality: 'Delivery' | 'Retirada'): number {
  if (modality === 'Retirada') return 0;
  if (subtotal >= BUSINESS_INFO.deliveryInfo.freeThreshold) return 0;
  return BUSINESS_INFO.deliveryInfo.fee;
}

export function buildOrderSummaryText(
  summary: CartSummary,
  payload: CheckoutPayload,
  orderCode?: string
): string {
  if (summary.lines.length === 0) return '';

  const finalTotal = summary.subtotal + payload.deliveryFee;

  const formattedItems = summary.lines.map((line) => {
    const details: string[] = [];
    if (line.selectedOptions.length > 0) {
      details.push(line.selectedOptions.map((o) => o.label).join(', '));
    }
    if (line.itemNotes.trim()) {
      details.push(`Obs: ${line.itemNotes.trim()}`);
    }
    const suffix = details.length > 0 ? ` (${details.join(' | ')})` : '';
    return `• ${line.quantity}x ${line.name}${suffix} — ${formatBRL(line.lineTotal)}`;
  });

  const lines: string[] = [
    orderCode
      ? `Pedido *${orderCode}* — *${BUSINESS_INFO.name}* (Demonstração)`
      : `Olá! Gostaria de fazer um pedido na *${BUSINESS_INFO.name}*.`,
    '',
    '*Itens do pedido:*',
    ...formattedItems,
    '',
    `*Subtotal:* ${formatBRL(summary.subtotal)}`,
    `*Taxa de entrega:* ${
      payload.modality === 'Retirada'
        ? 'Grátis (Retirada)'
        : payload.deliveryFee === 0
          ? 'Grátis (pedido acima do valor mínimo)'
          : formatBRL(payload.deliveryFee)
    }`,
    `*Total:* ${formatBRL(finalTotal)}`,
    '',
    `*Modalidade:* ${payload.modality}`,
    `*Pagamento:* ${payload.paymentMethod}${
      payload.paymentMethod === 'Dinheiro' && payload.changeFor.trim()
        ? ` (troco para ${payload.changeFor.trim()})`
        : ''
    }`,
    `*Cliente:* ${payload.customerName.trim()}`,
    `*Telefone:* ${payload.customerPhone.trim()}`,
  ];

  if (payload.modality === 'Delivery') {
    lines.push(`*Endereço:* ${payload.address.trim()}`);
    if (payload.complement.trim()) {
      lines.push(`*Complemento:* ${payload.complement.trim()}`);
    }
  }

  if (payload.notes.trim()) {
    lines.push(`*Observações:* ${payload.notes.trim()}`);
  }

  return lines.join('\n');
}

export function buildWhatsAppOrderUrl(
  summary: CartSummary,
  payload: CheckoutPayload,
  orderCode?: string
): string | null {
  const message = buildOrderSummaryText(summary, payload, orderCode);
  if (!message) return null;
  return `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
