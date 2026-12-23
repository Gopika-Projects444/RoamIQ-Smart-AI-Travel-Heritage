import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  FolderTree,
  Camera,
  Hotel as HotelIcon,
  Utensils,
  Calendar,
  Package,
  Image,
  Mail,
  Star,
  BarChart3,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Sparkles,
  Download,
  ExternalLink,
  Ticket,
  Eye,
  X,
} from 'lucide-react';
import { apiFetch, clearAdminToken, getAdminToken } from '../api';
import {
  Attraction,
  Category,
  EnquiryItem,
  EventItem,
  GalleryItem,
  Hotel,
  Place,
  Restaurant,
  ReviewItem,
  SiteSettings,
  TourPackage,
} from '../types';

type AdminModule =
  | 'dashboard'
  | 'places'
  | 'categories'
  | 'attractions'
  | 'hotels'
  | 'restaurants'
  | 'events'
  | 'packages'
  | 'gallery'
  | 'bookings'
  | 'enquiries'
  | 'reviews'
  | 'reports'
  | 'settings';

const MODULES: { id: AdminModule; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'places', label: 'Tourist Places', icon: MapPin },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'attractions', label: 'Attractions', icon: Camera },
  { id: 'hotels', label: 'Hotels', icon: HotelIcon },
  { id: 'restaurants', label: 'Restaurants', icon: Utensils },
  { id: 'events', label: 'Events & Festivals', icon: Calendar },
  { id: 'packages', label: 'Tourist Packages', icon: Package },
  { id: 'gallery', label: 'Gallery', icon: Image },
  { id: 'bookings', label: 'Bookings', icon: Ticket },
  { id: 'enquiries', label: 'Enquiries', icon: Mail },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'reports', label: 'Reports & Export', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AdminDashboard() {
  const navigate = useNavigate();
  const [authorized, setAuthorized] = useState(false);
  const [active, setActive] = useState<AdminModule>('dashboard');
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [places, setPlaces] = useState<Place[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [attractions, setAttractions] = useState<Attraction[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [packages, setPackages] = useState<TourPackage[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [bookings, setBookings] = useState<
    {
      id: number;
      booking_ref: string;
      customer_name: string;
      customer_email: string;
      customer_phone: string;
      booking_type: string;
      item_title: string;
      travel_date: string;
      travelers: number;
      total_price: number;
      special_requests: string;
      status: string;
      created_at: string;
    }[]
  >([]);
  const [selectedBooking, setSelectedBooking] = useState<(typeof bookings)[number] | null>(null);
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [reports, setReports] = useState<{
    category_breakdown: { category: string; places_count: number }[];
    sentiment_breakdown: { sentiment: string; count: number }[];
    places_views: { id: number; name: string; location: string; views: number }[];
    total_views: number;
    enquiry_resolution_rate: number;
  } | null>(null);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  // Quick Add Forms
  const [newPlace, setNewPlace] = useState({
    category_id: 1,
    name: '',
    slug: '',
    location: '',
    district: '',
    description: '',
    highlights: '',
    timings: '6:00 AM - 8:00 PM',
    entry_fee: 'Free',
    best_time_to_visit: 'October - March',
    latitude: 11.0168,
    longitude: 76.9558,
    image_url: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80',
    is_featured: false,
  });
  const [aiGenerating, setAiGenerating] = useState(false);

  const [newCategory, setNewCategory] = useState({ name: '', slug: '', description: '', icon: 'MapPin', image_url: '' });
  const [newHotel, setNewHotel] = useState({ name: '', location: '', price_per_night: 3500, facilities: 'Wi-Fi, Parking, AC', contact_phone: '', description: '' });
  const [newRestaurant, setNewRestaurant] = useState({ name: '', location: '', cuisine_type: 'South Indian', price_range: '₹300 - ₹700', menu_highlights: '', description: '' });
  const [newEvent, setNewEvent] = useState({ title: '', venue: '', location: '', event_date: '2027-01-15', timings: '6:00 PM - 9:00 PM', description: '' });
  const [newPackage, setNewPackage] = useState({ title: '', slug: '', duration_days: 3, price: 9500, places_included: '', description: '' });
  const [newGallery, setNewGallery] = useState({ title: '', media_type: 'photo', media_url: '', entity_type: 'place' });
  const [newAttraction, setNewAttraction] = useState({ name: '', location: '', distance_from_place: '2 km', timings: '9:00 AM - 6:00 PM', description: '' });
  const [replyDrafts, setReplyDrafts] = useState<Record<number, string>>({});

  useEffect(() => {
    if (!getAdminToken()) {
      navigate('/admin/login', { replace: true });
      return;
    }
    apiFetch<{ role: string }>('/auth/me', {}, 'admin')
      .then((me) => {
        if (me.role !== 'admin') {
          throw new Error('Forbidden');
        }
        setAuthorized(true);
        loadAll();
      })
      .catch(() => {
        clearAdminToken();
        navigate('/admin/login', { replace: true });
      });
  }, [navigate]);

  const loadAll = async () => {
    try {
      const [dash, pl, cat, att, ht, rs, ev, pk, gal, bk, enq, rev, rep, set] = await Promise.all([
        apiFetch<{ counts: Record<string, number> }>('/admin/dashboard', {}, true),
        apiFetch<Place[]>('/places'),
        apiFetch<Category[]>('/categories'),
        apiFetch<Attraction[]>('/attractions'),
        apiFetch<Hotel[]>('/hotels'),
        apiFetch<Restaurant[]>('/restaurants'),
        apiFetch<EventItem[]>('/events'),
        apiFetch<TourPackage[]>('/packages'),
        apiFetch<GalleryItem[]>('/gallery'),
        apiFetch<typeof bookings>('/admin/bookings', {}, true),
        apiFetch<EnquiryItem[]>('/admin/enquiries', {}, true),
        apiFetch<ReviewItem[]>('/admin/reviews', {}, true),
        apiFetch<NonNullable<typeof reports>>('/admin/reports', {}, true),
        apiFetch<SiteSettings>('/admin/settings', {}, true),
      ]);
      setCounts(dash.counts);
      setPlaces(pl);
      setCategories(cat);
      setAttractions(att);
      setHotels(ht);
      setRestaurants(rs);
      setEvents(ev);
      setPackages(pk);
      setGallery(gal);
      setBookings(bk);
      setEnquiries(enq);
      setReviews(rev);
      setReports(rep);
      setSettings(set);
    } catch {
      clearAdminToken();
      navigate('/admin/login');
    }
  };

  const handleLogout = () => {
    clearAdminToken();
    navigate('/admin/login');
  };

  const handleAIGeneratePlace = async () => {
    if (!newPlace.name) return;
    setAiGenerating(true);
    try {
      const res = await apiFetch<{ description: string; highlights: string; best_time_to_visit: string }>(
        '/ai/admin/generate-content',
        {
          method: 'POST',
          body: JSON.stringify({
            entity_type: 'tourist place',
            name: newPlace.name,
            location: newPlace.location,
            keywords: newPlace.highlights || 'heritage, scenic, tourism',
          }),
        },
        true
      );
      setNewPlace((prev) => ({
        ...prev,
        description: res.description,
        highlights: res.highlights,
        best_time_to_visit: res.best_time_to_visit,
        slug: prev.slug || prev.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      }));
    } finally {
      setAiGenerating(false);
    }
  };

  const createItem = async (endpoint: string, body: unknown, reset: () => void) => {
    await apiFetch(endpoint, { method: 'POST', body: JSON.stringify(body) }, true);
    reset();
    loadAll();
  };

  const deleteItem = async (endpoint: string) => {
    await apiFetch(endpoint, { method: 'DELETE' }, true);
    loadAll();
  };

  const handleAIDraftReply = async (enq: EnquiryItem) => {
    const res = await apiFetch<{ draft_reply: string }>(
      '/ai/admin/draft-reply',
      {
        method: 'POST',
        body: JSON.stringify({ name: enq.name, subject: enq.subject, message: enq.message }),
      },
      true
    );
    setReplyDrafts((prev) => ({ ...prev, [enq.id]: res.draft_reply }));
  };

  const sendEnquiryReply = async (id: number) => {
    const reply = replyDrafts[id];
    if (!reply) return;
    await apiFetch(`/admin/enquiries/${id}/reply`, {
      method: 'PUT',
      body: JSON.stringify({ admin_reply: reply, status: 'replied' }),
    }, true);
    loadAll();
  };

  const exportCSV = async () => {
    const token = getAdminToken();
    const res = await fetch('/api/admin/reports/export', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tourism_places_report.csv';
    a.click();
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    await apiFetch('/admin/settings', { method: 'PUT', body: JSON.stringify(settings) }, true);
    alert('Settings updated!');
  };

  if (!authorized) {
    return null;
  }

  return (
    <div className="flex min-h-screen bg-[#FAF8F5]">
      {/* Sidebar */}
      <aside className="flex w-64 flex-col border-r border-stone-200 bg-stone-900 text-stone-300">
        <div className="border-b border-stone-800 px-5 py-4">
          <h2 className="text-base font-bold text-white">Tourism Admin</h2>
          <p className="text-[11px] text-amber-400">12 Management Modules</p>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {MODULES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActive(id)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                active === id
                  ? 'bg-gradient-to-r from-sky-600 to-teal-600 text-white'
                  : 'hover:bg-stone-800 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </nav>
        <div className="space-y-1 border-t border-slate-800 p-3">
          <button
            onClick={() => navigate('/')}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
          >
            <ExternalLink className="h-4 w-4" />
            Public Portal
          </button>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-red-400 hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold capitalize text-slate-900">
            {MODULES.find((m) => m.id === active)?.label}
          </h1>
          <span className="rounded-full bg-teal-100 px-3 py-1 text-xs font-semibold text-teal-800">
            MySQL Connected
          </span>
        </div>

        {/* 1. DASHBOARD */}
        {active === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Tourist Places', val: counts.places ?? 0, border: 'border-l-4 border-l-sky-600' },
                { label: 'Total Bookings', val: counts.bookings ?? 0, border: 'border-l-4 border-l-purple-600' },
                { label: 'Pending Enquiries', val: counts.pending_enquiries ?? 0, border: 'border-l-4 border-l-rose-500' },
                { label: 'Tourist Reviews', val: counts.reviews ?? 0, border: 'border-l-4 border-l-emerald-600' },
              ].map((card) => (
                <div key={card.label} className={`rounded-2xl border border-stone-200 bg-white p-5 shadow-2xs ${card.border}`}>
                  <span className="text-xs font-semibold text-stone-500">{card.label}</span>
                  <p className="mt-2 text-3xl font-extrabold text-stone-900">{card.val}</p>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="text-base font-bold text-slate-900">Quick Module Overview</h3>
              <p className="mt-1 text-sm text-slate-600">
                Use the sidebar to manage all 12 portal modules: Places (with AI copywriting), Categories, Attractions, Hotels, Restaurants, Events, Packages, Gallery, Enquiries (with AI draft replies), Reviews, Reports/CSV Export, and Site Settings.
              </p>
            </div>
          </div>
        )}

        {/* 2. PLACES */}
        {active === 'places' && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900">Add Tourist Place</h3>
                <button
                  type="button"
                  onClick={handleAIGeneratePlace}
                  disabled={aiGenerating || !newPlace.name}
                  className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {aiGenerating ? 'Generating...' : 'AI Generate Description'}
                </button>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <input placeholder="Place Name *" value={newPlace.name} onChange={(e) => setNewPlace({ ...newPlace, name: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                <input placeholder="Location / City *" value={newPlace.location} onChange={(e) => setNewPlace({ ...newPlace, location: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                <select value={newPlace.category_id} onChange={(e) => setNewPlace({ ...newPlace, category_id: Number(e.target.value) })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm">
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input placeholder="Highlights" value={newPlace.highlights} onChange={(e) => setNewPlace({ ...newPlace, highlights: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2" />
                <input placeholder="Image URL" value={newPlace.image_url} onChange={(e) => setNewPlace({ ...newPlace, image_url: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                <textarea placeholder="Description" rows={2} value={newPlace.description} onChange={(e) => setNewPlace({ ...newPlace, description: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-3" />
              </div>
              <button
                onClick={() => createItem('/admin/places', newPlace, () => setNewPlace({ ...newPlace, name: '', slug: '', location: '', description: '', highlights: '' }))}
                className="mt-3 flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
              >
                <Plus className="h-4 w-4" /> Add Place
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr><th className="p-4">Name</th><th className="p-4">Location</th><th className="p-4">Views</th><th className="p-4 text-right">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {places.map((p) => (
                    <tr key={p.id}>
                      <td className="p-4 font-semibold text-slate-900">{p.name}</td>
                      <td className="p-4 text-slate-600">{p.location}</td>
                      <td className="p-4 text-slate-600">{p.views_count}</td>
                      <td className="p-4 text-right">
                        <button onClick={() => deleteItem(`/admin/places/${p.id}`)} className="text-red-600 hover:text-red-800"><Trash2 className="inline h-4 w-4" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 3. CATEGORIES */}
        {active === 'categories' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <input placeholder="Category Name" value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Description" value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <button onClick={() => createItem('/admin/categories', newCategory, () => setNewCategory({ name: '', slug: '', description: '', icon: 'MapPin', image_url: '' }))} className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white">Add Category</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                  <div><h4 className="font-bold text-slate-900">{c.name}</h4><p className="text-xs text-slate-500">{c.description}</p></div>
                  <button onClick={() => deleteItem(`/admin/categories/${c.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. ATTRACTIONS */}
        {active === 'attractions' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <input placeholder="Attraction Name" value={newAttraction.name} onChange={(e) => setNewAttraction({ ...newAttraction, name: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Location" value={newAttraction.location} onChange={(e) => setNewAttraction({ ...newAttraction, location: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Description" value={newAttraction.description} onChange={(e) => setNewAttraction({ ...newAttraction, description: e.target.value })} className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <button onClick={() => createItem('/admin/attractions', newAttraction, () => setNewAttraction({ name: '', location: '', distance_from_place: '2 km', timings: '9:00 AM - 6:00 PM', description: '' }))} className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white">Add Attraction</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {attractions.map((a) => (
                <div key={a.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                  <div><h4 className="font-bold text-slate-900">{a.name}</h4><p className="text-xs text-slate-500">{a.location} • {a.distance_from_place}</p></div>
                  <button onClick={() => deleteItem(`/admin/attractions/${a.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. HOTELS */}
        {active === 'hotels' && (
          <div className="space-y-6">
            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4">
              <input placeholder="Hotel Name" value={newHotel.name} onChange={(e) => setNewHotel({ ...newHotel, name: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Location" value={newHotel.location} onChange={(e) => setNewHotel({ ...newHotel, location: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input type="number" placeholder="Price/Night" value={newHotel.price_per_night} onChange={(e) => setNewHotel({ ...newHotel, price_per_night: Number(e.target.value) })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <button onClick={() => createItem('/admin/hotels', newHotel, () => setNewHotel({ name: '', location: '', price_per_night: 3500, facilities: 'Wi-Fi, Parking, AC', contact_phone: '', description: '' }))} className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white">Add Hotel</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {hotels.map((h) => (
                <div key={h.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                  <div><h4 className="font-bold text-slate-900">{h.name}</h4><p className="text-xs text-slate-500">{h.location} • ₹{h.price_per_night}/night</p></div>
                  <button onClick={() => deleteItem(`/admin/hotels/${h.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. RESTAURANTS */}
        {active === 'restaurants' && (
          <div className="space-y-6">
            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4">
              <input placeholder="Restaurant Name" value={newRestaurant.name} onChange={(e) => setNewRestaurant({ ...newRestaurant, name: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Location" value={newRestaurant.location} onChange={(e) => setNewRestaurant({ ...newRestaurant, location: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Cuisine" value={newRestaurant.cuisine_type} onChange={(e) => setNewRestaurant({ ...newRestaurant, cuisine_type: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <button onClick={() => createItem('/admin/restaurants', newRestaurant, () => setNewRestaurant({ name: '', location: '', cuisine_type: 'South Indian', price_range: '₹300 - ₹700', menu_highlights: '', description: '' }))} className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white">Add Restaurant</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {restaurants.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                  <div><h4 className="font-bold text-slate-900">{r.name}</h4><p className="text-xs text-slate-500">{r.location} • {r.cuisine_type}</p></div>
                  <button onClick={() => deleteItem(`/admin/restaurants/${r.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. EVENTS */}
        {active === 'events' && (
          <div className="space-y-6">
            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4">
              <input placeholder="Event Title" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Venue" value={newEvent.venue} onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input type="date" value={newEvent.event_date} onChange={(e) => setNewEvent({ ...newEvent, event_date: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <button onClick={() => createItem('/admin/events', newEvent, () => setNewEvent({ title: '', venue: '', location: '', event_date: '2027-01-15', timings: '6:00 PM - 9:00 PM', description: '' }))} className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white">Add Event</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {events.map((ev) => (
                <div key={ev.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                  <div><h4 className="font-bold text-slate-900">{ev.title}</h4><p className="text-xs text-slate-500">{ev.event_date} • {ev.venue}</p></div>
                  <button onClick={() => deleteItem(`/admin/events/${ev.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 8. PACKAGES */}
        {active === 'packages' && (
          <div className="space-y-6">
            <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4">
              <input placeholder="Package Title" value={newPackage.title} onChange={(e) => setNewPackage({ ...newPackage, title: e.target.value, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-') })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input type="number" placeholder="Days" value={newPackage.duration_days} onChange={(e) => setNewPackage({ ...newPackage, duration_days: Number(e.target.value) })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input type="number" placeholder="Price ₹" value={newPackage.price} onChange={(e) => setNewPackage({ ...newPackage, price: Number(e.target.value) })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <button onClick={() => createItem('/admin/packages', newPackage, () => setNewPackage({ title: '', slug: '', duration_days: 3, price: 9500, places_included: '', description: '' }))} className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white">Add Package</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {packages.map((pk) => (
                <div key={pk.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                  <div><h4 className="font-bold text-slate-900">{pk.title}</h4><p className="text-xs text-slate-500">{pk.duration_days} Days • ₹{pk.price}</p></div>
                  <button onClick={() => deleteItem(`/admin/packages/${pk.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 9. GALLERY */}
        {active === 'gallery' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <input placeholder="Media Title" value={newGallery.title} onChange={(e) => setNewGallery({ ...newGallery, title: e.target.value })} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input placeholder="Image/Video URL" value={newGallery.media_url} onChange={(e) => setNewGallery({ ...newGallery, media_url: e.target.value })} className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <button onClick={() => createItem('/admin/gallery', newGallery, () => setNewGallery({ title: '', media_type: 'photo', media_url: '', entity_type: 'place' }))} className="rounded-xl bg-teal-600 px-4 py-2 text-sm font-semibold text-white">Add Media</button>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {gallery.map((g) => (
                <div key={g.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                  <img src={g.media_url} alt={g.title} className="h-40 w-full object-cover" />
                  <div className="flex items-center justify-between p-3">
                    <span className="text-xs font-semibold">{g.title}</span>
                    <button onClick={() => deleteItem(`/admin/gallery/${g.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BOOKINGS (View Details & Delete) */}
        {active === 'bookings' && (
          <div className="space-y-4">
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="p-4">Ref</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Trip / Item</th>
                    <th className="p-4">Travel Date</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">View / Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {bookings.map((b) => (
                    <tr key={b.id}>
                      <td className="p-4 font-bold text-slate-900">{b.booking_ref}</td>
                      <td className="p-4">
                        <div className="font-semibold text-slate-900">{b.customer_name}</div>
                        <div className="text-xs text-slate-500">{b.customer_email}</div>
                      </td>
                      <td className="p-4 text-slate-700">
                        <div>{b.item_title}</div>
                        <div className="text-xs uppercase text-slate-400">{b.booking_type} • {b.travelers} pax</div>
                      </td>
                      <td className="p-4 text-slate-600">{b.travel_date}</td>
                      <td className="p-4 font-bold text-slate-900">₹{b.total_price.toLocaleString()}</td>
                      <td className="p-4">
                        <select
                          value={b.status}
                          onChange={async (e) => {
                            await apiFetch(`/admin/bookings/${b.id}/status?status=${e.target.value}`, { method: 'PUT' }, true);
                            loadAll();
                          }}
                          className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold capitalize"
                        >
                          <option value="confirmed">confirmed</option>
                          <option value="pending">pending</option>
                          <option value="cancelled">cancelled</option>
                        </select>
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => setSelectedBooking(b)}
                            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                            title="View Booking Details"
                          >
                            <Eye className="h-3.5 w-3.5" /> View
                          </button>
                          <button
                            onClick={() => deleteItem(`/admin/bookings/${b.id}`)}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                            title="Delete Booking"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {bookings.length === 0 && (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500">
                        No bookings recorded yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {selectedBooking && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs">
                <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <span className="text-xs font-bold uppercase text-indigo-600">
                        {selectedBooking.booking_ref}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900">Booking Details</h3>
                    </div>
                    <button
                      onClick={() => setSelectedBooking(null)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                  <div className="mt-4 space-y-2.5 text-sm text-slate-700">
                    <p><strong>Customer Name:</strong> {selectedBooking.customer_name}</p>
                    <p><strong>Email:</strong> {selectedBooking.customer_email}</p>
                    <p><strong>Phone:</strong> {selectedBooking.customer_phone || 'N/A'}</p>
                    <p><strong>Item / Trip:</strong> {selectedBooking.item_title} ({selectedBooking.booking_type})</p>
                    <p><strong>Travel Date:</strong> {selectedBooking.travel_date}</p>
                    <p><strong>Travelers:</strong> {selectedBooking.travelers}</p>
                    <p><strong>Total Price:</strong> ₹{selectedBooking.total_price.toLocaleString()}</p>
                    <p><strong>Status:</strong> <span className="capitalize font-semibold">{selectedBooking.status}</span></p>
                    <p><strong>Special Requests:</strong> {selectedBooking.special_requests || 'None'}</p>
                  </div>
                  <div className="mt-6 flex justify-end gap-2">
                    <button
                      onClick={() => {
                        deleteItem(`/admin/bookings/${selectedBooking.id}`);
                        setSelectedBooking(null);
                      }}
                      className="rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
                    >
                      Delete Booking
                    </button>
                    <button
                      onClick={() => setSelectedBooking(null)}
                      className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 10. ENQUIRIES */}
        {active === 'enquiries' && (
          <div className="space-y-4">
            {enquiries.map((enq) => (
              <div key={enq.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${enq.status === 'replied' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {enq.status}
                    </span>
                    <h4 className="mt-2 font-bold text-slate-900">{enq.subject}</h4>
                    <p className="text-xs text-slate-500">{enq.name} ({enq.email})</p>
                    <p className="mt-2 text-sm text-slate-700">{enq.message}</p>
                  </div>
                  <button onClick={() => deleteItem(`/admin/enquiries/${enq.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>

                {enq.admin_reply && (
                  <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                    <strong>Admin Reply:</strong> {enq.admin_reply}
                  </div>
                )}

                <div className="mt-4 space-y-2">
                  <textarea
                    rows={2}
                    placeholder="Write reply or click AI Draft Reply..."
                    value={replyDrafts[enq.id] ?? ''}
                    onChange={(e) => setReplyDrafts({ ...replyDrafts, [enq.id]: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAIDraftReply(enq)}
                      className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> AI Draft Reply
                    </button>
                    <button
                      onClick={() => sendEnquiryReply(enq.id)}
                      className="rounded-xl bg-teal-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Send Reply
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 11. REVIEWS */}
        {active === 'reviews' && (
          <div className="space-y-3">
            {reviews.map((rv) => (
              <div key={rv.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-sm text-slate-900">{rv.author_name}</strong>
                    <span className="text-xs font-bold text-amber-600">★ {rv.rating}/5</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${rv.sentiment === 'positive' ? 'bg-emerald-100 text-emerald-700' : rv.sentiment === 'negative' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
                      AI Sentiment: {rv.sentiment}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{rv.comment}</p>
                </div>
                <button onClick={() => deleteItem(`/admin/reviews/${rv.id}`)} className="text-red-600"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        )}

        {/* 12. REPORTS & EXPORT */}
        {active === 'reports' && reports && (
          <div className="space-y-6">
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Portal Analytics & CSV Export</h3>
                <p className="text-sm text-slate-600">
                  Total Place Views: <strong>{reports.total_views}</strong> • Enquiry Resolution Rate: <strong>{reports.enquiry_resolution_rate}%</strong>
                </p>
              </div>
              <button onClick={exportCSV} className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700">
                <Download className="h-4 w-4" /> Export Places CSV
              </button>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h4 className="mb-3 font-bold text-slate-900">Places by Category</h4>
                <div className="space-y-2 text-sm">
                  {reports.category_breakdown.map((c) => (
                    <div key={c.category} className="flex justify-between border-b border-slate-100 pb-2">
                      <span>{c.category}</span><strong>{c.places_count}</strong>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h4 className="mb-3 font-bold text-slate-900">AI Review Sentiment Breakdown</h4>
                <div className="space-y-2 text-sm">
                  {reports.sentiment_breakdown.map((s) => (
                    <div key={s.sentiment} className="flex justify-between border-b border-slate-100 pb-2 capitalize">
                      <span>{s.sentiment}</span><strong>{s.count}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 13. SETTINGS */}
        {active === 'settings' && settings && (
          <form onSubmit={saveSettings} className="max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Site Name</label>
              <input value={settings.site_name} onChange={(e) => setSettings({ ...settings, site_name: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Tagline</label>
              <input value={settings.tagline} onChange={(e) => setSettings({ ...settings, tagline: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">About Text</label>
              <textarea rows={3} value={settings.about_text} onChange={(e) => setSettings({ ...settings, about_text: e.target.value })} className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input value={settings.contact_email} onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })} placeholder="Contact Email" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input value={settings.contact_phone} onChange={(e) => setSettings({ ...settings, contact_phone: e.target.value })} placeholder="Contact Phone" className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white">Save Settings</button>
          </form>
        )}
      </main>
    </div>
  );
}
