import { useEffect, useState } from 'react';
import {
  Compass,
  Sparkles,
  MapPin,
  Ticket,
  LogIn,
  LogOut,
  CalendarCheck,
  Phone,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clearUserSession, getStoredUser } from '../api';
import { AuthUser } from '../types';

interface NavbarProps {
  siteName?: string;
}

export function Navbar({ siteName = 'RoamIQ' }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());

  useEffect(() => {
    const sync = () => setUser(getStoredUser());
    window.addEventListener('tourism-auth-change', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('tourism-auth-change', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const isAdmin = location.pathname.startsWith('/admin');
  if (isAdmin && location.pathname !== '/admin/login') {
    return null;
  }

  const handleLogout = () => {
    clearUserSession();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#C4B5FD]/15 bg-[#1E1136]/95 text-[#FAF7F2] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] text-[#140B24] shadow-md transition duration-300 group-hover:rotate-12 group-hover:scale-105">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-lg font-extrabold tracking-tight text-[#FAF7F2]">
              {siteName}
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FDE68A]">
              Luxury AI Travel
            </span>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <Link
            to="/"
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
              location.pathname === '/'
                ? 'bg-[#C4B5FD]/15 text-[#FDE68A]'
                : 'text-[#FAF7F2]/85 hover:bg-white/10 hover:text-[#FDE68A]'
            }`}
          >
            <MapPin className="h-4 w-4" />
            <span className="hidden md:inline">Explore</span>
          </Link>

          <Link
            to="/contact"
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
              location.pathname === '/contact'
                ? 'bg-[#C4B5FD]/15 text-[#FDE68A]'
                : 'text-[#FAF7F2]/85 hover:bg-white/10 hover:text-[#FDE68A]'
            }`}
          >
            <Phone className="h-4 w-4" />
            <span className="hidden md:inline">Contact</span>
          </Link>

          <Link
            to="/plan-trip"
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
              location.pathname.startsWith('/plan-trip')
                ? 'bg-[#C4B5FD]/15 text-[#FDE68A]'
                : 'text-[#FAF7F2]/85 hover:bg-white/10 hover:text-[#FDE68A]'
            }`}
          >
            <Sparkles className="h-4 w-4 text-[#FDE68A]" />
            <span className="hidden sm:inline">AI Planner</span>
          </Link>

          <Link
            to="/book"
            className="btn-shine flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#FDE68A] to-[#F59E0B] px-3.5 py-2 text-sm font-bold text-[#140B24] shadow-sm transition hover:scale-[1.03]"
          >
            <CalendarCheck className="h-4 w-4" />
            <span>Book Trip</span>
          </Link>

          {user ? (
            <>
              <Link
                to="/my-bookings"
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  location.pathname === '/my-bookings'
                    ? 'bg-[#C4B5FD] text-[#140B24]'
                    : 'border border-[#C4B5FD]/40 bg-[#C4B5FD]/15 text-[#C4B5FD] hover:bg-[#C4B5FD]/25'
                }`}
              >
                <Ticket className="h-4 w-4" />
                <span className="hidden sm:inline">My Bookings</span>
              </Link>
              <button
                onClick={handleLogout}
                title={`Signed in as ${user.full_name}`}
                className="flex items-center gap-1.5 rounded-lg border border-[#FAF7F2]/20 px-3 py-2 text-sm font-medium text-[#FAF7F2]/85 transition hover:border-rose-300/50 hover:bg-rose-500/15 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden md:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-1.5 rounded-lg border border-[#C4B5FD]/40 px-3 py-2 text-sm font-semibold text-[#C4B5FD] transition hover:bg-[#C4B5FD]/15"
            >
              <LogIn className="h-4 w-4" />
              <span>Login</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
