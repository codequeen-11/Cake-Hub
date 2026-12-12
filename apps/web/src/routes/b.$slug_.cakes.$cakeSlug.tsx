import { useQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { buildWhatsAppLink, formatETB } from '@cakehub/shared';
import { ArrowLeft, Calendar, MessageCircle, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { apiFetch } from '~/lib/api';
import { OrderModal, type CakeItem, type StorefrontResponse } from './b.$slug';

export const Route = createFileRoute('/b/$slug_/cakes/$cakeSlug')({
  component: CakeDetailPage,
});

function CakeDetailPage() {
  const { slug, cakeSlug } = Route.useParams();
  const [showOrderModal, setShowOrderModal] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['cake-detail', slug, cakeSlug],
    queryFn: () =>
      apiFetch<{ bakery: StorefrontResponse['bakery']; cake: CakeItem }>(
        `/storefront/${slug}/cakes/${cakeSlug}`,
      ),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream text-mocha">
        Loading cake details...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-cream text-espresso">
        <h1 className="font-display text-3xl font-bold">Cake Not Found</h1>
        <p className="mt-2 text-mocha">
          {error instanceof Error ? error.message : 'Unable to load cake.'}
        </p>
        <Link
          to="/b/$slug"
          params={{ slug }}
          className="mt-5 px-5 py-2.5 bg-espresso text-cream rounded-full text-sm font-semibold"
        >
          Back to Storefront
        </Link>
      </div>
    );
  }

  const { bakery, cake } = data;

  return (
    <div className="min-h-screen pb-16 bg-cream text-espresso">
      <header className="bg-cream/95 backdrop-blur border-b border-latte sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            to="/b/$slug"
            params={{ slug }}
            className="inline-flex items-center gap-1.5 text-sm text-mocha font-medium hover:text-espresso"
          >
            <ArrowLeft className="w-4 h-4" />
            {bakery.name}
          </Link>
          <Link
            to="/b/$slug/track"
            params={{ slug }}
            className="px-4 py-1.5 rounded-full bg-espresso text-cream text-xs font-semibold hover:bg-mocha"
          >
            Track Order
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 mt-8 grid md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-6 space-y-3">
          <div className="aspect-[4/3] rounded-3xl overflow-hidden border border-latte bg-white">
            {cake.images[0] ? (
              <img
                src={cake.images[0]}
                alt={cake.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-caramel/50">
                <ShoppingBag className="w-16 h-16" />
              </div>
            )}
          </div>
          {cake.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {cake.images.slice(1).map((imgUrl, idx) => (
                <img
                  key={idx}
                  src={imgUrl}
                  alt={`${cake.name} ${idx + 2}`}
                  className="aspect-square rounded-2xl object-cover border border-latte"
                />
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-6 bg-white rounded-3xl border border-latte p-6 md:p-8 space-y-5">
          {cake.category && (
            <span className="inline-block px-3 py-1 rounded-full bg-latte/50 text-espresso text-xs font-semibold">
              {cake.category.name}
            </span>
          )}
          <h1 className="font-display text-3xl md:text-4xl font-bold text-espresso">
            {cake.name}
          </h1>
          <p className="text-2xl font-bold text-caramel">
            {formatETB(cake.basePrice)}
            <span className="text-xs font-normal text-mocha ml-2">
              base price
            </span>
          </p>

          {cake.description && (
            <p className="text-sm text-mocha leading-relaxed">
              {cake.description}
            </p>
          )}

          <div className="flex items-center gap-2 text-xs text-mocha bg-cream px-3.5 py-2.5 rounded-2xl border border-latte">
            <Calendar className="w-4 h-4 text-caramel" />
            <span>
              Requires at least <strong>{cake.prepDaysRequired} day(s)</strong>{' '}
              advance booking • {bakery.depositPercentage}% deposit
            </span>
          </div>

          {cake.optionGroups.length > 0 && (
            <div className="space-y-2 border-t border-latte pt-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-mocha">
                Available Customizations
              </h2>
              {cake.optionGroups.map((group) => (
                <div key={group.id} className="text-xs text-espresso">
                  <strong>{group.name}:</strong>{' '}
                  <span className="text-mocha">
                    {group.options.map((o) => o.label).join(' • ')}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowOrderModal(true)}
              className="flex-1 py-3 px-6 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha transition"
            >
              Customize &amp; Order
            </button>
            {bakery.whatsappNumber && (
              <a
                href={buildWhatsAppLink(
                  bakery.whatsappNumber,
                  `Hi ${bakery.name}, I'm interested in "${cake.name}".`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800"
              >
                <MessageCircle className="w-4 h-4" />
                Inquire
              </a>
            )}
          </div>
        </div>
      </main>

      {showOrderModal && (
        <OrderModal
          bakery={bakery}
          cake={cake}
          onClose={() => setShowOrderModal(false)}
        />
      )}
    </div>
  );
}
