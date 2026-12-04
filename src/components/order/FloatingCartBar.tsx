import React from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useCart } from '../../context/CartContext';
import { formatBRL } from '../../utils/cart';

export const FloatingCartBar: React.FC = () => {
  const { summary, isDrawerOpen, openDrawer, toastMessage } = useCart();
  const prefersReduced = useReducedMotion();

  return (
    <>
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            role="status"
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 z-40 flex items-center gap-2.5 rounded-xl border border-[#D99B38]/40 bg-[#1B1714]/95 px-4 py-3 text-xs sm:text-sm font-semibold text-[#F5EFE6] shadow-xl backdrop-blur-md"
          >
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D99B38] text-[#12100E]">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="truncate">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {summary.itemCount > 0 && !isDrawerOpen && (
          <motion.button
            type="button"
            onClick={openDrawer}
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: 18 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Abrir sacola de pedido"
            className="fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-30 inline-flex h-11 sm:h-12 items-center gap-2.5 rounded-xl bg-[#C83E2B] px-4 sm:px-5 text-xs sm:text-sm font-semibold text-[#F5EFE6] shadow-2xl shadow-black/60 hover:bg-[#DC4B37] active:scale-[0.98] transition-all cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              Sacola ({summary.itemCount})
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-bold tabular-nums">
              {formatBRL(summary.total)}
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};
