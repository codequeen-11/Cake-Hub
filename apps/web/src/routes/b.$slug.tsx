import { useMutation, useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  buildTelegramLink,
  buildWhatsAppLink,
  formatETB,
  type FulfillmentType,
} from '@cakehub/shared';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  MessageCircle,
  Phone,
  QrCode,
  Search,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useMemo, useState } from 'react';
import { apiFetch, uploadFile } from '~/lib/api';

export interface CakeOption {
  id: string;
  label: string;
  priceDelta: string | number;
}

export interface CakeOptionGroup {
  id: string;
  name: string;
  isRequired: boolean;
  options: CakeOption[];
}

export interface CakeItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  basePrice: string | number;
  images: string[];
  prepDaysRequired: number;
  category: { id: string; name: string; slug: string } | null;
  optionGroups: CakeOptionGroup[];
}

export interface StorefrontResponse {
  bakery: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    logoUrl: string | null;
    coverUrl: string | null;
    phone: string;
    whatsappNumber: string | null;
    telegramUsername: string | null;
    address: string | null;
    city: string;
    depositPercentage: number;
    paymentInstructions: string | null;
    dailyOrderLimit: number;
  };
  categories: Array<{ id: string; name: string; slug: string }>;
  cakes: CakeItem[];
}

export const Route = createFileRoute('/b/$slug')({
  component: StorefrontPage,
});

function StorefrontPage() {
  const { slug } = Route.useParams();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [search, setSearch] = useState('');
  const [selectedCake, setSelectedCake] = useState<CakeItem | null>(null);
  const [showQrModal, setShowQrModal] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['storefront', slug, selectedCategory, search],
    queryFn: () => {
      const params = new URLSearchParams();
      if (selectedCategory) params.set('category', selectedCategory);
      if (search.trim()) params.set('search', search.trim());
      const qs = params.toString();
      return apiFetch<StorefrontResponse>(
        `/storefront/${slug}${qs ? `?${qs}` : ''}`,
      );
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream text-mocha">
        Loading bakery catalogue...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-cream text-espresso">
        <h1 className="font-display text-3xl font-bold">
          Storefront Not Found
        </h1>
        <p className="mt-2 text-mocha">
          {error instanceof Error ? error.message : 'Unable to load bakery.'}
        </p>
        <Link
          to="/"
          className="mt-5 px-5 py-2.5 bg-espresso text-cream rounded-full text-sm font-semibold"
        >
          Back to CakeHub
        </Link>
      </div>
    );
  }

  const { bakery, categories, cakes } = data;
  const heroImage = bakery.coverUrl || cakes[0]?.images[0] || null;
  const storefrontUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/b/${bakery.slug}`
      : `/b/${bakery.slug}`;

  return (
    <div className="min-h-screen flex flex-col bg-cream text-espresso">
      <header className="bg-cream/95 backdrop-blur border-b border-latte sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {bakery.logoUrl ? (
              <img
                src={bakery.logoUrl}
                alt={bakery.name}
                className="w-11 h-11 rounded-full object-cover border border-latte"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-espresso text-cream font-display font-bold text-lg flex items-center justify-center">
                {bakery.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="font-display text-xl md:text-2xl font-bold text-espresso leading-tight">
                {bakery.name}
              </h1>
              <p className="text-xs text-mocha flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-caramel" />
                {bakery.address ? `${bakery.address}, ` : ''}
                {bakery.city}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="#menu"
              className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-mocha hover:text-espresso transition"
            >
              Menu
            </a>
            {bakery.whatsappNumber && (
              <a
                href={buildWhatsAppLink(
                  bakery.whatsappNumber,
                  `Hello ${bakery.name}, I'd like to inquire about a cake order.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            )}
            {bakery.telegramUsername && (
              <a
                href={buildTelegramLink(bakery.telegramUsername)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-sky-700 text-white text-xs font-semibold hover:bg-sky-800 transition"
              >
                <Send className="w-4 h-4" />
                Telegram
              </a>
            )}
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-latte bg-white text-espresso text-xs font-semibold hover:bg-latte/40 transition"
            >
              <QrCode className="w-4 h-4 text-mocha" />
              Share QR
            </button>
            <Link
              to="/b/$slug/track"
              params={{ slug: bakery.slug }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-espresso text-cream text-xs font-semibold hover:bg-mocha transition"
            >
              Track Order
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Editorial Storefront Hero */}
        <section className="max-w-6xl mx-auto px-4 pt-8 pb-10 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-caramel font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Handcrafted in {bakery.city}
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-espresso leading-[1.1] tracking-tight">
              Every Slice Tells a{' '}
              <span className="italic text-caramel font-medium">Sweet</span>{' '}
              Story.
            </h2>
            <p className="text-sm md:text-base text-mocha max-w-xl leading-relaxed">
              {bakery.description ||
                `Browse ${bakery.name}'s handcrafted cake designs, customize flavors and sizes, and book your celebration date online.`}
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#menu"
                className="px-6 py-3 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha transition"
              >
                Browse Cake Menu
              </a>
              <Link
                to="/b/$slug/track"
                params={{ slug: bakery.slug }}
                className="px-6 py-3 rounded-full border border-latte bg-white text-espresso text-sm font-semibold hover:bg-latte/40 transition"
              >
                Track Your Order
              </Link>
            </div>
            <div className="pt-3 flex flex-wrap gap-6 text-xs text-mocha border-t border-latte/80">
              <span>
                <strong className="text-espresso">Custom Made</strong> to order
              </span>
              <span>
                <strong className="text-espresso">
                  {bakery.depositPercentage}% Deposit
                </strong>{' '}
                to confirm date
              </span>
              <span>
                <strong className="text-espresso">Pickup &amp; Delivery</strong>{' '}
                available
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl overflow-hidden border border-latte bg-white shadow-sm">
              {heroImage ? (
                <img
                  src={heroImage}
                  alt={bakery.name}
                  className="w-full aspect-[4/3] object-cover"
                />
              ) : (
                <div className="w-full aspect-[4/3] bg-latte/30 flex items-center justify-center text-caramel/50">
                  <ShoppingBag className="w-16 h-16" />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Catalogue Section */}
        <section
          id="menu"
          className="max-w-6xl mx-auto px-4 pt-6 pb-12 border-t border-latte"
        >
          <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] text-caramel font-semibold">
                Our Collection
              </span>
              <h2 className="font-display text-3xl font-bold text-espresso mt-1">
                Cakes for Every{' '}
                <span className="italic text-caramel font-medium">
                  Occasion
                </span>
              </h2>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-mocha/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search cakes..."
                className="w-full pl-10 pr-4 py-2 rounded-full border border-latte bg-white text-sm text-espresso placeholder:text-mocha/50 focus:outline-none focus:ring-2 focus:ring-caramel"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                selectedCategory === ''
                  ? 'bg-espresso text-cream'
                  : 'bg-white border border-latte text-mocha hover:bg-latte/40'
              }`}
            >
              All Cakes
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                  selectedCategory === cat.slug
                    ? 'bg-espresso text-cream'
                    : 'bg-white border border-latte text-mocha hover:bg-latte/40'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {cakes.length === 0 ? (
            <div className="bg-white rounded-3xl border border-latte p-12 text-center text-mocha">
              No cakes match your current filter.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {cakes.map((cake) => (
                <div
                  key={cake.id}
                  className="bg-white rounded-3xl border border-latte overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
                >
                  <Link
                    to="/b/$slug/cakes/$cakeSlug"
                    params={{ slug: bakery.slug, cakeSlug: cake.slug }}
                    className="aspect-[4/3] bg-latte/30 relative overflow-hidden block"
                  >
                    {cake.images[0] ? (
                      <img
                        src={cake.images[0]}
                        alt={cake.name}
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-caramel/50">
                        <ShoppingBag className="w-12 h-12" />
                      </div>
                    )}
                    {cake.category && (
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-cream/95 text-espresso text-xs font-semibold border border-latte">
                        {cake.category.name}
                      </span>
                    )}
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-espresso/85 text-cream text-[11px] font-medium">
                      <Clock className="w-3 h-3 text-caramel" />
                      {cake.prepDaysRequired}d notice
                    </span>
                  </Link>
                  <div className="p-5 flex-1 flex flex-col">
                    <Link
                      to="/b/$slug/cakes/$cakeSlug"
                      params={{ slug: bakery.slug, cakeSlug: cake.slug }}
                      className="font-display text-xl font-bold text-espresso hover:text-caramel transition"
                    >
                      {cake.name}
                    </Link>
                    {cake.description && (
                      <p className="mt-1.5 text-sm text-mocha line-clamp-2">
                        {cake.description}
                      </p>
                    )}
                    <div className="mt-auto pt-5 flex items-center justify-between">
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-mocha/70 block">
                          Starting from
                        </span>
                        <span className="font-bold text-espresso">
                          {formatETB(cake.basePrice)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedCake(cake)}
                        className="px-4 py-2 rounded-full bg-espresso text-cream text-xs font-semibold hover:bg-mocha transition"
                      >
                        Customize &amp; Order
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* How Ordering Works */}
        <section className="max-w-6xl mx-auto px-4 pb-16">
          <div className="bg-white rounded-3xl border border-latte p-6 md:p-8 grid md:grid-cols-3 gap-6">
            <div>
              <span className="text-xs font-bold text-caramel uppercase tracking-wider">
                01 • Customize
              </span>
              <h3 className="font-display text-lg font-bold text-espresso mt-1">
                Pick Design &amp; Flavors
              </h3>
              <p className="text-xs text-mocha mt-1 leading-relaxed">
                Select size, filling, cake inscription, and upload an
                inspiration photo if needed.
              </p>
            </div>
            <div>
              <span className="text-xs font-bold text-caramel uppercase tracking-wider">
                02 • Book Date
              </span>
              <h3 className="font-display text-lg font-bold text-espresso mt-1">
                Choose Pickup or Delivery
              </h3>
              <p className="text-xs text-mocha mt-1 leading-relaxed">
                Pick an available date from the bakery&apos;s live booking
                calendar.
              </p>
            </div>
            <div>
              <span className="text-xs font-bold text-caramel uppercase tracking-wider">
                03 • Confirm &amp; Track
              </span>
              <h3 className="font-display text-lg font-bold text-espresso mt-1">
                Submit {bakery.depositPercentage}% Deposit
              </h3>
              <p className="text-xs text-mocha mt-1 leading-relaxed">
                Upload your Telebirr or CBE transfer receipt and track your
                cake status online.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Standardized Bakery Footer */}
      <footer className="bg-espresso text-cream border-t border-mocha/40">
        <div className="max-w-6xl mx-auto px-4 py-12 grid md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <h3 className="font-display text-2xl font-bold text-cream">
              {bakery.name}
            </h3>
            {bakery.description && (
              <p className="text-xs text-latte/80 leading-relaxed max-w-xs">
                {bakery.description}
              </p>
            )}
            <p className="text-xs text-latte/90 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-caramel shrink-0" />
              {bakery.address ? `${bakery.address}, ` : ''}
              {bakery.city}
            </p>
          </div>

          <div className="space-y-2.5 text-xs">
            <h4 className="font-semibold uppercase tracking-widest text-caramel">
              Quick Links
            </h4>
            <div className="flex flex-col gap-2 text-latte/90">
              <a href="#menu" className="hover:text-cream transition">
                Browse Cake Menu
              </a>
              <Link
                to="/b/$slug/track"
                params={{ slug: bakery.slug }}
                className="hover:text-cream transition"
              >
                Track Existing Order
              </Link>
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="text-left hover:text-cream transition"
              >
                Share Storefront QR Code
              </button>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <h4 className="font-semibold uppercase tracking-widest text-caramel">
              Contact &amp; Orders
            </h4>
            <p className="flex items-center gap-1.5 text-latte/90">
              <Phone className="w-3.5 h-3.5 text-caramel" />
              {bakery.phone}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {bakery.whatsappNumber && (
                <a
                  href={buildWhatsAppLink(
                    bakery.whatsappNumber,
                    `Hello ${bakery.name}, I'd like to inquire about a cake.`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-full bg-[#36251E] border border-mocha text-cream hover:bg-mocha transition"
                >
                  WhatsApp
                </a>
              )}
              {bakery.telegramUsername && (
                <a
                  href={buildTelegramLink(bakery.telegramUsername)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-1.5 rounded-full bg-[#36251E] border border-mocha text-cream hover:bg-mocha transition"
                >
                  Telegram
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-mocha/40 py-4 px-4">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-[11px] text-latte/75">
            <span>
              &copy; {new Date().getFullYear()} {bakery.name}. All rights
              reserved.
            </span>
            <span>
              Powered by{' '}
              <Link to="/" className="text-caramel font-semibold hover:underline">
                CakeHub SaaS
              </Link>
            </span>
          </div>
        </div>
      </footer>

      {selectedCake && (
        <OrderModal
          bakery={bakery}
          cake={selectedCake}
          onClose={() => setSelectedCake(null)}
        />
      )}

      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-espresso/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-cream rounded-3xl border border-latte max-w-sm w-full p-6 text-center relative">
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="absolute right-4 top-4 text-mocha hover:text-espresso"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-display text-xl font-bold text-espresso">
              {bakery.name} QR Catalogue
            </h3>
            <p className="text-xs text-mocha mt-1">
              Scan to browse cakes and order online
            </p>
            <div className="my-5 flex justify-center">
              <div className="p-4 bg-white border border-latte rounded-2xl">
                <QRCodeSVG value={storefrontUrl} size={180} fgColor="#2B1D17" />
              </div>
            </div>
            <p className="text-xs text-mocha break-all">{storefrontUrl}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export function OrderModal({
  bakery,
  cake,
  onClose,
}: {
  bakery: StorefrontResponse['bakery'];
  cake: CakeItem;
  onClose: () => void;
}) {
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, CakeOption>
  >(() => {
    const initial: Record<string, CakeOption> = {};
    for (const group of cake.optionGroups) {
      if (group.options[0]) {
        initial[group.id] = group.options[0];
      }
    }
    return initial;
  });

  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + cake.prepDaysRequired);
    return d.toISOString().slice(0, 10);
  }, [cake.prepDaysRequired]);

  const [quantity, setQuantity] = useState(1);
  const [customText, setCustomText] = useState('');
  const [referenceImageUrl, setReferenceImageUrl] = useState('');
  const [eventDate, setEventDate] = useState(minDate);
  const [fulfillmentType, setFulfillmentType] =
    useState<FulfillmentType>('PICKUP');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [createdOrder, setCreatedOrder] = useState<{
    orderNumber: string;
    totalAmount: number;
    depositRequired: number;
    paymentInstructions: string | null;
  } | null>(null);

  const [depositMethod, setDepositMethod] = useState('Telebirr');
  const [depositRef, setDepositRef] = useState('');
  const [receiptUrl, setReceiptUrl] = useState('');
  const [depositSubmitted, setDepositSubmitted] = useState(false);

  const monthParam = eventDate.slice(0, 7);
  const { data: availability } = useQuery({
    queryKey: ['availability', bakery.slug, monthParam],
    queryFn: () =>
      apiFetch<{
        blockedDates: Array<{ date: string; reason: string | null }>;
        fullDates: string[];
      }>(`/storefront/${bakery.slug}/availability?month=${monthParam}`),
  });

  const dateUnavailableReason = useMemo(() => {
    if (!availability) return null;
    const blocked = availability.blockedDates.find((b) => b.date === eventDate);
    if (blocked) return blocked.reason || 'Date is blocked by bakery';
    if (availability.fullDates.includes(eventDate)) {
      return 'Daily order capacity reached for this date';
    }
    return null;
  }, [availability, eventDate]);

  const unitPrice = useMemo(() => {
    const delta = Object.values(selectedOptions).reduce(
      (sum, o) => sum + Number(o.priceDelta),
      0,
    );
    return Number(cake.basePrice) + delta;
  }, [cake.basePrice, selectedOptions]);

  const totalAmount = unitPrice * quantity;
  const depositRequired = Math.round(
    (totalAmount * bakery.depositPercentage) / 100,
  );

  const orderMutation = useMutation({
    mutationFn: () =>
      apiFetch<{
        order: {
          orderNumber: string;
          totalAmount: number;
          depositRequired: number;
        };
        paymentInstructions: string | null;
      }>(`/storefront/${bakery.slug}/orders`, {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          customerPhone,
          fulfillmentType,
          deliveryAddress:
            fulfillmentType === 'DELIVERY' ? deliveryAddress : undefined,
          eventDate,
          notes: notes || undefined,
          items: [
            {
              cakeId: cake.id,
              quantity,
              customText: customText || undefined,
              referenceImageUrl: referenceImageUrl || undefined,
              selectedOptions: cake.optionGroups
                .filter((g) => selectedOptions[g.id])
                .map((g) => ({
                  groupName: g.name,
                  optionLabel: selectedOptions[g.id].label,
                  priceDelta: Number(selectedOptions[g.id].priceDelta),
                })),
            },
          ],
        }),
      }),
    onSuccess: (res) => {
      setCreatedOrder({
        orderNumber: res.order.orderNumber,
        totalAmount: Number(res.order.totalAmount),
        depositRequired: Number(res.order.depositRequired),
        paymentInstructions: res.paymentInstructions,
      });
    },
  });

  const depositMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/storefront/${bakery.slug}/deposits`, {
        method: 'POST',
        body: JSON.stringify({
          orderNumber: createdOrder!.orderNumber,
          customerPhone,
          amount: createdOrder!.depositRequired,
          method: depositMethod,
          referenceCode: depositRef || undefined,
          receiptImageUrl: receiptUrl || undefined,
        }),
      }),
    onSuccess: () => setDepositSubmitted(true),
  });

  return (
    <div className="fixed inset-0 z-50 bg-espresso/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-cream rounded-3xl border border-latte max-w-lg w-full p-6 relative my-8 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-mocha hover:text-espresso"
        >
          <X className="w-5 h-5" />
        </button>

        {!createdOrder ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              orderMutation.mutate();
            }}
            className="space-y-4"
          >
            <div>
              <h3 className="font-display text-2xl font-bold text-espresso">
                {cake.name}
              </h3>
              <p className="text-xs text-mocha mt-0.5">
                Requires at least {cake.prepDaysRequired} day(s) notice
              </p>
            </div>

            {cake.optionGroups.map((group) => (
              <div key={group.id}>
                <label className="block text-sm font-semibold text-espresso mb-1.5">
                  {group.name}
                </label>
                <div className="grid grid-cols-1 gap-2">
                  {group.options.map((opt) => {
                    const active = selectedOptions[group.id]?.id === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setSelectedOptions((prev) => ({
                            ...prev,
                            [group.id]: opt,
                          }))
                        }
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm text-left transition ${
                          active
                            ? 'border-espresso bg-latte/60 text-espresso font-semibold'
                            : 'border-latte bg-white text-mocha hover:bg-latte/25'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="text-xs">
                          {Number(opt.priceDelta) > 0
                            ? `+${formatETB(opt.priceDelta)}`
                            : 'Included'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-latte bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Event / Pickup Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-mocha/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    min={minDate}
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-latte bg-white text-sm"
                  />
                </div>
              </div>
            </div>

            {dateUnavailableReason && (
              <p className="text-xs text-red-700 font-medium">
                {dateUnavailableReason}
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-mocha mb-1">
                Custom Message on Cake (optional)
              </label>
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="e.g. Happy Birthday Selam!"
                className="w-full px-3 py-2 rounded-xl border border-latte bg-white text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-mocha mb-1">
                Inspiration / Reference Photo (optional)
              </label>
              <div className="flex items-center gap-3">
                {referenceImageUrl && (
                  <img
                    src={referenceImageUrl}
                    alt="Reference preview"
                    className="w-12 h-12 rounded-xl object-cover border border-latte"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const { url } = await uploadFile(file);
                    setReferenceImageUrl(url);
                  }}
                  className="text-xs w-full"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFulfillmentType('PICKUP')}
                className={`py-2 rounded-xl border text-sm font-semibold ${
                  fulfillmentType === 'PICKUP'
                    ? 'border-espresso bg-espresso text-cream'
                    : 'border-latte bg-white text-mocha'
                }`}
              >
                Bakery Pickup
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('DELIVERY')}
                className={`py-2 rounded-xl border text-sm font-semibold ${
                  fulfillmentType === 'DELIVERY'
                    ? 'border-espresso bg-espresso text-cream'
                    : 'border-latte bg-white text-mocha'
                }`}
              >
                Delivery
              </button>
            </div>

            {fulfillmentType === 'DELIVERY' && (
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Delivery Address
                </label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Subcity, Woreda, Landmark..."
                  className="w-full px-3 py-2 rounded-xl border border-latte bg-white text-sm"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-latte bg-white text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+2519..."
                  className="w-full px-3 py-2 rounded-xl border border-latte bg-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-mocha mb-1">
                Additional Notes (optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-latte bg-white text-sm"
              />
            </div>

            <div className="bg-latte/50 border border-latte rounded-2xl p-3.5 flex items-center justify-between text-sm">
              <div>
                <span className="text-mocha block">
                  Total: <strong className="text-espresso">{formatETB(totalAmount)}</strong>
                </span>
                <span className="text-xs text-mocha">
                  Required Deposit ({bakery.depositPercentage}%):{' '}
                  <strong className="text-espresso">{formatETB(depositRequired)}</strong>
                </span>
              </div>
              <button
                type="submit"
                disabled={orderMutation.isPending || Boolean(dateUnavailableReason)}
                className="px-5 py-2.5 rounded-full bg-espresso text-cream font-semibold hover:bg-mocha disabled:opacity-50"
              >
                {orderMutation.isPending ? 'Placing...' : 'Place Order'}
              </button>
            </div>

            {orderMutation.error && (
              <p className="text-xs text-red-700">
                {orderMutation.error.message}
              </p>
            )}
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-800">
              <CheckCircle2 className="w-6 h-6" />
              <h3 className="font-display text-xl font-bold">Order Placed!</h3>
            </div>
            <div className="bg-white border border-latte rounded-2xl p-4 text-sm space-y-1">
              <p>
                Order Number:{' '}
                <strong className="text-espresso">
                  {createdOrder.orderNumber}
                </strong>
              </p>
              <p>Total: {formatETB(createdOrder.totalAmount)}</p>
              <p>
                Deposit Required:{' '}
                <strong className="text-caramel">
                  {formatETB(createdOrder.depositRequired)}
                </strong>
              </p>
            </div>

            {createdOrder.paymentInstructions && (
              <div className="bg-latte/50 border border-latte rounded-2xl p-3.5 text-xs text-espresso">
                <strong className="block mb-1">Payment Instructions:</strong>
                {createdOrder.paymentInstructions}
              </div>
            )}

            {!depositSubmitted ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  depositMutation.mutate();
                }}
                className="space-y-3 border-t border-latte pt-4"
              >
                <h4 className="font-semibold text-sm text-espresso">
                  Submit Deposit Proof
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={depositMethod}
                    onChange={(e) => setDepositMethod(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-latte bg-white text-sm"
                  >
                    <option value="Telebirr">Telebirr</option>
                    <option value="CBE">CBE</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                  </select>
                  <input
                    type="text"
                    value={depositRef}
                    onChange={(e) => setDepositRef(e.target.value)}
                    placeholder="Transaction Ref #"
                    className="px-3 py-2 rounded-xl border border-latte bg-white text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-mocha mb-1">
                    Upload Receipt Screenshot (optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const { url } = await uploadFile(file);
                      setReceiptUrl(url);
                    }}
                    className="text-xs"
                  />
                </div>
                <button
                  type="submit"
                  disabled={depositMutation.isPending}
                  className="w-full py-2.5 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha"
                >
                  {depositMutation.isPending
                    ? 'Submitting...'
                    : 'Submit Deposit Confirmation'}
                </button>
              </form>
            ) : (
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium">
                Deposit proof submitted! The bakery will verify and confirm your
                order shortly.
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-2">
              {bakery.whatsappNumber && (
                <a
                  href={buildWhatsAppLink(
                    bakery.whatsappNumber,
                    `Hi ${bakery.name}, I just placed order ${createdOrder.orderNumber} for ${eventDate}.`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 text-center py-2.5 rounded-full bg-emerald-700 text-white text-xs font-semibold"
                >
                  Notify on WhatsApp
                </a>
              )}
              <Link
                to="/b/$slug/track"
                params={{ slug: bakery.slug }}
                className="flex-1 text-center py-2.5 rounded-full border border-latte bg-white text-espresso text-xs font-semibold"
              >
                Track Order
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
