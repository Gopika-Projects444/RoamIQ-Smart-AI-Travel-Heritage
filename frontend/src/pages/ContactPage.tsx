import { useEffect, useState } from 'react';
import { Mail, MapPin, Phone, Send, CheckCircle2, Clock } from 'lucide-react';
import { apiFetch } from '../api';
import { SiteSettings } from '../types';

export function ContactPage() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<{ settings: SiteSettings | null }>('/tourism-info').then((res) =>
      setSettings(res.settings)
    );
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiFetch('/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          entity_type: 'general',
        }),
      });
      setSubmitted(true);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl bg-gradient-to-r from-sky-900 via-teal-800 to-amber-700 p-8 text-white shadow-lg">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-200">
          24/7 Traveler Support
        </span>
        <h1 className="mt-2 text-3xl font-extrabold">Contact Our Tourism Desk</h1>
        <p className="mt-2 max-w-2xl text-sm text-sky-100">
          Have questions about packages, hotel availability, festival dates, or custom itineraries? Reach out to our team.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-5">
        <div className="space-y-4 lg:col-span-2">
          <div className="rounded-2xl border border-stone-300 bg-[#F7F2EA] p-6 shadow-2xs">
            <h2 className="text-lg font-bold text-stone-900">Get in Touch</h2>
            <p className="mt-2 text-sm text-stone-600">
              {settings?.about_text ||
                'Our dedicated tourism concierge helps travelers plan unforgettable heritage, coastal, and hill station journeys.'}
            </p>

            <div className="mt-6 space-y-4 text-sm text-stone-700">
              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-sky-50 p-2 text-sky-700">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-stone-400">Email</span>
                  <span>{settings?.contact_email || 'concierge@tourismportal.local'}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-amber-50 p-2 text-amber-700">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-stone-400">Phone</span>
                  <span>{settings?.contact_phone || '+91 44 2538 4321'}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-stone-400">Office Address</span>
                  <span>{settings?.address || 'Tourism Complex, Wallajah Road, Chennai'}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-lg bg-rose-50 p-2 text-rose-700">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-xs font-semibold text-stone-400">Support Hours</span>
                  <span>Mon – Sun, 7:00 AM – 10:00 PM IST</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-stone-300 bg-[#F7F2EA] p-6 shadow-2xs sm:p-8 lg:col-span-3"
        >
          <h2 className="text-xl font-bold text-stone-900">Send an Enquiry</h2>
          {submitted && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-800">
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
              Thank you! Your message has been received by our Tourism Admin team.
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">Email Address *</label>
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-stone-700">Phone Number</label>
              <input
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700">Subject *</label>
              <input
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Package / Hotel / Custom Trip"
                className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">Message *</label>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell us about your travel dates, group size, or questions..."
              className="mt-1 w-full rounded-xl border border-stone-200 px-3 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            {submitting ? 'Sending...' : 'Send Enquiry'}
          </button>
        </form>
      </div>
    </div>
  );
}
