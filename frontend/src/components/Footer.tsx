import { Compass, Mail, MapPin, Phone, Sparkles } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export function Footer() {
  const location = useLocation();
  if (location.pathname.startsWith('/admin') && location.pathname !== '/admin/login') {
    return null;
  }

  return (
    <footer className="border-t border-[#C4B5FD]/15 bg-[#0D0718] text-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] text-[#140B24]">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-lg font-extrabold text-[#FAF7F2]">RoamIQ</span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FDE68A]">
                  Luxury AI Travel
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#C4B5FD]/85">
              AI-powered luxury tourism discovery, smart itinerary crafting, heritage stays, and seamless trip booking.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/35 bg-[#F59E0B]/10 px-3 py-1 text-xs font-semibold text-[#FDE68A]">
              <Sparkles className="h-3.5 w-3.5" />
              Powered by Open-Source AI &amp; FastAPI
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              Explore RoamIQ
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[#FAF7F2]/80">
              <li><Link to="/" className="transition hover:text-[#FDE68A]">Destinations &amp; Stays</Link></li>
              <li><Link to="/plan-trip" className="transition hover:text-[#FDE68A]">AI Trip Planner</Link></li>
              <li><Link to="/book" className="transition hover:text-[#FDE68A]">Book a Trip</Link></li>
              <li><Link to="/my-bookings" className="transition hover:text-[#FDE68A]">My Booking History</Link></li>
              <li><Link to="/contact" className="transition hover:text-[#FDE68A]">Contact Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
              Tourism Desk
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-[#FAF7F2]/80">
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#C4B5FD]" />
                concierge@tourismportal.local
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#C4B5FD]" />
                +91 44 2538 4321
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C4B5FD]" />
                Tourism Complex, Wallajah Road, Chennai
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#C4B5FD]/70 sm:flex-row">
          <p>© {new Date().getFullYear()} RoamIQ Luxury Travel Portal. All rights reserved.</p>
          <p>Royal Purple &amp; Champagne Gold Edition</p>
        </div>
      </div>
    </footer>
  );
}
