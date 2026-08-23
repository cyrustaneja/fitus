'use client';

import { useState, Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import FitUsLogo from '@/components/FitUsLogo';
import {
  authenticateUser,
  getClientRoster,
  saveClientToRoster,
  type ClientProfile,
} from '@/lib/auth/clientRoster';
import {
  Lock,
  User,
  ArrowRight,
  Loader2,
  ShieldCheck,
  KeyRound,
  Sparkles,
  UserPlus,
  Users,
  CheckCircle2,
} from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/';

  const [identifier, setIdentifier] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [roster, setRoster] = useState<ClientProfile[]>([]);
  const [showAddClient, setShowAddClient] = useState(false);

  // New Client Form State
  const [newClient, setNewClient] = useState({
    name: '',
    id: '',
    sex: 'female' as 'male' | 'female',
    current_weight: 65,
    target_weight: 58,
    calories: 1450,
  });

  useEffect(() => {
    async function loadRoster() {
      const data = await getClientRoster();
      setRoster(data);
    }
    loadRoster();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError('Please enter your username/name and password/ID.');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await authenticateUser(identifier, password);
    if (result.success && result.user) {
      // Set active user session in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('fitus_active_user', JSON.stringify(result.user));
        localStorage.setItem('fitus_user_profile', JSON.stringify(result.user));
      }
      router.push(redirectTo);
      router.refresh();
    } else {
      setError(result.error || 'Invalid credentials.');
      setLoading(false);
    }
  };

  const handleQuickSelectClient = async (client: ClientProfile) => {
    setLoading(true);
    // If it's the admin, the client ID might be 'ADMIN' but password is 'admin123'
    const password = client.role === 'admin' ? 'admin123' : client.client_id;
    const result = await authenticateUser(client.name, password);
    
    if (result.success && result.user) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('fitus_active_user', JSON.stringify(result.user));
        localStorage.setItem('fitus_user_profile', JSON.stringify(result.user));
      }
      router.push('/');
      router.refresh();
    } else {
      setError(result.error || 'Invalid credentials.');
      setLoading(false);
    }
  };

  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.name || !newClient.id) return;

    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: newClient.id.toUpperCase(),
          name: newClient.name,
          sex: newClient.sex,
          current_weight_kg: Number(newClient.current_weight),
          target_weight_kg: Number(newClient.target_weight),
          calories_target: Number(newClient.calories),
          protein_g: Math.round(Number(newClient.current_weight) * 2),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create client');
      }

      // Automatically login the newly created user
      const loginRes = await authenticateUser(newClient.name, newClient.id.toUpperCase());
      if (loginRes.success && loginRes.user) {
        const updatedRoster = await getClientRoster();
        setRoster(updatedRoster);
        setShowAddClient(false);
        handleQuickSelectClient(loginRes.user);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-6 md:p-8 space-y-6">
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center space-y-2">
        <FitUsLogo size="lg" />
        <p className="text-xs text-slate-500 font-medium">
          Sign in as Admin (`admin` / `admin123`) or access your Client Plan
        </p>
      </div>

      {/* ─── Real Client Directory & Quick Switcher ─── */}
      <div className="p-4 rounded-3xl bg-[#F0F3F8] border border-slate-200/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
            <Users className="w-4 h-4 text-indigo-600" />
            <span>Active Clients & Admin Roster</span>
          </div>
          <button
            type="button"
            onClick={() => setShowAddClient(!showAddClient)}
            className="text-[11px] font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>{showAddClient ? 'Close' : '+ Add Client'}</span>
          </button>
        </div>

        {/* Add Client Sub-form */}
        {showAddClient && (
          <form onSubmit={handleCreateClient} className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-3 animate-fade-in">
            <div className="text-xs font-bold text-slate-800">Add New Client Account</div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Full Name (e.g. Maya)"
                required
                value={newClient.name}
                onChange={(e) => setNewClient({ ...newClient, name: e.target.value })}
                className="input-field text-xs"
              />
              <input
                type="text"
                placeholder="Client ID (e.g. MAYA01)"
                required
                value={newClient.id}
                onChange={(e) => setNewClient({ ...newClient, id: e.target.value })}
                className="input-field text-xs font-mono uppercase"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5 font-semibold">Weight (kg)</label>
                <input
                  type="number"
                  value={newClient.current_weight}
                  onChange={(e) => setNewClient({ ...newClient, current_weight: Number(e.target.value) })}
                  className="input-field text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5 font-semibold">Target (kg)</label>
                <input
                  type="number"
                  value={newClient.target_weight}
                  onChange={(e) => setNewClient({ ...newClient, target_weight: Number(e.target.value) })}
                  className="input-field text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] text-slate-400 block mb-0.5 font-semibold">Calories</label>
                <input
                  type="number"
                  value={newClient.calories}
                  onChange={(e) => setNewClient({ ...newClient, calories: Number(e.target.value) })}
                  className="input-field text-xs"
                />
              </div>
            </div>
            <button type="submit" className="btn-primary w-full py-2.5 text-xs font-bold justify-center">
              Save & Launch Client Dashboard →
            </button>
          </form>
        )}

        {/* 1-Click Client Switcher Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
          {roster.map((client) => (
            <button
              key={client.id}
              type="button"
              onClick={() => handleQuickSelectClient(client)}
              className="p-3 rounded-2xl bg-white border border-slate-200/90 text-left hover:border-indigo-500 hover:shadow-xs transition-all flex items-center justify-between group active:scale-98"
            >
              <div>
                <div className="font-bold text-xs text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {client.name}
                </div>
                <div className="text-[10px] text-slate-400 font-mono">
                  ID: {client.id} · {client.current_weight_kg}kg → {client.target_weight_kg}kg
                </div>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="h-px bg-slate-200 flex-1" />
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">or sign in manually</span>
        <div className="h-px bg-slate-200 flex-1" />
      </div>

      {error && (
        <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {error}
        </div>
      )}

      {/* Manual Login Form */}
      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="text-xs font-bold block mb-1 text-slate-700">
            Username / Client Name or ID
          </label>
          <div className="relative">
            <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="e.g. admin or Sarah"
              className="input-field pl-10 text-sm font-medium"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold block mb-1 text-slate-700">
            Password or Client ID
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="e.g. admin123 or SARAH01"
              className="input-field pl-10 text-sm font-medium"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn-primary w-full justify-center py-3.5 text-sm font-bold shadow-md"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              Sign In to FitUs <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-3 border-t border-slate-100 text-center space-y-2">
        <p className="text-xs text-slate-500">
          Want a new customized plan?{' '}
          <Link href="/onboarding" className="font-bold text-indigo-600 hover:underline">
            Launch Setup Questionnaire →
          </Link>
        </p>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
          <span>Admin Master Key active · Supabase cloud data isolation</span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto py-8 px-4">
      <Suspense fallback={<div className="card p-8 text-center text-sm text-gray-400">Loading FitUs...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
