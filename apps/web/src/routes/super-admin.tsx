import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import {
  Cake,
  CheckCircle2,
  ExternalLink,
  LogOut,
  Search,
  ShieldCheck,
  Store,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { apiFetch } from '~/lib/api';

export const Route = createFileRoute('/super-admin')({
  component: SuperAdminPage,
});

interface SuperSession {
  accessToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

interface OverviewStats {
  totalBakeries: number;
  activeBakeries: number;
  suspendedBakeries: number;
  totalCakes: number;
  totalOrders: number;
}

interface BakeryRow {
  id: string;
  name: string;
  slug: string;
  phone: string;
  city: string;
  isActive: boolean;
  createdAt: string;
  users: Array<{ id: string; name: string; email: string; phone: string | null }>;
  _count: { cakes: number; orders: number };
}

function SuperAdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<SuperSession['user'] | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('cakehub_super_token');
    if (saved) {
      setToken(saved);
      apiFetch<SuperSession['user']>('/auth/me', { token: saved })
        .then(setUser)
        .catch(() => {
          localStorage.removeItem('cakehub_super_token');
          setToken(null);
        });
    }
  }, []);

  if (!token || !user) {
    return (
      <SuperLoginScreen
        onAuthenticated={(session) => {
          localStorage.setItem('cakehub_super_token', session.accessToken);
          setToken(session.accessToken);
          setUser(session.user);
        }}
      />
    );
  }

  if (user.role !== 'SUPER_ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-cream text-espresso">
        <div className="bg-white rounded-3xl border border-latte p-8 max-w-md w-full text-center space-y-4">
          <ShieldCheck className="w-10 h-10 text-caramel mx-auto" />
          <h1 className="font-display text-2xl font-bold">
            Super Admin Access Required
          </h1>
          <p className="text-sm text-mocha">
            Signed in as <strong>{user.email}</strong> ({user.role}). Please
            sign in with a <code>SUPER_ADMIN</code> account.
          </p>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('cakehub_super_token');
              setToken(null);
              setUser(null);
            }}
            className="px-5 py-2.5 rounded-full bg-espresso text-cream text-sm font-semibold"
          >
            Switch Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <SuperAdminDashboard
      token={token}
      user={user}
      onLogout={() => {
        localStorage.removeItem('cakehub_super_token');
        setToken(null);
        setUser(null);
      }}
    />
  );
}

function SuperLoginScreen({
  onAuthenticated,
}: {
  onAuthenticated: (s: SuperSession) => void;
}) {
  const [email, setEmail] = useState('admin@cakehub.et');
  const [password, setPassword] = useState('Admin123!');

  const mutation = useMutation({
    mutationFn: () =>
      apiFetch<SuperSession>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    onSuccess: onAuthenticated,
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-cream text-espresso">
      <div className="bg-white rounded-3xl border border-latte shadow-sm max-w-md w-full p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-display font-bold text-xl text-espresso">
            <ShieldCheck className="w-6 h-6 text-caramel" />
            <span>CakeHub Super Admin</span>
          </div>
          <Link to="/" className="text-xs text-mocha hover:underline">
            Home
          </Link>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
          className="space-y-3"
        >
          <input
            type="email"
            required
            placeholder="Super Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-latte text-sm"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-latte text-sm"
          />

          {mutation.error && (
            <p className="text-xs text-red-700">{mutation.error.message}</p>
          )}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full py-2.5 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha"
          >
            {mutation.isPending ? 'Signing in...' : 'Sign In as Super Admin'}
          </button>
        </form>
      </div>
    </div>
  );
}

function SuperAdminDashboard({
  token,
  user,
  onLogout,
}: {
  token: string;
  user: SuperSession['user'];
  onLogout: () => void;
}) {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: overview } = useQuery({
    queryKey: ['super-overview'],
    queryFn: () => apiFetch<OverviewStats>('/super-admin/overview', { token }),
  });

  const { data: bakeries = [], isLoading } = useQuery({
    queryKey: ['super-bakeries', search],
    queryFn: () => {
      const qs = search.trim()
        ? `?search=${encodeURIComponent(search.trim())}`
        : '';
      return apiFetch<BakeryRow[]>(`/super-admin/bakeries${qs}`, { token });
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiFetch(`/super-admin/bakeries/${id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['super-bakeries'] });
      qc.invalidateQueries({ queryKey: ['super-overview'] });
    },
  });

  return (
    <div className="min-h-screen pb-16 bg-cream text-espresso">
      <header className="bg-espresso text-cream sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-caramel" />
            <div>
              <h1 className="font-display font-bold leading-tight">
                CakeHub Platform Control
              </h1>
              <span className="text-xs text-latte/80">{user.email}</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/admin"
              className="px-3.5 py-1.5 rounded-full bg-[#36251E] text-latte text-xs font-semibold hover:bg-mocha"
            >
              Bakery Admin
            </Link>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-mocha text-xs font-medium text-cream hover:bg-[#36251E]"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-6 space-y-6">
        {overview && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard label="Total Bakeries" value={overview.totalBakeries} />
            <StatCard label="Active" value={overview.activeBakeries} />
            <StatCard label="Suspended" value={overview.suspendedBakeries} />
            <StatCard label="Platform Cakes" value={overview.totalCakes} />
            <StatCard label="Platform Orders" value={overview.totalOrders} />
          </div>
        )}

        <div className="bg-white rounded-3xl border border-latte p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-caramel" />
              <h2 className="font-display text-xl font-bold text-espresso">
                Onboarded Bakeries
              </h2>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-mocha/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bakery, slug, or city..."
                className="w-full pl-10 pr-4 py-2 rounded-full border border-latte bg-cream text-sm"
              />
            </div>
          </div>

          {isLoading ? (
            <p className="text-sm text-mocha py-8 text-center">
              Loading bakeries...
            </p>
          ) : bakeries.length === 0 ? (
            <p className="text-sm text-mocha py-8 text-center">
              No bakeries found.
            </p>
          ) : (
            <div className="divide-y divide-latte/70">
              {bakeries.map((b) => {
                const owner = b.users[0];
                return (
                  <div
                    key={b.id}
                    className="py-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="font-display text-lg font-bold text-espresso">
                          {b.name}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            b.isActive
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {b.isActive ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          {b.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </div>
                      <p className="text-xs text-mocha">
                        <code>/b/{b.slug}</code> • {b.city} • {b.phone}
                        {owner ? ` • Owner: ${owner.name} (${owner.email})` : ''}
                      </p>
                      <p className="text-xs text-mocha/80 flex items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Cake className="w-3.5 h-3.5 text-caramel" />
                          {b._count.cakes} cakes
                        </span>
                        <span>{b._count.orders} orders</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                      <Link
                        to="/b/$slug"
                        params={{ slug: b.slug }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-latte bg-cream text-espresso text-xs font-semibold hover:bg-latte/40"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Storefront
                      </Link>
                      <button
                        type="button"
                        disabled={toggleMutation.isPending}
                        onClick={() =>
                          toggleMutation.mutate({
                            id: b.id,
                            isActive: !b.isActive,
                          })
                        }
                        className={`px-4 py-1.5 rounded-full text-xs font-semibold transition ${
                          b.isActive
                            ? 'bg-red-700 text-white hover:bg-red-800'
                            : 'bg-emerald-700 text-white hover:bg-emerald-800'
                        }`}
                      >
                        {b.isActive ? 'Suspend' : 'Activate'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-2xl border border-latte p-4">
      <span className="text-xs text-mocha block">{label}</span>
      <span className="font-display text-2xl font-bold text-espresso mt-1 block">
        {value}
      </span>
    </div>
  );
}
