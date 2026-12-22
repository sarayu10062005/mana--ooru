import { useMemo, useState } from 'react';
import { Clock, Minus, Plus, Search, ShoppingBasket, Star, Store, X } from 'lucide-react';
import type { CartItem, Language, MarketCategory, Product, Shop } from '../types';
import { UI } from '../i18n/translations';
import { formatCurrency, tLoc } from '../utils/helpers';

interface MarketViewProps {
  language: Language;
  shops: Shop[];
  products: Product[];
  cart: CartItem[];
  initialCategory: MarketCategory;
  onCategoryChange: (cat: MarketCategory) => void;
  onUpdateCart: (productId: string, delta: number) => void;
  onOpenCart: () => void;
}

export function MarketView({
  language,
  shops,
  products,
  cart,
  initialCategory,
  onCategoryChange,
  onUpdateCart,
  onOpenCart,
}: MarketViewProps) {
  const t = UI[language];
  const [query, setQuery] = useState('');
  const [selectedShopId, setSelectedShopId] = useState<string>('all');

  const categories: { id: MarketCategory; label: string; emoji: string }[] = [
    { id: 'all', label: t.catAll, emoji: '✨' },
    { id: 'groceries', label: t.catGroceries, emoji: '🛒' },
    { id: 'food', label: t.catFood, emoji: '🍛' },
    { id: 'produce', label: t.catProduce, emoji: '🥬' },
    { id: 'essentials', label: t.catEssentials, emoji: '💊' },
  ];

  const getQty = (id: string) => cart.find((c) => c.productId === id)?.quantity || 0;

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (initialCategory !== 'all' && p.category !== initialCategory) return false;
      if (selectedShopId !== 'all' && p.shopId !== selectedShopId) return false;
      if (!q) return true;
      return (
        p.name.en.toLowerCase().includes(q) ||
        p.name.te.toLowerCase().includes(q) ||
        p.name.hi.toLowerCase().includes(q) ||
        p.description.en.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, initialCategory, selectedShopId, query]);

  const cartSummary = useMemo(() => {
    return cart.reduce(
      (acc, item) => {
        const prod = products.find((p) => p.id === item.productId);
        if (!prod) return acc;
        acc.count += item.quantity;
        acc.total += prod.price * item.quantity;
        return acc;
      },
      { count: 0, total: 0 }
    );
  }, [cart, products]);

  return (
    <div className="space-y-5 pb-24 md:pb-8 animate-slide-up">
      {/* Header & Search */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#1A1D1B] sm:text-3xl">
            {t.marketTitle}
          </h1>
          <p className="mt-1 text-sm text-[#5C645E]">{t.marketSubtitle}</p>
        </div>

        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A827C]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-2xl border border-[#E8E4DC] bg-white py-2.5 pl-10 pr-9 text-sm text-[#1A1D1B] shadow-xs outline-none transition placeholder:text-[#8A918C] focus:border-[#146C43] focus:ring-2 focus:ring-[#146C43]/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A827C] hover:text-[#1A1D1B]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </section>

      {/* Local Shops Strip */}
      <section className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedShopId('all')}
          className={`flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-3 text-left transition ${
            selectedShopId === 'all'
              ? 'border-[#146C43] bg-[#E7F4ED] text-[#146C43] shadow-xs'
              : 'border-[#E8E4DC] bg-white text-[#1A1D1B] hover:border-[#146C43]/40'
          }`}
        >
          <Store className="h-4 w-4" />
          <span className="text-xs font-extrabold">{t.allShops}</span>
        </button>

        {shops.map((shop) => {
          const active = selectedShopId === shop.id;
          return (
            <button
              key={shop.id}
              type="button"
              onClick={() => setSelectedShopId(active ? 'all' : shop.id)}
              className={`flex min-w-[215px] shrink-0 flex-col rounded-2xl border p-3 text-left transition ${
                active
                  ? 'border-[#D96B0A] bg-[#FFF8F1] shadow-xs'
                  : 'border-[#E8E4DC] bg-white hover:border-[#D96B0A]/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${shop.accentBg} ${shop.accentText}`}>
                  {shop.deliveryMinutes} {t.min}
                </span>
                <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1A1D1B]">
                  <Star className="h-3 w-3 fill-[#F4A236] text-[#F4A236]" />
                  {shop.rating}
                </span>
              </div>
              <span className="mt-1.5 text-xs font-extrabold text-[#1A1D1B]">
                {tLoc(shop.name, language)}
              </span>
              <span className="truncate text-[11px] text-[#5C645E]">
                {tLoc(shop.tagline, language)}
              </span>
            </button>
          );
        })}
      </section>

      {/* Category Pills */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => {
          const active = initialCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onCategoryChange(cat.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-[#D96B0A] text-white shadow-xs'
                  : 'border border-[#E8E4DC] bg-white text-[#5C645E] hover:border-[#D96B0A]/40'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#D8D2C6] bg-white p-10 text-center text-sm text-[#5C645E]">
          {t.emptySearch}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {filteredProducts.map((product) => {
            const qty = getQty(product.id);
            const shop = shops.find((s) => s.id === product.shopId);
            return (
              <article
                key={product.id}
                className="elder-card flex flex-col justify-between rounded-2xl border border-[#E8E4DC] bg-white p-3.5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#D96B0A]/45 hover:shadow-sm"
              >
                <div>
                  <div className={`relative flex h-28 items-center justify-center rounded-xl ${product.bgTint}`}>
                    <span className="text-5xl">{product.emoji}</span>
                    {product.tag && (
                      <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-[#146C43] shadow-xs">
                        {tLoc(product.tag, language)}
                      </span>
                    )}
                    {product.isVeg && (
                      <span
                        title="Veg"
                        className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-sm border border-[#146C43] bg-white"
                      >
                        <span className="h-2 w-2 rounded-full bg-[#146C43]" />
                      </span>
                    )}
                  </div>

                  {shop && (
                    <div className="mt-2 flex items-center justify-between text-[10px] font-semibold text-[#6A716C]">
                      <span className="truncate">{tLoc(shop.name, language)}</span>
                      <span className="inline-flex shrink-0 items-center gap-0.5 text-[#D96B0A]">
                        <Clock className="h-3 w-3" />
                        {shop.deliveryMinutes}m
                      </span>
                    </div>
                  )}

                  <h3 className="mt-1 text-sm font-bold leading-snug text-[#1A1D1B]">
                    {tLoc(product.name, language)}
                  </h3>
                  <p className="text-xs font-medium text-[#5C645E]">{tLoc(product.unit, language)}</p>
                  <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-[#7A827C]">
                    {tLoc(product.description, language)}
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-[#F3F1EC]">
                  <div>
                    <div className="text-base font-extrabold text-[#1A1D1B]">
                      {formatCurrency(product.price)}
                    </div>
                    {product.mrp && product.mrp > product.price && (
                      <div className="text-[11px] text-[#8A918C] line-through">
                        {formatCurrency(product.mrp)}
                      </div>
                    )}
                  </div>

                  {!product.inStock ? (
                    <span className="text-[11px] font-bold text-[#C92A2A]">{t.outOfStock}</span>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => onUpdateCart(product.id, 1)}
                      className="rounded-xl border border-[#146C43] bg-[#E7F4ED] px-3.5 py-2 text-xs font-extrabold text-[#146C43] transition hover:bg-[#146C43] hover:text-white"
                    >
                      {t.addBtn}
                    </button>
                  ) : (
                    <div className="flex items-center gap-1 rounded-xl bg-[#146C43] px-1.5 py-1 text-white shadow-xs">
                      <button
                        type="button"
                        onClick={() => onUpdateCart(product.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/15"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="min-w-[18px] text-center text-xs font-bold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateCart(product.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg hover:bg-white/15"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Floating Cart Bar (Blinkit/Zomato style) */}
      {cartSummary.count > 0 && (
        <div className="fixed inset-x-0 bottom-[72px] z-30 flex justify-center px-4 md:bottom-6">
          <button
            type="button"
            onClick={onOpenCart}
            className="flex w-full max-w-md items-center justify-between rounded-2xl bg-[#146C43] px-5 py-3.5 text-white shadow-xl transition hover:bg-[#0F5132] active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/18">
                <ShoppingBasket className="h-5 w-5" />
              </div>
              <div className="text-left">
                <div className="text-xs font-medium text-white/85">
                  {cartSummary.count} {t.itemsCount} • {t.freeLabel}
                </div>
                <div className="text-base font-extrabold">{formatCurrency(cartSummary.total)}</div>
              </div>
            </div>
            <span className="rounded-xl bg-white px-3.5 py-2 text-xs font-extrabold text-[#146C43]">
              {t.viewCart} →
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
