'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// ─── Starter Prompts ──────────────────────────────────────────────────────────

const STARTER_PROMPTS = [
  "What should I eat post-workout today?",
  "I had a stressful day — adjust my plan",
  "I'm travelling, give me a hotel gym workout",
  "Am I on track for my fat loss goal?",
];

// ─── Coach Page ───────────────────────────────────────────────────────────────

export default function CoachPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '0',
      role: 'assistant',
      content: "Hey! 👋 I'm your FitUs AI Coach. I know your full context — your macros, workouts, biomarkers, menstrual cycle phase, and recovery trends. Ask me anything, or just tell me how you're feeling today and I'll adapt your plan.",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = useCallback(async (text?: string) => {
    const content = (text ?? input).trim().replace(/[<>]/g, '').slice(0, 1000);
    if (!content) return;

    setInput('');
    setError(null);

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content }),
      });

      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: typeof data.reply === 'string' ? data.reply.replace(/[<>]/g, '') : 'Could not get a response.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [input]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-7rem)] max-h-[800px]">

      {/* Header */}
      <div className="card p-4 mb-2 flex items-center gap-3 shrink-0">
        <div
          className="w-10 h-10 rounded-2xl flex items-center justify-center bg-indigo-50"
        >
          <Bot className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <h1 className="font-heading font-black text-base text-slate-900">
            FitUs AI Coach
          </h1>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-500 inline-block" />
            <span className="text-xs text-slate-500 font-medium">
              Powered by Gemini · Full Context & Bio-Adaptive
            </span>
          </div>
        </div>
        <Sparkles className="w-4 h-4 ml-auto text-indigo-600" />
      </div>

      {/* Medical & Safety Compliance Notice */}
      <div className="px-3.5 py-1.5 mb-2 rounded-2xl bg-amber-50/70 border border-amber-100 flex items-center justify-between text-[11px] text-amber-800 shrink-0">
        <span>💡 AI suggestions for wellness & fitness only. Not medical advice.</span>
        <a href="/terms" className="underline font-semibold ml-1">Disclaimer</a>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 pb-3">
        {/* Starter prompts shown only at start */}
        {messages.length === 1 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold px-1 text-slate-400">
              Try asking…
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  className="text-left p-3.5 rounded-2xl border border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 text-xs font-semibold text-slate-700 transition-all"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
          >
            {/* Avatar */}
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                msg.role === 'assistant' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {msg.role === 'assistant'
                ? <Bot className="w-3.5 h-3.5" />
                : <User className="w-3.5 h-3.5" />
              }
            </div>

            {/* Bubble */}
            <div
              className={`max-w-[82%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === 'assistant'
                  ? 'bg-white text-slate-800 border border-slate-200/90 shadow-xs rounded-tl-xs'
                  : 'bg-indigo-600 text-white rounded-tr-xs shadow-xs'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex gap-2.5 items-center">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center bg-indigo-50 text-indigo-600"
            >
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div
              className="px-4 py-3 rounded-2xl bg-white border border-slate-200"
            >
              <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            className="text-sm p-3 rounded-2xl bg-red-50 text-red-700 border border-red-200"
          >
            ⚠️ {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="shrink-0 pt-3 border-t border-slate-200">
        <div className="flex gap-2 items-center">
          <input
            id="coach-message-input"
            ref={inputRef}
            type="text"
            placeholder="Ask your coach anything…"
            value={input}
            onChange={(e) => setInput(e.target.value.replace(/[<>]/g, '').slice(0, 1000))}
            onKeyDown={handleKeyDown}
            disabled={loading}
            className="input-field flex-1"
            maxLength={1000}
            aria-label="Message coach"
          />
          <button
            id="coach-send-btn"
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className="btn-primary w-11 h-11 rounded-2xl p-0 flex items-center justify-center shadow-sm"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
