'use client';

interface Mode {
  id: string;
  label: string;
  emoji: string;
  description: string;
}

const MODES: Mode[] = [
  { id: 'full_gym', label: 'Full Gym', emoji: '🏋️', description: 'Barbells, cables & machines' },
  { id: 'dumbbells', label: 'Dumbbells', emoji: '🪝', description: 'Hotel gym or home DBs' },
  { id: 'bodyweight', label: 'Bodyweight', emoji: '🧍', description: 'No equipment needed' },
  { id: 'travel', label: 'Travel Day', emoji: '✈️', description: 'Steps + quick circuit' },
];

interface Props {
  active: string;
  onChange: (mode: string) => void;
}

export default function EquipmentModeSelector({ active, onChange }: Props) {
  return (
    <div className="card p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-heading font-black text-sm text-slate-800">
          Today's Equipment Mode
        </h3>
        <span className="text-xs text-slate-400 font-medium">
          Changes workout plan instantly
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
        {MODES.map((mode) => {
          const isActive = active === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => onChange(mode.id)}
              className={`flex flex-col items-center gap-1.5 p-3.5 rounded-2xl border-2 transition-all text-center cursor-pointer ${
                isActive
                  ? 'border-indigo-600 bg-indigo-50/80 shadow-xs'
                  : 'border-slate-200 bg-[#F8FAFD] hover:border-slate-300'
              }`}
            >
              <span className="text-2xl">{mode.emoji}</span>
              <div>
                <div
                  className={`text-xs font-bold ${
                    isActive ? 'text-indigo-950 font-black' : 'text-slate-700'
                  }`}
                >
                  {mode.label}
                </div>
                <div className="text-[10px] mt-0.5 text-slate-400">
                  {mode.description}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
