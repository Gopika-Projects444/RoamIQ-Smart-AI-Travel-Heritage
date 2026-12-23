import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Compass, Lock, Mail, ArrowRight } from 'lucide-react';
import { apiFetch, setUserSession } from '../api';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/my-bookings';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{
        access_token: string;
        username: string;
        full_name: string;
        role: string;
      }>('/users/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setUserSession(res.access_token, {
        username: res.username,
        full_name: res.full_name,
        role: res.role,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-[#EAE2D6] px-4 py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-stone-300 bg-[#F7F2EA] shadow-xl md:grid-cols-2">
        <div className="flex flex-col justify-between bg-gradient-to-br from-sky-900 via-teal-800 to-amber-700 p-8 text-white">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
              <Compass className="h-6 w-6 text-amber-300" />
            </div>
            <h2 className="mt-6 text-2xl font-extrabold">Welcome Back, Traveler!</h2>
            <p className="mt-2 text-sm leading-relaxed text-sky-100">
              Sign in to book curated tour packages, reserve heritage stays, and track your complete trip booking history.
            </p>
          </div>
          <div className="mt-8 rounded-2xl bg-white/10 p-4 text-xs text-amber-100">
            New to the portal? Each traveler can create one personal account to manage all bookings safely.
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <h1 className="text-2xl font-extrabold text-stone-900">Traveler Login</h1>
          <p className="mt-1 text-xs text-stone-500">
            Login required to book trips & view your booking history
          </p>

          {error && (
            <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700">Email Address</label>
              <div className="relative mt-1">
                <Mail className="absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-stone-200 py-2.5 pr-3 pl-9 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-stone-200 py-2.5 pr-3 pl-9 text-sm focus:border-sky-600 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-700 to-teal-600 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-stone-600">
            Don&apos;t have an account yet?{' '}
            <Link
              to="/register"
              state={{ from: redirectTo }}
              className="font-bold text-orange-600 hover:underline"
            >
              Create Account (1 per user)
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
