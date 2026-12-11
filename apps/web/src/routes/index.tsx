import { createFileRoute, Link } from '@tanstack/react-router';
import {
  Cake,
  CalendarCheck,
  QrCode,
  ShoppingBag,
  Sparkles,
  Store,
} from 'lucide-react';

export const Route = createFileRoute('/')({
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream text-espresso">
      <header className="border-b border-latte bg-cream/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <Cake className="w-6 h-6 text-caramel" />
            <span className="font-display text-2xl font-bold tracking-tight text-espresso">
              CakeHub
            </span>
          </Link>
          <nav className="flex items-center gap-3">
            <Link
              to="/b/$slug"
              params={{ slug: 'sweet-addis' }}
              className="px-4 py-2 text-sm font-medium text-mocha hover:text-espresso transition"
            >
              Demo Storefront
            </Link>
            <Link
              to="/admin"
              className="px-5 py-2 text-sm font-semibold bg-espresso text-cream hover:bg-mocha rounded-full transition"
            >
              Bakery Admin
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 py-14 md:py-20 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-7">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] uppercase text-caramel mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              Crafted for Bakeries &amp; Patisseries
            </span>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-espresso leading-[1.1] tracking-tight">
              Every Slice Tells a{' '}
              <span className="italic text-caramel font-medium">Sweet</span>{' '}
              Digital Story.
            </h1>
            <p className="mt-5 text-base md:text-lg text-mocha max-w-xl leading-relaxed">
              Replace endless Telegram and WhatsApp photo threads with an
              artisan PWA storefront. Customers browse your catalogue,
              customize flavors, pick booking dates, and submit deposits in
              minutes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/b/$slug"
                params={{ slug: 'sweet-addis' }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha transition shadow-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                Explore Sweet Addis Demo
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-espresso/30 text-espresso text-sm font-semibold hover:bg-latte/40 transition"
              >
                <Store className="w-4 h-4" />
                Open Bakery Dashboard
              </Link>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border border-latte bg-white shadow-md">
              <img
                src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=900&auto=format&fit=crop"
                alt="Artisan chocolate celebration cake"
                className="w-full aspect-[4/3] object-cover"
              />
              <div className="p-5 flex items-center justify-between bg-white">
                <div>
                  <span className="text-[11px] uppercase tracking-widest text-caramel font-semibold">
                    Live Storefront
                  </span>
                  <p className="font-display text-lg font-bold text-espresso">
                    Sweet Addis Bakery
                  </p>
                </div>
                <Link
                  to="/b/$slug"
                  params={{ slug: 'sweet-addis' }}
                  className="px-4 py-2 rounded-full bg-latte/60 text-espresso text-xs font-semibold hover:bg-latte transition"
                >
                  View Menu
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-espresso text-cream py-16">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center max-w-xl mx-auto mb-12">
              <span className="text-xs uppercase tracking-[0.2em] text-caramel font-semibold">
                Built for Modern Bakeries
              </span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mt-2">
                From Inquiry to Celebration
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-mocha/50 bg-[#36251E] p-6">
                <QrCode className="w-7 h-7 text-caramel mb-4" />
                <h3 className="font-display text-xl font-bold text-cream">
                  QR &amp; Social Storefront
                </h3>
                <p className="mt-2 text-sm text-latte/85 leading-relaxed">
                  Share one clean link or printable QR code across Instagram,
                  Telegram, and WhatsApp instead of sending dozens of photos.
                </p>
              </div>
              <div className="rounded-2xl border border-mocha/50 bg-[#36251E] p-6">
                <CalendarCheck className="w-7 h-7 text-caramel mb-4" />
                <h3 className="font-display text-xl font-bold text-cream">
                  Smart Booking Calendar
                </h3>
                <p className="mt-2 text-sm text-latte/85 leading-relaxed">
                  Enforce preparation lead times, set daily order caps, and
                  block holidays so you never double-book a busy weekend.
                </p>
              </div>
              <div className="rounded-2xl border border-mocha/50 bg-[#36251E] p-6">
                <Cake className="w-7 h-7 text-caramel mb-4" />
                <h3 className="font-display text-xl font-bold text-cream">
                  Deposits &amp; Live Tracking
                </h3>
                <p className="mt-2 text-sm text-latte/85 leading-relaxed">
                  Collect Telebirr or CBE deposit receipts, verify payments in
                  one click, and let customers track their cake order online.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
