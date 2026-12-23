import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Compass, Plus, Ticket, Users, XCircle } from 'lucide-react';
import { apiFetch, clearUserSession, getStoredUser, getUserToken } from '../api';
import { BookingItem } from '../types';

export function BookingHistoryPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [user] = useState(() => getStoredUser());
  const token = getUserToken();
  const newlyBooked = (location.state as { newlyBooked?: boolean } | null)?.newlyBooked;

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch<BookingItem[]>('/bookings/my', {}, 'user');
      setBookings(data);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load bookings';
      if (msg.toLowerCase().includes('log in') || msg.toLowerCase().includes('credentials')) {
        clearUserSession();
        navigate('/login', { state: { from: '/my-bookings' }, replace: true });
        return;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user || !token) {
      navigate('/login', { state: { from: '/my-bookings' }, replace: true });
      return;
    }
    loadBookings();
  }, [token]);

  if (!user || !token) return null;

  const handleCancel = async (id: number) => {
    await apiFetch(`/bookings/${id}/cancel`, { method: 'PUT' }, 'user');
    loadBookings();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-gradient-to-r from-stone-900 via-sky-900 to-teal-800 p-8 text-white shadow-lg">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            Personal Travel Account
          </span>
          <h1 className="mt-1 text-3xl font-extrabold">{user.full_name}&apos;s Booking History</h1>
          <p className="mt-1 text-sm text-sky-100">
            Signed in as {user.username} • {bookings.length} total booking(s)
          </p>
        </div>
        <Link
          to="/book"
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-3 text-sm font-bold text-white shadow-md hover:opacity-95"
        >
          <Plus className="h-4 w-4" />
          Book New Trip
        </Link>
      </div>

      {newlyBooked && (
        <div className="mt-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          Your trip booking is confirmed and saved to your history!
        </div>
      )}

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-8 space-y-4">
        {loading ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
            Loading your booking history...
          </div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
            <Compass className="h-10 w-10 text-amber-500" />
            <h3 className="mt-3 text-lg font-bold text-stone-900">No Bookings Yet</h3>
            <p className="mt-1 max-w-md text-sm text-stone-500">
              Explore destinations, hotels, and packages on the landing page, then book your first journey!
            </p>
            <Link
              to="/"
              className="mt-5 rounded-xl bg-sky-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-800"
            >
              Explore Destinations
            </Link>
          </div>
        ) : (
          bookings.map((b) => (
            <div
              key={b.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-sky-800">
                    <Ticket className="h-3.5 w-3.5" />
                    {b.booking_ref}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${
                      b.status === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : b.status === 'cancelled'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {b.status}
                  </span>
                  <span className="text-xs uppercase text-stone-400">{b.booking_type}</span>
                </div>
                <h3 className="text-lg font-bold text-stone-900">{b.item_title}</h3>
                <div className="flex flex-wrap gap-4 text-xs text-stone-600">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-sky-600" />
                    Travel Date: {b.travel_date}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-amber-600" />
                    {b.travelers} Traveler(s)
                  </span>
                </div>
                {b.special_requests && (
                  <p className="text-xs text-stone-500">Note: {b.special_requests}</p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="text-right">
                  <span className="block text-xs text-stone-400">Total Amount</span>
                  <span className="text-xl font-extrabold text-stone-900">
                    ₹{b.total_price.toLocaleString()}
                  </span>
                </div>
                {b.status === 'confirmed' && (
                  <button
                    onClick={() => handleCancel(b.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
