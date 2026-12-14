import { createFileRoute, Link } from '@tanstack/react-router';
import {
  ArrowRight,
  Bell,
  Cake,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  QrCode,
  ShoppingBag,
  Sparkles,
  Store,
  Users,
  XCircle,
} from 'lucide-react';

export const Route = createFileRoute('/')({
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-cream text-espresso">
      <header className="border-b border-latte bg-cream/95 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <Cake className="w-6 h-6 text-caramel" />
            <span className="font-display text-2xl font-bold tracking-tight text-espresso">
              CakeHub
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-mocha">
            <a href="#problem" className="hover:text-espresso transition">
              Why CakeHub
            </a>
            <a href="#how-it-works" className="hover:text-espresso transition">
              How It Works
            </a>
            <a href="#features" className="hover:text-espresso transition">
              Features
            </a>
            <Link
              to="/b/$slug"
              params={{ slug: 'sweet-addis' }}
              className="hover:text-espresso transition"
            >
              Live Demo
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              to="/b/$slug"
              params={{ slug: 'sweet-addis' }}
              className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-espresso border border-latte bg-white rounded-full hover:bg-latte/40 transition"
            >
              View Demo Store
            </Link>
            <Link
              to="/admin"
              className="px-5 py-2 text-xs font-semibold bg-espresso text-cream hover:bg-mocha rounded-full transition"
            >
              Bakery Login
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Pitch Section */}
        <section className="max-w-6xl mx-auto px-4 py-14 md:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-latte/60 border border-latte text-[11px] font-semibold tracking-[0.14em] uppercase text-espresso mb-5">
              <Sparkles className="w-3.5 h-3.5 text-caramel" />
              SaaS Platform for Ethiopian Bakeries &amp; Cake Makers
            </span>
            <h1 className="font-display text-4xl md:text-5xl lg:text-[54px] font-bold text-espresso leading-[1.1] tracking-tight">
              Turn Telegram &amp; WhatsApp Cake Inquiries Into{' '}
              <span className="italic text-caramel font-medium">Organized</span>{' '}
              Online Orders.
            </h1>
            <p className="mt-5 text-base md:text-lg text-mocha max-w-2xl leading-relaxed">
              CakeHub gives every bakery a standardized digital storefront,
              cake customizer, booking calendar, and Telebirr/CBE deposit
              tracker — so you stop sending dozens of photos in chat and never
              miss or double-book an order.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha transition shadow-sm"
              >
                <Store className="w-4 h-4" />
                Launch Your Bakery Storefront
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/b/$slug"
                params={{ slug: 'sweet-addis' }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-espresso/30 bg-white text-espresso text-sm font-semibold hover:bg-latte/40 transition"
              >
                <ShoppingBag className="w-4 h-4 text-caramel" />
                Explore Live Demo Bakery
              </Link>
            </div>
            <p className="mt-4 text-xs text-mocha/80">
              Works on any phone as a fast PWA • Shareable via QR code,
              Instagram, Telegram &amp; WhatsApp
            </p>
          </div>

          {/* Product Preview Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-latte bg-white p-5 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-latte/70 pb-3">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-caramel font-bold">
                    Standardized Bakery Storefront
                  </span>
                  <p className="font-display text-lg font-bold text-espresso">
                    cakehub.et/b/sweet-addis
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold">
                  Live Demo
                </span>
              </div>

              <div className="rounded-2xl overflow-hidden border border-latte bg-cream">
                <img
                  src="https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&auto=format&fit=crop"
                  alt="CakeHub storefront preview"
                  className="w-full h-44 object-cover"
                />
                <div className="p-3.5 flex items-center justify-between">
                  <div>
                    <p className="font-display font-bold text-espresso text-sm">
                      Classic Vanilla Berry Celebration
                    </p>
                    <p className="text-xs text-mocha">
                      Size • Filling • Custom Text • Booking Date
                    </p>
                  </div>
                  <span className="text-xs font-bold text-caramel">
                    2,800 ETB
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-espresso text-cream p-3.5 flex items-start gap-3">
                <Bell className="w-4 h-4 text-caramel shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed">
                  <strong className="text-caramel">Instant Telegram Alert:</strong>{' '}
                  New order #CH-261214-A9K2 • 2 Kg Strawberry • 50% Deposit
                  Submitted
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem vs Solution */}
        <section id="problem" className="bg-espresso text-cream py-16">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs uppercase tracking-[0.2em] text-caramel font-semibold">
                Why CakeHub Exists
              </span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mt-2">
                Built to Replace Manual Chat Chaos
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="rounded-3xl border border-mocha/60 bg-[#36251E] p-6 md:p-8 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-red-950/60 text-red-200 text-xs font-semibold">
                  Before CakeHub (Telegram &amp; WhatsApp)
                </span>
                <ul className="space-y-3 text-sm text-latte/90">
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                    Sending 20–30 cake photos manually for every customer inquiry
                  </li>
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                    Cake inscriptions, sizes, and pickup dates buried in long chats
                  </li>
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                    Accidental double-bookings on busy weekends and holidays
                  </li>
                  <li className="flex items-start gap-2.5">
                    <XCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />
                    Chasing Telebirr/CBE deposit screenshots across threads
                  </li>
                </ul>
              </div>

              <div className="rounded-3xl border border-caramel/50 bg-[#3D2A22] p-6 md:p-8 space-y-4">
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-950/70 text-emerald-200 text-xs font-semibold">
                  With CakeHub SaaS
                </span>
                <ul className="space-y-3 text-sm text-cream">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    One standardized digital catalogue link &amp; printable QR poster
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    Customers pick size, flavor, inscription &amp; reference photo
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    Smart booking calendar with daily order caps &amp; blocked dates
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    Deposit receipt tracking, live order status &amp; Telegram alerts
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="max-w-6xl mx-auto px-4 py-16">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs uppercase tracking-[0.2em] text-caramel font-semibold">
              How It Works
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-espresso mt-2">
              Go Live in Three Simple Steps
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-3xl border border-latte p-6 space-y-3">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-espresso text-cream text-xs font-bold">
                1
              </span>
              <h3 className="font-display text-xl font-bold text-espresso">
                Set Up Your Storefront
              </h3>
              <p className="text-sm text-mocha leading-relaxed">
                Register your bakery, upload your cake designs with sizes and
                flavors, and add your CBE/Telebirr deposit instructions.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-latte p-6 space-y-3">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-espresso text-cream text-xs font-bold">
                2
              </span>
              <h3 className="font-display text-xl font-bold text-espresso">
                Share Your Link &amp; QR Poster
              </h3>
              <p className="text-sm text-mocha leading-relaxed">
                Put your standardized storefront link in your Telegram,
                WhatsApp, and Instagram bio, or download your counter QR poster.
              </p>
            </div>

            <div className="bg-white rounded-3xl border border-latte p-6 space-y-3">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-espresso text-cream text-xs font-bold">
                3
              </span>
              <h3 className="font-display text-xl font-bold text-espresso">
                Receive &amp; Fulfill Orders
              </h3>
              <p className="text-sm text-mocha leading-relaxed">
                Get instant Telegram alerts on new orders, verify deposit
                receipts in one click, and let customers track progress live.
              </p>
            </div>
          </div>
        </section>

        {/* Platform Features */}
        <section id="features" className="max-w-6xl mx-auto px-4 pb-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs uppercase tracking-[0.2em] text-caramel font-semibold">
              Everything Included
            </span>
            <h2 className="font-display text-3xl font-bold text-espresso mt-2">
              Standardized Tools for Every Bakery
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <FeatureCard
              icon={<ShoppingBag className="w-6 h-6 text-caramel" />}
              title="Digital Catalogue & Customizer"
              description="Categories, search, custom size/flavor options, cake inscriptions, and inspiration photo uploads."
            />
            <FeatureCard
              icon={<CalendarCheck className="w-6 h-6 text-caramel" />}
              title="Booking Calendar & Limits"
              description="Enforce prep lead days, set daily order caps, and block holidays or fully booked dates."
            />
            <FeatureCard
              icon={<CreditCard className="w-6 h-6 text-caramel" />}
              title="Deposit Payment Verification"
              description="Calculate required deposits automatically and verify Telebirr or CBE transfer receipts."
            />
            <FeatureCard
              icon={<Bell className="w-6 h-6 text-caramel" />}
              title="Instant Telegram Alerts"
              description="Bakery owners receive real-time Telegram notifications whenever an order or deposit is submitted."
            />
            <FeatureCard
              icon={<QrCode className="w-6 h-6 text-caramel" />}
              title="Printable QR Code Poster"
              description="Generate and download a branded PNG poster for your shop counter, boxes, and social bios."
            />
            <FeatureCard
              icon={<Users className="w-6 h-6 text-caramel" />}
              title="Owner & Staff Access Control"
              description="Add bakers and cashiers to manage daily orders while keeping pricing and bank settings owner-only."
            />
          </div>
        </section>

        {/* Bottom Pitch CTA */}
        <section className="max-w-6xl mx-auto px-4 pb-20">
          <div className="rounded-3xl bg-espresso text-cream p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold">
                Ready to see CakeHub in action?
              </h2>
              <p className="mt-2 text-sm text-latte/85 max-w-xl">
                Browse the standardized Sweet Addis Bakery storefront as a
                customer, or open the Bakery Admin dashboard to manage cakes
                and orders.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/b/$slug"
                params={{ slug: 'sweet-addis' }}
                className="px-6 py-3 rounded-full bg-caramel text-espresso text-sm font-bold hover:bg-latte transition"
              >
                Open Demo Storefront
              </Link>
              <Link
                to="/admin"
                className="px-6 py-3 rounded-full border border-latte/40 text-cream text-sm font-semibold hover:bg-[#36251E] transition"
              >
                Register Your Bakery
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-latte py-6 text-center text-xs text-mocha">
        CakeHub SaaS — Digital Cake Catalogue &amp; Ordering Platform
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white rounded-3xl border border-latte p-6 space-y-2.5">
      {icon}
      <h3 className="font-display text-lg font-bold text-espresso">{title}</h3>
      <p className="text-sm text-mocha leading-relaxed">{description}</p>
    </div>
  );
}
