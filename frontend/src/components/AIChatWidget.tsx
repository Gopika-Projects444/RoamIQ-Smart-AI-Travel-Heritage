import { useState } from 'react';
import { Bot, Send, X, Sparkles, Loader2 } from 'lucide-react';
import { apiFetch } from '../api';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  provider?: string;
}

export function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'Vanakkam! I am your AI Tourism Assistant. Ask me about temple timings, beaches, hill stations, upcoming festivals, or tour packages!',
    },
  ]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);
    try {
      const res = await apiFetch<{ reply: string; provider: string }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({ message: trimmed }),
      });
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res.reply, provider: res.provider },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Sorry, I had trouble reaching the AI service. Please try again!' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed right-5 bottom-5 z-50">
      {open ? (
        <div className="flex h-[460px] w-[350px] flex-col overflow-hidden rounded-2xl border border-[#C4B5FD]/25 bg-[#FAF7F2] shadow-2xl">
          <div className="flex items-center justify-between bg-[#1E1136] px-4 py-3 text-[#FAF7F2]">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#FDE68A]" />
              <div>
                <h3 className="text-sm font-bold">RoamIQ Concierge</h3>
                <p className="text-[11px] text-[#C4B5FD]">Luxury Travel &amp; Festival Guide</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="rounded-lg p-1 hover:bg-white/20"
              aria-label="Close AI Assistant"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-[#140B24]/5 p-4">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#1E1136] text-[#FAF7F2]'
                      : 'border border-[#1E1136]/15 bg-white text-[#1E1136] shadow-2xs'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  {m.provider && (
                    <span className="mt-1 block text-[10px] text-stone-400">
                      via {m.provider}
                    </span>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-stone-500">
                <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                Checking destinations...
              </div>
            )}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 border-t border-stone-200 bg-white p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about Ooty, Madurai, events..."
              className="flex-1 rounded-xl border border-stone-200 px-3 py-2 text-sm focus:border-sky-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center rounded-xl bg-[#1E1136] px-3 py-2 text-[#FDE68A] hover:bg-[#2a184b] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="btn-shine animate-float-slow flex items-center gap-2 rounded-full border border-[#FDE68A]/50 bg-[#1E1136] px-4 py-3 text-sm font-bold text-[#FAF7F2] shadow-2xl transition duration-300 hover:scale-105"
        >
          <Bot className="h-5 w-5 text-[#FDE68A]" />
          <span>Ask RoamIQ</span>
        </button>
      )}
    </div>
  );
}
