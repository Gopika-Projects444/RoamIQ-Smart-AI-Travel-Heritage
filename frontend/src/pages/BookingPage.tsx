import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, CreditCard, Users, ShieldCheck, ArrowLeft } from 'lucide-react';
import { apiFetch, getStoredUser, getUserToken } from '../api';
import { Hotel, Place, TourPackage } from '../types';

export function BookingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [user] = useState(() => getStoredUser());
  const token = getUserToken();

  const initialType = searchParams.get('type') || 'package';
  const initialId = searchParams.get('id');
  const initialTitle = searchParams.get('title') || '';
  const initialPrice = Number(searchParams.get('price') || 0);

  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);

  const [bookingType, setBookingType] = useState(initialType);
  const [selectedTitle, setSelectedTitle] = useState(initialTitle);
  const [selectedId, setSelectedId] = useState<number | null>(initialId ? Number(initialId) : null);
  const [unitPrice, setUnitPrice] = useState(initialPrice || 7500);
  const [travelDate, setTravelDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().slice(0, 10);
  });
  const [travelers, setTravelers] = useState(2);
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || !token) {
      navigate('/login', { state: { from: location.pathname + location.search }, replace: true });
      return;
    }
    Promise.all([
      apiFetch<TourPackage[]>('/packages'),
      apiFetch<Hotel[]>('/hotels'),
      apiFetch<Place[]>('/places'),
    ]).then(([pks, hts, pls]) => {
      setPackages(pks);
      setHotels(hts);
      setPlaces(pls);
      if (!initialTitle && pks.length > 0 && initialType === 'package') {
        setSelectedId(pks[0].id);
        setSelectedTitle(pks[0].title);
        setUnitPrice(pks[0].price);
      }
    });
  }, [token]);

  if (!user || !token) return null;

  const totalPrice = Math.max(0, unitPrice * travelers);

  const handleSelectItem = (type: string, idStr: string) => {
    const id = Number(idStr);
    setSelectedId(id);
    if (type === 'package') {
      const pk = packages.find((p) => p.id === id);
      if (pk) {
        setSelectedTitle(pk.title);
        setUnitPrice(pk.price);
      }
    } else if (type === 'hotel') {
      const ht = hotels.find((h) => h.id === id);
      if (ht) {
        setSelectedTitle(ht.name);
        setUnitPrice(ht.price_per_night);
      }
    } else if (type === 'place') {
      const pl = places.find((p) => p.id === id);
      if (pl) {
        setSelectedTitle(`Guided Visit: ${pl.name}`);
        setUnitPrice(1500);
      }
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await apiFetch(
        '/bookings',
        {
          method: 'POST',
          body: JSON.stringify({
            booking_type: bookingType,
            item_id: selectedId,
            item_title: selectedTitle || 'Custom Tourism Trip',
            travel_date: travelDate,
            travelers,
            total_price: totalPrice,
            special_requests: specialRequests,
          }),
        },
        'user'
      );
      navigate('/my-bookings', { state: { newlyBooked: true } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="rounded-3xl bg-gradient-to-r from-sky-800 via-teal-700 to-emerald-700 p-8 text-white shadow-lg">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-amber-200">
          <ShieldCheck className="h-4 w-4" />
          Signed in as {user.full_name}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold">Complete Your Trip Booking</h1>
        <p className="mt-1 text-sm text-sky-100">
          Select your package or hotel, choose travel dates, and confirm instantly to your booking history.
        </p>
      </div>

      <form onSubmit={handleConfirmBooking} className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs lg:col-span-2">
          {error && (
            <div className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">Booking Type</label>
              <select
                value={bookingType}
                onChange={(e) => {
                  const t = e.target.value;
                  setBookingType(t);
                  if (t === 'package' && packages[0]) handleSelectItem('package', String(packages[0].id));
                  if (t === 'hotel' && hotels[0]) handleSelectItem('hotel', String(hotels[0].id));
                  if (t === 'place' && places[0]) handleSelectItem('place', String(places[0].id));
                }}
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm"
              >
                <option value="package">Tour Package</option>
                <option value="hotel">Hotel Stay</option>
                <option value="place">Guided Destination Tour</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700">Select Destination / Item</label>
              <select
                value={selectedId ?? ''}
                onChange={(e) => handleSelectItem(bookingType, e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm"
              >
                {bookingType === 'package' &&
                  packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} (₹{p.price.toLocaleString()})
                    </option>
                  ))}
                {bookingType === 'hotel' &&
                  hotels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name} - {h.location} (₹{h.price_per_night.toLocaleString()}/night)
                    </option>
                  ))}
                {bookingType === 'place' &&
                  places.map((pl) => (
                    <option key={pl.id} value={pl.id}>
                      {pl.name} ({pl.location})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                <Calendar className="h-4 w-4 text-sky-600" />
                Travel / Check-in Date
              </label>
              <input
                required
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                <Users className="h-4 w-4 text-amber-600" />
                Number of Travelers / Nights
              </label>
              <input
                required
                type="number"
                min={1}
                max={20}
                value={travelers}
                onChange={(e) => setTravelers(Number(e.target.value))}
                className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Special Requests (Pickup, Veg Meals, Guide Language, etc.)
            </label>
            <textarea
              rows={3}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="Any preferences for your journey..."
              className="mt-1.5 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        {/* Summary Card */}
        <div className="flex flex-col justify-between rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
          <div>
            <h3 className="text-lg font-bold text-stone-900">Booking Summary</h3>
            <div className="mt-4 space-y-3 border-t border-stone-100 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-500">Item</span>
                <span className="text-right font-semibold text-stone-900">{selectedTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Rate</span>
                <span className="font-medium">₹{unitPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Travelers / Units</span>
                <span className="font-medium">× {travelers}</span>
              </div>
              <div className="flex justify-between border-t border-stone-100 pt-3 text-base font-extrabold text-stone-900">
                <span>Total Payable</span>
                <span className="text-emerald-700">₹{totalPrice.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-3.5 text-sm font-bold text-white shadow-md hover:opacity-95 disabled:opacity-60"
          >
            <CreditCard className="h-4 w-4" />
            {submitting ? 'Confirming...' : 'Confirm & Save Booking'}
          </button>
          <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-stone-500">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            Saved directly to your Booking History
          </p>
        </div>
      </form>
    </div>
  );
}
