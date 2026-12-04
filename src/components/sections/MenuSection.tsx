import React, { useMemo, useState } from 'react';
import { ArrowRight, Plus, SlidersHorizontal, Utensils } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { MENU_CATALOG } from '../../data/catalog';
import { useCart } from '../../context/CartContext';
import type { MenuItem } from '../../types/menu';
import { formatBRL, getPizzaPriceForSize } from '../../utils/cart';
import { AnimatedContent } from '../ui/AnimatedContent';
import { BlurText } from '../ui/BlurText';
import { SpotlightCard } from '../ui/ReactBitsPrimitives';
import { TiltedCard } from '../ui/TiltedCard';

export const MenuSection: React.FC = () => {
  const { openProductModal, addItem, activeCategory, setActiveCategory } = useCart();
  const prefersReduced = useReducedMotion();
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredItems = useMemo(() => {
    if (activeCategory === 'todos') return MENU_CATALOG.items;
    return MENU_CATALOG.items.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const featuredPizzas = useMemo(
    () =>
      filteredItems.filter(
        (item) =>
          item.kind === 'pizza' &&
          (item.category === 'especiais' || item.category === 'premium')
      ),
    [filteredItems]
  );

  const classicAndSweetPizzas = useMemo(
    () =>
      filteredItems.filter(
        (item) =>
          item.kind === 'pizza' &&
          (item.category === 'tradicionais' || item.category === 'doces')
      ),
    [filteredItems]
  );

  const drinksAndDesserts = useMemo(
    () =>
      filteredItems.filter(
        (item) => item.kind === 'drink' || item.kind === 'dessert'
      ),
    [filteredItems]
  );

  const handleImageError = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const handleQuickSideAction = (item: MenuItem) => {
    if (item.optionGroups.length > 0) {
      openProductModal(item);
      return;
    }
    addItem({ itemId: item.id, quantity: 1 });
  };

  return (
    <section
      id="cardapio"
      className="relative overflow-x-clip border-b border-white/10 bg-[#12100E] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Cabeçalho + Filtros */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <AnimatedContent distance={18}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D99B38]">
                Cardápio da Forneria
              </p>
            </AnimatedContent>
            <BlurText
              as="h2"
              delay={65}
              direction="top"
              animateBy="words"
              text="Sabores do forno a lenha à sua mesa"
              className="mt-2 font-display text-3xl sm:text-5xl font-semibold leading-[1.04] text-[#F5EFE6] text-balance"
            />
            <AnimatedContent distance={20} delay={0.08}>
              <p className="mt-3 text-sm sm:text-base text-[#B6ABA0]">
                Selecione qualquer pizza para escolher tamanho, borda recheada ou combinar até dois sabores.
              </p>
            </AnimatedContent>
          </div>

          <AnimatedContent distance={22} delay={0.1}>
            <div
              role="tablist"
              aria-label="Categorias do cardápio"
              className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none"
            >
              {MENU_CATALOG.categories.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`relative h-11 rounded-lg px-4 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive
                        ? 'text-[#F5EFE6]'
                        : 'border border-white/10 bg-[#1B1714] text-[#B6ABA0] hover:border-white/20 hover:text-[#F5EFE6]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="menu-category-tab"
                        transition={
                          prefersReduced
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 400, damping: 32 }
                        }
                        className="absolute inset-0 rounded-lg bg-[#C83E2B]"
                      />
                    )}
                    <span className="relative z-10">{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </AnimatedContent>
        </div>

        {/* Nota discreta de cardápio demonstrativo */}
        {MENU_CATALOG.isDemoCatalog && (
          <p className="mt-6 border-l border-[#D99B38]/40 pl-3.5 text-xs sm:text-sm text-[#B6ABA0]">
            <span className="font-semibold text-[#D99B38]">Cardápio demonstrativo: </span>
            {MENU_CATALOG.demoNotice}
          </p>
        )}

        {/* Bloco 1: Pizzas Especiais & Premium — Layout Editorial Horizontal */}
        {featuredPizzas.length > 0 && (
          <div className="mt-12">
            <div className="mb-6 flex items-baseline justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
                Especiais &amp; Linha Premium
              </h3>
              <span className="text-xs text-[#B6ABA0] tabular-nums">
                {featuredPizzas.length} {featuredPizzas.length === 1 ? 'sabor' : 'sabores'}
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-2 gap-3 sm:gap-5 lg:gap-6">
              {featuredPizzas.map((item, idx) => {
                const startPrice = getPizzaPriceForSize(item, 'broto');
                const imgFailed = failedImages[item.id];
                return (
                  <AnimatedContent
                    key={item.id}
                    distance={28}
                    delay={Math.min(idx * 0.06, 0.18)}
                    className="flex min-w-0"
                  >
                    <SpotlightCard className="group flex w-full min-w-0 rounded-xl border border-white/10 bg-[#1B1714] transition-colors hover:border-[#D99B38]/45">
                      <div className="grid h-full w-full min-w-0 grid-cols-1 lg:grid-cols-12">
                        <button
                          type="button"
                          onClick={() => openProductModal(item)}
                          className="relative lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-full overflow-hidden bg-[#241F1B] cursor-pointer text-left"
                          aria-label={`Personalizar ${item.name}`}
                        >
                          {!imgFailed ? (
                            <img
                              src={item.image}
                              alt={item.imageAlt}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={() => handleImageError(item.id)}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full min-h-[120px] sm:min-h-[180px] w-full flex-col items-center justify-center gap-2 bg-[#241F1B] p-3 text-center text-[#B6ABA0]">
                              <Utensils className="h-5 w-5 sm:h-6 sm:w-6 text-[#D99B38]" aria-hidden="true" />
                              <span className="text-xs font-medium">{item.name}</span>
                            </div>
                          )}
                        </button>

                        <div className="lg:col-span-7 flex min-w-0 flex-1 flex-col justify-between p-3 sm:p-5 lg:p-6">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] sm:text-xs text-[#B6ABA0]">
                              <span className="font-medium text-[#D99B38]">{item.categoryLabel}</span>
                              {item.badgeText && (
                                <span className="hidden sm:inline">
                                  <span aria-hidden="true">· </span>
                                  {item.badgeText}
                                </span>
                              )}
                            </div>

                            <h4 className="mt-1 sm:mt-1.5 font-display text-base sm:text-xl lg:text-2xl font-semibold leading-snug text-[#F5EFE6] break-words">
                              {item.name}
                            </h4>

                            <p className="mt-1.5 sm:mt-2 line-clamp-2 text-[11px] sm:text-sm leading-relaxed text-[#B6ABA0]">
                              {item.shortDescription}
                            </p>

                            <p className="mt-3 hidden sm:block text-xs text-[#B6ABA0]/85">
                              {item.ingredients.join(' · ')}
                            </p>
                          </div>

                          <div className="mt-3 sm:mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-t border-white/10 pt-3 sm:pt-4">
                            <div>
                              <span className="block text-[10px] sm:text-[11px] text-[#B6ABA0]">A partir de</span>
                              <span className="text-sm sm:text-lg font-bold text-[#F5EFE6] tabular-nums">
                                {formatBRL(startPrice)}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={() => openProductModal(item)}
                              className="inline-flex h-10 sm:h-11 w-full sm:w-auto items-center justify-center gap-1.5 sm:gap-2 rounded-lg bg-[#C83E2B] px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#F5EFE6] hover:bg-[#DC4B37] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                              <span>Personalizar</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </SpotlightCard>
                  </AnimatedContent>
                );
              })}
            </div>
          </div>
        )}

        {/* Bloco 2: Pizzas Tradicionais & Doces — Grid 2 Colunas Mobile / 3 Colunas Desktop */}
        {classicAndSweetPizzas.length > 0 && (
          <div className="mt-14">
            <div className="mb-6 flex items-baseline justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
                {activeCategory === 'doces'
                  ? 'Pizzas Doces Artesanais'
                  : activeCategory === 'tradicionais'
                    ? 'Pizzas Tradicionais'
                    : 'Tradicionais & Doces'}
              </h3>
              <span className="text-xs text-[#B6ABA0] tabular-nums">
                {classicAndSweetPizzas.length}{' '}
                {classicAndSweetPizzas.length === 1 ? 'sabor' : 'sabores'}
              </span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5 lg:gap-6">
              {classicAndSweetPizzas.map((item, idx) => {
                const startPrice = getPizzaPriceForSize(item, 'broto');
                const imgFailed = failedImages[item.id];
                return (
                  <AnimatedContent
                    key={item.id}
                    distance={28}
                    delay={Math.min((idx % 3) * 0.06, 0.18)}
                    className="flex min-w-0"
                  >
                    <TiltedCard
                      rotateAmplitude={8}
                      scaleOnHover={1.018}
                      className="flex w-full min-w-0"
                      surfaceClassName="group flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-white/10 bg-[#1B1714] transition-colors hover:border-[#D99B38]/45"
                    >
                      <button
                        type="button"
                        onClick={() => openProductModal(item)}
                        className="flex min-w-0 flex-1 flex-col text-left cursor-pointer"
                        aria-label={`Personalizar ${item.name}`}
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#241F1B]">
                          {!imgFailed ? (
                            <img
                              src={item.image}
                              alt={item.imageAlt}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              onError={() => handleImageError(item.id)}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#241F1B] p-3 text-center text-[#B6ABA0]">
                              <Utensils className="h-5 w-5 sm:h-6 sm:w-6 text-[#D99B38]" aria-hidden="true" />
                              <span className="text-xs font-medium">{item.name}</span>
                            </div>
                          )}
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 sm:h-12 bg-gradient-to-t from-[#1B1714] to-transparent"
                          />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col justify-between p-3 sm:p-5">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] sm:text-xs text-[#B6ABA0]">
                              <span className="text-[#D99B38] font-medium">{item.categoryLabel}</span>
                              {item.badgeText && (
                                <span className="hidden sm:inline">
                                  <span aria-hidden="true">· </span>
                                  {item.badgeText}
                                </span>
                              )}
                            </div>

                            <h4 className="mt-1 sm:mt-1.5 font-display text-base sm:text-xl lg:text-2xl font-semibold leading-snug text-[#F5EFE6] group-hover:text-[#D99B38] transition-colors break-words">
                              {item.name}
                            </h4>

                            <p className="mt-1.5 sm:mt-2 line-clamp-2 text-[11px] sm:text-sm leading-relaxed text-[#B6ABA0]">
                              {item.shortDescription}
                            </p>
                          </div>

                          <div className="mt-3 sm:mt-4 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-2 pt-2.5 sm:pt-3 border-t border-white/10">
                            <span className="text-[11px] sm:text-xs text-[#B6ABA0]">
                              A partir de{' '}
                              <strong className="text-sm sm:text-base font-bold text-[#F5EFE6] tabular-nums">
                                {formatBRL(startPrice)}
                              </strong>
                            </span>
                            <span className="hidden sm:inline text-xs font-semibold text-[#D99B38] tabular-nums">
                              Grande {formatBRL(item.price)}
                            </span>
                          </div>
                        </div>
                      </button>

                      <div className="border-t border-white/10 px-3 py-2.5 sm:px-5 sm:py-3.5">
                        <button
                          type="button"
                          onClick={() => openProductModal(item)}
                          className="inline-flex h-10 sm:h-11 w-full items-center justify-center gap-1.5 sm:gap-2 rounded-lg bg-[#241F1B] border border-white/10 px-2.5 sm:px-4 text-xs sm:text-sm font-semibold text-[#F5EFE6] hover:bg-[#C83E2B] hover:border-[#C83E2B] transition-colors whitespace-nowrap cursor-pointer"
                        >
                          <span className="sm:hidden">Personalizar</span>
                          <span className="hidden sm:inline">Escolher tamanho &amp; pedir</span>
                          <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" aria-hidden="true" />
                        </button>
                      </div>
                    </TiltedCard>
                  </AnimatedContent>
                );
              })}
            </div>
          </div>
        )}

        {/* Bloco 3: Bebidas & Sobremesas — 2 Cards por linha no mobile / Carta Tipográfica no desktop */}
        {drinksAndDesserts.length > 0 && (
          <div className="mt-14">
            <div className="mb-6 flex items-baseline justify-between border-b border-white/10 pb-3">
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#F5EFE6]">
                {activeCategory === 'bebidas'
                  ? 'Carta de Bebidas'
                  : activeCategory === 'sobremesas'
                    ? 'Sobremesas da Casa'
                    : 'Bebidas & Sobremesas'}
              </h3>
              <span className="text-xs text-[#B6ABA0] tabular-nums">
                {drinksAndDesserts.length} {drinksAndDesserts.length === 1 ? 'opção' : 'opções'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-0">
              {drinksAndDesserts.map((item, idx) => (
                <AnimatedContent
                  key={item.id}
                  distance={18}
                  delay={Math.min(idx * 0.04, 0.16)}
                  className="flex min-w-0"
                >
                  <div className="flex w-full min-w-0 flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#1B1714] p-3.5 sm:flex-row sm:items-start sm:gap-4 sm:rounded-none sm:border-0 sm:border-b sm:bg-transparent sm:px-0 sm:py-5">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] sm:text-xs text-[#B6ABA0]">
                        <span className="font-medium text-[#D99B38]">{item.categoryLabel}</span>
                        {item.servingInfo && (
                          <span className="hidden sm:inline">
                            <span aria-hidden="true">· </span>
                            {item.servingInfo}
                          </span>
                        )}
                      </div>
                      <h4 className="mt-1 font-display text-base sm:text-xl font-semibold leading-snug text-[#F5EFE6] break-words">
                        {item.name}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-[11px] sm:text-sm leading-relaxed text-[#B6ABA0]">
                        {item.shortDescription}
                      </p>
                    </div>

                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-2 pt-2 sm:pt-0 border-t border-white/10 sm:border-t-0 shrink-0">
                      <span className="text-sm sm:text-base font-bold text-[#F5EFE6] tabular-nums">
                        {formatBRL(item.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleQuickSideAction(item)}
                        className="inline-flex h-9 sm:h-10 sm:min-w-[104px] items-center justify-center gap-1 rounded-lg border border-white/15 bg-[#241F1B] sm:bg-[#1B1714] px-2.5 sm:px-3.5 text-xs font-semibold text-[#F5EFE6] hover:border-[#C83E2B] hover:bg-[#C83E2B] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{item.optionGroups.length > 0 ? 'Escolher' : 'Adicionar'}</span>
                      </button>
                    </div>
                  </div>
                </AnimatedContent>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
