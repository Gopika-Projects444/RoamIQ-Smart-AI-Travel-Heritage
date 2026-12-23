import { useEffect, useState } from 'react';
import {
  Search,
  Sparkles,
  MapPin,
  Clock,
  Star,
  Calendar,
  Hotel as HotelIcon,
  Utensils,
  Package as PackageIcon,
  Image as ImageIcon,
  X,
  Phone,
  Send,
  Compass,
  CheckCircle2,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../api';
import {
  Attraction,
  Category,
  EventItem,
  GalleryItem,
  Hotel,
  Place,
  Restaurant,
  ReviewItem,
  SiteSettings,
  TourPackage,
} from '../types';

type PublicTab = 'places' | 'hotels' | 'restaurants' | 'events' | 'packages' | 'gallery';

export function PublicPortal() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [places, setPlaces] = useState<Place[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);

  const [activeTab, setActiveTab] = useState<PublicTab>('places');
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [aiIntent, setAiIntent] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  // Place Detail Modal State
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedPlaceDetail, setSelectedPlaceDetail] = useState<{
    place: Place;
    category: Category | null;
    attractions: Attraction[];
    hotels: Hotel[];
    restaurants: Restaurant[];
    events: EventItem[];
    gallery: GalleryItem[];
    reviews: ReviewItem[];
  } | null>(null);
  const [reviewSummary, setReviewSummary] = useState<{
    summary: string;
    pros: string[];
    cons: string[];
    average_rating: number;
  } | null>(null);

  // Review & Enquiry Forms
  const [reviewForm, setReviewForm] = useState({ author_name: '', rating: 5, comment: '' });
  const [enquiryForm, setEnquiryForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    const [info, cats, pl, ht, rs, ev, pk, gal] = await Promise.all([
      apiFetch<{ settings: SiteSettings | null }>('/tourism-info'),
      apiFetch<Category[]>('/categories'),
      apiFetch<Place[]>('/places'),
      apiFetch<Hotel[]>('/hotels'),
      apiFetch<Restaurant[]>('/restaurants'),
      apiFetch<EventItem[]>('/events'),
      apiFetch<TourPackage[]>('/packages'),
      apiFetch<GalleryItem[]>('/gallery'),
    ]);
    setSettings(info.settings);
    setCategories(cats);
    setPlaces(pl);
    setHotels(ht);
    setRestaurants(rs);
    setEvents(ev);
    setPackages(pk);
    setGallery(gal);
  };

  const handleCategoryFilter = async (catId: number | null) => {
    setSelectedCategory(catId);
    setAiIntent(null);
    setActiveTab('places');
    const url = catId ? `/places?category_id=${catId}` : '/places';
    const data = await apiFetch<Place[]>(url);
    setPlaces(data);
  };

  const handleAISearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      handleCategoryFilter(null);
      return;
    }
    setSearching(true);
    setActiveTab('places');
    try {
      const res = await apiFetch<{
        ai_intent: { intent_summary: string; category: string };
        places: Place[];
      }>('/ai/search', {
        method: 'POST',
        body: JSON.stringify({ query: searchQuery }),
      });
      setPlaces(res.places);
      setAiIntent(res.ai_intent.intent_summary);
    } finally {
      setSearching(false);
    }
  };

  const openPlaceDetail = async (placeId: number) => {
    setDetailLoading(true);
    setFeedbackMsg('');
    setReviewSummary(null);
    try {
      const [detail, aiSum] = await Promise.all([
        apiFetch<NonNullable<typeof selectedPlaceDetail>>(`/places/${placeId}`),
        apiFetch<NonNullable<typeof reviewSummary>>(`/ai/reviews-summary/place/${placeId}`),
      ]);
      setSelectedPlaceDetail(detail);
      setReviewSummary(aiSum);
      setEnquiryForm((f) => ({ ...f, subject: `Enquiry about ${detail.place.name}` }));
    } finally {
      setDetailLoading(false);
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlaceDetail) return;
    await apiFetch('/reviews', {
      method: 'POST',
      body: JSON.stringify({
        entity_type: 'place',
        entity_id: selectedPlaceDetail.place.id,
        ...reviewForm,
      }),
    });
    setReviewForm({ author_name: '', rating: 5, comment: '' });
    setFeedbackMsg('Thank you! Your review has been published.');
    openPlaceDetail(selectedPlaceDetail.place.id);
  };

  const submitEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/enquiries', {
      method: 'POST',
      body: JSON.stringify({
        ...enquiryForm,
        entity_type: selectedPlaceDetail ? 'place' : 'general',
        entity_id: selectedPlaceDetail ? selectedPlaceDetail.place.id : null,
      }),
    });
    setEnquiryForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setFeedbackMsg('Your enquiry has been sent! Our tourism desk will reply soon.');
  };

  const handleBookNow = (type: string, id: number, title: string, price: number) => {
    const params = new URLSearchParams({
      type,
      id: String(id),
      title,
      price: String(price),
    });
    navigate(`/book?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-[#EDE9FE] text-[#1E1136]">
      {/* Luxury Royal Purple & Gold Hero with Ken Burns Motion */}
      <section className="relative overflow-hidden bg-[#1E1136] py-24 text-[#FAF7F2]">
        <div
          className="animate-ken-burns pointer-events-none absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              'url("https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1800&q=80")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#140B24] via-[#1E1136]/90 to-[#2D1B4E]/75" />
        <div className="animate-float-slow pointer-events-none absolute -top-24 -left-20 h-80 w-80 rounded-full bg-[#F59E0B]/15 blur-3xl" />
        <div className="animate-float-slow pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[#8B5CF6]/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="animate-fade-up lg:col-span-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#FDE68A]/40 bg-[#F59E0B]/15 px-4 py-1.5 text-xs font-bold tracking-wider text-[#FDE68A] uppercase backdrop-blur-sm">
                <span className="h-2 w-2 animate-ping rounded-full bg-[#FDE68A]" />
                RoamIQ • Luxury AI Travel &amp; Heritage
              </span>
              <h1 className="mt-5 bg-gradient-to-r from-[#FAF7F2] via-[#FDE68A] to-[#F59E0B] bg-clip-text text-4xl font-extrabold tracking-tight text-transparent sm:text-5xl lg:text-6xl">
                {settings?.site_name || 'RoamIQ — Smart AI Travel & Heritage'}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#C4B5FD] sm:text-lg">
                {settings?.tagline ||
                  'Discover curated destinations, stays, authentic cuisine, festivals, and AI-planned itineraries.'}
              </p>

              {/* AI Natural Language Search Bar */}
              <form onSubmit={handleAISearch} className="mt-8 flex flex-col gap-2.5 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute top-3.5 left-4 h-5 w-5 text-[#1E1136]/60" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder='Try AI search: "peaceful hill station" or "heritage temple in Madurai"'
                    className="w-full rounded-xl border border-[#FDE68A]/40 bg-[#FAF7F2] py-3.5 pr-4 pl-12 text-sm text-[#1E1136] shadow-2xl placeholder:text-[#1E1136]/50 focus:ring-2 focus:ring-[#F59E0B] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="btn-shine flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FDE68A] to-[#F59E0B] px-6 py-3.5 text-sm font-bold text-[#140B24] shadow-xl transition duration-300 hover:scale-[1.03] disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  {searching ? 'Searching...' : 'AI Search'}
                </button>
                <Link
                  to="/plan-trip"
                  className="btn-shine flex items-center justify-center gap-2 rounded-xl border border-[#C4B5FD]/40 bg-[#C4B5FD]/15 px-5 py-3.5 text-sm font-bold text-[#FAF7F2] backdrop-blur-md transition duration-300 hover:bg-[#C4B5FD]/25"
                >
                  <Compass className="h-4 w-4 text-[#FDE68A]" />
                  Plan Trip
                </Link>
              </form>

              {aiIntent && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#FDE68A]/40 bg-[#F59E0B]/15 px-3.5 py-1.5 text-xs text-[#FDE68A] backdrop-blur-xs">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>AI Intent: {aiIntent}</span>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      handleCategoryFilter(null);
                    }}
                    className="ml-2 underline hover:text-white"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            {/* Glassmorphic Live Stats */}
            <div className="grid grid-cols-2 gap-3.5 lg:col-span-4">
              {[
                { label: 'Destinations', val: places.length, bg: 'bg-[#F59E0B]/15 border-[#FDE68A]/30 text-[#FDE68A]' },
                { label: 'Heritage Stays', val: hotels.length, bg: 'bg-[#C4B5FD]/15 border-[#C4B5FD]/30 text-[#C4B5FD]' },
                { label: 'Festivals', val: events.length, bg: 'bg-[#FAF7F2]/10 border-[#FAF7F2]/25 text-[#FAF7F2]' },
                { label: 'Tour Packages', val: packages.length, bg: 'bg-[#F59E0B]/15 border-[#FDE68A]/30 text-[#FDE68A]' },
              ].map((s, idx) => (
                <div
                  key={s.label}
                  style={{ animationDelay: `${idx * 90}ms` }}
                  className={`animate-fade-up rounded-2xl border p-5 backdrop-blur-md transition duration-300 hover:-translate-y-1.5 ${s.bg}`}
                >
                  <p className="text-3xl font-extrabold">{s.val}+</p>
                  <p className="mt-1 text-xs font-semibold tracking-wide text-[#FAF7F2]/90 uppercase">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Animated Live Destination Ticker */}
      <div className="overflow-hidden border-y border-[#FDE68A]/25 bg-gradient-to-r from-[#FDE68A] via-[#F59E0B] to-[#FDE68A] py-2.5 text-xs font-extrabold tracking-wider text-[#140B24] uppercase">
        <div className="animate-marquee gap-10">
          {[...places, ...places].map((p, i) => (
            <span key={`${p.id}-${i}`} className="inline-flex items-center gap-2 whitespace-nowrap">
              <span className="h-1.5 w-1.5 rounded-full bg-[#140B24]" />
              {p.name} • {p.location}
            </span>
          ))}
        </div>
      </div>

      {/* Feature Strip in Royal Purple & Gold */}
      <section className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: 'AI Trip Itinerary Craft',
              desc: 'Custom day-by-day schedules grounded in verified hotels, dining & timings.',
              cls: 'bg-gradient-to-br from-[#FDE68A] to-[#F59E0B] text-[#140B24] border-[#FDE68A]/50',
              to: '/plan-trip',
            },
            {
              title: 'Natural-Language Discovery',
              desc: 'Search by travel mood or season — RoamIQ extracts your exact intent.',
              cls: 'bg-[#1E1136] text-[#FAF7F2] border-[#C4B5FD]/30',
              to: '/',
            },
            {
              title: 'Seamless Booking & History',
              desc: 'Reserve packages or heritage stays and track every trip in your account.',
              cls: 'bg-[#FAF7F2] text-[#1E1136] border-[#FDE68A]/40',
              to: '/book',
            },
          ].map((feat, idx) => (
            <Link
              key={feat.title}
              to={feat.to}
              style={{ animationDelay: `${idx * 100}ms` }}
              className={`animate-fade-up group rounded-2xl border p-6 shadow-lg transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${feat.cls}`}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold">{feat.title}</h3>
                <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed opacity-85">{feat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Visual Travel Mood / Category Cards */}
      <section className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1E1136]">Explore by Category</h2>
            <p className="text-xs font-medium text-[#5B21B6]">Curated collections across temples, beaches, hills &amp; wildlife</p>
          </div>
          {selectedCategory !== null && (
            <button
              onClick={() => handleCategoryFilter(null)}
              className="rounded-lg bg-[#F59E0B] px-4 py-2 text-xs font-bold text-[#140B24] transition hover:bg-[#FDE68A]"
            >
              Show All ({places.length})
            </button>
          )}
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat, idx) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryFilter(selectedCategory === cat.id ? null : cat.id)}
              style={{ animationDelay: `${idx * 70}ms` }}
              className={`animate-fade-up group relative h-40 overflow-hidden rounded-2xl text-left shadow-md transition duration-500 hover:-translate-y-1.5 hover:shadow-xl ${
                selectedCategory === cat.id ? 'ring-3 ring-[#F59E0B]' : ''
              }`}
            >
              <img
                src={cat.image_url || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80'}
                alt={cat.name}
                className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#140B24] via-[#140B24]/40 to-transparent" />
              <div className="absolute right-3.5 bottom-3.5 left-3.5">
                <p className="text-sm font-bold text-[#FAF7F2]">{cat.name}</p>
                <p className="mt-0.5 line-clamp-1 text-[11px] text-[#FDE68A]">{cat.description}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Main Module Navigation Tabs (Royal Purple + Champagne Gold) */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2 rounded-2xl border border-[#C4B5FD]/20 bg-[#1E1136] p-2 shadow-lg">
          {(
            [
              { id: 'places', label: `Tourist Places (${places.length})`, icon: MapPin },
              { id: 'hotels', label: `Hotels (${hotels.length})`, icon: HotelIcon },
              { id: 'restaurants', label: `Restaurants (${restaurants.length})`, icon: Utensils },
              { id: 'events', label: `Events & Festivals (${events.length})`, icon: Calendar },
              { id: 'packages', label: `Tour Packages (${packages.length})`, icon: PackageIcon },
              { id: 'gallery', label: `Gallery (${gallery.length})`, icon: ImageIcon },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition duration-200 ${
                activeTab === id
                  ? 'bg-gradient-to-r from-[#FDE68A] to-[#F59E0B] text-[#140B24] shadow-sm'
                  : 'text-[#FAF7F2]/85 hover:bg-white/10 hover:text-[#FDE68A]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'places' && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {places.map((p) => (
                <div
                  key={p.id}
                  onClick={() => openPlaceDetail(p.id)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-[#FDE68A]/25 bg-[#FAF7F2] text-[#1E1136] shadow-md transition duration-300 hover:-translate-y-1.5 hover:border-[#F59E0B] hover:shadow-2xl"
                >
                  <div className="relative h-48 overflow-hidden bg-slate-200">
                    <img
                      src={
                        p.image_url ||
                        'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80'
                      }
                      alt={p.name}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    {p.is_featured && (
                      <span className="absolute top-3 left-3 rounded-full bg-amber-500 px-2.5 py-0.5 text-xs font-bold text-white shadow">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs text-teal-700">
                      <span className="flex items-center gap-1 font-semibold">
                        <MapPin className="h-3.5 w-3.5" />
                        {p.location}
                      </span>
                      <span className="text-slate-400">{p.views_count} views</span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-slate-900">{p.name}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">{p.description}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {p.timings}
                      </span>
                      <span className="font-semibold text-teal-700">View Details →</span>
                    </div>
                  </div>
                </div>
              ))}
              {places.length === 0 && (
                <p className="col-span-full py-12 text-center text-slate-500">
                  No places matched your filter. Try clearing the search.
                </p>
              )}
            </div>
          )}

          {activeTab === 'hotels' && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {hotels.map((h) => (
                <div key={h.id} className="overflow-hidden rounded-2xl border border-[#FDE68A]/25 bg-[#FAF7F2] text-[#1E1136] shadow-md transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
                  <img
                    src={h.image_url || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'}
                    alt={h.name}
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-teal-700">{h.location}</span>
                      <span className="flex items-center gap-1 text-xs font-bold text-amber-600">
                        <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                        {h.rating}
                      </span>
                    </div>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">{h.name}</h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{h.description}</p>
                    <p className="mt-2 text-xs text-slate-500">Facilities: {h.facilities}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-base font-bold text-slate-900">
                        ₹{h.price_per_night.toLocaleString()}{' '}
                        <span className="text-xs font-normal text-slate-500">/ night</span>
                      </span>
                      <button
                        onClick={() => handleBookNow('hotel', h.id, h.name, h.price_per_night)}
                        className="btn-shine rounded-lg bg-[#1E1136] px-3.5 py-1.5 text-xs font-bold text-[#FDE68A] transition hover:bg-[#2a184b]"
                      >
                        Book Stay
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'restaurants' && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {restaurants.map((r) => (
                <div key={r.id} className="overflow-hidden rounded-2xl border border-[#FDE68A]/25 bg-[#FAF7F2] text-[#1E1136] shadow-md transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
                  <img
                    src={r.image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'}
                    alt={r.name}
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-5">
                    <span className="text-xs font-semibold text-teal-700">{r.cuisine_type}</span>
                    <h3 className="mt-1 text-lg font-bold text-slate-900">{r.name}</h3>
                    <p className="text-xs text-slate-500">{r.location} • {r.price_range}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{r.description}</p>
                    <p className="mt-2 text-xs font-medium text-slate-700">
                      Must Try: {r.menu_highlights}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'events' && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((ev) => (
                <div key={ev.id} className="overflow-hidden rounded-2xl border border-[#FDE68A]/25 bg-[#FAF7F2] text-[#1E1136] shadow-md transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
                  <img
                    src={ev.image_url || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=800&q=80'}
                    alt={ev.title}
                    className="h-44 w-full object-cover"
                  />
                  <div className="p-5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      <Calendar className="h-3 w-3" />
                      {ev.event_date}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-slate-900">{ev.title}</h3>
                    <p className="text-xs text-slate-500">
                      {ev.venue}, {ev.location} • {ev.timings}
                    </p>
                    <p className="mt-2 text-sm text-slate-600">{ev.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'packages' && (
            <div className="grid gap-6 sm:grid-cols-2">
              {packages.map((pk) => (
                <div key={pk.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#FDE68A]/25 bg-[#FAF7F2] text-[#1E1136] shadow-md transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl sm:flex-row">
                  <img
                    src={pk.image_url || 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80'}
                    alt={pk.title}
                    className="h-48 w-full object-cover sm:h-auto sm:w-48"
                  />
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="text-xs font-semibold text-teal-700">
                        {pk.duration_days} Days • {pk.places_included}
                      </span>
                      <h3 className="mt-1 text-lg font-bold text-slate-900">{pk.title}</h3>
                      <p className="mt-1.5 text-sm text-slate-600">{pk.description}</p>
                      <p className="mt-2 text-xs text-slate-500">Includes: {pk.inclusions}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="text-lg font-extrabold text-slate-900">
                        ₹{pk.price.toLocaleString()}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleBookNow('package', pk.id, pk.title, pk.price)}
                          className="btn-shine rounded-lg bg-[#1E1136] px-3.5 py-1.5 text-xs font-bold text-[#FDE68A] transition hover:bg-[#2a184b]"
                        >
                          Book Now
                        </button>
                        <Link
                          to="/plan-trip"
                          className="rounded-lg border border-[#1E1136]/30 px-3 py-1.5 text-xs font-semibold text-[#1E1136] transition hover:bg-[#C4B5FD]/30"
                        >
                          AI Plan
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((g) => (
                <div key={g.id} className="group relative overflow-hidden rounded-2xl border border-[#FDE68A]/25 bg-[#FAF7F2] text-[#1E1136] shadow-md">
                  <img
                    src={g.media_url}
                    alt={g.title}
                    className="h-60 w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="bg-white p-3">
                    <p className="text-sm font-semibold text-slate-800">{g.title}</p>
                    <span className="text-xs uppercase text-slate-400">{g.entity_type}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Contact / General Enquiry Footer (Royal Purple + Champagne Gold) */}
      <section className="border-t border-[#C4B5FD]/20 bg-[#1E1136] py-14 text-[#FAF7F2]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">RoamIQ Concierge</span>
            <h2 className="mt-2 text-2xl font-extrabold text-[#FAF7F2]">Need Help Planning? Contact Us</h2>
            <p className="mt-2 text-sm text-[#C4B5FD]">{settings?.about_text}</p>
            <div className="mt-6 space-y-2 text-sm text-[#FAF7F2]/90">
              <p><strong>Email:</strong> {settings?.contact_email}</p>
              <p><strong>Phone:</strong> {settings?.contact_phone}</p>
              <p><strong>Address:</strong> {settings?.address}</p>
            </div>
          </div>
          <form onSubmit={submitEnquiry} className="space-y-3 rounded-2xl border border-[#C4B5FD]/25 bg-[#140B24]/60 p-6 backdrop-blur-md">
            <h3 className="text-base font-bold text-[#FDE68A]">Send Tourism Enquiry</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                required
                placeholder="Your Name"
                value={enquiryForm.name}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, name: e.target.value })}
                className="rounded-xl border border-[#C4B5FD]/30 bg-[#FAF7F2] px-3 py-2 text-sm text-[#1E1136]"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={enquiryForm.email}
                onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                className="rounded-xl border border-[#C4B5FD]/30 bg-[#FAF7F2] px-3 py-2 text-sm text-[#1E1136]"
              />
            </div>
            <input
              placeholder="Subject"
              value={enquiryForm.subject}
              onChange={(e) => setEnquiryForm({ ...enquiryForm, subject: e.target.value })}
              className="w-full rounded-xl border border-[#C4B5FD]/30 bg-[#FAF7F2] px-3 py-2 text-sm text-[#1E1136]"
            />
            <textarea
              required
              rows={3}
              placeholder="Your message or travel dates..."
              value={enquiryForm.message}
              onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
              className="w-full rounded-xl border border-[#C4B5FD]/30 bg-[#FAF7F2] px-3 py-2 text-sm text-[#1E1136]"
            />
            <button
              type="submit"
              className="btn-shine flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FDE68A] to-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#140B24] shadow-lg transition hover:scale-[1.02]"
            >
              <Send className="h-4 w-4" />
              Submit Enquiry
            </button>
          </form>
        </div>
      </section>

      {/* Place Detail Modal */}
      {(selectedPlaceDetail || detailLoading) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
          <div className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            {detailLoading && !selectedPlaceDetail ? (
              <div className="p-12 text-center text-slate-600">Loading destination details...</div>
            ) : (
              selectedPlaceDetail && (
                <div>
                  <div className="relative h-64 w-full">
                    <img
                      src={selectedPlaceDetail.place.image_url}
                      alt={selectedPlaceDetail.place.name}
                      className="h-full w-full object-cover"
                    />
                    <button
                      onClick={() => setSelectedPlaceDetail(null)}
                      className="absolute top-4 right-4 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="space-y-6 p-6 sm:p-8">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                        {selectedPlaceDetail.category?.name || 'Destination'} • {selectedPlaceDetail.place.location}
                      </span>
                      <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
                        {selectedPlaceDetail.place.name}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {selectedPlaceDetail.place.description}
                      </p>
                      <div className="mt-3">
                        <button
                          onClick={() =>
                            handleBookNow(
                              'place',
                              selectedPlaceDetail.place.id,
                              `Guided Visit: ${selectedPlaceDetail.place.name}`,
                              1500
                            )
                          }
                          className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95"
                        >
                          Book Guided Trip to {selectedPlaceDetail.place.name} (₹1,500/person)
                        </button>
                      </div>
                      <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-3">
                        <div><strong>Timings:</strong> {selectedPlaceDetail.place.timings}</div>
                        <div><strong>Entry Fee:</strong> {selectedPlaceDetail.place.entry_fee}</div>
                        <div><strong>Best Time:</strong> {selectedPlaceDetail.place.best_time_to_visit}</div>
                      </div>
                    </div>

                    {/* Interactive Map */}
                    <div>
                      <h3 className="mb-2 text-base font-bold text-slate-900">Location Map</h3>
                      <iframe
                        title="Place Map"
                        className="h-52 w-full rounded-xl border border-slate-200"
                        src={`https://www.openstreetmap.org/export/embed.html?bbox=${selectedPlaceDetail.place.longitude - 0.04}%2C${selectedPlaceDetail.place.latitude - 0.04}%2C${selectedPlaceDetail.place.longitude + 0.04}%2C${selectedPlaceDetail.place.latitude + 0.04}&layer=mapnik&marker=${selectedPlaceDetail.place.latitude}%2C${selectedPlaceDetail.place.longitude}`}
                      />
                    </div>

                    {/* AI Review Summary */}
                    {reviewSummary && (
                      <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-4">
                        <div className="flex items-center gap-2 text-sm font-bold text-indigo-900">
                          <Sparkles className="h-4 w-4 text-indigo-600" />
                          AI Review Summary ({reviewSummary.average_rating}/5)
                        </div>
                        <p className="mt-1.5 text-sm text-indigo-950">{reviewSummary.summary}</p>
                        {reviewSummary.pros.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-2">
                            {reviewSummary.pros.map((pro, i) => (
                              <span key={i} className="rounded-full bg-white px-2.5 py-1 text-xs text-emerald-700 shadow-2xs">
                                + {pro}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Reviews List + Add Review */}
                    <div className="grid gap-6 md:grid-cols-2">
                      <div>
                        <h3 className="mb-3 text-base font-bold text-slate-900">
                          Tourist Reviews ({selectedPlaceDetail.reviews.length})
                        </h3>
                        <div className="space-y-3">
                          {selectedPlaceDetail.reviews.map((rv) => (
                            <div key={rv.id} className="rounded-xl border border-slate-200 p-3">
                              <div className="flex items-center justify-between text-xs">
                                <strong className="text-slate-900">{rv.author_name}</strong>
                                <span className="font-bold text-amber-600">★ {rv.rating}/5</span>
                              </div>
                              <p className="mt-1 text-sm text-slate-600">{rv.comment}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      <form onSubmit={submitReview} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <h4 className="text-sm font-bold text-slate-900">Write a Review</h4>
                        {feedbackMsg && (
                          <div className="flex items-center gap-1.5 rounded-lg bg-emerald-50 p-2 text-xs text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" />
                            {feedbackMsg}
                          </div>
                        )}
                        <input
                          required
                          placeholder="Your Name"
                          value={reviewForm.author_name}
                          onChange={(e) => setReviewForm({ ...reviewForm, author_name: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                        />
                        <select
                          value={reviewForm.rating}
                          onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                        >
                          {[5, 4, 3, 2, 1].map((n) => (
                            <option key={n} value={n}>{n} Stars</option>
                          ))}
                        </select>
                        <textarea
                          required
                          rows={2}
                          placeholder="Share your experience..."
                          value={reviewForm.comment}
                          onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
                        />
                        <button
                          type="submit"
                          className="w-full rounded-lg bg-teal-600 py-2 text-sm font-semibold text-white hover:bg-teal-700"
                        >
                          Post Review
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
