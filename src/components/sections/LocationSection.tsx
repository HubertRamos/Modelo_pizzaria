import React from 'react';
import { Clock, MapPin, Navigation, Phone, Truck } from 'lucide-react';
import { BUSINESS_INFO } from '../../config/business';
import { formatBRL } from '../../utils/cart';
import { AnimatedContent } from '../ui/AnimatedContent';
import { BlurText } from '../ui/BlurText';

export const LocationSection: React.FC = () => {
  return (
    <section
      id="localizacao"
      className="relative overflow-x-clip border-b border-white/10 bg-[#12100E] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <AnimatedContent distance={18}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#D99B38]">
                Localização &amp; Atendimento · {BUSINESS_INFO.demoBadge}
              </p>
            </AnimatedContent>
            <BlurText
              as="h2"
              delay={65}
              direction="top"
              animateBy="words"
              text="Visite o salão ou peça para entregar quentinha"
              className="mt-2 font-display text-3xl sm:text-5xl font-semibold leading-[1.04] text-[#F5EFE6] text-balance"
            />
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <AnimatedContent
            direction="horizontal"
            reverse
            distance={28}
            className="lg:col-span-5 flex"
          >
            <div className="flex w-full flex-col justify-between gap-7 rounded-2xl border border-white/10 bg-[#1B1714] p-6 sm:p-8">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
                    Endereço (fictício demonstrativo)
                  </p>
                  <div className="mt-2 flex items-start gap-2.5 text-[#F5EFE6]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C83E2B]" aria-hidden="true" />
                    <div>
                      <p className="text-sm sm:text-base font-medium">
                        {BUSINESS_INFO.streetLine}
                      </p>
                      <p className="text-xs sm:text-sm text-[#B6ABA0]">
                        {BUSINESS_INFO.cityLine}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
                    Horários de funcionamento
                  </p>
                  <dl className="mt-2.5 space-y-1.5 text-xs sm:text-sm">
                    {BUSINESS_INFO.hoursSchedule.map((row) => (
                      <div key={row.days} className="flex items-center justify-between gap-4">
                        <dt className="flex items-center gap-2 text-[#B6ABA0]">
                          <Clock className="h-3.5 w-3.5 text-[#D99B38]" aria-hidden="true" />
                          <span>{row.days}</span>
                        </dt>
                        <dd className="font-medium text-[#F5EFE6] tabular-nums">{row.hours}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
                    Telefone &amp; Pedidos
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-base font-semibold text-[#F5EFE6] tabular-nums">
                    <Phone className="h-4 w-4 text-[#C83E2B]" aria-hidden="true" />
                    <span>{BUSINESS_INFO.phoneDisplay} (demonstrativo)</span>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
                    Entrega &amp; Retirada
                  </p>
                  <div className="mt-2 flex items-start gap-2.5 text-xs sm:text-sm text-[#B6ABA0]">
                    <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#D99B38]" aria-hidden="true" />
                    <div className="space-y-1">
                      <p className="text-[#F5EFE6] font-medium tabular-nums">
                        Delivery: {formatBRL(BUSINESS_INFO.deliveryInfo.fee)} · Grátis a partir de{' '}
                        {formatBRL(BUSINESS_INFO.deliveryInfo.freeThreshold)}
                      </p>
                      <p className="tabular-nums">
                        Prazo estimado: {BUSINESS_INFO.deliveryInfo.estimatedMinutes} (entrega) ·{' '}
                        {BUSINESS_INFO.deliveryInfo.pickupEstimatedMinutes} (retirada no balcão)
                      </p>
                      <p className="text-xs text-[#B6ABA0]/80">
                        {BUSINESS_INFO.deliveryInfo.radiusNote}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <a
                  href={BUSINESS_INFO.mapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#C83E2B] px-4 text-xs sm:text-sm font-semibold text-[#F5EFE6] hover:bg-[#DC4B37] transition-colors whitespace-nowrap"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  <span>Abrir no Google Maps</span>
                </a>

                <a
                  href={BUSINESS_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#12100E] px-4 text-xs sm:text-sm font-semibold text-[#F5EFE6] hover:border-[#D99B38]/60 transition-colors whitespace-nowrap"
                >
                  <Phone className="h-4 w-4 text-[#D99B38]" aria-hidden="true" />
                  <span>Falar pelo WhatsApp</span>
                </a>
              </div>
            </div>
          </AnimatedContent>

          <AnimatedContent
            direction="horizontal"
            distance={28}
            delay={0.08}
            className="lg:col-span-7 flex"
          >
            <div className="min-h-[340px] lg:min-h-[480px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#1B1714]">
              <iframe
                title="Mapa ilustrativo da localização da Tomato Pizzaria (conteúdo demonstrativo)"
                src={BUSINESS_INFO.mapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full min-h-[340px] w-full border-0"
              />
            </div>
          </AnimatedContent>
        </div>
      </div>
    </section>
  );
};
