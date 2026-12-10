import { createFileRoute, Link } from '@tanstack/react-router';
import { Cake, CalendarCheck, QrCode, ShoppingBag, Store } from 'lucide-react';

export const Route = createFileRoute('/')({
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-amber-200/70 bg-white/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-bold text-xl text-amber-900">
            <Cake className="w-6 h-6 text-amber-700" />
            <span>CakeHub</span>
          </div>
          <nav className="flex items-center gap-3">
            <Link
              to="/b/$slug"
              params={{ slug: 'sweet-addis' }}
              className="px-4 py-2 text-sm font-medium text-amber-900 hover:bg-amber-50 rounded-lg transition"
            >
              Demo Storefront
            </Link>
            <Link
              to="/admin"
              className="px-4 py-2 text-sm font-medium bg-amber-700 text-white hover:bg-amber-800 rounded-lg transition"
            >
              Bakery Admin
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 py-16 md:py-24 text-center">
          <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold tracking-wide uppercase mb-4">
            Built for Bakeries & Cake Makers
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold text-stone-900 tracking-tight max-w-3xl mx-auto leading-tight">
            Your Bakery&apos;s Digital Cake Catalogue &amp; Ordering Hub
          </h1>
          <p className="mt-5 text-lg text-stone-600 max-w-2xl mx-auto">
            Stop sending dozens of photos on Telegram and WhatsApp. Give your
            customers a beautiful PWA storefront to browse designs, customize
            cakes, pick booking dates, and submit deposits.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/b/$slug"
              params={{ slug: 'sweet-addis' }}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-700 text-white font-semibold hover:bg-amber-800 transition shadow-sm"
            >
              <ShoppingBag className="w-5 h-5" />
              Explore Sweet Addis Demo
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-stone-300 text-stone-800 font-semibold hover:bg-stone-50 transition"
            >
              <Store className="w-5 h-5" />
              Open Bakery Dashboard
            </Link>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 pb-20 grid md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm">
            <QrCode className="w-8 h-8 text-amber-700 mb-3" />
            <h3 className="font-bold text-lg text-stone-900">
              QR &amp; Social Sharing
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Share your storefront link or printable QR code on Instagram,
              Telegram, and WhatsApp so customers browse effortlessly.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm">
            <CalendarCheck className="w-8 h-8 text-amber-700 mb-3" />
            <h3 className="font-bold text-lg text-stone-900">
              Smart Booking Calendar
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Control daily order capacity, block holidays, and enforce lead
              times for custom wedding and celebration cakes.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm">
            <Cake className="w-8 h-8 text-amber-700 mb-3" />
            <h3 className="font-bold text-lg text-stone-900">
              Deposits &amp; Order Tracking
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Collect CBE or Telebirr deposit receipts, verify payments in one
              click, and let customers track their cake status live.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
