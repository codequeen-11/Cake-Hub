import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { formatETB, ORDER_STATUSES } from '@cakehub/shared';
import { ArrowLeft, Search } from 'lucide-react';
import { useState } from 'react';
import { apiFetch } from '~/lib/api';

interface TrackedOrderResponse {
  order: {
    id: string;
    orderNumber: string;
    customerName: string;
    customerPhone: string;
    fulfillmentType: string;
    eventDate: string;
    status: string;
    totalAmount: string | number;
    depositRequired: string | number;
    items: Array<{
      id: string;
      quantity: number;
      unitPrice: string | number;
      customText: string | null;
      cake: { name: string };
    }>;
    deposits: Array<{
      id: string;
      amount: string | number;
      method: string;
      status: string;
      referenceCode: string | null;
    }>;
  };
}

export const Route = createFileRoute('/b/$slug_/track')({
  component: TrackOrderPage,
});

function TrackOrderPage() {
  const { slug } = Route.useParams();
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [submitted, setSubmitted] = useState<{
    orderNumber: string;
    phone: string;
  } | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ['track-order', slug, submitted],
    enabled: Boolean(submitted),
    queryFn: () =>
      apiFetch<TrackedOrderResponse>(
        `/storefront/${slug}/orders/track?orderNumber=${encodeURIComponent(
          submitted!.orderNumber,
        )}&phone=${encodeURIComponent(submitted!.phone)}`,
      ),
  });

  return (
    <div className="min-h-screen max-w-2xl mx-auto px-4 py-10 text-espresso">
      <Link
        to="/b/$slug"
        params={{ slug }}
        className="inline-flex items-center gap-1.5 text-sm text-mocha font-medium mb-6 hover:text-espresso"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Storefront
      </Link>

      <div className="bg-white rounded-3xl border border-latte p-6 shadow-sm">
        <h1 className="font-display text-2xl font-bold text-espresso">
          Track Your Order
        </h1>
        <p className="text-sm text-mocha mt-1">
          Enter your order number and phone number to view live preparation
          status.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted({ orderNumber, phone });
          }}
          className="mt-5 grid sm:grid-cols-3 gap-3"
        >
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order # (e.g. CH-261212-AB12)"
            className="px-3 py-2 rounded-xl border border-stone-200 text-sm"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (+2519...)"
            className="px-3 py-2 rounded-xl border border-stone-200 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha"
          >
            <Search className="w-4 h-4" />
            Check Status
          </button>
        </form>

        {isLoading && (
          <p className="mt-6 text-sm text-stone-500">Searching order...</p>
        )}

        {error && (
          <p className="mt-6 text-sm text-red-600 font-medium">
            {error instanceof Error ? error.message : 'Order not found'}
          </p>
        )}

        {data && (
          <div className="mt-6 border-t border-stone-200 pt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs text-stone-500 block">Order</span>
                <strong className="text-lg text-stone-900">
                  {data.order.orderNumber}
                </strong>
              </div>
              <span className="px-3 py-1 rounded-full bg-latte/60 text-espresso text-xs font-bold">
                {data.order.status.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ORDER_STATUSES.filter((s) => s !== 'CANCELLED').map((st) => {
                const active = data.order.status === st;
                return (
                  <span
                    key={st}
                    className={`px-2.5 py-1 rounded-lg text-xs ${
                      active
                        ? 'bg-espresso text-cream font-semibold'
                        : 'bg-cream text-mocha/70 border border-latte'
                    }`}
                  >
                    {st.replace(/_/g, ' ')}
                  </span>
                );
              })}
            </div>

            <div className="text-sm text-stone-700 space-y-1">
              <p>
                Event Date:{' '}
                <strong>{data.order.eventDate.slice(0, 10)}</strong> (
                {data.order.fulfillmentType})
              </p>
              <p>
                Total: <strong>{formatETB(data.order.totalAmount)}</strong> |
                Deposit Required:{' '}
                <strong>{formatETB(data.order.depositRequired)}</strong>
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase text-stone-500">
                Items
              </h3>
              {data.order.items.map((item) => (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-stone-50 text-sm flex justify-between"
                >
                  <div>
                    <span className="font-semibold">
                      {item.quantity}x {item.cake.name}
                    </span>
                    {item.customText && (
                      <span className="block text-xs text-stone-500">
                        Inscription: &ldquo;{item.customText}&rdquo;
                      </span>
                    )}
                  </div>
                  <span className="font-medium">
                    {formatETB(item.unitPrice)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
