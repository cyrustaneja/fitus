'use client';

import { useState } from 'react';
import EquipmentModeSelector from '@/components/EquipmentModeSelector';
import { CheckCircle2, Plus, Trash2, ChevronRight, TrendingUp } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ExerciseSet {
  reps: number;
  weight_kg: number | null;
  completed: boolean;
}

interface WorkoutExercise {
  id: string;
  name: string;
  sets: ExerciseSet[];
  notes: string;
}

// ─── Exercise Plans by Mode ───────────────────────────────────────────────────

const PLANS: Record<string, WorkoutExercise[]> = {
  full_gym: [
    { id: '1', name: 'Bench Press', sets: Array(4).fill({ reps: 8, weight_kg: 80, completed: false }), notes: '+2.5kg from last week' },
    { id: '2', name: 'Overhead Press', sets: Array(3).fill({ reps: 10, weight_kg: 50, completed: false }), notes: '' },
    { id: '3', name: 'Cable Lateral Raise', sets: Array(3).fill({ reps: 15, weight_kg: 8, completed: false }), notes: 'Slow and controlled' },
    { id: '4', name: 'Tricep Pushdown', sets: Array(3).fill({ reps: 12, weight_kg: 20, completed: false }), notes: '' },
  ],
  dumbbells: [
    { id: '1', name: 'DB Bench Press', sets: Array(4).fill({ reps: 10, weight_kg: 30, completed: false }), notes: '' },
    { id: '2', name: 'Arnold Press', sets: Array(3).fill({ reps: 12, weight_kg: 20, completed: false }), notes: '' },
    { id: '3', name: 'DB Lateral Raise', sets: Array(4).fill({ reps: 15, weight_kg: 8, completed: false }), notes: '' },
    { id: '4', name: 'DB Skull Crusher', sets: Array(3).fill({ reps: 12, weight_kg: 14, completed: false }), notes: '' },
  ],
  bodyweight: [
    { id: '1', name: 'Pushups', sets: Array(4).fill({ reps: 20, weight_kg: null, completed: false }), notes: 'Full range of motion' },
    { id: '2', name: 'Pike Pushups', sets: Array(3).fill({ reps: 15, weight_kg: null, completed: false }), notes: '' },
    { id: '3', name: 'Diamond Pushups', sets: Array(3).fill({ reps: 12, weight_kg: null, completed: false }), notes: '' },
    { id: '4', name: 'Plank Hold', sets: Array(3).fill({ reps: 45, weight_kg: null, completed: false }), notes: 'Reps = seconds' },
  ],
  travel: [
    { id: '1', name: 'Burpees', sets: Array(3).fill({ reps: 15, weight_kg: null, completed: false }), notes: 'Full body warm-up' },
    { id: '2', name: 'Jump Squats', sets: Array(3).fill({ reps: 20, weight_kg: null, completed: false }), notes: '' },
    { id: '3', name: 'Mountain Climbers', sets: Array(3).fill({ reps: 30, weight_kg: null, completed: false }), notes: 'Reps = per side' },
    { id: '4', name: 'Plank', sets: Array(3).fill({ reps: 60, weight_kg: null, completed: false }), notes: 'Reps = seconds' },
  ],
};

// ─── Exercise Card ────────────────────────────────────────────────────────────

function ExerciseCard({
  exercise,
  onToggleSet,
  onDelete,
}: {
  exercise: WorkoutExercise;
  onToggleSet: (exerciseId: string, setIndex: number) => void;
  onDelete: (id: string) => void;
}) {
  const completedSets = exercise.sets.filter((s) => s.completed).length;
  const allDone = completedSets === exercise.sets.length;

  return (
    <div className={`card p-4 space-y-3 transition-all ${allDone ? 'opacity-75' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3
              className="font-heading font-bold text-base"
              style={{ color: allDone ? 'var(--green-primary)' : 'var(--text-primary)' }}
            >
              {allDone && <CheckCircle2 className="w-4 h-4 inline mr-1" />}
              {exercise.name}
            </h3>
          </div>
          {exercise.notes && (
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              💡 {exercise.notes}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
            {completedSets}/{exercise.sets.length}
          </span>
          <button
            onClick={() => onDelete(exercise.id)}
            className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-red-50"
            aria-label={`Remove ${exercise.name}`}
          >
            <Trash2 className="w-3 h-3" style={{ color: '#EF4444' }} />
          </button>
        </div>
      </div>

      {/* Set buttons */}
      <div className="flex flex-wrap gap-2">
        {exercise.sets.map((set, i) => (
          <button
            key={i}
            onClick={() => onToggleSet(exercise.id, i)}
            className="flex flex-col items-center justify-center w-14 h-14 rounded-xl border-2 transition-all font-bold text-xs"
            style={set.completed ? {
              background: 'var(--primary)',
              borderColor: 'var(--primary)',
              color: 'white',
            } : {
              background: 'var(--bg-subtle)',
              borderColor: 'var(--border)',
              color: 'var(--text-secondary)',
            }}
            aria-label={`Set ${i + 1}: ${set.reps} reps${set.weight_kg ? ` at ${set.weight_kg}kg` : ''}`}
          >
            <span className="text-base font-black">{set.reps}</span>
            <span className="text-[9px] uppercase tracking-wide">
              {set.weight_kg ? `${set.weight_kg}kg` : 'BW'}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Workouts Page ────────────────────────────────────────────────────────────

export default function WorkoutsPage() {
  const [mode, setMode] = useState('full_gym');
  const [exercises, setExercises] = useState<WorkoutExercise[]>(PLANS.full_gym);
  const [workoutComplete, setWorkoutComplete] = useState(false);

  const handleModeChange = (newMode: string) => {
    setMode(newMode);
    setExercises(PLANS[newMode] ?? []);
    setWorkoutComplete(false);
  };

  const toggleSet = (exerciseId: string, setIndex: number) => {
    setExercises((prev) =>
      prev.map((ex) =>
        ex.id === exerciseId
          ? {
              ...ex,
              sets: ex.sets.map((s, i) => (i === setIndex ? { ...s, completed: !s.completed } : s)),
            }
          : ex
      )
    );
  };

  const deleteExercise = (id: string) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== id));
  };

  const addCustom = () => {
    const name = window.prompt('Exercise name:');
    if (!name?.trim()) return;
    const sanitized = name.trim().replace(/[<>]/g, '').slice(0, 60);
    setExercises((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        name: sanitized,
        sets: Array(3).fill({ reps: 10, weight_kg: null, completed: false }),
        notes: '',
      },
    ]);
  };

  const completedCount = exercises.reduce(
    (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
    0
  );
  const totalSets = exercises.reduce((sum, ex) => sum + ex.sets.length, 0);
  const progressPct = totalSets > 0 ? Math.round((completedCount / totalSets) * 100) : 0;

  const handleFinish = () => {
    setWorkoutComplete(true);
  };

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      {/* Header */}
      <div>
        <h1 className="font-heading font-black text-2xl" style={{ color: 'var(--text-primary)' }}>
          Today's Workout
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Tap each set when done · Switch mode if your equipment changes
        </p>
      </div>

      {/* Workout Complete Banner */}
      {workoutComplete && (
        <div
          className="card p-5 flex items-center gap-4"
          style={{ background: 'linear-gradient(135deg, #D1FAE5 0%, #A7F3D0 100%)', border: '1.5px solid #6EE7B7' }}
        >
          <div className="text-4xl">🎉</div>
          <div>
            <div className="font-heading font-black text-lg" style={{ color: '#065F46' }}>
              Workout Complete!
            </div>
            <div className="text-sm" style={{ color: '#047857' }}>
              {completedCount} sets logged · Goal bar moved closer 🎯
            </div>
          </div>
        </div>
      )}

      {/* Equipment Mode */}
      <EquipmentModeSelector active={mode} onChange={handleModeChange} />

      {/* Progress Bar */}
      {totalSets > 0 && (
        <div className="card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
              Workout Progress
            </span>
            <span className="text-sm font-bold" style={{ color: 'var(--green-primary)' }}>
              {progressPct}%
            </span>
          </div>
          <div className="progress-track" style={{ height: '10px' }}>
            <div
              className="progress-fill-green"
              style={{ width: `${progressPct}%`, height: '10px' }}
            />
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {completedCount} of {totalSets} sets completed
          </div>
        </div>
      )}

      {/* Exercise Cards */}
      {exercises.map((ex) => (
        <ExerciseCard
          key={ex.id}
          exercise={ex}
          onToggleSet={toggleSet}
          onDelete={deleteExercise}
        />
      ))}

      {/* Add & Finish Actions */}
      <div className="flex gap-3">
        <button
          id="add-exercise-btn"
          onClick={addCustom}
          className="btn-ghost flex-1 justify-center py-3"
        >
          <Plus className="w-4 h-4" /> Add Exercise
        </button>
        {!workoutComplete && progressPct > 0 && (
          <button
            id="finish-workout-btn"
            onClick={handleFinish}
            className="btn-green flex-1 justify-center"
          >
            <CheckCircle2 className="w-4 h-4" /> Finish Workout
          </button>
        )}
      </div>

      {/* Previous Workout Card */}
      <a
        href="/progress"
        className="card p-4 flex items-center justify-between group"
        style={{ textDecoration: 'none' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: '#EFF6FF' }}>
            <TrendingUp className="w-5 h-5" style={{ color: '#3B82F6' }} />
          </div>
          <div>
            <div className="font-heading font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
              View workout history
            </div>
            <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              See progressive overload trends
            </div>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" style={{ color: 'var(--text-muted)' }} />
      </a>
    </div>
  );
}
