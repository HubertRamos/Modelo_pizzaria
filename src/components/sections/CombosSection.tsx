import React from 'react';
import { ArrowRight } from 'lucide-react';
import { COMBO_HERO_IMAGE, COMBO_OFFERS } from '../../data/catalog';
import { useCart } from '../../context/CartContext';
import { formatBRL } from '../../utils/cart';
import { AnimatedContent } from '../ui/AnimatedContent';
import { BlurText } from '../ui/BlurText';
import { SpotlightCard } from '../ui/ReactBitsPrimitives';

export const CombosSection: React.FC = () => {
  const { openComboModal } = useCart();

  return (
    <section
      id="combos"
      className="relative overflow-x-clip border-b border-white/10 bg-[#12100E] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Coluna Editorial + Fotografia de Mesa */}
          <div className="lg:col-span-5">
            <AnimatedContent distance={18}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D99B38]">
                Combos &amp; Ofertas
              </p>
            </AnimatedContent>

            <BlurText
              as="h2"
              delay={65}
              direction="top"
              animateBy="words"
              text="Combinações prontas para dividir"
              className="mt-2 font-display text-3xl sm:text-5xl font-semibold leading-[1.04] text-[#F5EFE6] text-balance"
            />

            <AnimatedContent distance={22} delay={0.08}>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#B6ABA0]">
                Monte combos com os sabores de pizza e bebidas que preferir. Valores pensados para jantares a dois, encontros entre amigos ou noite em família.
              </p>
            </AnimatedContent>

            <AnimatedContent distance={26} delay={0.14}>
              <div className="mt-7 overflow-hidden rounded-2xl border border-white/10 bg-[#1B1714]">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={COMBO_HERO_IMAGE}
                    alt="Mesa posta na Tomato Pizzaria com duas pizzas artesanais em tábuas de madeira, bebidas geladas e tiramisù"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="border-t border-white/10 px-5 py-4 text-xs text-[#B6ABA0]">
                  Escolha os sabores de cada combo antes de enviar ao seu pedido.
                </div>
              </div>
            </AnimatedContent>
          </div>

          {/* Lista de Combos Interativos */}
          <div className="lg:col-span-7 space-y-4">
            {COMBO_OFFERS.map((combo, idx) => {
              const savings = combo.compareAtPrice - combo.price;
              return (
                <AnimatedContent
                  key={combo.id}
                  distance={24}
                  delay={Math.min(idx * 0.06, 0.2)}
                >
                  <SpotlightCard className="rounded-xl border border-white/10 bg-[#1B1714] p-5 sm:p-6 transition-colors hover:border-[#D99B38]/45">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#B6ABA0]">
                          <span className="font-medium text-[#D99B38]">{combo.kicker}</span>
                          {savings > 0 && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">
                                Economia de {formatBRL(savings)}
                              </span>
                            </>
                          )}
                        </div>

                        <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F5EFE6]">
                          {combo.name}
                        </h3>

                        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#B6ABA0]">
                          {combo.description}
                        </p>

                        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#F5EFE6]/85">
                          {combo.includes.map((inc) => (
                            <li key={inc}>· {inc}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 border-t sm:border-t-0 border-white/10 pt-4 sm:pt-0 shrink-0">
                        <div className="sm:text-right">
                          <span className="block text-xs text-[#B6ABA0] line-through tabular-nums">
                            {formatBRL(combo.compareAtPrice)}
                          </span>
                          <span className="font-display text-2xl sm:text-3xl font-semibold text-[#D99B38] tabular-nums">
                            {formatBRL(combo.price)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => openComboModal(combo)}
                          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#C83E2B] px-4 text-xs sm:text-sm font-semibold text-[#F5EFE6] hover:bg-[#DC4B37] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                        >
                          <span>Montar combo</span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                </AnimatedContent>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
