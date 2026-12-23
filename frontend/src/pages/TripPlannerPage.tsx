import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Sparkles, Calendar, Wallet, MapPin, Share2, Check, Loader2, Utensils, Hotel } from 'lucide-react';
import { apiFetch } from '../api';
import { AIItineraryResponse } from '../types';

const INTEREST_OPTIONS = [
  'Temples & Heritage',
  'Beaches & Coast',
  'Hill Stations',
  'Local Food',
  'Wildlife & Nature',
  'Museums & Culture',
];

export function TripPlannerPage() {
  const { shareCode } = useParams();
  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState('Moderate');
  const [startingLocation, setStartingLocation] = useState('Chennai');
  const [interests, setInterests] = useState<string[]>(['Temples & Heritage', 'Beaches & Coast']);
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<AIItineraryResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (shareCode) {
      setLoading(true);
      apiFetch<{ itinerary: AIItineraryResponse; share_code: string }>(`/trip-plans/${shareCode}`)
        .then((res) => setPlan({ ...res.itinerary, share_code: res.share_code }))
        .finally(() => setLoading(false));
    }
  }, [shareCode]);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const generatePlan = async (savePlan: boolean) => {
    setLoading(true);
    try {
      const res = await apiFetch<AIItineraryResponse>('/ai/plan-trip', {
        method: 'POST',
        body: JSON.stringify({
          days,
          budget,
          interests,
          starting_location: startingLocation,
          save_plan: savePlan,
        }),
      });
      setPlan(res);
    } finally {
      setLoading(false);
    }
  };

  const copyShareUrl = () => {
    if (!plan?.share_code) return;
    const url = `${window.location.origin}/plan-trip/${plan.share_code}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 p-8 text-white shadow-xl">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-400">
          <Sparkles className="h-4 w-4 text-amber-400" />
          RoamIQ AI Itinerary Studio
        </div>
        <h1 className="mt-2 text-3xl font-extrabold">AI Trip Itinerary Planner</h1>
        <p className="mt-2 max-w-2xl text-sm text-emerald-50">
          Select your duration, budget, and interests. Our Python AI engine pulls verified destinations,
          hotels, restaurants, and festivals from MySQL to craft your custom day-by-day trip.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Controls */}
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
              <Calendar className="h-4 w-4 text-indigo-600" />
              Trip Duration (Days): {days}
            </label>
            <input
              type="range"
              min={1}
              max={7}
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="mt-2 w-full accent-indigo-600"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
              <MapPin className="h-4 w-4 text-indigo-600" />
              Starting City
            </label>
            <input
              type="text"
              value={startingLocation}
              onChange={(e) => setStartingLocation(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-800">
              <Wallet className="h-4 w-4 text-indigo-600" />
              Budget Tier
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {['Budget', 'Moderate', 'Luxury'].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBudget(b)}
                  className={`rounded-xl py-2 text-xs font-semibold transition ${
                    budget === b
                      ? 'bg-indigo-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-800">Interests</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleInterest(item)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    interests.includes(item)
                      ? 'bg-teal-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <button
              onClick={() => generatePlan(true)}
              disabled={loading}
              className="btn-shine flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3 text-sm font-bold text-amber-400 shadow-sm transition hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              {loading ? 'Generating Itinerary...' : 'Generate & Save Trip Plan'}
            </button>
          </div>
        </div>

        {/* Output */}
        <div className="lg:col-span-2">
          {!plan ? (
            <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Sparkles className="h-10 w-10 text-indigo-400" />
              <h3 className="mt-3 text-lg font-bold text-slate-800">Ready to Plan Your Journey</h3>
              <p className="mt-1 max-w-md text-sm text-slate-500">
                Click "Generate & Save Trip Plan" to create a personalized itinerary with shareable link.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      AI Provider: {plan.provider}
                    </span>
                    <h2 className="mt-2 text-2xl font-extrabold text-slate-900">{plan.title}</h2>
                    <p className="mt-1 text-sm text-slate-600">{plan.summary}</p>
                    <p className="mt-2 text-sm font-semibold text-teal-700">
                      Estimated Budget: {plan.estimated_budget}
                    </p>
                  </div>
                  {plan.share_code && (
                    <button
                      onClick={copyShareUrl}
                      className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                    >
                      {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Share2 className="h-4 w-4" />}
                      {copied ? 'Link Copied!' : `Share (${plan.share_code})`}
                    </button>
                  )}
                </div>
              </div>

              {plan.days.map((d) => (
                <div key={d.day} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-lg font-bold text-slate-900">
                      Day {d.day}: {d.theme}
                    </h3>
                  </div>
                  <div className="mt-4 space-y-2.5 text-sm text-slate-700">
                    <p><strong>Morning:</strong> {d.morning}</p>
                    <p><strong>Afternoon:</strong> {d.afternoon}</p>
                    <p><strong>Evening:</strong> {d.evening}</p>
                  </div>
                  <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700 sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                      <Hotel className="h-4 w-4 text-teal-600" />
                      <span><strong>Stay:</strong> {d.recommended_stay}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Utensils className="h-4 w-4 text-amber-600" />
                      <span><strong>Food:</strong> {d.recommended_food}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
