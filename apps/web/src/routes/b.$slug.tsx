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
  MapPin,
  MessageCircle,
  QrCode,
  Search,
  Send,
  ShoppingBag,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useMemo, useState } from 'react';
import { apiFetch, uploadFile } from '~/lib/api';

interface CakeOption {
  id: string;
  label: string;
  priceDelta: string | number;
}

interface CakeOptionGroup {
  id: string;
  name: string;
  isRequired: boolean;
  options: CakeOption[];
}

interface CakeItem {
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

interface StorefrontResponse {
  bakery: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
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
      <div className="min-h-screen flex items-center justify-center text-stone-500">
        Loading bakery catalogue...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-2xl font-bold text-stone-900">
          Storefront Not Found
        </h1>
        <p className="mt-2 text-stone-600">
          {error instanceof Error ? error.message : 'Unable to load bakery.'}
        </p>
        <Link
          to="/"
          className="mt-4 px-4 py-2 bg-amber-700 text-white rounded-lg text-sm font-medium"
        >
          Back to CakeHub
        </Link>
      </div>
    );
  }

  const { bakery, categories, cakes } = data;
  const storefrontUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/b/${bakery.slug}`
      : `/b/${bakery.slug}`;

  return (
    <div className="min-h-screen pb-16">
      <header className="bg-white border-b border-amber-100 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-stone-900">
              {bakery.name}
            </h1>
            <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-amber-700" />
              {bakery.address ? `${bakery.address}, ` : ''}
              {bakery.city}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {bakery.whatsappNumber && (
              <a
                href={buildWhatsAppLink(
                  bakery.whatsappNumber,
                  `Hello ${bakery.name}, I'd like to inquire about a cake order.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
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
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700"
              >
                <Send className="w-4 h-4" />
                Telegram
              </a>
            )}
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 bg-white text-stone-700 text-xs font-semibold hover:bg-stone-50"
            >
              <QrCode className="w-4 h-4" />
              Share QR
            </button>
            <Link
              to="/b/$slug/track"
              params={{ slug: bakery.slug }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-100 text-amber-900 text-xs font-semibold hover:bg-amber-200"
            >
              Track Order
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-6">
        {bakery.description && (
          <p className="text-stone-600 text-sm mb-6 max-w-2xl">
            {bakery.description}
          </p>
        )}

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('')}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition ${
                selectedCategory === ''
                  ? 'bg-amber-700 text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-amber-50'
              }`}
            >
              All Cakes
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition ${
                  selectedCategory === cat.slug
                    ? 'bg-amber-700 text-white'
                    : 'bg-white border border-stone-200 text-stone-700 hover:bg-amber-50'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search cakes..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
            />
          </div>
        </div>

        {cakes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center text-stone-500">
            No cakes match your current filter.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cakes.map((cake) => (
              <div
                key={cake.id}
                className="bg-white rounded-2xl border border-amber-100 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
              >
                <div className="aspect-[4/3] bg-amber-50 relative overflow-hidden">
                  {cake.images[0] ? (
                    <img
                      src={cake.images[0]}
                      alt={cake.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-amber-300">
                      <ShoppingBag className="w-12 h-12" />
                    </div>
                  )}
                  {cake.category && (
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-stone-800 text-xs font-semibold">
                      {cake.category.name}
                    </span>
                  )}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h2 className="font-bold text-lg text-stone-900">
                    {cake.name}
                  </h2>
                  {cake.description && (
                    <p className="mt-1 text-sm text-stone-600 line-clamp-2">
                      {cake.description}
                    </p>
                  )}
                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-stone-500 block">
                        Starting from
                      </span>
                      <span className="font-bold text-amber-800">
                        {formatETB(cake.basePrice)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedCake(cake)}
                      className="px-4 py-2 rounded-xl bg-amber-700 text-white text-sm font-semibold hover:bg-amber-800 transition"
                    >
                      Customize &amp; Order
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {selectedCake && (
        <OrderModal
          bakery={bakery}
          cake={selectedCake}
          onClose={() => setSelectedCake(null)}
        />
      )}

      {showQrModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center relative">
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="absolute right-4 top-4 text-stone-400 hover:text-stone-700"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-bold text-lg text-stone-900">
              {bakery.name} QR Catalogue
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Scan to browse cakes and order online
            </p>
            <div className="my-5 flex justify-center">
              <div className="p-4 bg-white border border-stone-200 rounded-xl">
                <QRCodeSVG value={storefrontUrl} size={180} />
              </div>
            </div>
            <p className="text-xs text-stone-500 break-all">{storefrontUrl}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function OrderModal({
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
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 relative my-8 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-stone-400 hover:text-stone-700"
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
              <h3 className="text-xl font-bold text-stone-900">{cake.name}</h3>
              <p className="text-xs text-stone-500 mt-0.5">
                Requires at least {cake.prepDaysRequired} day(s) notice
              </p>
            </div>

            {cake.optionGroups.map((group) => (
              <div key={group.id}>
                <label className="block text-sm font-semibold text-stone-800 mb-1.5">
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
                        className={`flex items-center justify-between px-3 py-2 rounded-xl border text-sm text-left transition ${
                          active
                            ? 'border-amber-700 bg-amber-50 text-amber-950 font-semibold'
                            : 'border-stone-200 hover:bg-stone-50'
                        }`}
                      >
                        <span>{opt.label}</span>
                        <span className="text-xs text-stone-600">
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
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Event / Pickup Date
                </label>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    min={minDate}
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
              </div>
            </div>

            {dateUnavailableReason && (
              <p className="text-xs text-red-600 font-medium">
                {dateUnavailableReason}
              </p>
            )}

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Custom Message on Cake (optional)
              </label>
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="e.g. Happy Birthday Selam!"
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFulfillmentType('PICKUP')}
                className={`py-2 rounded-xl border text-sm font-semibold ${
                  fulfillmentType === 'PICKUP'
                    ? 'border-amber-700 bg-amber-50 text-amber-900'
                    : 'border-stone-200 text-stone-600'
                }`}
              >
                Bakery Pickup
              </button>
              <button
                type="button"
                onClick={() => setFulfillmentType('DELIVERY')}
                className={`py-2 rounded-xl border text-sm font-semibold ${
                  fulfillmentType === 'DELIVERY'
                    ? 'border-amber-700 bg-amber-50 text-amber-900'
                    : 'border-stone-200 text-stone-600'
                }`}
              >
                Delivery
              </button>
            </div>

            {fulfillmentType === 'DELIVERY' && (
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Delivery Address
                </label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Subcity, Woreda, Landmark..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+2519..."
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Additional Notes (optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
            </div>

            <div className="bg-amber-50 rounded-xl p-3 flex items-center justify-between text-sm">
              <div>
                <span className="text-stone-600 block">
                  Total: <strong>{formatETB(totalAmount)}</strong>
                </span>
                <span className="text-xs text-amber-800">
                  Required Deposit ({bakery.depositPercentage}%):{' '}
                  <strong>{formatETB(depositRequired)}</strong>
                </span>
              </div>
              <button
                type="submit"
                disabled={orderMutation.isPending || Boolean(dateUnavailableReason)}
                className="px-5 py-2.5 rounded-xl bg-amber-700 text-white font-semibold hover:bg-amber-800 disabled:opacity-50"
              >
                {orderMutation.isPending ? 'Placing...' : 'Place Order'}
              </button>
            </div>

            {orderMutation.error && (
              <p className="text-xs text-red-600">
                {orderMutation.error.message}
              </p>
            )}
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="w-6 h-6" />
              <h3 className="text-lg font-bold">Order Placed!</h3>
            </div>
            <div className="bg-stone-50 rounded-xl p-4 text-sm space-y-1">
              <p>
                Order Number:{' '}
                <strong className="text-stone-900">
                  {createdOrder.orderNumber}
                </strong>
              </p>
              <p>Total: {formatETB(createdOrder.totalAmount)}</p>
              <p>
                Deposit Required:{' '}
                <strong className="text-amber-800">
                  {formatETB(createdOrder.depositRequired)}
                </strong>
              </p>
            </div>

            {createdOrder.paymentInstructions && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950">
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
                className="space-y-3 border-t border-stone-200 pt-4"
              >
                <h4 className="font-semibold text-sm text-stone-900">
                  Submit Deposit Proof
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={depositMethod}
                    onChange={(e) => setDepositMethod(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-stone-200 text-sm"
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
                    className="px-3 py-2 rounded-xl border border-stone-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-stone-600 mb-1">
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
                  className="w-full py-2.5 rounded-xl bg-amber-700 text-white text-sm font-semibold hover:bg-amber-800"
                >
                  {depositMutation.isPending
                    ? 'Submitting...'
                    : 'Submit Deposit Confirmation'}
                </button>
              </form>
            ) : (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 text-sm font-medium">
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
                  className="flex-1 text-center py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                >
                  Notify on WhatsApp
                </a>
              )}
              <Link
                to="/b/$slug/track"
                params={{ slug: bakery.slug }}
                className="flex-1 text-center py-2 rounded-xl border border-stone-300 text-stone-800 text-xs font-semibold"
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
