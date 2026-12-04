import React from 'react';
import { ArrowDownRight, Flame } from 'lucide-react';
import { BUSINESS_INFO } from '../../config/business';
import { DRIFT_WALL_IMAGES } from '../../data/catalog';
import { AnimatedContent } from '../ui/AnimatedContent';
import { BlurText } from '../ui/BlurText';
import { DriftWall } from '../ui/DriftWall';
import { Magnet } from '../ui/Magnet';
import { ScrollVelocity } from '../ui/ReactBitsPrimitives';

export const HeroSection: React.FC = () => {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      <section
        id="inicio"
        className="relative flex min-h-[calc(100svh-3.5rem)] lg:min-h-[820px] items-center overflow-hidden bg-[#12100E] pt-24 sm:pt-28 pb-16 sm:pb-20"
      >
        {/* Fundo Interativo React Bits: DriftWall */}
        <div className="absolute inset-0 z-0">
          <DriftWall
            items={DRIFT_WALL_IMAGES}
            columns={6}
            tileWidth={230}
            tileHeight={154}
            gap={18}
            radius={14}
            tilt={20}
            turn={-14}
            roll={-8}
            perspective={1200}
            depth={110}
            speed={36}
            direction="up"
            variance={0.45}
            parallax={0.55}
            lift={54}
            fade={0.72}
            dim={0.58}
            overlayColor="#12100E"
          />
        </div>

        {/* Scrim Cinematográfico para Legibilidade >= 4.5:1 preservando as bordas do DriftWall */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_68%_62%_at_50%_48%,rgba(18,16,14,0.92)_0%,rgba(18,16,14,0.72)_58%,rgba(18,16,14,0.38)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-[#12100E] to-transparent"
        />

        {/* Conteúdo Editorial Central (pointer-events-none no wrapper para permitir hover no DriftWall ao redor) */}
        <div className="pointer-events-none relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-3xl text-center">
            <AnimatedContent immediate distance={18} duration={0.5}>
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-medium text-[#D99B38]">
                <span className="inline-flex items-center gap-1.5">
                  <Flame className="h-3.5 w-3.5 text-[#C83E2B]" aria-hidden="true" />
                  <span>{BUSINESS_INFO.tagline}</span>
                </span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="text-[#F5EFE6]/85">Forno a lenha 450°C</span>
                <span aria-hidden="true" className="text-white/25">
                  ·
                </span>
                <span className="text-[#B6ABA0]">{BUSINESS_INFO.hoursSummary}</span>
              </div>
            </AnimatedContent>

            <BlurText
              as="h1"
              immediate
              delay={65}
              direction="top"
              animateBy="words"
              segments={[
                { text: 'Massa viva, fogo alto e o' },
                { text: 'sabor do tempo certo.', className: 'italic text-[#D99B38]' },
              ]}
              className="mt-5 font-display text-[clamp(2.5rem,6vw,4.9rem)] font-semibold leading-[0.98] tracking-tight text-[#F5EFE6] text-balance"
            />

            <AnimatedContent immediate distance={22} delay={0.14} duration={0.55}>
              <p className="mx-auto mt-5 max-w-2xl text-sm sm:text-lg leading-relaxed text-[#DDD4C6]">
                Fermentação natural por 48 horas, molho de tomates pelados e coberturas frescas preparadas na hora. Escolha seus sabores inteiros ou meio a meio direto para sua mesa.
              </p>
            </AnimatedContent>

            <AnimatedContent immediate distance={24} delay={0.22} duration={0.55}>
              <div className="pointer-events-auto mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Magnet padding={55} magnetStrength={4}>
                  <button
                    type="button"
                    onClick={() => scrollTo('cardapio')}
                    className="inline-flex h-12 min-w-[210px] items-center justify-center gap-2.5 rounded-lg bg-[#C83E2B] px-7 text-sm font-semibold text-[#F5EFE6] hover:bg-[#DC4B37] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                  >
                    <span>Explorar cardápio</span>
                    <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </Magnet>

                <button
                  type="button"
                  onClick={() => scrollTo('personalizar')}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/20 bg-[#1B1714]/90 px-6 text-sm font-semibold text-[#F5EFE6] backdrop-blur-sm hover:border-[#D99B38]/70 hover:text-[#D99B38] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>Montar sua pizza</span>
                </button>
              </div>
            </AnimatedContent>

            {/* Métricas artesanais limpas na base do Hero */}
            <AnimatedContent immediate distance={24} delay={0.3} duration={0.6}>
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-white/15 pt-6 text-center sm:text-left">
                <div>
                  <p className="text-xs text-[#B6ABA0]">Maturação da massa</p>
                  <p className="mt-0.5 text-sm sm:text-base font-semibold text-[#F5EFE6] tabular-nums">
                    48 horas a frio · Farinha 00
                  </p>
                </div>
                <div className="sm:text-center">
                  <p className="text-xs text-[#B6ABA0]">Tamanhos &amp; Sabores</p>
                  <p className="mt-0.5 text-sm sm:text-base font-semibold text-[#F5EFE6]">
                    Broto à Família · Até 2 sabores
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-xs text-[#B6ABA0]">Entrega ou Retirada</p>
                  <p className="mt-0.5 text-sm sm:text-base font-semibold text-[#D99B38] tabular-nums">
                    {BUSINESS_INFO.deliveryInfo.estimatedMinutes} (demonstrativo)
                  </p>
                </div>
              </div>
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* Faixa editorial com ScrollVelocity do React Bits */}
      <div className="border-y border-white/10 bg-[#1B1714] py-3.5 text-xs sm:text-sm font-medium tracking-wide text-[#B6ABA0]">
        <ScrollVelocity
          velocity={32}
          texts={[
            'Fermentação Natural 48h  ·  Forno a Lenha 450°C  ·  Molho San Marzano  ·  Fior di Latte Artesanal  ·  Pizzas Meio a Meio  · ',
          ]}
        />
      </div>
    </>
  );
};
