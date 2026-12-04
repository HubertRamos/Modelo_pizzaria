import React, { useEffect, useMemo, useState } from 'react';
import { Check, Minus, Plus, Utensils, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ORDER_CONFIG } from '../../config/business';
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

export const ProductCustomizationModal: React.FC = () => {
  const { activeProduct, closeProductModal, addItem } = useCart();
  const prefersReduced = useReducedMotion();

  const [quantity, setQuantity] = useState(1);
  const [sizeId, setSizeId] = useState<PizzaSizeId>('grande');
  const [flavorMode, setFlavorMode] = useState<1 | 2>(1);
  const [secondaryPizzaId, setSecondaryPizzaId] = useState<string>(PIZZA_ITEMS[0]?.id ?? '');
  const [crustId, setCrustId] = useState<string>(PIZZA_CRUSTS[0]?.id ?? '');
  const [extraIds, setExtraIds] = useState<string[]>([]);
  const [removedIngredients, setRemovedIngredients] = useState<string[]>([]);

  const [singleSelections, setSingleSelections] = useState<Record<string, string>>({});
  const [multiSelections, setMultiSelections] = useState<Record<string, string[]>>({});
  const [itemNotes, setItemNotes] = useState('');
  const [imgFailed, setImgFailed] = useState(false);
  const [addedConfirm, setAddedConfirm] = useState(false);

  useEffect(() => {
    if (!activeProduct) return;
    setQuantity(1);
    setSizeId('grande');
    setFlavorMode(1);
    const alternative = PIZZA_ITEMS.find((p) => p.id !== activeProduct.id) ?? PIZZA_ITEMS[0];
    setSecondaryPizzaId(alternative?.id ?? '');
    setCrustId(PIZZA_CRUSTS[0]?.id ?? '');
    setExtraIds([]);
    setRemovedIngredients([]);
    setItemNotes('');
    setImgFailed(false);
    setAddedConfirm(false);

    const nextSingles: Record<string, string> = {};
    for (const group of activeProduct.optionGroups) {
      if (group.type === 'single' && group.options.length > 0) {
        nextSingles[group.id] = group.options[0].id;
      }
    }
    setSingleSelections(nextSingles);
    setMultiSelections({});
  }, [activeProduct]);

  useEffect(() => {
    if (!activeProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeProductModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeProduct, closeProductModal]);

  const isPizza = activeProduct?.kind === 'pizza';
  const selectedSize = useMemo(
    () => PIZZA_SIZES.find((s) => s.id === sizeId) ?? PIZZA_SIZES[2],
    [sizeId]
  );

  const effectiveTwoFlavors = Boolean(isPizza && flavorMode === 2 && selectedSize.allowTwoFlavors);

  const secondaryPizza = useMemo(() => {
    if (!effectiveTwoFlavors) return null;
    return PIZZA_ITEMS.find((p) => p.id === secondaryPizzaId) ?? null;
  }, [effectiveTwoFlavors, secondaryPizzaId]);

  const availableCrusts = useMemo(() => {
    if (!activeProduct) return PIZZA_CRUSTS;
    const hasSweet =
      activeProduct.category === 'doces' || secondaryPizza?.category === 'doces';
    return PIZZA_CRUSTS.filter((c) => !c.sweetOnly || hasSweet);
  }, [activeProduct, secondaryPizza]);

  const activeCrust = useMemo(
    () => availableCrusts.find((c) => c.id === crustId) ?? availableCrusts[0],
    [availableCrusts, crustId]
  );

  const combinedIngredients = useMemo(() => {
    if (!activeProduct) return [];
    const list = [...activeProduct.ingredients];
    if (secondaryPizza && secondaryPizza.id !== activeProduct.id) {
      for (const ing of secondaryPizza.ingredients) {
        if (!list.includes(ing)) list.push(ing);
      }
    }
    return list;
  }, [activeProduct, secondaryPizza]);

  const selectedOptions = useMemo<SelectedOption[]>(() => {
    if (!activeProduct) return [];

    if (activeProduct.kind === 'pizza') {
      const list: SelectedOption[] = [
        {
          id: `size-${selectedSize.id}`,
          label: `Tamanho ${selectedSize.label} (${selectedSize.slices} fatias)`,
          priceDelta: 0,
        },
      ];
      if (secondaryPizza && secondaryPizza.id !== activeProduct.id) {
        list.push({
          id: `half-${secondaryPizza.id}`,
          label: `Meia ${activeProduct.name} / Meia ${secondaryPizza.name}`,
          priceDelta: 0,
        });
      }
      if (activeCrust) {
        list.push({
          id: activeCrust.id,
          label: activeCrust.label,
          priceDelta: activeCrust.priceDelta,
        });
      }
      for (const extra of PIZZA_EXTRAS) {
        if (extraIds.includes(extra.id)) {
          list.push({
            id: extra.id,
            label: `+ ${extra.label}`,
            priceDelta: extra.priceDelta,
          });
        }
      }
      return list;
    }

    const list: SelectedOption[] = [];
    for (const group of activeProduct.optionGroups) {
      if (group.type === 'single') {
        const chosenId = singleSelections[group.id];
        const found = group.options.find((o) => o.id === chosenId);
        if (found) {
          list.push({ id: found.id, label: found.label, priceDelta: found.priceDelta });
        }
      } else {
        const chosenIds = multiSelections[group.id] ?? [];
        for (const opt of group.options) {
          if (chosenIds.includes(opt.id)) {
            list.push({ id: opt.id, label: opt.label, priceDelta: opt.priceDelta });
          }
        }
      }
    }
    return list;
  }, [
    activeProduct,
    selectedSize,
    secondaryPizza,
    activeCrust,
    extraIds,
    singleSelections,
    multiSelections,
  ]);

  const unitPrice = useMemo(() => {
    if (!activeProduct) return 0;
    if (activeProduct.kind === 'pizza') {
      const base = computePizzaBasePrice(activeProduct, secondaryPizza, sizeId);
      const crustDelta = activeCrust?.priceDelta ?? 0;
      const extrasDelta = PIZZA_EXTRAS.filter((e) => extraIds.includes(e.id)).reduce(
        (sum, e) => sum + e.priceDelta,
        0
      );
      return base + crustDelta + extrasDelta;
    }
    const delta = selectedOptions.reduce((sum, opt) => sum + opt.priceDelta, 0);
    return activeProduct.price + delta;
  }, [activeProduct, secondaryPizza, sizeId, activeCrust, extraIds, selectedOptions]);

  const handleSizeChange = (nextSize: PizzaSizeId) => {
    setSizeId(nextSize);
    const sz = PIZZA_SIZES.find((s) => s.id === nextSize);
    if (sz && !sz.allowTwoFlavors) setFlavorMode(1);
  };

  const handleAdd = () => {
    if (!activeProduct || addedConfirm) return;

    const removalNote =
      removedIngredients.length > 0
        ? `Retirar: ${removedIngredients.join(', ')}`
        : '';
    const mergedNotes = [removalNote, itemNotes.trim()].filter(Boolean).join(' | ');

    const customName =
      activeProduct.kind === 'pizza'
        ? secondaryPizza && secondaryPizza.id !== activeProduct.id
          ? `Pizza ${selectedSize.label}: ½ ${activeProduct.name} + ½ ${secondaryPizza.name}`
          : `${activeProduct.name} (${selectedSize.label})`
        : undefined;

    addItem({
      itemId: activeProduct.id,
      nameOverride: customName,
      unitPriceOverride: activeProduct.kind === 'pizza' ? unitPrice : undefined,
      quantity,
      selectedOptions,
      itemNotes: mergedNotes,
    });

    setAddedConfirm(true);
    window.setTimeout(() => {
      closeProductModal();
    }, 420);
  };

  return (
    <AnimatePresence>
      {activeProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            onClick={closeProductModal}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#12100E] shadow-2xl"
          >
            <button
              type="button"
              onClick={closeProductModal}
              aria-label="Fechar detalhes do produto"
              className="absolute top-3.5 right-3.5 z-30 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#1B1714]/90 text-[#F5EFE6] hover:border-[#D99B38] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-12 overflow-y-auto md:overflow-hidden">
              {/* Fotografia */}
              <div className="md:col-span-5 bg-[#1B1714] md:border-r md:border-white/10 p-3 sm:p-4 flex items-stretch">
                <div className="relative aspect-[16/10] sm:aspect-[4/3] md:aspect-auto w-full overflow-hidden rounded-xl border border-white/10 bg-[#241F1B]">
                  {!imgFailed ? (
                    <img
                      src={activeProduct.image}
                      alt={activeProduct.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full min-h-[200px] w-full flex-col items-center justify-center gap-2 bg-[#241F1B] p-6 text-center text-[#B6ABA0]">
                      <Utensils className="h-8 w-8 text-[#D99B38]" aria-hidden="true" />
                      <span className="text-sm font-medium">{activeProduct.name}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Conteúdo e Personalização */}
              <div className="md:col-span-7 flex min-h-0 flex-col justify-between md:overflow-y-auto p-5 pb-8 sm:p-6 sm:pb-7">
                <AnimatedContent immediate distance={16} duration={0.3}>
                  <div className="flex items-center gap-2 text-xs text-[#B6ABA0] pr-10">
                    <span className="font-medium text-[#D99B38]">{activeProduct.categoryLabel}</span>
                    {activeProduct.servingInfo && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{activeProduct.servingInfo}</span>
                      </>
                    )}
                  </div>

                  <h2
                    id="product-modal-title"
                    className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold leading-tight text-[#F5EFE6]"
                  >
                    {activeProduct.name}
                  </h2>

                  <p className="mt-1.5 text-xl font-bold text-[#D99B38] tabular-nums">
                    {formatBRL(unitPrice)}
                  </p>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#B6ABA0]">
                    {activeProduct.description}
                  </p>

                  {/* Controles exclusivos para Pizzas */}
                  {isPizza && (
                    <div className="mt-5 space-y-5 border-t border-white/10 pt-5">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]">
                          Tamanho
                        </p>
                        <div className="mt-2 grid grid-cols-2 gap-2">
                          {PIZZA_SIZES.map((sz) => {
                            const active = sizeId === sz.id;
                            return (
                              <button
                                key={sz.id}
                                type="button"
                                onClick={() => handleSizeChange(sz.id)}
                                className={`flex min-h-[48px] items-center justify-between rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                                  active
                                    ? 'border-[#C83E2B] bg-[#C83E2B]/15 text-[#F5EFE6]'
                                    : 'border-white/10 bg-[#1B1714] text-[#B6ABA0] hover:border-white/25'
                                }`}
                              >
                                <span className="font-semibold text-[#F5EFE6]">
                                  {sz.label} ({sz.slices} fatias)
                                </span>
                                <span className="font-bold text-[#D99B38] tabular-nums">
                                  {formatBRL(getPizzaPriceForSize(activeProduct, sz.id))}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {selectedSize.allowTwoFlavors && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]">
                            Divisão de sabores
                          </p>
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setFlavorMode(1)}
                              className={`min-h-[42px] rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                                flavorMode === 1
                                  ? 'border-[#D99B38] bg-[#D99B38]/15 text-[#F5EFE6]'
                                  : 'border-white/10 bg-[#1B1714] text-[#B6ABA0]'
                              }`}
                            >
                              1 Sabor (Inteira)
                            </button>
                            <button
                              type="button"
                              onClick={() => setFlavorMode(2)}
                              className={`min-h-[42px] rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                                flavorMode === 2
                                  ? 'border-[#D99B38] bg-[#D99B38]/15 text-[#F5EFE6]'
                                  : 'border-white/10 bg-[#1B1714] text-[#B6ABA0]'
                              }`}
                            >
                              Meia a Meia (2 Sabores)
                            </button>
                          </div>

                          {flavorMode === 2 && (
                            <div className="mt-2.5">
                              <label
                                htmlFor="modal-second-flavor"
                                className="block text-xs text-[#B6ABA0]"
                              >
                                Escolha o 2º sabor (prevalece o maior valor entre os dois)
                              </label>
                              <select
                                id="modal-second-flavor"
                                value={secondaryPizzaId}
                                onChange={(e) => {
                                  setSecondaryPizzaId(e.target.value);
                                  setRemovedIngredients([]);
                                }}
                                className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3 text-xs sm:text-sm text-[#F5EFE6] focus:border-[#D99B38] focus:outline-none"
                              >
                                {PIZZA_ITEMS.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.name} — {formatBRL(getPizzaPriceForSize(p, sizeId))}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      )}

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]">
                          Borda
                        </p>
                        <div className="mt-2 space-y-1.5">
                          {availableCrusts.map((crust) => {
                            const selected = activeCrust?.id === crust.id;
                            return (
                              <label
                                key={crust.id}
                                className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs cursor-pointer transition-colors ${
                                  selected
                                    ? 'border-[#C83E2B]/70 bg-[#C83E2B]/15 text-[#F5EFE6]'
                                    : 'border-white/10 bg-[#1B1714] text-[#B6ABA0]'
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name="modal-crust"
                                    checked={selected}
                                    onChange={() => setCrustId(crust.id)}
                                    className="h-4 w-4 accent-[#C83E2B]"
                                  />
                                  <span className="font-medium text-[#F5EFE6]">{crust.label}</span>
                                </span>
                                <span className="font-semibold text-[#D99B38] tabular-nums">
                                  {crust.priceDelta > 0
                                    ? `+ ${formatBRL(crust.priceDelta)}`
                                    : 'Inclusa'}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]">
                          Ingredientes (toque para retirar)
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {combinedIngredients.map((ing) => {
                            const removed = removedIngredients.includes(ing);
                            return (
                              <button
                                key={ing}
                                type="button"
                                onClick={() =>
                                  setRemovedIngredients((prev) =>
                                    prev.includes(ing)
                                      ? prev.filter((x) => x !== ing)
                                      : [...prev, ing]
                                  )
                                }
                                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                                  removed
                                    ? 'border-[#C83E2B]/60 bg-[#C83E2B]/15 text-[#F5EFE6] line-through'
                                    : 'border-white/15 bg-[#1B1714] text-[#F5EFE6]'
                                }`}
                              >
                                {removed ? `Sem ${ing}` : ing}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]">
                          Adicionais opcionais
                        </p>
                        <div className="mt-2 space-y-1.5">
                          {PIZZA_EXTRAS.map((extra) => {
                            const checked = extraIds.includes(extra.id);
                            return (
                              <label
                                key={extra.id}
                                className={`flex min-h-[42px] items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs cursor-pointer ${
                                  checked
                                    ? 'border-[#D99B38]/60 bg-[#D99B38]/12 text-[#F5EFE6]'
                                    : 'border-white/10 bg-[#1B1714] text-[#B6ABA0]'
                                }`}
                              >
                                <span className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      setExtraIds((prev) =>
                                        prev.includes(extra.id)
                                          ? prev.filter((x) => x !== extra.id)
                                          : [...prev, extra.id]
                                      )
                                    }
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
                  )}

                  {/* Opções de Bebidas & Sobremesas */}
                  {!isPizza && activeProduct.optionGroups.length > 0 && (
                    <div className="mt-5 space-y-4 border-t border-white/10 pt-5">
                      {activeProduct.optionGroups.map((group) => (
                        <div key={group.id}>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]">
                            {group.label}
                          </p>
                          <div className="mt-2 space-y-2">
                            {group.options.map((opt) => {
                              const isChecked =
                                group.type === 'single'
                                  ? singleSelections[group.id] === opt.id
                                  : (multiSelections[group.id] ?? []).includes(opt.id);

                              return (
                                <label
                                  key={opt.id}
                                  className={`flex min-h-[44px] items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm cursor-pointer transition-colors ${
                                    isChecked
                                      ? 'border-[#C83E2B]/70 bg-[#C83E2B]/15 text-[#F5EFE6]'
                                      : 'border-white/10 bg-[#1B1714] text-[#B6ABA0]'
                                  }`}
                                >
                                  <span className="flex items-center gap-2.5">
                                    <input
                                      type={group.type === 'single' ? 'radio' : 'checkbox'}
                                      name={`opt-${group.id}`}
                                      checked={isChecked}
                                      onChange={() => {
                                        if (group.type === 'single') {
                                          setSingleSelections((prev) => ({
                                            ...prev,
                                            [group.id]: opt.id,
                                          }));
                                        } else {
                                          setMultiSelections((prev) => {
                                            const curr = prev[group.id] ?? [];
                                            const next = curr.includes(opt.id)
                                              ? curr.filter((x) => x !== opt.id)
                                              : [...curr, opt.id];
                                            return { ...prev, [group.id]: next };
                                          });
                                        }
                                      }}
                                      className="h-4 w-4 accent-[#C83E2B]"
                                    />
                                    <span className="font-medium text-[#F5EFE6]">{opt.label}</span>
                                  </span>
                                  <span className="shrink-0 text-xs font-semibold text-[#D99B38] tabular-nums">
                                    {opt.priceDelta > 0
                                      ? `+ ${formatBRL(opt.priceDelta)}`
                                      : 'Incluso'}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-5 border-t border-white/10 pt-4">
                    <label
                      htmlFor="item-notes-input"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]"
                    >
                      Observações (opcional)
                    </label>
                    <textarea
                      id="item-notes-input"
                      rows={2}
                      value={itemNotes}
                      onChange={(e) => setItemNotes(e.target.value)}
                      placeholder="Ex.: massa bem assada, mandar azeite picante à parte"
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#B6ABA0]/60 focus:border-[#D99B38] focus:outline-none"
                    />
                  </div>
                </AnimatedContent>

                <div className="mt-6 mb-4 sm:mb-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 border-t border-white/10 pt-4 pb-2">
                  <div
                    className="inline-flex h-11 items-center justify-between sm:justify-start rounded-lg border border-white/15 bg-[#1B1714] shrink-0"
                    aria-label="Quantidade"
                  >
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Diminuir quantidade"
                      className="inline-flex h-11 w-11 items-center justify-center text-[#F5EFE6] hover:text-[#D99B38] cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-bold text-[#F5EFE6] tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(ORDER_CONFIG.maxQuantityPerItem, q + 1))
                      }
                      aria-label="Aumentar quantidade"
                      className="inline-flex h-11 w-11 items-center justify-center text-[#F5EFE6] hover:text-[#D99B38] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleAdd}
                    className={`mb-2 sm:mb-0 inline-flex h-12 w-full sm:flex-1 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold transition-all cursor-pointer ${
                      addedConfirm
                        ? 'bg-[#D99B38] text-[#12100E]'
                        : 'bg-[#C83E2B] text-[#F5EFE6] hover:bg-[#DC4B37] active:scale-[0.98]'
                    }`}
                  >
                    {addedConfirm ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Adicionado ao pedido</span>
                      </>
                    ) : (
                      <span>Adicionar · {formatBRL(unitPrice * quantity)}</span>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
