import React, { useMemo, useState } from 'react';
import { Check, Minus, Plus, RotateCcw } from 'lucide-react';
import {
  PIZZA_CRUSTS,
  PIZZA_EXTRAS,
  PIZZA_ITEMS,
  PIZZA_SIZES,
} from '../../data/catalog';
import { useCart } from '../../context/CartContext';
import type { PizzaSizeId, SelectedOption } from '../../types/menu';
import { computePizzaBasePrice, formatBRL, getPizzaPriceForSize } from '../../utils/cart';
import { AnimatedContent } from '../ui/AnimatedContent';
import { BlurText } from '../ui/BlurText';
import { Magnet } from '../ui/Magnet';

export const PizzaBuilderSection: React.FC = () => {
  const { addItem } = useCart();

  const [sizeId, setSizeId] = useState<PizzaSizeId>('grande');
  const [flavorMode, setFlavorMode] = useState<1 | 2>(1);
  const [primaryId, setPrimaryId] = useState<string>(PIZZA_ITEMS[0]?.id ?? '');
  const [secondaryId, setSecondaryId] = useState<string>(PIZZA_ITEMS[1]?.id ?? '');
  const [crustId, setCrustId] = useState<string>(PIZZA_CRUSTS[0]?.id ?? '');
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const selectedSize = useMemo(
    () => PIZZA_SIZES.find((s) => s.id === sizeId) ?? PIZZA_SIZES[2],
    [sizeId]
  );

  const primaryPizza = useMemo(
    () => PIZZA_ITEMS.find((p) => p.id === primaryId) ?? PIZZA_ITEMS[0],
    [primaryId]
  );

  const effectiveTwoFlavors = flavorMode === 2 && selectedSize.allowTwoFlavors;

  const secondaryPizza = useMemo(() => {
    if (!effectiveTwoFlavors) return null;
    return PIZZA_ITEMS.find((p) => p.id === secondaryId) ?? PIZZA_ITEMS[1] ?? null;
  }, [effectiveTwoFlavors, secondaryId]);

  const availableCrusts = useMemo(() => {
    const hasSweet =
      primaryPizza?.category === 'doces' || secondaryPizza?.category === 'doces';
    return PIZZA_CRUSTS.filter((c) => !c.sweetOnly || hasSweet);
  }, [primaryPizza, secondaryPizza]);

  const activeCrust = useMemo(
    () => availableCrusts.find((c) => c.id === crustId) ?? availableCrusts[0],
    [availableCrusts, crustId]
  );

  const combinedIngredients = useMemo(() => {
    const list = [...(primaryPizza?.ingredients ?? [])];
    if (secondaryPizza && secondaryPizza.id !== primaryPizza.id) {
      for (const ing of secondaryPizza.ingredients) {
        if (!list.includes(ing)) list.push(ing);
      }
    }
    return list;
  }, [primaryPizza, secondaryPizza]);

  const basePizzaPrice = useMemo(
    () => computePizzaBasePrice(primaryPizza, secondaryPizza, sizeId),
    [primaryPizza, secondaryPizza, sizeId]
  );

  const extrasDelta = useMemo(
    () =>
      PIZZA_EXTRAS.filter((e) => selectedExtraIds.includes(e.id)).reduce(
        (sum, e) => sum + e.priceDelta,
        0
      ),
    [selectedExtraIds]
  );

  const unitPrice = basePizzaPrice + (activeCrust?.priceDelta ?? 0) + extrasDelta;

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleRemovedIngredient = (ingredient: string) => {
    setRemovedIngredients((prev) =>
      prev.includes(ingredient)
        ? prev.filter((item) => item !== ingredient)
        : [...prev, ingredient]
    );
  };

  const handleSizeChange = (nextSize: PizzaSizeId) => {
    setSizeId(nextSize);
    const sizeObj = PIZZA_SIZES.find((s) => s.id === nextSize);
    if (sizeObj && !sizeObj.allowTwoFlavors) {
      setFlavorMode(1);
    }
  };

  const handleAddBuiltPizza = () => {
    if (!primaryPizza) return;

    const options: SelectedOption[] = [
      {
        id: `size-${selectedSize.id}`,
        label: `Tamanho ${selectedSize.label} (${selectedSize.slices} fatias · ${selectedSize.diameterCm}cm)`,
        priceDelta: 0,
      },
    ];

    if (secondaryPizza && secondaryPizza.id !== primaryPizza.id) {
      options.push({
        id: `half-${secondaryPizza.id}`,
        label: `Meia ${primaryPizza.name} / Meia ${secondaryPizza.name}`,
        priceDelta: 0,
      });
    }

    if (activeCrust) {
      options.push({
        id: activeCrust.id,
        label: activeCrust.label,
        priceDelta: activeCrust.priceDelta,
      });
    }

    for (const extra of PIZZA_EXTRAS) {
      if (selectedExtraIds.includes(extra.id)) {
        options.push({
          id: extra.id,
          label: `+ ${extra.label}`,
          priceDelta: extra.priceDelta,
        });
      }
    }

    const removalNote =
      removedIngredients.length > 0
        ? `Retirar: ${removedIngredients.join(', ')}`
        : '';
    const mergedNotes = [removalNote, notes.trim()].filter(Boolean).join(' | ');

    const customName =
      secondaryPizza && secondaryPizza.id !== primaryPizza.id
        ? `Pizza ${selectedSize.label}: ½ ${primaryPizza.name} + ½ ${secondaryPizza.name}`
        : `${primaryPizza.name} (${selectedSize.label})`;

    addItem({
      itemId: primaryPizza.id,
      nameOverride: customName,
      unitPriceOverride: unitPrice,
      quantity,
      selectedOptions: options,
      itemNotes: mergedNotes,
    });

    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  const handleReset = () => {
    setSizeId('grande');
    setFlavorMode(1);
    setPrimaryId(PIZZA_ITEMS[0]?.id ?? '');
    setSecondaryId(PIZZA_ITEMS[1]?.id ?? '');
    setCrustId(PIZZA_CRUSTS[0]?.id ?? '');
    setSelectedExtraIds([]);
    setRemovedIngredients([]);
    setNotes('');
    setQuantity(1);
  };

  return (
    <section
      id="personalizar"
      className="relative overflow-x-clip border-b border-white/10 bg-[#1B1714] py-20 sm:py-24 lg:py-28 oven-grain"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="max-w-2xl">
            <AnimatedContent distance={18}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D99B38]">
                Ateliê da Pizza
              </p>
            </AnimatedContent>
            <BlurText
              as="h2"
              delay={65}
              direction="top"
              animateBy="words"
              text="Monte sua pizza com 1 ou 2 sabores"
              className="mt-2 font-display text-3xl sm:text-5xl font-semibold leading-[1.04] text-[#F5EFE6] text-balance"
            />
            <AnimatedContent distance={20} delay={0.08}>
              <p className="mt-3 text-sm sm:text-base text-[#B6ABA0]">
                Escolha o tamanho, combine metades, defina a borda, ajuste ingredientes e acompanhe o valor atualizado na hora.
              </p>
            </AnimatedContent>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-10 items-center gap-1.5 self-start sm:self-auto text-xs font-semibold text-[#B6ABA0] hover:text-[#F5EFE6] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Limpar seleção</span>
          </button>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Painel de Configuração */}
          <div className="lg:col-span-7 space-y-8">
            {/* 1. Tamanho */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
                01. Escolha o tamanho
              </h3>
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {PIZZA_SIZES.map((sz) => {
                  const active = sizeId === sz.id;
                  return (
                    <button
                      key={sz.id}
                      type="button"
                      onClick={() => handleSizeChange(sz.id)}
                      className={`flex min-h-[68px] flex-col items-start justify-center rounded-xl border px-4 py-3 text-left transition-colors cursor-pointer ${
                        active
                          ? 'border-[#C83E2B] bg-[#C83E2B]/15 text-[#F5EFE6]'
                          : 'border-white/10 bg-[#12100E] text-[#B6ABA0] hover:border-white/25'
                      }`}
                    >
                      <span className="text-sm font-bold text-[#F5EFE6]">{sz.label}</span>
                      <span className="mt-0.5 text-xs text-[#B6ABA0] tabular-nums">
                        {sz.slices} fatias · {sz.diameterCm}cm
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Divisão de Sabores */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
                  02. Sabores da pizza
                </h3>
                {!selectedSize.allowTwoFlavors && (
                  <span className="text-xs text-[#B6ABA0]">
                    Tamanho Broto disponível apenas com 1 sabor
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFlavorMode(1)}
                  className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                    flavorMode === 1
                      ? 'border-[#D99B38] bg-[#D99B38]/15 text-[#F5EFE6]'
                      : 'border-white/10 bg-[#12100E] text-[#B6ABA0] hover:border-white/25'
                  }`}
                >
                  1 Sabor (Inteira)
                </button>
                <button
                  type="button"
                  disabled={!selectedSize.allowTwoFlavors}
                  onClick={() => setFlavorMode(2)}
                  className={`min-h-[46px] rounded-xl border px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${
                    !selectedSize.allowTwoFlavors
                      ? 'border-white/5 bg-[#12100E]/50 text-[#B6ABA0]/40 cursor-not-allowed'
                      : effectiveTwoFlavors
                        ? 'border-[#D99B38] bg-[#D99B38]/15 text-[#F5EFE6] cursor-pointer'
                        : 'border-white/10 bg-[#12100E] text-[#B6ABA0] hover:border-white/25 cursor-pointer'
                  }`}
                >
                  2 Sabores (Meia a Meia)
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="builder-flavor-1"
                    className="block text-xs font-medium text-[#B6ABA0]"
                  >
                    {effectiveTwoFlavors ? 'Primeira metade' : 'Sabor principal'}
                  </label>
                  <select
                    id="builder-flavor-1"
                    value={primaryId}
                    onChange={(e) => {
                      setPrimaryId(e.target.value);
                      setRemovedIngredients([]);
                    }}
                    className="mt-1.5 h-12 w-full rounded-xl border border-white/15 bg-[#12100E] px-3.5 text-sm font-medium text-[#F5EFE6] focus:border-[#D99B38] focus:outline-none"
                  >
                    {PIZZA_ITEMS.map((pizza) => (
                      <option key={pizza.id} value={pizza.id}>
                        {pizza.name} — {formatBRL(getPizzaPriceForSize(pizza, sizeId))}
                      </option>
                    ))}
                  </select>
                </div>

                {effectiveTwoFlavors && (
                  <div>
                    <label
                      htmlFor="builder-flavor-2"
                      className="block text-xs font-medium text-[#B6ABA0]"
                    >
                      Segunda metade
                    </label>
                    <select
                      id="builder-flavor-2"
                      value={secondaryId}
                      onChange={(e) => {
                        setSecondaryId(e.target.value);
                        setRemovedIngredients([]);
                      }}
                      className="mt-1.5 h-12 w-full rounded-xl border border-white/15 bg-[#12100E] px-3.5 text-sm font-medium text-[#F5EFE6] focus:border-[#D99B38] focus:outline-none"
                    >
                      {PIZZA_ITEMS.map((pizza) => (
                        <option key={pizza.id} value={pizza.id}>
                          {pizza.name} — {formatBRL(getPizzaPriceForSize(pizza, sizeId))}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {effectiveTwoFlavors && (
                <p className="mt-2 text-xs text-[#B6ABA0]">
                  Em pizzas de 2 sabores, o valor base segue o sabor de maior preço no tamanho escolhido.
                </p>
              )}
            </div>

            {/* 3. Borda */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
                03. Escolha da borda
              </h3>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableCrusts.map((crust) => {
                  const selected = activeCrust?.id === crust.id;
                  return (
                    <button
                      key={crust.id}
                      type="button"
                      onClick={() => setCrustId(crust.id)}
                      className={`flex min-h-[48px] items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#C83E2B] bg-[#C83E2B]/15 text-[#F5EFE6]'
                          : 'border-white/10 bg-[#12100E] text-[#B6ABA0] hover:border-white/25'
                      }`}
                    >
                      <span className="font-medium text-[#F5EFE6]">{crust.label}</span>
                      <span className="shrink-0 font-semibold text-[#D99B38] tabular-nums">
                        {crust.priceDelta > 0 ? `+ ${formatBRL(crust.priceDelta)}` : 'Inclusa'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Ingredientes visíveis & Adicionais */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
                  04. Ingredientes (toque para retirar)
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {combinedIngredients.map((ing) => {
                    const isRemoved = removedIngredients.includes(ing);
                    return (
                      <button
                        key={ing}
                        type="button"
                        onClick={() => toggleRemovedIngredient(ing)}
                        className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          isRemoved
                            ? 'border-[#C83E2B]/60 bg-[#C83E2B]/15 text-[#F5EFE6] line-through'
                            : 'border-white/15 bg-[#12100E] text-[#F5EFE6] hover:border-[#D99B38]/50'
                        }`}
                      >
                        {isRemoved ? `Sem ${ing}` : ing}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
                  05. Adicionais extras
                </h3>
                <div className="mt-3 space-y-2">
                  {PIZZA_EXTRAS.map((extra) => {
                    const checked = selectedExtraIds.includes(extra.id);
                    return (
                      <label
                        key={extra.id}
                        className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#D99B38]/60 bg-[#D99B38]/12 text-[#F5EFE6]'
                            : 'border-white/10 bg-[#12100E] text-[#B6ABA0] hover:border-white/25'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleExtra(extra.id)}
                            className="h-4 w-4 accent-[#C83E2B]"
                          />
                          <span className="font-medium text-[#F5EFE6]">{extra.label}</span>
                        </span>
                        <span className="font-semibold text-[#D99B38] tabular-nums">
                          + {formatBRL(extra.priceDelta)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Observações */}
            <div>
              <label
                htmlFor="builder-notes"
                className="block text-xs font-semibold uppercase tracking-wider text-[#D99B38]"
              >
                06. Observações para o pizzaiolo
              </label>
              <textarea
                id="builder-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: massa bem assada, pouco orégano, cortar em 10 fatias"
                className="mt-2 w-full rounded-xl border border-white/15 bg-[#12100E] px-4 py-3 text-sm text-[#F5EFE6] placeholder:text-[#B6ABA0]/60 focus:border-[#D99B38] focus:outline-none"
              />
            </div>
          </div>

          {/* Módulo Contíguo de Resumo ao Vivo */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-2xl border border-white/12 bg-[#12100E] p-6 sm:p-7">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10 bg-[#241F1B]">
                <img
                  src={primaryPizza?.image}
                  alt={primaryPizza?.imageAlt ?? 'Pizza personalizada'}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#12100E]/90 via-transparent to-transparent"
                />
                <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#D99B38] font-medium">
                      {selectedSize.label} · {selectedSize.slices} fatias ({selectedSize.diameterCm}cm)
                    </p>
                    <p className="font-display text-lg sm:text-xl font-semibold text-[#F5EFE6]">
                      {secondaryPizza && secondaryPizza.id !== primaryPizza.id
                        ? `½ ${primaryPizza.name} + ½ ${secondaryPizza.name}`
                        : primaryPizza.name}
                    </p>
                  </div>
                </div>
              </div>

              <dl className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-xs sm:text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#B6ABA0]">Base da pizza</dt>
                  <dd className="font-semibold text-[#F5EFE6] tabular-nums">
                    {formatBRL(basePizzaPrice)}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#B6ABA0]">{activeCrust?.label}</dt>
                  <dd className="font-semibold text-[#F5EFE6] tabular-nums">
                    {activeCrust && activeCrust.priceDelta > 0
                      ? `+ ${formatBRL(activeCrust.priceDelta)}`
                      : 'Inclusa'}
                  </dd>
                </div>
                {extrasDelta > 0 && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#B6ABA0]">Adicionais ({selectedExtraIds.length})</dt>
                    <dd className="font-semibold text-[#F5EFE6] tabular-nums">
                      + {formatBRL(extrasDelta)}
                    </dd>
                  </div>
                )}
                {removedIngredients.length > 0 && (
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#B6ABA0]">Retirar</dt>
                    <dd className="text-right text-[#D99B38]">
                      {removedIngredients.join(', ')}
                    </dd>
                  </div>
                )}
              </dl>

              <div className="mt-5 flex items-baseline justify-between border-t border-white/10 pt-4">
                <span className="text-sm font-medium text-[#B6ABA0]">Total desta pizza</span>
                <span className="font-display text-3xl font-semibold text-[#D99B38] tabular-nums">
                  {formatBRL(unitPrice * quantity)}
                </span>
              </div>

              <div className="mt-5 flex flex-col sm:flex-row items-stretch gap-3">
                <div
                  className="inline-flex h-12 items-center justify-between rounded-xl border border-white/15 bg-[#1B1714] px-1 shrink-0"
                  aria-label="Quantidade de pizzas"
                >
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Diminuir quantidade"
                    className="inline-flex h-10 w-10 items-center justify-center text-[#F5EFE6] hover:text-[#D99B38] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-bold text-[#F5EFE6] tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Aumentar quantidade"
                    className="inline-flex h-10 w-10 items-center justify-center text-[#F5EFE6] hover:text-[#D99B38] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <Magnet padding={40} magnetStrength={5} wrapperClassName="flex-1">
                  <button
                    type="button"
                    onClick={handleAddBuiltPizza}
                    className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all cursor-pointer ${
                      justAdded
                        ? 'bg-[#D99B38] text-[#12100E]'
                        : 'bg-[#C83E2B] text-[#F5EFE6] hover:bg-[#DC4B37] active:scale-[0.99]'
                    }`}
                  >
                    {justAdded ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Adicionada ao pedido</span>
                      </>
                    ) : (
                      <span>Adicionar ao pedido · {formatBRL(unitPrice * quantity)}</span>
                    )}
                  </button>
                </Magnet>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
