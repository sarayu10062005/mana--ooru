import { ArrowRight, CheckCircle2, Clock, MapPin, PackageCheck, PhoneCall, RotateCcw, ShoppingBag, Truck } from 'lucide-react';
import type { Language, Order, OrderStatus } from '../types';
import { UI } from '../i18n/translations';
import { formatCurrency, formatTimeShort, tLoc } from '../utils/helpers';

interface OrdersViewProps {
  language: Language;
  orders: Order[];
  onAdvanceOrder: (orderId: string) => void;
  onReorder: (order: Order) => void;
  onBrowseMarket: () => void;
}

const ORDER_STEPS: OrderStatus[] = ['placed', 'preparing', 'out_for_delivery', 'delivered'];

export function OrdersView({
  language,
  orders,
  onAdvanceOrder,
  onReorder,
  onBrowseMarket,
}: OrdersViewProps) {
  const t = UI[language];

  const stepMeta: Record<OrderStatus, { label: string; Icon: typeof Clock }> = {
    placed: { label: t.stagePlaced, Icon: ShoppingBag },
    preparing: { label: t.stagePreparing, Icon: PackageCheck },
    out_for_delivery: { label: t.stageOut, Icon: Truck },
    delivered: { label: t.stageDelivered, Icon: CheckCircle2 },
  };

  return (
    <div className="space-y-5 pb-8 animate-slide-up">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#1A1D1B] sm:text-3xl">
          {t.ordersTitle}
        </h1>
        <p className="mt-1 text-sm text-[#5C645E]">{t.ordersSubtitle}</p>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8D2C6] bg-white p-10 text-center">
          <div className="text-4xl">📦</div>
          <h2 className="mt-3 text-lg font-bold text-[#1A1D1B]">{t.noOrders}</h2>
          <p className="mt-1 text-sm text-[#5C645E]">{t.noOrdersHint}</p>
          <button
            type="button"
            onClick={onBrowseMarket}
            className="mt-4 rounded-2xl bg-[#146C43] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0F5132]"
          >
            {t.browseMarket}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const currentIdx = ORDER_STEPS.indexOf(order.status);
            const isDelivered = order.status === 'delivered';
            return (
              <article
                key={order.id}
                className="elder-card rounded-3xl border border-[#E8E4DC] bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2EFE8] pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-extrabold text-[#1A1D1B]">
                        {t.orderIdLabel} #{order.id}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          isDelivered
                            ? 'bg-[#E7F4ED] text-[#146C43]'
                            : 'bg-[#FFF2E6] text-[#D96B0A]'
                        }`}
                      >
                        {stepMeta[order.status].label}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#6A716C]">
                      {formatTimeShort(order.createdAt, language)} • {order.items.length} {t.itemsCount} • <strong className="text-[#1A1D1B]">{order.customerName}</strong>
                      {order.customerPhone && order.customerPhone !== '—' ? ` (${order.customerPhone})` : ''}
                      {order.customerEmail ? ` • ${order.customerEmail}` : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-extrabold text-[#1A1D1B]">
                      {formatCurrency(order.total)}
                    </div>
                    <div className="text-[11px] font-bold text-[#146C43]">
                      {t.deliveryFee}: {t.freeLabel}
                    </div>
                  </div>
                </div>

                {/* Progress Tracker */}
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {ORDER_STEPS.map((st, idx) => {
                    const done = idx <= currentIdx;
                    const Icon = stepMeta[st].Icon;
                    return (
                      <div key={st} className="flex flex-col items-center text-center">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition ${
                            done
                              ? isDelivered
                                ? 'border-[#146C43] bg-[#146C43] text-white'
                                : 'border-[#D96B0A] bg-[#D96B0A] text-white'
                              : 'border-[#E2DDD2] bg-[#F8F7F4] text-[#9BA29D]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span
                          className={`mt-1.5 text-[10px] leading-tight sm:text-xs ${
                            done ? 'font-bold text-[#1A1D1B]' : 'font-medium text-[#8A918C]'
                          }`}
                        >
                          {stepMeta[st].label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Items list */}
                <div className="mt-4 space-y-1.5 rounded-2xl bg-[#F8F7F4] p-3 text-xs">
                  {order.items.map((it) => (
                    <div key={`${order.id}-${it.productId}`} className="flex items-center justify-between gap-2">
                      <span className="font-medium text-[#1A1D1B]">
                        {it.emoji} {tLoc(it.name, language)} × {it.quantity}
                      </span>
                      <span className="font-bold text-[#5C645E]">
                        {formatCurrency(it.price * it.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Volunteer & Address */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#5C645E]">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#146C43]" />
                      <span>{order.deliveryAddress}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span>
                        <strong className="text-[#1A1D1B]">{t.volunteerAssigned}:</strong> {order.volunteerName}
                      </span>
                      {!isDelivered && (
                        <span className="rounded-md bg-[#FFF2E6] px-2 py-0.5 font-bold text-[#D96B0A]">
                          {t.etaLabel}: {order.etaMinutes} {t.min}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!isDelivered && (
                      <>
                        <a
                          href={`tel:${order.volunteerPhone}`}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#CBE6D6] bg-[#E7F4ED] px-3 py-1.5 font-bold text-[#146C43]"
                        >
                          <PhoneCall className="h-3.5 w-3.5" />
                          {t.callNow}
                        </a>
                        <button
                          type="button"
                          onClick={() => onAdvanceOrder(order.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#D96B0A] px-3 py-1.5 font-bold text-white hover:bg-[#BE5C06]"
                        >
                          {t.advanceStatusBtn}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                    {isDelivered && (
                      <button
                        type="button"
                        onClick={() => onReorder(order)}
                        className="inline-flex items-center gap-1 rounded-xl border border-[#E8E4DC] bg-white px-3 py-1.5 font-bold text-[#146C43] hover:bg-[#E7F4ED]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        {t.reorderBtn}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
