import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Compass, Lock, Mail, Phone, User, ArrowRight } from 'lucide-react';
import { apiFetch, setUserSession } from '../api';

export function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/my-bookings';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch<{
        access_token: string;
        username: string;
        full_name: string;
        role: string;
      }>('/users/register', {
        method: 'POST',
        body: JSON.stringify({
          full_name: fullName,
          email,
          phone,
          password,
        }),
      });
      setUserSession(res.access_token, {
        username: res.username,
        full_name: res.full_name,
        role: res.role,
      });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center bg-[#EAE2D6] px-4 py-12">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-stone-300 bg-[#F7F2EA] shadow-xl md:grid-cols-2">
        <div className="flex flex-col justify-between bg-gradient-to-br from-orange-600 via-amber-600 to-rose-600 p-8 text-white">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur-xs">
              <Compass className="h-6 w-6 text-white" />
            </div>
            <h2 className="mt-6 text-2xl font-extrabold">Create Your Traveler Account</h2>
            <p className="mt-2 text-sm leading-relaxed text-amber-50">
              One account gives you instant access to trip bookings, hotel reservations, and your personal travel history.
            </p>
          </div>
          <div className="mt-8 rounded-2xl bg-black/15 p-4 text-xs text-white">
            <strong>One Account Policy:</strong> Each email address &amp; phone number can register only once to keep your booking history unified.
          </div>
        </div>

        <div className="p-8 sm:p-10">
          <h1 className="text-2xl font-extrabold text-stone-900">Create Account</h1>
          <p className="mt-1 text-xs text-stone-500">Register once to start booking trips</p>

          {error && (
            <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-stone-700">Full Name</label>
              <div className="relative mt-1">
                <User className="absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Gopika S"
                  className="w-full rounded-xl border border-stone-200 py-2.5 pr-3 pl-9 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">Email Address (Unique)</label>
              <div className="relative mt-1">
                <Mail className="absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-stone-200 py-2.5 pr-3 pl-9 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">Phone Number (Unique)</label>
              <div className="relative mt-1">
                <Phone className="absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-stone-200 py-2.5 pr-3 pl-9 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">Password (min 6 chars)</label>
              <div className="relative mt-1">
                <Lock className="absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
                <input
                  required
                  minLength={6}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full rounded-xl border border-stone-200 py-2.5 pr-3 pl-9 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-3 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-50"
            >
              {loading ? 'Creating Account...' : 'Create Account & Continue'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-stone-600">
            Already have an account?{' '}
            <Link
              to="/login"
              state={{ from: redirectTo }}
              className="font-bold text-sky-700 hover:underline"
            >
              Sign In Here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
