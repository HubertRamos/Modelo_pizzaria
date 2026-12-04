import React, { useEffect, useState } from 'react';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BUSINESS_INFO } from '../../config/business';
import { useCart } from '../../context/CartContext';
import type { CategoryId } from '../../types/menu';
import { BrandLogo } from '../ui/BrandLogo';

const NAV_LINKS = [
  { id: 'cardapio', label: 'Cardápio', href: '#cardapio' },
  { id: 'personalizar', label: 'Personalizar', href: '#personalizar' },
  { id: 'combos', label: 'Combos', href: '#combos' },
  { id: 'sobre', label: 'Sobre', href: '#sobre' },
  { id: 'localizacao', label: 'Localização', href: '#localizacao' },
] as const;

export const Header: React.FC = () => {
  const { summary, openDrawer, setActiveCategory } = useCart();
  const prefersReduced = useReducedMotion();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<string>('cardapio');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      Boolean
    ) as HTMLElement[];
    if (sections.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navigateTo = (href: string, category?: CategoryId) => {
    if (category) setActiveCategory(category);
    setMobileOpen(false);
    const el = document.querySelector(href);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 w-full max-w-full overflow-x-clip transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'border-b border-white/10 bg-[#12100E]/92 backdrop-blur-md'
          : 'border-b border-transparent bg-[#12100E]/75 backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-2 sm:gap-4 md:gap-8 px-3 sm:px-6 lg:px-10">
        {/* Zona 1: Marca (1 linha, sem subtítulo) */}
        <a
          href="#inicio"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('#inicio');
          }}
          className="min-w-0 whitespace-nowrap shrink"
          aria-label="Tomato Pizzaria — Voltar ao início"
        >
          <BrandLogo size="sm" />
        </a>

        {/* Zona 2: Links de navegação com indicador PillNav deslizante (desktop) */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeNav === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  setActiveNav(link.id);
                  navigateTo(link.href);
                }}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-[#F5EFE6]'
                    : 'text-[#B6ABA0] hover:text-[#F5EFE6]'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="header-active-underline"
                    transition={
                      prefersReduced
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 34 }
                    }
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#C83E2B]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zona 3: Ação principal (Sacola / Pedido) + Trigger Mobile */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Abrir sacola com ${summary.itemCount} itens`}
            className="inline-flex h-10 items-center gap-1.5 sm:gap-2 rounded-lg bg-[#C83E2B] px-3 sm:px-4 text-xs sm:text-sm font-semibold text-[#F5EFE6] hover:bg-[#DC4B37] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Pedido</span>
            {summary.itemCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded bg-[#12100E]/30 px-1.5 text-xs font-bold tabular-nums">
                {summary.itemCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-staggered-menu"
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            className="md:hidden inline-flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#1B1714] text-[#F5EFE6] hover:border-[#D99B38]/50 transition-colors shrink-0 cursor-pointer"
          >
            <span
              aria-hidden="true"
              className={`h-0.5 w-4.5 rounded-full bg-current transition-transform duration-200 ${
                mobileOpen ? 'translate-y-[4px] rotate-45' : ''
              }`}
            />
            <span
              aria-hidden="true"
              className={`h-0.5 w-4.5 rounded-full bg-current transition-transform duration-200 ${
                mobileOpen ? '-translate-y-[4px] -rotate-45' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Menu Mobile com entrada escalonada (Staggered Menu inspirado no React Bits) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-staggered-menu"
            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden overflow-hidden border-t border-white/10 bg-[#12100E]"
          >
            <div className="mx-auto max-w-7xl px-4 py-5 space-y-5">
              <div className="flex flex-col divide-y divide-white/10">
                {NAV_LINKS.map((link, idx) => (
                  <motion.a
                    key={link.id}
                    href={link.href}
                    initial={prefersReduced ? false : { opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{
                      duration: 0.22,
                      delay: prefersReduced ? 0 : idx * 0.04,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo(link.href);
                    }}
                    className="flex min-h-[48px] items-center justify-between py-2.5 font-display text-2xl font-medium text-[#F5EFE6] hover:text-[#D99B38] transition-colors"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight className="h-4 w-4 text-[#B6ABA0]" aria-hidden="true" />
                  </motion.a>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => navigateTo('#cardapio', 'tradicionais')}
                  className="min-h-[44px] rounded-lg border border-white/10 bg-[#1B1714] px-3 text-xs font-semibold text-[#F5EFE6] cursor-pointer"
                >
                  Pizzas Tradicionais
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('#cardapio', 'doces')}
                  className="min-h-[44px] rounded-lg border border-white/10 bg-[#1B1714] px-3 text-xs font-semibold text-[#F5EFE6] cursor-pointer"
                >
                  Pizzas Doces
                </button>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#B6ABA0]">
                <span>{BUSINESS_INFO.hoursSummary}</span>
                <span className="tabular-nums">{BUSINESS_INFO.phoneDisplay}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
