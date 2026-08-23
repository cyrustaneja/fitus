'use client';

import { useState, useRef, useCallback } from 'react';
import { Mic, MicOff, X, Check, Loader2, ChevronRight, AlertTriangle } from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface ParsedFoodItem {
  name: string;
  quantity_g: number;
  confidence: number;
  calories: number;
  protein_g: number;
}

interface ParsedExercise {
  name: string;
  sets: number;
  reps: number | null;
  duration_minutes: number | null;
  weight_kg: number | null;
}

interface ParsedContext {
  sleep_hours: number | null;
  stress_level: number | null;
  energy_level: number | null;
  notes: string | null;
}

interface ParsedLog {
  food: ParsedFoodItem[];
  exercises: ParsedExercise[];
  context: ParsedContext;
  summary: string;
  plan_changes: string[];
}

// ─── VoiceLogger Component ────────────────────────────────────────────────────

export default function VoiceLogger() {
  const [open, setOpen] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [parsing, setParsing] = useState(false);
  const [workoutContext, setWorkoutContext] = useState('Home');
  const [dietContext, setDietContext] = useState('Home');
  const [parsed, setParsed] = useState<ParsedLog | null>(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);

  // ─── Start Recording (Web Speech API) ──────────────────────────────────────
  const startRecording = useCallback(() => {
    setError(null);
    setParsed(null);
    setSaved(false);
    setTranscript('');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition: any =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError('Speech recognition is not natively supported in this browser (e.g. Safari). You can type your log directly in the box below!');
      setTranscript((prev) => prev || 'Had 2 boiled eggs, 1 protein shake, did 4 sets pushups, 7 hours sleep, low stress');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript + ' ';
        } else {
          interim = event.results[i][0].transcript;
        }
      }
      setTranscript((prev) => {
        const base = prev.replace(/\[.*?\]$/, '').trim();
        return final ? `${base} ${final}`.trim() : `${base} [${interim}]`.trim();
      });
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onerror = (event: any) => {
      setError(`Microphone error: ${event.error}`);
      setRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setRecording(true);
  }, []);

  // ─── Stop Recording ─────────────────────────────────────────────────────────
  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop();
    setRecording(false);
    // Clean up interim result tags
    setTranscript((prev) => prev.replace(/\[.*?\]$/, '').trim());
  }, []);

  // ─── Parse with Gemini ───────────────────────────────────────────────────────
  const parseLog = useCallback(async () => {
    const clean = transcript.replace(/\[.*?\]/g, '').trim();
    if (!clean) {
      setError('Nothing recorded. Please speak and try again.');
      return;
    }

    setParsing(true);
    setError(null);

    try {
      const res = await fetch('/api/voice-log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript: clean, workoutContext, dietContext }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error ?? `Server error: ${res.status}`);
      }

      const data: ParsedLog = await res.json();
      setParsed(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error parsing log.';
      setError(message);
    } finally {
      setParsing(false);
    }
  }, [transcript]);

  // ─── Confirm & Save ─────────────────────────────────────────────────────────
  const confirmLog = useCallback(async () => {
    if (!parsed) return;
    // In a real integration, this would call /api/logs/save
    // For now, simulate save
    await new Promise((r) => setTimeout(r, 400));
    setSaved(true);
    setTimeout(() => {
      setOpen(false);
      setSaved(false);
      setParsed(null);
      setTranscript('');
    }, 1800);
  }, [parsed]);

  // ─── Reset ──────────────────────────────────────────────────────────────────
  const reset = useCallback(() => {
    stopRecording();
    setTranscript('');
    setParsed(null);
    setSaved(false);
    setError(null);
  }, [stopRecording]);

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Floating Mic Button */}
      <button
        id="voice-log-fab"
        aria-label="Voice log food and workout"
        className={`voice-fab ${recording ? 'recording' : ''}`}
        onClick={() => { if (!open) setOpen(true); else if (recording) stopRecording(); }}
      >
        {recording
          ? <MicOff className="w-7 h-7 text-white" />
          : <Mic className="w-7 h-7 text-white" />
        }
      </button>

      {/* Bottom Sheet */}
      {open && (
        <div className="bottom-sheet-overlay" onClick={(e) => { if (e.target === e.currentTarget) { reset(); setOpen(false); } }}>
          <div className="bottom-sheet">

            {/* Drag Handle */}
            <div className="w-10 h-1 rounded-full bg-gray-200 mx-auto mb-5" />

            {/* Header */}
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-heading font-bold text-xl" style={{ color: 'var(--text-primary)' }}>
                  Voice Log
                </h2>
                <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Speak naturally — food, workout, sleep, stress
                </p>
              </div>
              <button
                onClick={() => { reset(); setOpen(false); }}
                className="w-9 h-9 rounded-xl flex items-center justify-center"
                style={{ background: 'var(--bg-subtle)' }}
              >
                <X className="w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
              </button>
            </div>

            {/* ── Saved State ── */}
            {saved && (
              <div className="flex flex-col items-center gap-3 py-8">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: '#D1FAE5' }}
                >
                  <Check className="w-8 h-8" style={{ color: 'var(--green-primary)' }} />
                </div>
                <p className="font-heading font-bold text-lg" style={{ color: 'var(--green-primary)' }}>
                  Logged! Goal bar moved closer 🎯
                </p>
              </div>
            )}

            {/* ── Parsed Results ── */}
            {!saved && parsed && (
              <div className="space-y-4">
                <div
                  className="p-3 rounded-xl text-sm italic"
                  style={{ background: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
                >
                  {parsed.summary}
                </div>

                {/* Food Items */}
                {parsed.food.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                      🥗 Food Logged
                    </p>
                    {parsed.food.map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
                        <div>
                          <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                            {item.name}
                          </div>
                          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                            ~{item.quantity_g}g · {item.calories} kcal · {item.protein_g}g protein
                          </div>
                        </div>
                        <span
                          className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                          style={{
                            background: item.confidence >= 85 ? '#D1FAE5' : '#FFF7ED',
                            color: item.confidence >= 85 ? 'var(--green-primary)' : '#C2410C',
                          }}
                        >
                          {item.confidence}%
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Exercise Items */}
                {parsed.exercises.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                      💪 Workout Logged
                    </p>
                    {parsed.exercises.map((ex, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'var(--bg-subtle)' }}>
                        <div className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {ex.name}
                        </div>
                        <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {ex.sets} sets
                          {ex.reps ? ` × ${ex.reps} reps` : ''}
                          {ex.duration_minutes ? ` · ${ex.duration_minutes}min` : ''}
                          {ex.weight_kg ? ` · ${ex.weight_kg}kg` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Context */}
                {(parsed.context.sleep_hours || parsed.context.stress_level) && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>
                      😴 Daily Context
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {parsed.context.sleep_hours && (
                        <div className="p-3 rounded-xl text-center" style={{ background: 'var(--bg-subtle)' }}>
                          <div className="text-2xl font-black" style={{ color: 'var(--text-primary)' }}>
                            {parsed.context.sleep_hours}h
                          </div>
                          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Sleep</div>
                        </div>
                      )}
                      {parsed.context.stress_level && (
                        <div className="p-3 rounded-xl text-center" style={{ background: 'var(--bg-subtle)' }}>
                          <div
                            className="text-2xl font-black"
                            style={{ color: parsed.context.stress_level >= 7 ? '#EF4444' : 'var(--green-primary)' }}
                          >
                            {parsed.context.stress_level}/10
                          </div>
                          <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Stress</div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Plan Changes */}
                {parsed.plan_changes.length > 0 && (
                  <div className="p-3 rounded-xl space-y-1.5" style={{ background: '#EFF6FF' }}>
                    <p className="text-xs font-bold" style={{ color: '#3B82F6' }}>
                      🧠 AI Adjusted Your Plan
                    </p>
                    {parsed.plan_changes.map((change, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm" style={{ color: '#1D4ED8' }}>
                        <ChevronRight className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span>{change}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2 pt-1">
                  <button onClick={reset} className="btn-ghost flex-1">
                    Re-record
                  </button>
                  <button onClick={confirmLog} className="btn-green flex-1">
                    <Check className="w-4 h-4" /> Save Log
                  </button>
                </div>
              </div>
            )}

            {/* ── Recording / Idle State ── */}
            {!saved && !parsed && (
              <div className="space-y-5">
                {/* Error */}
                {error && (
                  <div className="flex items-start gap-2 p-3 rounded-xl" style={{ background: '#FEF2F2' }}>
                    <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" style={{ color: '#EF4444' }} />
                    <p className="text-sm" style={{ color: '#B91C1C' }}>{error}</p>
                  </div>
                )}

                {/* Waveform or Idle Prompt */}
                <div className="flex flex-col items-center gap-4 py-4">
                  {recording ? (
                    <>
                      <div className="waveform">
                        {Array.from({ length: 8 }).map((_, i) => <span key={i} />)}
                      </div>
                      <p className="text-sm font-medium text-center" style={{ color: 'var(--text-secondary)' }}>
                        Listening… speak naturally
                      </p>
                    </>
                  ) : (
                    <>
                      <div
                        className="w-20 h-20 rounded-full flex items-center justify-center"
                        style={{ background: 'var(--primary-light)' }}
                      >
                        <Mic className="w-10 h-10" style={{ color: 'var(--primary)' }} />
                      </div>
                      <div className="text-center space-y-1">
                        <p className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                          Tap to start speaking
                        </p>
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          "Had poha for breakfast, gym today, chest and shoulders, slept 7 hours, stress was medium"
                        </p>
                      </div>

                      {/* Daily Context Selectors */}
                      <div className="w-full space-y-2 mt-2 px-4">
                        <div className="flex flex-col text-xs space-y-1">
                          <span className="font-semibold text-gray-500">🏋️ Workout Today:</span>
                          <div className="flex bg-slate-100 p-1 rounded-xl w-full">
                            <button onClick={() => setWorkoutContext('Home')} className={`flex-1 py-1.5 font-bold rounded-lg ${workoutContext === 'Home' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Home</button>
                            <button onClick={() => setWorkoutContext('Home + Equipment')} className={`flex-1 py-1.5 font-bold rounded-lg ${workoutContext === 'Home + Equipment' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>+Equip</button>
                            <button onClick={() => setWorkoutContext('Gym')} className={`flex-1 py-1.5 font-bold rounded-lg ${workoutContext === 'Gym' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Gym</button>
                          </div>
                        </div>
                        <div className="flex flex-col text-xs space-y-1">
                          <span className="font-semibold text-gray-500">🥗 Diet Vibe:</span>
                          <div className="flex bg-slate-100 p-1 rounded-xl w-full">
                            <button onClick={() => setDietContext('Home')} className={`flex-1 py-1.5 font-bold rounded-lg ${dietContext === 'Home' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Home</button>
                            <button onClick={() => setDietContext('Healthy Order')} className={`flex-1 py-1.5 font-bold rounded-lg ${dietContext === 'Healthy Order' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Healthy Order</button>
                            <button onClick={() => setDietContext('Cheat Order')} className={`flex-1 py-1.5 font-bold rounded-lg ${dietContext === 'Cheat Order' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Cheat</button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Live transcript / editable preview */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>What you said / type manually:</span>
                    {transcript && <span className="text-[10px] text-indigo-600 font-bold">Editable</span>}
                  </div>
                  <textarea
                    rows={3}
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    placeholder="Tap mic to speak, or type here e.g. 'Had 200g chicken breast, rice, chest workout, 7h sleep, stress 4'"
                    className="input-field text-sm leading-relaxed resize-none"
                    maxLength={2000}
                  />
                </div>

                {/* Parsing loader */}
                {parsing && (
                  <div className="flex items-center justify-center gap-2 py-2">
                    <Loader2 className="w-5 h-5 animate-spin" style={{ color: 'var(--primary)' }} />
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      Gemini is parsing your log…
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-2">
                  {recording ? (
                    <button onClick={stopRecording} className="btn-green flex-1" style={{ background: '#EF4444', boxShadow: 'none' }}>
                      <MicOff className="w-4 h-4" /> Stop Recording
                    </button>
                  ) : transcript ? (
                    <>
                      <button onClick={reset} className="btn-ghost">Reset</button>
                      <button onClick={parseLog} disabled={parsing} className="btn-green flex-1">
                        {parsing
                          ? <><Loader2 className="w-4 h-4 animate-spin" /> Parsing…</>
                          : <><Check className="w-4 h-4" /> Analyse Log</>
                        }
                      </button>
                    </>
                  ) : (
                    <button onClick={startRecording} className="btn-green w-full">
                      <Mic className="w-4 h-4" /> Start Recording
                    </button>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>
      )}
    </>
  );
}
