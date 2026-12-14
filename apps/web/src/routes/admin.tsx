import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { formatETB, ORDER_STATUSES, type OrderStatus } from '@cakehub/shared';
import {
  Cake,
  CalendarOff,
  Check,
  Copy,
  Download,
  ExternalLink,
  LogOut,
  Plus,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useRef, useState } from 'react';
import { apiFetch, uploadFile } from '~/lib/api';

export const Route = createFileRoute('/admin')({
  component: AdminPage,
});

interface AuthSession {
  accessToken: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
    bakery: { id: string; name: string; slug: string } | null;
  };
}

function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthSession['user'] | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('cakehub_token');
    if (saved) {
      setToken(saved);
      apiFetch<AuthSession['user']>('/auth/me', { token: saved })
        .then(setUser)
        .catch(() => {
          localStorage.removeItem('cakehub_token');
          setToken(null);
        });
    }
  }, []);

  if (!token || !user) {
    return (
      <AuthScreen
        onAuthenticated={(session) => {
          localStorage.setItem('cakehub_token', session.accessToken);
          setToken(session.accessToken);
          setUser(session.user);
        }}
      />
    );
  }

  if (user.role === 'SUPER_ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-cream text-espresso">
        <div className="bg-white rounded-3xl border border-latte p-8 max-w-md w-full text-center space-y-4">
          <h1 className="font-display text-2xl font-bold">
            Platform Super Admin Account
          </h1>
          <p className="text-sm text-mocha">
            You are signed in as <strong>{user.email}</strong> (Super Admin).
            Use the Platform Control panel to manage bakeries, or sign in with a
            Bakery Owner/Staff account.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/super-admin"
              className="px-5 py-2.5 rounded-full bg-espresso text-cream text-sm font-semibold"
            >
              Go to Super Admin
            </Link>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('cakehub_token');
                setToken(null);
                setUser(null);
              }}
              className="px-5 py-2.5 rounded-full border border-latte text-espresso text-sm font-semibold"
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminDashboard
      token={token}
      user={user}
      onLogout={() => {
        localStorage.removeItem('cakehub_token');
        setToken(null);
        setUser(null);
      }}
    />
  );
}

function AuthScreen({
  onAuthenticated,
}: {
  onAuthenticated: (s: AuthSession) => void;
}) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('owner@sweetaddis.et');
  const [password, setPassword] = useState('Bakery123!');
  const [bakeryName, setBakeryName] = useState('');
  const [slug, setSlug] = useState('');
  const [phone, setPhone] = useState('+2519');
  const [ownerName, setOwnerName] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      mode === 'login'
        ? apiFetch<AuthSession>('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
          })
        : apiFetch<AuthSession>('/auth/register-bakery', {
            method: 'POST',
            body: JSON.stringify({
              bakeryName,
              slug,
              phone,
              ownerName,
              email,
              password,
              city: 'Addis Ababa',
            }),
          }),
    onSuccess: onAuthenticated,
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-latte shadow-sm max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2 font-display font-bold text-xl text-espresso">
            <Cake className="w-6 h-6 text-caramel" />
            <span>Bakery Admin</span>
          </div>
          <Link to="/" className="text-xs text-mocha hover:underline">
            Home
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2 mb-5 bg-stone-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`py-2 rounded-lg text-sm font-semibold ${
              mode === 'login' ? 'bg-white shadow-sm text-stone-900' : 'text-stone-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`py-2 rounded-lg text-sm font-semibold ${
              mode === 'register' ? 'bg-white shadow-sm text-stone-900' : 'text-stone-600'
            }`}
          >
            Register Bakery
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
          className="space-y-3"
        >
          {mode === 'register' && (
            <>
              <input
                type="text"
                required
                placeholder="Bakery Name"
                value={bakeryName}
                onChange={(e) => {
                  setBakeryName(e.target.value);
                  setSlug(
                    e.target.value
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/(^-|-$)/g, ''),
                  );
                }}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Storefront Slug (e.g. my-bakery)"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
              <input
                type="text"
                required
                placeholder="Owner Full Name"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
              <input
                type="tel"
                required
                placeholder="Phone (+2519...)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
            </>
          )}

          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-stone-200 text-sm"
          />

          {mutation.error && (
            <p className="text-xs text-red-600">{mutation.error.message}</p>
          )}

          <button
            type="submit"
            disabled={mutation.isPending}
            className="w-full py-2.5 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha"
          >
            {mutation.isPending
              ? 'Please wait...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Bakery Storefront'}
          </button>
        </form>
      </div>
    </div>
  );
}

function AdminDashboard({
  token,
  user,
  onLogout,
}: {
  token: string;
  user: AuthSession['user'];
  onLogout: () => void;
}) {
  const qc = useQueryClient();
  const isOwner = user.role === 'BAKERY_OWNER';
  const [tab, setTab] = useState<'orders' | 'catalogue' | 'calendar' | 'staff' | 'settings'>('orders');

  const { data: overview } = useQuery({
    queryKey: ['admin-overview'],
    queryFn: () =>
      apiFetch<{
        totalOrders: number;
        pendingOrders: number;
        pendingDeposits: number;
        totalCakes: number;
      }>('/admin/overview', { token }),
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () =>
      apiFetch<
        Array<{
          id: string;
          orderNumber: string;
          customerName: string;
          customerPhone: string;
          fulfillmentType: string;
          eventDate: string;
          status: OrderStatus;
          totalAmount: string | number;
          depositRequired: string | number;
          items: Array<{
            id: string;
            quantity: number;
            customText: string | null;
            referenceImageUrl: string | null;
            cake: { name: string };
          }>;
          deposits: Array<{
            id: string;
            amount: string | number;
            method: string;
            referenceCode: string | null;
            receiptImageUrl: string | null;
            status: string;
          }>;
        }>
      >('/admin/orders', { token }),
  });

  interface AdminCake {
    id: string;
    name: string;
    slug: string;
    basePrice: string | number;
    isAvailable: boolean;
    category: { name: string } | null;
    optionGroups: Array<{
      id: string;
      name: string;
      isRequired: boolean;
      options: Array<{ id: string; label: string; priceDelta: string | number }>;
    }>;
  }

  const { data: cakes = [] } = useQuery({
    queryKey: ['admin-cakes'],
    queryFn: () => apiFetch<AdminCake[]>('/admin/cakes', { token }),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () =>
      apiFetch<Array<{ id: string; name: string; slug: string }>>(
        '/admin/categories',
        { token },
      ),
  });

  const { data: blockedDates = [] } = useQuery({
    queryKey: ['admin-blocked-dates'],
    queryFn: () =>
      apiFetch<Array<{ id: string; date: string; reason: string | null }>>(
        '/admin/blocked-dates',
        { token },
      ),
  });

  const { data: bakery } = useQuery({
    queryKey: ['admin-bakery'],
    queryFn: () =>
      apiFetch<{
        id: string;
        name: string;
        slug: string;
        description: string | null;
        logoUrl: string | null;
        coverUrl: string | null;
        phone: string;
        whatsappNumber: string | null;
        telegramUsername: string | null;
        telegramChatId: string | null;
        address: string | null;
        city: string;
        depositPercentage: number;
        paymentInstructions: string | null;
        dailyOrderLimit: number;
      }>('/admin/bakery', { token }),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      apiFetch(`/admin/orders/${id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    },
  });

  const verifyDepositMutation = useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: 'VERIFIED' | 'REJECTED';
    }) =>
      apiFetch(`/admin/deposits/${id}/verify`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    },
  });

  const [newCakeName, setNewCakeName] = useState('');
  const [newCakePrice, setNewCakePrice] = useState('');
  const [newCakeCategory, setNewCakeCategory] = useState('');
  const [newCakeImage, setNewCakeImage] = useState('');

  const addCakeMutation = useMutation({
    mutationFn: () =>
      apiFetch('/admin/cakes', {
        method: 'POST',
        token,
        body: JSON.stringify({
          name: newCakeName,
          slug: `${newCakeName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')}-${Date.now().toString().slice(-4)}`,
          basePrice: Number(newCakePrice),
          categoryId: newCakeCategory || undefined,
          images: newCakeImage ? [newCakeImage] : [],
        }),
      }),
    onSuccess: () => {
      setNewCakeName('');
      setNewCakePrice('');
      setNewCakeImage('');
      qc.invalidateQueries({ queryKey: ['admin-cakes'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    },
  });

  const deleteCakeMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/admin/cakes/${id}`, { method: 'DELETE', token }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-cakes'] });
      qc.invalidateQueries({ queryKey: ['admin-overview'] });
    },
  });

  const toggleCakeMutation = useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
      apiFetch(`/admin/cakes/${id}`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ isAvailable }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-cakes'] }),
  });

  const [newCategoryName, setNewCategoryName] = useState('');
  const addCategoryMutation = useMutation({
    mutationFn: () =>
      apiFetch('/admin/categories', {
        method: 'POST',
        token,
        body: JSON.stringify({
          name: newCategoryName,
          slug: newCategoryName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, ''),
          sortOrder: categories.length + 1,
        }),
      }),
    onSuccess: () => {
      setNewCategoryName('');
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/admin/categories/${id}`, { method: 'DELETE', token }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      qc.invalidateQueries({ queryKey: ['admin-cakes'] });
    },
  });

  const [editingOptionsCake, setEditingOptionsCake] = useState<{
    id: string;
    name: string;
    optionGroups: Array<{
      name: string;
      isRequired: boolean;
      options: Array<{ label: string; priceDelta: number }>;
    }>;
  } | null>(null);

  const [blockDate, setBlockDate] = useState('');
  const [blockReason, setBlockReason] = useState('');
  const addBlockedMutation = useMutation({
    mutationFn: () =>
      apiFetch('/admin/blocked-dates', {
        method: 'POST',
        token,
        body: JSON.stringify({ date: blockDate, reason: blockReason || undefined }),
      }),
    onSuccess: () => {
      setBlockDate('');
      setBlockReason('');
      qc.invalidateQueries({ queryKey: ['admin-blocked-dates'] });
    },
  });

  const removeBlockedMutation = useMutation({
    mutationFn: (id: string) =>
      apiFetch(`/admin/blocked-dates/${id}`, { method: 'DELETE', token }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-blocked-dates'] }),
  });

  const [bakeryName, setBakeryName] = useState('');
  const [bakeryDescription, setBakeryDescription] = useState('');
  const [bakeryPhone, setBakeryPhone] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [telegramUsername, setTelegramUsername] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [bakeryAddress, setBakeryAddress] = useState('');
  const [bakeryCity, setBakeryCity] = useState('Addis Ababa');
  const [depositPercentage, setDepositPercentage] = useState('50');
  const [logoUrl, setLogoUrl] = useState('');
  const [coverUrl, setCoverUrl] = useState('');
  const [paymentInstructions, setPaymentInstructions] = useState('');
  const [dailyLimit, setDailyLimit] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const qrContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (bakery) {
      setBakeryName(bakery.name);
      setBakeryDescription(bakery.description ?? '');
      setBakeryPhone(bakery.phone);
      setWhatsappNumber(bakery.whatsappNumber ?? '');
      setTelegramUsername(bakery.telegramUsername ?? '');
      setTelegramChatId(bakery.telegramChatId ?? '');
      setBakeryAddress(bakery.address ?? '');
      setBakeryCity(bakery.city);
      setDepositPercentage(String(bakery.depositPercentage));
      setLogoUrl(bakery.logoUrl ?? '');
      setCoverUrl(bakery.coverUrl ?? '');
      setPaymentInstructions(bakery.paymentInstructions ?? '');
      setDailyLimit(String(bakery.dailyOrderLimit));
    }
  }, [bakery]);

  const updateSettingsMutation = useMutation({
    mutationFn: () =>
      apiFetch('/admin/bakery', {
        method: 'PATCH',
        token,
        body: JSON.stringify({
          name: bakeryName,
          description: bakeryDescription || null,
          phone: bakeryPhone,
          whatsappNumber: whatsappNumber || null,
          telegramUsername: telegramUsername || null,
          telegramChatId: telegramChatId || null,
          address: bakeryAddress || null,
          city: bakeryCity || 'Addis Ababa',
          logoUrl: logoUrl || null,
          coverUrl: coverUrl || null,
          depositPercentage: Math.min(100, Math.max(0, Number(depositPercentage) || 50)),
          paymentInstructions: paymentInstructions || null,
          dailyOrderLimit: Math.max(1, Number(dailyLimit) || 15),
        }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-bakery'] }),
  });

  const { data: staffList = [] } = useQuery({
    queryKey: ['admin-staff'],
    enabled: isOwner,
    queryFn: () =>
      apiFetch<
        Array<{
          id: string;
          name: string;
          email: string;
          phone: string | null;
          isActive: boolean;
        }>
      >('/admin/staff', { token }),
  });

  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffPassword, setStaffPassword] = useState('');

  const createStaffMutation = useMutation({
    mutationFn: () =>
      apiFetch('/admin/staff', {
        method: 'POST',
        token,
        body: JSON.stringify({
          name: staffName,
          email: staffEmail,
          phone: staffPhone || undefined,
          password: staffPassword,
        }),
      }),
    onSuccess: () => {
      setStaffName('');
      setStaffEmail('');
      setStaffPhone('');
      setStaffPassword('');
      qc.invalidateQueries({ queryKey: ['admin-staff'] });
    },
  });

  const toggleStaffMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      apiFetch(`/admin/staff/${id}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ isActive }),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-staff'] }),
  });

  const testTelegramMutation = useMutation({
    mutationFn: () =>
      apiFetch<{ sent: boolean; reason?: string }>('/admin/telegram/test', {
        method: 'POST',
        token,
      }),
  });

  function downloadQrPoster() {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg || !bakery) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 820;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Cream background
      ctx.fillStyle = '#FAF6F0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Espresso header band
      ctx.fillStyle = '#2B1D17';
      ctx.fillRect(0, 0, canvas.width, 165);

      ctx.fillStyle = '#C48A5A';
      ctx.font = '600 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SCAN TO BROWSE & ORDER', 320, 56);

      ctx.fillStyle = '#FAF6F0';
      ctx.font = 'bold 36px Georgia, serif';
      ctx.fillText(bakery.name, 320, 110);

      ctx.fillStyle = '#E7D6C1';
      ctx.font = '16px sans-serif';
      ctx.fillText(bakery.city, 320, 142);

      // White QR card
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E7D6C1';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(130, 215, 380, 380, 24);
      ctx.fill();
      ctx.stroke();

      ctx.drawImage(img, 170, 255, 300, 300);

      ctx.fillStyle = '#6B4A3A';
      ctx.font = '18px sans-serif';
      ctx.fillText('Customize your cake & pick your date online', 320, 650);

      ctx.fillStyle = '#2B1D17';
      ctx.font = '600 16px monospace';
      ctx.fillText(storefrontUrl, 320, 695);

      ctx.fillStyle = '#C48A5A';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('Powered by CakeHub', 320, 770);

      const link = document.createElement('a');
      link.download = `${bakery.slug}-qr-poster.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svgData)))}`;
  }

  const storefrontUrl =
    typeof window !== 'undefined' && user.bakery
      ? `${window.location.origin}/b/${user.bakery.slug}`
      : '';

  return (
    <div className="min-h-screen pb-16 bg-cream text-espresso">
      <header className="bg-cream/95 backdrop-blur border-b border-latte sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Cake className="w-6 h-6 text-caramel" />
            <div>
              <h1 className="font-display font-bold text-espresso leading-tight">
                {user.bakery?.name ?? 'CakeHub Admin'}
              </h1>
              <div className="flex items-center gap-2">
                <span className="text-xs text-mocha">{user.email}</span>
                <span className="px-2 py-0.5 rounded-full bg-latte/70 text-espresso text-[10px] font-bold uppercase">
                  {isOwner ? 'Owner' : 'Staff'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {user.bakery && (
              <Link
                to="/b/$slug"
                params={{ slug: user.bakery.slug }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-latte/60 text-espresso text-xs font-semibold hover:bg-latte"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View Storefront
              </Link>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-200 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-6 space-y-6">
        {overview && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total Orders" value={overview.totalOrders} />
            <StatCard label="Pending Orders" value={overview.pendingOrders} />
            <StatCard
              label="Pending Deposits"
              value={overview.pendingDeposits}
            />
            <StatCard label="Catalogue Cakes" value={overview.totalCakes} />
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
          <TabButton
            active={tab === 'orders'}
            onClick={() => setTab('orders')}
            icon={<ShoppingBag className="w-4 h-4" />}
            label="Orders & Deposits"
          />
          <TabButton
            active={tab === 'catalogue'}
            onClick={() => setTab('catalogue')}
            icon={<Cake className="w-4 h-4" />}
            label="Catalogue"
          />
          <TabButton
            active={tab === 'calendar'}
            onClick={() => setTab('calendar')}
            icon={<CalendarOff className="w-4 h-4" />}
            label="Blocked Dates"
          />
          {isOwner && (
            <>
              <TabButton
                active={tab === 'staff'}
                onClick={() => setTab('staff')}
                icon={<Users className="w-4 h-4" />}
                label="Team"
              />
              <TabButton
                active={tab === 'settings'}
                onClick={() => setTab('settings')}
                icon={<Settings className="w-4 h-4" />}
                label="Settings & QR"
              />
            </>
          )}
        </div>

        {tab === 'orders' && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <p className="text-sm text-stone-500 bg-white p-8 rounded-2xl border border-stone-200 text-center">
                No orders yet.
              </p>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-stone-200 p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-stone-900">
                        {order.orderNumber}
                      </span>
                      <span className="text-xs text-stone-500 ml-2">
                        {order.customerName} ({order.customerPhone}) •{' '}
                        {order.eventDate.slice(0, 10)} ({order.fulfillmentType})
                      </span>
                    </div>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        statusMutation.mutate({
                          id: order.id,
                          status: e.target.value as OrderStatus,
                        })
                      }
                      className="px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold bg-white"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="text-xs text-mocha space-y-1">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex flex-wrap items-center gap-2">
                        <span>
                          {item.quantity}x <strong>{item.cake.name}</strong>
                        </span>
                        {item.customText && (
                          <span className="text-espresso italic">
                            &ldquo;{item.customText}&rdquo;
                          </span>
                        )}
                        {item.referenceImageUrl && (
                          <a
                            href={item.referenceImageUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-caramel font-semibold hover:underline"
                          >
                            View Reference Photo
                          </a>
                        )}
                      </div>
                    ))}
                    <div>
                      Total: <strong className="text-espresso">{formatETB(order.totalAmount)}</strong>{' '}
                      (Deposit: {formatETB(order.depositRequired)})
                    </div>
                  </div>

                  {order.deposits.length > 0 && (
                    <div className="border-t border-stone-100 pt-2 space-y-2">
                      {order.deposits.map((dep) => (
                        <div
                          key={dep.id}
                          className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/70 px-3 py-2 rounded-xl text-xs"
                        >
                          <div>
                            <strong>{dep.method}</strong> •{' '}
                            {formatETB(dep.amount)}{' '}
                            {dep.referenceCode && `• Ref: ${dep.referenceCode}`}{' '}
                            <span className="ml-1 font-semibold">
                              [{dep.status}]
                            </span>
                          </div>
                          {dep.status === 'PENDING' && (
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  verifyDepositMutation.mutate({
                                    id: dep.id,
                                    status: 'VERIFIED',
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-semibold"
                              >
                                <Check className="w-3.5 h-3.5" />
                                Verify
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  verifyDepositMutation.mutate({
                                    id: dep.id,
                                    status: 'REJECTED',
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-600 text-white font-semibold"
                              >
                                <X className="w-3.5 h-3.5" />
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'catalogue' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-latte p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display font-bold text-espresso">
                  Categories
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newCategoryName.trim()) return;
                    addCategoryMutation.mutate();
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="text"
                    required
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category (e.g. Cupcakes)"
                    className="px-3 py-1.5 rounded-full border border-latte text-xs bg-cream"
                  />
                  <button
                    type="submit"
                    disabled={addCategoryMutation.isPending}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-espresso text-cream text-xs font-semibold hover:bg-mocha"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </form>
              </div>
              <div className="flex flex-wrap gap-2">
                {categories.length === 0 ? (
                  <span className="text-xs text-mocha">
                    No categories yet. Add one above.
                  </span>
                ) : (
                  categories.map((cat) => (
                    <span
                      key={cat.id}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-latte/50 border border-latte text-xs font-medium text-espresso"
                    >
                      {cat.name}
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => deleteCategoryMutation.mutate(cat.id)}
                          className="text-mocha hover:text-red-700"
                          title="Delete category"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </span>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                addCakeMutation.mutate();
              }}
              className="bg-white rounded-2xl border border-latte p-4 grid sm:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Cake Name
                </label>
                <input
                  type="text"
                  required
                  value={newCakeName}
                  onChange={(e) => setNewCakeName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Base Price (ETB)
                </label>
                <input
                  type="number"
                  required
                  value={newCakePrice}
                  onChange={(e) => setNewCakePrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Category
                </label>
                <select
                  value={newCakeCategory}
                  onChange={(e) => setNewCakeCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Photo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const { url } = await uploadFile(file);
                    setNewCakeImage(url);
                  }}
                  className="text-xs w-full"
                />
              </div>
              <button
                type="submit"
                disabled={addCakeMutation.isPending}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha"
              >
                <Plus className="w-4 h-4" />
                Add Cake
              </button>
            </form>

            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
              {cakes.map((cake) => (
                <div
                  key={cake.id}
                  className="bg-white rounded-2xl border border-latte p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display font-bold text-espresso">
                        {cake.name}
                      </h3>
                      <p className="text-xs text-mocha">
                        {cake.category?.name ?? 'General'} •{' '}
                        {formatETB(cake.basePrice)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toggleCakeMutation.mutate({
                          id: cake.id,
                          isAvailable: !cake.isAvailable,
                        })
                      }
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        cake.isAvailable
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {cake.isAvailable ? 'Available' : 'Hidden'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-latte/60">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingOptionsCake({
                          id: cake.id,
                          name: cake.name,
                          optionGroups: cake.optionGroups.map((g) => ({
                            name: g.name,
                            isRequired: g.isRequired,
                            options: g.options.map((o) => ({
                              label: o.label,
                              priceDelta: Number(o.priceDelta),
                            })),
                          })),
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-latte/50 text-espresso text-xs font-semibold hover:bg-latte"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                      Options ({cake.optionGroups.length})
                    </button>
                    {isOwner && (
                      <button
                        type="button"
                        onClick={() => deleteCakeMutation.mutate(cake.id)}
                        className="p-2 text-mocha/60 hover:text-red-700"
                        title="Delete cake"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'calendar' && (
          <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4">
            <h2 className="font-bold text-stone-900">Block Unavailable Dates</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addBlockedMutation.mutate();
              }}
              className="flex flex-wrap gap-3"
            >
              <input
                type="date"
                required
                value={blockDate}
                onChange={(e) => setBlockDate(e.target.value)}
                className="px-3 py-2 rounded-xl border border-stone-200 text-sm"
              />
              <input
                type="text"
                value={blockReason}
                onChange={(e) => setBlockReason(e.target.value)}
                placeholder="Reason (e.g. Holiday)"
                className="px-3 py-2 rounded-xl border border-stone-200 text-sm flex-1"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-amber-700 text-white text-sm font-semibold"
              >
                Block Date
              </button>
            </form>

            <div className="divide-y divide-stone-100">
              {blockedDates.map((b) => (
                <div
                  key={b.id}
                  className="py-2.5 flex items-center justify-between text-sm"
                >
                  <span>
                    <strong>{b.date.slice(0, 10)}</strong>
                    {b.reason ? ` — ${b.reason}` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeBlockedMutation.mutate(b.id)}
                    className="text-red-600 text-xs font-semibold hover:underline"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {isOwner && tab === 'staff' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                createStaffMutation.mutate();
              }}
              className="bg-white rounded-3xl border border-latte p-5 grid sm:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Staff Name
                </label>
                <input
                  type="text"
                  required
                  value={staffName}
                  onChange={(e) => setStaffName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={staffEmail}
                  onChange={(e) => setStaffEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Phone (optional)
                </label>
                <input
                  type="tel"
                  value={staffPhone}
                  onChange={(e) => setStaffPhone(e.target.value)}
                  placeholder="+2519..."
                  className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Temp Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={createStaffMutation.isPending}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha"
              >
                <Plus className="w-4 h-4" />
                Add Staff
              </button>
              {createStaffMutation.error && (
                <p className="sm:col-span-5 text-xs text-red-700">
                  {createStaffMutation.error.message}
                </p>
              )}
            </form>

            <div className="bg-white rounded-3xl border border-latte divide-y divide-latte/60">
              {staffList.length === 0 ? (
                <p className="p-8 text-center text-sm text-mocha">
                  No staff accounts yet. Add bakers or cashiers above so they
                  can manage orders and deposits without accessing bakery
                  settings.
                </p>
              ) : (
                staffList.map((member) => (
                  <div
                    key={member.id}
                    className="p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-espresso">
                        {member.name}
                      </p>
                      <p className="text-xs text-mocha">
                        {member.email}
                        {member.phone ? ` • ${member.phone}` : ''}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        toggleStaffMutation.mutate({
                          id: member.id,
                          isActive: !member.isActive,
                        })
                      }
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                        member.isActive
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                      }`}
                    >
                      {member.isActive ? 'Active (Click to Disable)' : 'Disabled (Click to Enable)'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {isOwner && tab === 'settings' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateSettingsMutation.mutate();
              }}
              className="lg:col-span-7 bg-white rounded-3xl border border-latte p-6 space-y-4"
            >
              <h2 className="font-display text-xl font-bold text-espresso">
                Bakery Profile &amp; Storefront Settings
              </h2>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-mocha mb-1">
                    Bakery Name
                  </label>
                  <input
                    type="text"
                    required
                    value={bakeryName}
                    onChange={(e) => setBakeryName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-mocha mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={bakeryPhone}
                    onChange={(e) => setBakeryPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Description / Bio
                </label>
                <textarea
                  rows={2}
                  value={bakeryDescription}
                  onChange={(e) => setBakeryDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-mocha mb-1">
                    WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder="+2519..."
                    className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-mocha mb-1">
                    Telegram Username
                  </label>
                  <input
                    type="text"
                    value={telegramUsername}
                    onChange={(e) => setTelegramUsername(e.target.value)}
                    placeholder="sweetaddisbakery"
                    className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                  />
                </div>
              </div>

              <div className="bg-cream rounded-2xl border border-latte p-3.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-espresso">
                    Telegram Chat ID (Instant Order &amp; Deposit Alerts)
                  </label>
                  <button
                    type="button"
                    disabled={testTelegramMutation.isPending}
                    onClick={() => testTelegramMutation.mutate()}
                    className="px-3 py-1 rounded-full border border-latte bg-white text-[11px] font-semibold text-espresso hover:bg-latte/40"
                  >
                    {testTelegramMutation.isPending
                      ? 'Sending...'
                      : 'Send Test Alert'}
                  </button>
                </div>
                <input
                  type="text"
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  placeholder="e.g. 123456789 (Save settings before testing)"
                  className="w-full px-3 py-2 rounded-xl border border-latte bg-white text-sm"
                />
                {testTelegramMutation.data && (
                  <p
                    className={`text-xs font-medium ${
                      testTelegramMutation.data.sent
                        ? 'text-emerald-700'
                        : 'text-amber-800'
                    }`}
                  >
                    {testTelegramMutation.data.sent
                      ? 'Test alert sent to Telegram!'
                      : testTelegramMutation.data.reason || 'Could not send alert'}
                  </p>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-mocha mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={bakeryCity}
                    onChange={(e) => setBakeryCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-mocha mb-1">
                    Street / Landmark Address
                  </label>
                  <input
                    type="text"
                    value={bakeryAddress}
                    onChange={(e) => setBakeryAddress(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-mocha mb-1">
                    Bakery Logo
                  </label>
                  <div className="flex items-center gap-3">
                    {logoUrl && (
                      <img
                        src={logoUrl}
                        alt="Logo preview"
                        className="w-10 h-10 rounded-full object-cover border border-latte"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const { url } = await uploadFile(file);
                        setLogoUrl(url);
                      }}
                      className="text-xs w-full"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-mocha mb-1">
                    Cover Banner Photo
                  </label>
                  <div className="flex items-center gap-3">
                    {coverUrl && (
                      <img
                        src={coverUrl}
                        alt="Cover preview"
                        className="w-16 h-10 rounded-lg object-cover border border-latte"
                      />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const { url } = await uploadFile(file);
                        setCoverUrl(url);
                      }}
                      className="text-xs w-full"
                    />
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-mocha mb-1">
                    Required Deposit (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={depositPercentage}
                    onChange={(e) => setDepositPercentage(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-mocha mb-1">
                    Daily Order Capacity Limit
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={dailyLimit}
                    onChange={(e) => setDailyLimit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-mocha mb-1">
                  Deposit Payment Instructions (CBE, Telebirr, etc.)
                </label>
                <textarea
                  rows={3}
                  value={paymentInstructions}
                  onChange={(e) => setPaymentInstructions(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-latte text-sm"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={updateSettingsMutation.isPending}
                  className="px-5 py-2.5 rounded-full bg-espresso text-cream text-sm font-semibold hover:bg-mocha disabled:opacity-50"
                >
                  {updateSettingsMutation.isPending ? 'Saving...' : 'Save Profile & Settings'}
                </button>
                {updateSettingsMutation.isSuccess && (
                  <span className="text-xs text-emerald-700 font-semibold">
                    Profile saved!
                  </span>
                )}
              </div>
            </form>

            {storefrontUrl && (
              <div className="lg:col-span-5 bg-white rounded-3xl border border-latte p-6 flex flex-col items-center text-center">
                <span className="text-[11px] uppercase tracking-[0.2em] text-caramel font-semibold">
                  Shareable Storefront
                </span>
                <h2 className="font-display text-xl font-bold text-espresso mt-1">
                  QR Catalogue Poster
                </h2>
                <p className="text-xs text-mocha mt-1 mb-5">
                  Download a branded PNG poster for your counter, packaging, or
                  Instagram/Telegram bio.
                </p>
                <div
                  ref={qrContainerRef}
                  className="p-5 border border-latte rounded-2xl bg-cream"
                >
                  <QRCodeSVG
                    value={storefrontUrl}
                    size={190}
                    fgColor="#2B1D17"
                    bgColor="#FAF6F0"
                  />
                </div>
                <p className="text-xs text-mocha mt-3 break-all">
                  {storefrontUrl}
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5 w-full">
                  <button
                    type="button"
                    onClick={downloadQrPoster}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-espresso text-cream text-xs font-semibold hover:bg-mocha"
                  >
                    <Download className="w-4 h-4" />
                    Download Poster PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(storefrontUrl);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full border border-latte bg-cream text-espresso text-xs font-semibold hover:bg-latte/40"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copiedLink ? 'Copied!' : 'Copy Link'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {editingOptionsCake && (
        <OptionGroupsModal
          token={token}
          cake={editingOptionsCake}
          onClose={() => setEditingOptionsCake(null)}
          onSaved={() => {
            setEditingOptionsCake(null);
            qc.invalidateQueries({ queryKey: ['admin-cakes'] });
          }}
        />
      )}
    </div>
  );
}

function OptionGroupsModal({
  token,
  cake,
  onClose,
  onSaved,
}: {
  token: string;
  cake: {
    id: string;
    name: string;
    optionGroups: Array<{
      name: string;
      isRequired: boolean;
      options: Array<{ label: string; priceDelta: number }>;
    }>;
  };
  onClose: () => void;
  onSaved: () => void;
}) {
  const [groups, setGroups] = useState(
    cake.optionGroups.length > 0
      ? cake.optionGroups
      : [
          {
            name: 'Size / Weight',
            isRequired: true,
            options: [{ label: '1 Kg', priceDelta: 0 }],
          },
        ],
  );

  const saveMutation = useMutation({
    mutationFn: () =>
      apiFetch(`/admin/cakes/${cake.id}/option-groups`, {
        method: 'PUT',
        token,
        body: JSON.stringify({ optionGroups: groups }),
      }),
    onSuccess: onSaved,
  });

  return (
    <div className="fixed inset-0 z-50 bg-espresso/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-cream rounded-3xl border border-latte max-w-xl w-full p-6 relative my-8 max-h-[90vh] overflow-y-auto space-y-4">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 text-mocha hover:text-espresso"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <h3 className="font-display text-xl font-bold text-espresso">
            Customization Options — {cake.name}
          </h3>
          <p className="text-xs text-mocha mt-0.5">
            Define option groups like Size, Sponge Flavor, or Filling and their
            price adjustments.
          </p>
        </div>

        <div className="space-y-4">
          {groups.map((group, gi) => (
            <div
              key={gi}
              className="bg-white rounded-2xl border border-latte p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={group.name}
                  onChange={(e) => {
                    const next = [...groups];
                    next[gi] = { ...next[gi], name: e.target.value };
                    setGroups(next);
                  }}
                  placeholder="Group Name (e.g. Size)"
                  className="flex-1 px-3 py-1.5 rounded-xl border border-latte text-sm font-semibold"
                />
                <button
                  type="button"
                  onClick={() => setGroups(groups.filter((_, i) => i !== gi))}
                  className="p-1.5 text-mocha/60 hover:text-red-700"
                  title="Remove group"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                {group.options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={opt.label}
                      onChange={(e) => {
                        const next = [...groups];
                        const opts = [...next[gi].options];
                        opts[oi] = { ...opts[oi], label: e.target.value };
                        next[gi] = { ...next[gi], options: opts };
                        setGroups(next);
                      }}
                      placeholder="Option label (e.g. 2 Kg)"
                      className="flex-1 px-3 py-1.5 rounded-xl border border-latte text-xs"
                    />
                    <input
                      type="number"
                      value={opt.priceDelta}
                      onChange={(e) => {
                        const next = [...groups];
                        const opts = [...next[gi].options];
                        opts[oi] = {
                          ...opts[oi],
                          priceDelta: Number(e.target.value) || 0,
                        };
                        next[gi] = { ...next[gi], options: opts };
                        setGroups(next);
                      }}
                      placeholder="+ ETB"
                      className="w-28 px-3 py-1.5 rounded-xl border border-latte text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...groups];
                        next[gi] = {
                          ...next[gi],
                          options: next[gi].options.filter((_, i) => i !== oi),
                        };
                        setGroups(next);
                      }}
                      className="text-mocha/60 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const next = [...groups];
                    next[gi] = {
                      ...next[gi],
                      options: [
                        ...next[gi].options,
                        { label: '', priceDelta: 0 },
                      ],
                    };
                    setGroups(next);
                  }}
                  className="text-xs font-semibold text-caramel hover:text-espresso"
                >
                  + Add Choice
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() =>
              setGroups([
                ...groups,
                {
                  name: '',
                  isRequired: true,
                  options: [{ label: '', priceDelta: 0 }],
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-latte bg-white text-espresso text-xs font-semibold hover:bg-latte/40"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Option Group
          </button>
          <button
            type="button"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
            className="px-5 py-2 rounded-full bg-espresso text-cream text-xs font-semibold hover:bg-mocha disabled:opacity-50"
          >
            {saveMutation.isPending ? 'Saving...' : 'Save Options'}
          </button>
        </div>

        {saveMutation.error && (
          <p className="text-xs text-red-700">{saveMutation.error.message}</p>
        )}
      </div>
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

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition ${
        active
          ? 'bg-espresso text-cream'
          : 'bg-white border border-latte text-mocha hover:bg-latte/40'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
