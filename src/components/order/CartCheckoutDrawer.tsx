import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BUSINESS_INFO } from '../../config/business';
import { useCart } from '../../context/CartContext';
import type { OrderModality, PaymentMethod } from '../../types/menu';
import {
  buildOrderSummaryText,
  buildWhatsAppOrderUrl,
  computeDeliveryFee,
  formatBRL,
} from '../../utils/cart';
import { AnimatedContent } from '../ui/AnimatedContent';

type DrawerStep = 'cart' | 'checkout' | 'confirm';

export const CartCheckoutDrawer: React.FC = () => {
  const {
    summary,
    isDrawerOpen,
    closeDrawer,
    updateLineQuantity,
    removeLine,
    clearCart,
  } = useCart();
  const prefersReduced = useReducedMotion();

  const [step, setStep] = useState<DrawerStep>('cart');
  const [modality, setModality] = useState<OrderModality>('Delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [complement, setComplement] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');
  const [changeFor, setChangeFor] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [orderCode, setOrderCode] = useState('TP-1042');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isDrawerOpen) return;
    if (summary.lines.length === 0 && step !== 'confirm') {
      setStep('cart');
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDrawerOpen, summary.lines.length, step, closeDrawer]);

  const deliveryFee = useMemo(
    () => computeDeliveryFee(summary.subtotal, modality),
    [summary.subtotal, modality]
  );

  const finalTotal = summary.subtotal + deliveryFee;

  const freeDeliveryRemaining = Math.max(
    0,
    BUSINESS_INFO.deliveryInfo.freeThreshold - summary.subtotal
  );

  const payload = useMemo(
    () => ({
      customerName,
      customerPhone,
      modality,
      address,
      complement,
      paymentMethod,
      changeFor,
      notes,
      deliveryFee,
    }),
    [
      customerName,
      customerPhone,
      modality,
      address,
      complement,
      paymentMethod,
      changeFor,
      notes,
      deliveryFee,
    ]
  );

  const receiptText = useMemo(
    () => buildOrderSummaryText(summary, payload, orderCode),
    [summary, payload, orderCode]
  );

  const whatsappHref = useMemo(
    () => buildWhatsAppOrderUrl(summary, payload, orderCode),
    [summary, payload, orderCode]
  );

  const handleConfirmDemoOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim()) {
      setFormError('Informe seu nome para identificar o pedido.');
      return;
    }
    if (!customerPhone.trim()) {
      setFormError('Informe seu telefone ou WhatsApp de contato.');
      return;
    }
    if (modality === 'Delivery' && !address.trim()) {
      setFormError('Informe o endereço completo para entrega.');
      return;
    }
    setFormError(null);
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setOrderCode(`TP-${randomNum}`);
    setStep('confirm');
  };

  const handleCopySummary = async () => {
    if (!receiptText) return;
    try {
      await navigator.clipboard.writeText(receiptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  const handleFinishAndReset = () => {
    clearCart();
    setStep('cart');
    closeDrawer();
  };

  const handleClose = () => {
    setFormError(null);
    if (step === 'confirm') {
      clearCart();
      setStep('cart');
    } else if (summary.lines.length === 0) {
      setStep('cart');
    }
    closeDrawer();
  };

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-heading"
            initial={prefersReduced ? false : { x: '100%' }}
            animate={{ x: 0 }}
            exit={prefersReduced ? undefined : { x: '100%' }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-white/15 bg-[#12100E] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="drawer-heading"
                  className="font-display text-2xl font-semibold text-[#F5EFE6]"
                >
                  {step === 'cart' && 'Seu Pedido'}
                  {step === 'checkout' && 'Entrega & Pagamento'}
                  {step === 'confirm' && `Pedido ${orderCode} Confirmado`}
                </h2>
                <p className="mt-0.5 text-xs text-[#B6ABA0]">
                  {step === 'cart' && 'Revise suas pizzas, bebidas e observações'}
                  {step === 'checkout' && 'Fluxo demonstrativo preparado para integração real'}
                  {step === 'confirm' && 'Simulação concluída com sucesso'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Fechar carrinho"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#1B1714] text-[#F5EFE6] hover:border-[#D99B38] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Vazio */}
            {summary.lines.length === 0 && step !== 'confirm' ? (
              <AnimatedContent
                immediate
                distance={20}
                duration={0.3}
                className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-white/10 bg-[#1B1714] text-[#D99B38]">
                  <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-4 font-display text-2xl font-semibold text-[#F5EFE6]">
                  Sua sacola está vazia
                </p>
                <p className="mt-2 max-w-xs text-sm text-[#B6ABA0]">
                  Explore as pizzas do forno a lenha, monte seu sabor ou escolha um combo especial.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    document.getElementById('cardapio')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-[#C83E2B] px-6 text-sm font-semibold text-[#F5EFE6] hover:bg-[#DC4B37] cursor-pointer"
                >
                  Explorar cardápio
                </button>
              </AnimatedContent>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
                  {step === 'cart' && (
                    <AnimatedContent key="step-cart" immediate distance={16} duration={0.25}>
                      {/* Barra discreta de frete grátis */}
                      <div className="mb-4 rounded-xl border border-white/10 bg-[#1B1714] p-3.5 text-xs">
                        {freeDeliveryRemaining > 0 ? (
                          <p className="text-[#B6ABA0]">
                            Faltam{' '}
                            <strong className="text-[#D99B38] tabular-nums">
                              {formatBRL(freeDeliveryRemaining)}
                            </strong>{' '}
                            para entrega grátis no delivery.
                          </p>
                        ) : (
                          <p className="font-medium text-[#D99B38]">
                            Entrega grátis desbloqueada para este pedido.
                          </p>
                        )}
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-[#D99B38] transition-all duration-300"
                            style={{
                              width: `${Math.min(
                                100,
                                (summary.subtotal / BUSINESS_INFO.deliveryInfo.freeThreshold) * 100
                              )}%`,
                            }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between pb-3 border-b border-white/10">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#B6ABA0] tabular-nums">
                          {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'itens'}
                        </span>
                        <button
                          type="button"
                          onClick={clearCart}
                          className="text-xs font-medium text-[#B6ABA0] hover:text-[#C83E2B] transition-colors cursor-pointer"
                        >
                          Limpar sacola
                        </button>
                      </div>

                      <div className="divide-y divide-white/10">
                        {summary.lines.map((line) => (
                          <div key={line.lineKey} className="flex items-start justify-between gap-3 py-4">
                            <div className="min-w-0 flex-1">
                              <p className="font-semibold text-sm text-[#F5EFE6]">
                                {line.name}
                              </p>
                              {line.selectedOptions.length > 0 && (
                                <p className="mt-1 text-xs leading-relaxed text-[#B6ABA0]">
                                  {line.selectedOptions.map((o) => o.label).join(' · ')}
                                </p>
                              )}
                              {line.itemNotes && (
                                <p className="mt-1 text-xs text-[#D99B38]">
                                  Obs: {line.itemNotes}
                                </p>
                              )}
                              <p className="mt-1.5 text-xs font-semibold text-[#D99B38] tabular-nums">
                                {formatBRL(line.unitPrice)} un. · {formatBRL(line.lineTotal)}
                              </p>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  updateLineQuantity(line.lineKey, line.quantity - 1)
                                }
                                aria-label={`Diminuir quantidade de ${line.name}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#1B1714] text-[#F5EFE6] hover:border-[#D99B38]/60 cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-6 text-center text-sm font-bold text-[#F5EFE6] tabular-nums">
                                {line.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateLineQuantity(line.lineKey, line.quantity + 1)
                                }
                                aria-label={`Aumentar quantidade de ${line.name}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#1B1714] text-[#F5EFE6] hover:border-[#D99B38]/60 cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => removeLine(line.lineKey)}
                                aria-label={`Remover ${line.name}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#B6ABA0] hover:text-[#C83E2B] cursor-pointer"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </AnimatedContent>
                  )}

                  {step === 'checkout' && (
                    <AnimatedContent key="step-checkout" immediate distance={16} duration={0.25}>
                      <form id="checkout-form" onSubmit={handleConfirmDemoOrder} className="space-y-4">
                        <button
                          type="button"
                          onClick={() => {
                            setFormError(null);
                            setStep('cart');
                          }}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D99B38] hover:underline cursor-pointer"
                        >
                          <ArrowLeft className="h-3.5 w-3.5" />
                          <span>Voltar aos itens</span>
                        </button>

                        <div>
                          <span className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]">
                            Modalidade do pedido
                          </span>
                          <div className="mt-2 grid grid-cols-2 gap-2.5">
                            {(['Delivery', 'Retirada'] as const).map((option) => (
                              <button
                                key={option}
                                type="button"
                                onClick={() => {
                                  setModality(option);
                                  setFormError(null);
                                }}
                                className={`h-11 rounded-lg border text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                                  modality === option
                                    ? 'border-[#C83E2B] bg-[#C83E2B] text-[#F5EFE6]'
                                    : 'border-white/15 bg-[#1B1714] text-[#B6ABA0] hover:text-[#F5EFE6]'
                                }`}
                              >
                                {option === 'Delivery'
                                  ? 'Delivery'
                                  : 'Retirada no balcão'}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-name"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]"
                          >
                            Nome completo *
                          </label>
                          <input
                            id="checkout-name"
                            type="text"
                            value={customerName}
                            onChange={(e) => {
                              setCustomerName(e.target.value);
                              setFormError(null);
                            }}
                            placeholder="Ex.: Mariana Costa"
                            className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3.5 text-sm text-[#F5EFE6] placeholder:text-[#B6ABA0]/60 focus:border-[#D99B38] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="checkout-phone"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]"
                          >
                            Telefone / WhatsApp *
                          </label>
                          <input
                            id="checkout-phone"
                            type="tel"
                            value={customerPhone}
                            onChange={(e) => {
                              setCustomerPhone(e.target.value);
                              setFormError(null);
                            }}
                            placeholder="(11) 99999-9999"
                            className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3.5 text-sm text-[#F5EFE6] placeholder:text-[#B6ABA0]/60 focus:border-[#D99B38] focus:outline-none"
                          />
                        </div>

                        {modality === 'Delivery' ? (
                          <>
                            <div>
                              <label
                                htmlFor="checkout-address"
                                className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]"
                              >
                                Endereço de entrega *
                              </label>
                              <input
                                id="checkout-address"
                                type="text"
                                value={address}
                                onChange={(e) => {
                                  setAddress(e.target.value);
                                  setFormError(null);
                                }}
                                placeholder="Rua, número e bairro"
                                className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3.5 text-sm text-[#F5EFE6] placeholder:text-[#B6ABA0]/60 focus:border-[#D99B38] focus:outline-none"
                              />
                            </div>

                            <div>
                              <label
                                htmlFor="checkout-complement"
                                className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]"
                              >
                                Complemento / Referência (opcional)
                              </label>
                              <input
                                id="checkout-complement"
                                type="text"
                                value={complement}
                                onChange={(e) => setComplement(e.target.value)}
                                placeholder="Ex.: Apto 42, bloco B"
                                className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3.5 text-sm text-[#F5EFE6] placeholder:text-[#B6ABA0]/60 focus:border-[#D99B38] focus:outline-none"
                              />
                            </div>
                          </>
                        ) : (
                          <div className="rounded-lg border border-white/10 bg-[#1B1714] p-3.5 text-xs text-[#B6ABA0]">
                            <p className="font-semibold text-[#F5EFE6]">Retirada no balcão (sem taxa)</p>
                            <p className="mt-1">{BUSINESS_INFO.address}</p>
                            <p className="mt-1 text-[#D99B38] tabular-nums">
                              Tempo estimado: {BUSINESS_INFO.deliveryInfo.pickupEstimatedMinutes}
                            </p>
                          </div>
                        )}

                        <div>
                          <span className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]">
                            Forma de pagamento (simulação)
                          </span>
                          <div className="mt-2 grid grid-cols-3 gap-2">
                            {(['PIX', 'Cartão na entrega', 'Dinheiro'] as const).map((method) => (
                              <button
                                key={method}
                                type="button"
                                onClick={() => setPaymentMethod(method)}
                                className={`min-h-[44px] rounded-lg border px-2 text-xs font-semibold transition-colors cursor-pointer ${
                                  paymentMethod === method
                                    ? 'border-[#D99B38] bg-[#D99B38]/15 text-[#F5EFE6]'
                                    : 'border-white/15 bg-[#1B1714] text-[#B6ABA0]'
                                }`}
                              >
                                {method}
                              </button>
                            ))}
                          </div>
                        </div>

                        {paymentMethod === 'Dinheiro' && (
                          <div>
                            <label
                              htmlFor="checkout-change"
                              className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]"
                            >
                              Troco para quanto? (opcional)
                            </label>
                            <input
                              id="checkout-change"
                              type="text"
                              value={changeFor}
                              onChange={(e) => setChangeFor(e.target.value)}
                              placeholder="Ex.: R$ 150,00"
                              className="mt-1.5 h-11 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3.5 text-sm text-[#F5EFE6] placeholder:text-[#B6ABA0]/60 focus:border-[#D99B38] focus:outline-none"
                            />
                          </div>
                        )}

                        <div>
                          <label
                            htmlFor="checkout-notes"
                            className="block text-xs font-semibold uppercase tracking-wider text-[#F5EFE6]"
                          >
                            Observações gerais (opcional)
                          </label>
                          <textarea
                            id="checkout-notes"
                            rows={2}
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Ex.: interfone não toca, ligar ao chegar"
                            className="mt-1.5 w-full rounded-lg border border-white/15 bg-[#1B1714] px-3.5 py-2.5 text-sm text-[#F5EFE6] placeholder:text-[#B6ABA0]/60 focus:border-[#D99B38] focus:outline-none"
                          />
                        </div>

                        {formError && (
                          <p
                            role="alert"
                            className="rounded-lg border border-[#C83E2B]/60 bg-[#C83E2B]/15 px-3.5 py-2.5 text-xs font-medium text-[#F5EFE6]"
                          >
                            {formError}
                          </p>
                        )}
                      </form>
                    </AnimatedContent>
                  )}

                  {step === 'confirm' && (
                    <AnimatedContent key="step-confirm" immediate distance={16} duration={0.25} className="space-y-4">
                      <div className="rounded-xl border border-[#D99B38]/35 bg-[#1B1714] p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold text-[#D99B38]">
                          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>Pedido {orderCode} — Simulação demonstrativa registrada</span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#B6ABA0]">
                          Este fluxo demonstra a experiência completa de checkout e já formata o resumo pronto para integração com WhatsApp ou sistema próprio de pedidos.
                        </p>
                        <pre className="mt-3 whitespace-pre-wrap rounded-lg border border-white/10 bg-[#12100E] p-3.5 font-sans text-xs leading-relaxed text-[#F5EFE6]/90">
                          {receiptText}
                        </pre>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={handleCopySummary}
                          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#1B1714] px-4 text-xs font-semibold text-[#F5EFE6] hover:border-[#D99B38] transition-colors cursor-pointer"
                        >
                          {copied ? (
                            <>
                              <Check className="h-4 w-4 text-[#D99B38]" aria-hidden="true" />
                              <span>Resumo copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4 text-[#D99B38]" aria-hidden="true" />
                              <span>Copiar resumo</span>
                            </>
                          )}
                        </button>

                        {whatsappHref && (
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#D99B38]/40 bg-[#D99B38]/10 px-4 text-xs font-semibold text-[#D99B38] hover:bg-[#D99B38]/20 transition-colors"
                          >
                            <MessageCircle className="h-4 w-4" aria-hidden="true" />
                            <span>Simular envio WhatsApp</span>
                          </a>
                        )}
                      </div>
                    </AnimatedContent>
                  )}
                </div>

                {/* Rodapé de Totais */}
                <div className="border-t border-white/10 bg-[#1B1714] px-5 py-4 sm:px-6">
                  <div className="flex items-center justify-between text-xs text-[#B6ABA0]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">{formatBRL(summary.subtotal)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs text-[#B6ABA0]">
                    <span>
                      {modality === 'Retirada' ? 'Retirada no balcão' : 'Taxa de entrega'}
                    </span>
                    <span className="tabular-nums">
                      {deliveryFee === 0 ? 'Grátis' : formatBRL(deliveryFee)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-lg font-bold text-[#F5EFE6]">
                    <span>Total</span>
                    <span className="text-[#D99B38] tabular-nums">
                      {formatBRL(finalTotal)}
                    </span>
                  </div>

                  {step === 'cart' && (
                    <button
                      type="button"
                      onClick={() => setStep('checkout')}
                      className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#C83E2B] px-5 text-sm font-semibold text-[#F5EFE6] hover:bg-[#DC4B37] active:scale-[0.99] transition-all cursor-pointer"
                    >
                      Continuar para entrega e pagamento
                    </button>
                  )}

                  {step === 'checkout' && (
                    <button
                      type="submit"
                      form="checkout-form"
                      className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#C83E2B] px-5 text-sm font-semibold text-[#F5EFE6] hover:bg-[#DC4B37] active:scale-[0.99] transition-all cursor-pointer"
                    >
                      Confirmar pedido demonstrativo
                    </button>
                  )}

                  {step === 'confirm' && (
                    <button
                      type="button"
                      onClick={handleFinishAndReset}
                      className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#D99B38] px-5 text-sm font-semibold text-[#12100E] hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Concluir e iniciar novo pedido
                    </button>
                  )}
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
