import React from 'react';
import { BUSINESS_INFO } from '../../config/business';
import { ABOUT_PRIMARY_IMAGE, ABOUT_SECONDARY_IMAGE } from '../../data/catalog';
import { AnimatedContent } from '../ui/AnimatedContent';
import { BlurText } from '../ui/BlurText';
import { TiltedCard } from '../ui/TiltedCard';

export const AboutSection: React.FC = () => {
  return (
    <section
      id="sobre"
      className="relative overflow-x-clip border-b border-[#1C1714]/15 bg-[#F4EFE6] text-[#1C1714] py-20 sm:py-24 lg:py-28 paper-grain"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Composição Fotográfica Editorial */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-6">
              <AnimatedContent
                direction="horizontal"
                reverse
                distance={32}
                className="sm:col-span-10"
              >
                <figure>
                  <TiltedCard
                    rotateAmplitude={8}
                    scaleOnHover={1.02}
                    surfaceClassName="overflow-hidden rounded-2xl border border-[#1C1714]/15 bg-[#DDD4C6]"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={ABOUT_PRIMARY_IMAGE}
                        alt="Mãos do pizzaiolo abrindo massa de fermentação natural em bancada enfarinhada diante do forno a lenha"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </TiltedCard>
                  <figcaption className="mt-2.5 text-xs text-[#5E544A]">
                    Abertura manual da massa descansada por 48 horas antes de ir à pedra quente.
                  </figcaption>
                </figure>
              </AnimatedContent>

              <AnimatedContent
                direction="vertical"
                distance={32}
                delay={0.08}
                className="sm:col-span-8 sm:col-start-5"
              >
                <figure>
                  <TiltedCard
                    rotateAmplitude={8}
                    scaleOnHover={1.02}
                    surfaceClassName="overflow-hidden rounded-2xl border border-[#1C1714]/15 bg-[#DDD4C6]"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={ABOUT_SECONDARY_IMAGE}
                        alt="Pizza artesanal finalizada com burrata fresca inteira, presunto de Parma e rúcula selvagem"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </TiltedCard>
                  <figcaption className="mt-2.5 text-xs text-[#5E544A]">
                    Finalização com insumos frescos preservando textura, aroma e leveza.
                  </figcaption>
                </figure>
              </AnimatedContent>
            </div>
          </div>

          {/* Narrativa Editorial */}
          <div className="lg:col-span-6">
            <AnimatedContent distance={18}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C83E2B]">
                Sobre a Forneria
              </p>
            </AnimatedContent>

            <BlurText
              as="h2"
              delay={65}
              direction="top"
              animateBy="words"
              text="Respeito ao tempo da massa e à brasa do forno"
              className="mt-2 font-display text-3xl sm:text-5xl font-semibold leading-[1.04] text-[#1C1714] text-balance"
            />

            <AnimatedContent distance={22} delay={0.08}>
              <p className="mt-6 text-base leading-relaxed text-[#5E544A]">
                A Tomato Pizzaria une a técnica da panificação lenta italiana ao prazer de compartilhar uma boa pizza em família. Nossa massa é hidratada com precisão e maturada a frio por dois dias inteiros, resultando em bordas alveoladas e digestão leve.
              </p>
            </AnimatedContent>

            <AnimatedContent distance={22} delay={0.14}>
              <p className="mt-4 text-base leading-relaxed text-[#5E544A]">
                Cada disco é aberto à mão na hora do pedido, coberto com molho de tomates pelados triturados no dia e assado em forno a lenha a 450°C por cerca de noventa segundos.
              </p>
            </AnimatedContent>

            <div className="mt-9 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-[#1C1714]/15 pt-8">
              {BUSINESS_INFO.pillars.map((pillar, idx) => (
                <AnimatedContent
                  key={pillar.id}
                  distance={20}
                  delay={0.16 + idx * 0.05}
                >
                  <div>
                    <span className="text-xs font-semibold text-[#C83E2B] tabular-nums">
                      {pillar.number}.
                    </span>
                    <h3 className="mt-1 font-display text-xl font-semibold text-[#1C1714]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#5E544A]">
                      {pillar.description}
                    </p>
                  </div>
                </AnimatedContent>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
