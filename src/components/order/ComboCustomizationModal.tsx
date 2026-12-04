import React, { useEffect, useMemo, useState } from 'react';
import { Check, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PIZZA_ITEMS } from '../../data/catalog';
import { useCart } from '../../context/CartContext';
import type { SelectedOption } from '../../types/menu';
import { formatBRL } from '../../utils/cart';

export const ComboCustomizationModal: React.FC = () => {
  const { activeCombo, closeComboModal, addItem } = useCart();
  const prefersReduced = useReducedMotion();

  const [pizzaChoices, setPizzaChoices] = useState<string[]>([]);
  const [drinkChoice, setDrinkChoice] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  const savoryChoices = useMemo(() => {
    if (!activeCombo) return PIZZA_ITEMS;
    const filtered = PIZZA_ITEMS.filter(
      (p) =>
        activeCombo.allowedPizzaCategories.includes(p.category) &&
        p.category !== 'doces'
    );
    return filtered.length > 0 ? filtered : PIZZA_ITEMS;
  }, [activeCombo]);

  const sweetChoices = useMemo(
    () => PIZZA_ITEMS.filter((p) => p.category === 'doces'),
    []
  );

  useEffect(() => {
    if (!activeCombo) return;
    setConfirmed(false);
    setNotes('');

    const defaults: string[] = [];
    for (let i = 0; i < activeCombo.pizzaSlots; i++) {
      const isThirdSweetSlot =
        activeCombo.id === 'combo-familia-completa' && i === 2;
      if (isThirdSweetSlot && sweetChoices.length > 0) {
        defaults.push(sweetChoices[0].id);
      } else {
        defaults.push(
          savoryChoices[i % savoryChoices.length]?.id ?? PIZZA_ITEMS[0].id
        );
      }
    }
    setPizzaChoices(defaults);
    setDrinkChoice(activeCombo.drinkChoices?.[0] ?? '');
  }, [activeCombo, savoryChoices, sweetChoices]);

  useEffect(() => {
    if (!activeCombo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeComboModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCombo, closeComboModal]);

  const handleAddCombo = () => {
    if (!activeCombo || confirmed) return;

    const options: SelectedOption[] = pizzaChoices.map((id, idx) => {
      const found = PIZZA_ITEMS.find((p) => p.id === id);
      return {
        id: `combo-p-${idx}-${id}`,
        label: `Pizza ${idx + 1}: ${found?.name ?? 'Clássica'}`,
        priceDelta: 0,
      };
    });

    if (drinkChoice) {
      options.push({
        id: `combo-drink-${drinkChoice}`,
        label: `Bebida: ${drinkChoice}`,
        priceDelta: 0,
      });
    }

    if (activeCombo.dessertIncluded) {
      options.push({
        id: 'combo-dessert',
        label: activeCombo.dessertIncluded,
        priceDelta: 0,
      });
    }

    addItem({
      itemId: activeCombo.id,
      nameOverride: activeCombo.name,
      unitPriceOverride: activeCombo.price,
      quantity: 1,
      selectedOptions: options,
      itemNotes: notes,
    });

    setConfirmed(true);
    window.setTimeout(() => closeComboModal(), 420);
  };

  return (
    <AnimatePresence>
      {activeCombo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            onClick={closeComboModal}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="combo-modal-title"
            initial={prefersReduced ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[90dvh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#12100E] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-6 py-4">
              <div>
                <p className="text-xs font-medium text-[#D99B38]">{activeCombo.kicker}</p>
                <h2
                  id="combo-modal-title"
                  className="mt-0.5 font-display text-2xl font-semibold text-[#F5EFE6]"
                >
                  {activeCombo.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeComboModal}
                aria-label="Fechar configuração do combo"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#1B1714] text-[#F5EFE6] hover:border-[#D99B38] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              <p className="text-sm text-[#B6ABA0]">{activeCombo.description}</p>

              <div className="space-y-4">
                {pizzaChoices.map((selectedId, idx) => {
                  const isSweetSlot =
                    activeCombo.id === 'combo-familia-completa' && idx === 2;
                  const pool = isSweetSlot ? sweetChoices : savoryChoices;
                  const label = isSweetSlot
                    ? 'Pizza Broto Doce (4 fatias)'
                    : `Escolha o sabor da Pizza ${idx + 1}`;

                  return (
                    <div key={idx}>
                      <label
                        htmlFor={`combo-slot-${idx}`}
                        className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]"
                      >
                        {label}
                      </label>
                      <select
                        id={`combo-slot-${idx}`}
                        value={selectedId}
                        onChange={(e) => {
                          const next = [...pizzaChoices];
                          next[idx] = e.target.value;
                          setPizzaChoices(next);
                        }}
                        className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3.5 text-sm text-[#F5EFE6] focus:border-[#D99B38] focus:outline-none"
                      >
                        {pool.map((pizza) => (
                          <option key={pizza.id} value={pizza.id}>
                            {pizza.name} ({pizza.categoryLabel})
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}

                {activeCombo.drinkChoices && activeCombo.drinkChoices.length > 0 && (
                  <div>
                    <label
                      htmlFor="combo-drink-select"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]"
                    >
                      Escolha a bebida
                    </label>
                    <select
                      id="combo-drink-select"
                      value={drinkChoice}
                      onChange={(e) => setDrinkChoice(e.target.value)}
                      className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3.5 text-sm text-[#F5EFE6] focus:border-[#D99B38] focus:outline-none"
                    >
                      {activeCombo.drinkChoices.map((drink) => (
                        <option key={drink} value={drink}>
                          {drink}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {activeCombo.dessertIncluded && (
                  <div className="rounded-lg border border-white/10 bg-[#1B1714] px-3.5 py-2.5 text-xs text-[#F5EFE6]">
                    Sobremesa inclusa: <strong className="text-[#D99B38]">{activeCombo.dessertIncluded}</strong>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="combo-notes-input"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]"
                  >
                    Observações do combo (opcional)
                  </label>
                  <textarea
                    id="combo-notes-input"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex.: retirar cebola da pizza 1"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#B6ABA0]/60 focus:border-[#D99B38] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-white/10 bg-[#1B1714] px-6 pt-4 pb-6 sm:pb-5">
              <div>
                <span className="block text-xs text-[#B6ABA0]">Valor do combo</span>
                <span className="font-display text-2xl font-semibold text-[#D99B38] tabular-nums">
                  {formatBRL(activeCombo.price)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleAddCombo}
                className={`mb-1 inline-flex h-12 items-center justify-center gap-2 rounded-lg px-6 text-sm font-semibold transition-all cursor-pointer ${
                  confirmed
                    ? 'bg-[#D99B38] text-[#12100E]'
                    : 'bg-[#C83E2B] text-[#F5EFE6] hover:bg-[#DC4B37]'
                }`}
              >
                {confirmed ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Combo adicionado</span>
                  </>
                ) : (
                  <span>Adicionar combo ao pedido</span>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
