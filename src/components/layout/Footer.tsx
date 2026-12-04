import React from 'react';
import { BUSINESS_INFO } from '../../config/business';
import { BrandLogo } from '../ui/BrandLogo';

export const Footer: React.FC = () => {
  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const el = document.querySelector(href);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0D0B09] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <BrandLogo size="md" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#B6ABA0]">
              {BUSINESS_INFO.segment}. Fermentação natural de 48 horas e ingredientes selecionados todos os dias.
            </p>
            <p className="mt-3 text-xs text-[#D99B38]">
              Projeto modelo demonstrativo · Dados comerciais fictícios para apresentação.
            </p>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
              Navegação
            </p>
            <nav aria-label="Links do rodapé" className="mt-3.5 flex flex-col gap-2.5 text-sm text-[#B6ABA0]">
              <a href="#inicio" onClick={(e) => scrollTo(e, '#inicio')} className="hover:text-[#F5EFE6] transition-colors">
                Início
              </a>
              <a href="#cardapio" onClick={(e) => scrollTo(e, '#cardapio')} className="hover:text-[#F5EFE6] transition-colors">
                Cardápio
              </a>
              <a href="#personalizar" onClick={(e) => scrollTo(e, '#personalizar')} className="hover:text-[#F5EFE6] transition-colors">
                Personalizar pizza
              </a>
              <a href="#combos" onClick={(e) => scrollTo(e, '#combos')} className="hover:text-[#F5EFE6] transition-colors">
                Combos
              </a>
              <a href="#sobre" onClick={(e) => scrollTo(e, '#sobre')} className="hover:text-[#F5EFE6] transition-colors">
                Sobre
              </a>
              <a href="#localizacao" onClick={(e) => scrollTo(e, '#localizacao')} className="hover:text-[#F5EFE6] transition-colors">
                Localização
              </a>
            </nav>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
              Horários
            </p>
            <ul className="mt-3.5 space-y-2 text-sm text-[#B6ABA0]">
              {BUSINESS_INFO.hoursSchedule.map((row) => (
                <li key={row.days} className="flex justify-between gap-3">
                  <span>{row.days}</span>
                  <span className="text-[#F5EFE6] tabular-nums">{row.hours}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#D99B38]">
              Contato &amp; Redes
            </p>
            <div className="mt-3.5 flex flex-col gap-2.5 text-sm text-[#B6ABA0]">
              <p>{BUSINESS_INFO.streetLine} · {BUSINESS_INFO.cityLine}</p>
              <a
                href={BUSINESS_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#F5EFE6] hover:text-[#D99B38] transition-colors tabular-nums"
              >
                Telefone / WhatsApp: {BUSINESS_INFO.phoneDisplay}
              </a>
              <a
                href={BUSINESS_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F5EFE6] transition-colors"
              >
                Instagram: {BUSINESS_INFO.instagramHandle}
              </a>
              <a
                href={BUSINESS_INFO.mapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#F5EFE6] transition-colors"
              >
                Abrir localização no Google Maps
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#B6ABA0]">
          <p>&copy; {new Date().getFullYear()} {BUSINESS_INFO.name}. Modelo demonstrativo para pizzarias.</p>
          <p>{BUSINESS_INFO.city}</p>
        </div>
      </div>
    </footer>
  );
};
