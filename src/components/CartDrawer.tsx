import { useEffect, useState } from 'react';
import { Banknote, HandHeart, Mail, Minus, Phone, Plus, ShoppingBasket, Smartphone, Trash2, UserCheck, X } from 'lucide-react';
import type { CartItem, Language, PaymentMethod, Product } from '../types';
import { UI } from '../i18n/translations';
import { AUTH_UI } from '../i18n/authStrings';
import { formatCurrency, tLoc } from '../utils/helpers';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  cart: CartItem[];
  products: Product[];
  defaultName: string;
  defaultPhone: string;
  defaultEmail?: string;
  defaultAddress: string;
  onUpdateCart: (productId: string, delta: number) => void;
  onPlaceOrder: (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }) => void;
  onBrowseMarket: () => void;
}

export function CartDrawer({
  open,
  onClose,
  language,
  cart,
  products,
  defaultName,
  defaultPhone,
  defaultEmail = '',
  defaultAddress,
  onUpdateCart,
  onPlaceOrder,
  onBrowseMarket,
}: CartDrawerProps) {
  const t = UI[language];
  const au = AUTH_UI[language];
  const [name, setName] = useState(defaultName);
  const [phone, setPhone] = useState(defaultPhone);
  const [email, setEmail] = useState(defaultEmail);
  const [address, setAddress] = useState(defaultAddress);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [notes, setNotes] = useState('');

  // Keep checkout auto-filled with latest registered user & selected village
  useEffect(() => {
    if (!open) return;
    setName(defaultName);
    setPhone(defaultPhone);
    setEmail(defaultEmail);
    setAddress(defaultAddress);
  }, [open, defaultName, defaultPhone, defaultEmail, defaultAddress]);

  if (!open) return null;

  const lines = cart
    .map((item) => ({
      item,
      product: products.find((p) => p.id === item.productId),
    }))
    .filter((entry): entry is { item: CartItem; product: Product } => Boolean(entry.product));

  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.item.quantity, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lines.length === 0) return;
    onPlaceOrder({
      customerName: name.trim() || 'Village Resident',
      customerPhone: phone.trim() || '—',
      customerEmail: email.trim(),
      deliveryAddress: address.trim() || defaultAddress,
      paymentMethod,
      notes: notes.trim(),
    });
    setNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1A1D1B]/45 backdrop-blur-xs animate-fade-in" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col bg-[#F8F7F4] shadow-2xl animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E8E4DC] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF2E6] text-[#D96B0A]">
              <ShoppingBasket className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-[#1A1D1B]">{t.cartTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F1EC] text-[#5C645E] hover:bg-[#E8E4DC]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-[#F3F1EC] text-3xl">
              🧺
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#1A1D1B]">{t.cartEmpty}</h3>
            <p className="mt-1 text-sm text-[#5C645E]">{t.cartEmptyHint}</p>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBrowseMarket();
              }}
              className="mt-5 rounded-2xl bg-[#146C43] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#0F5132]"
            >
              {t.browseMarket}
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 space-y-4 overflow-y-auto p-4">
              {/* Items */}
              <div className="space-y-2.5 rounded-2xl border border-[#E8E4DC] bg-white p-3.5">
                {lines.map(({ item, product }) => (
                  <div
                    key={product.id}
                    className="flex items-center justify-between gap-3 border-b border-[#F3F1EC] pb-2.5 last:border-none last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl ${product.bgTint}`}>
                        {product.emoji}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-[#1A1D1B]">
                          {tLoc(product.name, language)}
                        </div>
                        <div className="text-xs text-[#5C645E]">
                          {formatCurrency(product.price)} × {item.quantity}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1 rounded-xl bg-[#F3F1EC] p-1">
                      <button
                        type="button"
                        onClick={() => onUpdateCart(product.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-[#1A1D1B] shadow-xs"
                      >
                        {item.quantity === 1 ? <Trash2 className="h-3.5 w-3.5 text-[#C92A2A]" /> : <Minus className="h-3.5 w-3.5" />}
                      </button>
                      <span className="min-w-[20px] text-center text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateCart(product.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#146C43] text-white shadow-xs"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery Details */}
              <div className="space-y-3 rounded-2xl border border-[#E8E4DC] bg-white p-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#1A1D1B]">{t.deliveryDetails}</h3>
                  {(defaultPhone || defaultEmail) && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F4ED] px-2 py-0.5 text-[10px] font-bold text-[#146C43]">
                      <UserCheck className="h-3 w-3" />
                      {au.orderingAsLabel}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.fullName}
                  className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#146C43]"
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A827C]" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t.phoneNumber}
                      className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] py-2.5 pl-8 pr-3 text-sm outline-none focus:border-[#146C43]"
                    />
                  </div>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#7A827C]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={au.emailTab}
                      className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] py-2.5 pl-8 pr-3 text-sm outline-none focus:border-[#146C43]"
                    />
                  </div>
                </div>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t.addressPlaceholder}
                  className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#146C43]"
                />
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.orderNotes}
                  className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#146C43]"
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-2 rounded-2xl border border-[#E8E4DC] bg-white p-4">
                <h3 className="text-sm font-extrabold text-[#1A1D1B]">{t.paymentMethod}</h3>
                {[
                  { id: 'cod' as const, label: t.payCod, Icon: Banknote },
                  { id: 'upi' as const, label: t.payUpi, Icon: Smartphone },
                  { id: 'community_free' as const, label: t.payCommunity, Icon: HandHeart },
                ].map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPaymentMethod(id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-bold transition ${
                      paymentMethod === id
                        ? 'border-[#146C43] bg-[#E7F4ED] text-[#146C43]'
                        : 'border-[#E8E4DC] bg-[#F8F7F4] text-[#5C645E]'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Footer Totals */}
            <div className="border-t border-[#E8E4DC] bg-white p-4 shadow-lg">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#5C645E]">
                  <span>{t.subtotal}</span>
                  <span className="font-semibold text-[#1A1D1B]">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#5C645E]">
                  <span>{t.deliveryFee}</span>
                  <span className="font-bold text-[#146C43]">{t.freeLabel} (₹0)</span>
                </div>
                <div className="flex justify-between border-t border-[#F0ECE4] pt-2 text-base font-extrabold text-[#1A1D1B]">
                  <span>{t.grandTotal}</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
              </div>
              <button
                type="submit"
                className="mt-3 w-full rounded-2xl bg-[#D96B0A] py-3.5 text-base font-extrabold text-white shadow-md transition hover:bg-[#BE5C06]"
              >
                {t.placeOrder} • {formatCurrency(subtotal)}
              </button>
            </div>
          </form>
        )}
      </aside>
    </div>
  );
}
