'use client';

import { useState } from 'react';
import { Plus, Trash2, Search, ChevronDown, CheckCircle2 } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────

interface MealEntry {
  id: string;
  name: string;
  quantity_g: number;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

const DAY_TYPES = [
  { id: 'training', label: '🏋️ Training Day', description: 'Higher carbs for fuel' },
  { id: 'rest', label: '🛋️ Rest Day', description: 'Lower carbs, higher fat' },
  { id: 'refeed', label: '⚡ Refeed Day', description: 'High carbs, very low fat' },
  { id: 'travel', label: '✈️ Travel Day', description: 'Flexible, aim for protein' },
];

const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'] as const;
const MEAL_LABELS: Record<string, string> = {
  breakfast: '🌅 Breakfast',
  lunch: '☀️ Lunch',
  dinner: '🌙 Dinner',
  snack: '🍎 Snacks',
};

// ─── Mock Meal Data ───────────────────────────────────────────────────────────

const MOCK_MEALS: MealEntry[] = [
  { id: '1', name: 'Poha', quantity_g: 200, calories: 240, protein_g: 8, carbs_g: 42, fat_g: 4, meal_type: 'breakfast' },
  { id: '2', name: 'Chai with milk', quantity_g: 150, calories: 60, protein_g: 3, carbs_g: 8, fat_g: 2, meal_type: 'breakfast' },
  { id: '3', name: 'Dal Tadka', quantity_g: 300, calories: 280, protein_g: 16, carbs_g: 38, fat_g: 6, meal_type: 'lunch' },
  { id: '4', name: 'Roti (2)', quantity_g: 120, calories: 220, protein_g: 7, carbs_g: 44, fat_g: 3, meal_type: 'lunch' },
];

// ─── Components ───────────────────────────────────────────────────────────────

function MealSection({
  type,
  meals,
  onDelete,
}: {
  type: typeof MEAL_TYPES[number];
  meals: MealEntry[];
  onDelete: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const sectionMeals = meals.filter((m) => m.meal_type === type);
  const totalCals = sectionMeals.reduce((s, m) => s + m.calories, 0);
  const totalProtein = sectionMeals.reduce((s, m) => s + m.protein_g, 0);

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <button
        className="w-full flex items-center justify-between p-4 cursor-pointer"
        onClick={() => setExpanded((prev) => !prev)}
      >
        <div className="flex items-center gap-3">
          <span className="font-heading font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
            {MEAL_LABELS[type]}
          </span>
          {sectionMeals.length > 0 && (
            <span className="text-[11px] font-semibold" style={{ color: 'var(--text-secondary)' }}>
              {totalCals} kcal · {totalProtein}g protein
            </span>
          )}
        </div>
        <ChevronDown
          className="w-4 h-4 transition-transform"
          style={{
            color: 'var(--text-muted)',
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        />
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-2">
          {sectionMeals.length === 0 ? (
            <div
              className="py-4 text-center text-sm rounded-xl"
              style={{ color: 'var(--text-muted)', background: 'var(--bg-subtle)' }}
            >
              Nothing logged yet — tap the mic 🎤 or add manually
            </div>
          ) : (
            sectionMeals.map((meal) => (
              <div
                key={meal.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl"
                style={{ background: 'var(--bg-subtle)' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate" style={{ color: 'var(--text-primary)' }}>
                    {meal.name}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {meal.quantity_g}g · {meal.calories} kcal · P: {meal.protein_g}g · C: {meal.carbs_g}g · F: {meal.fat_g}g
                  </div>
                </div>
                <button
                  onClick={() => onDelete(meal.id)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-red-50 transition-colors shrink-0"
                  aria-label={`Delete ${meal.name}`}
                >
                  <Trash2 className="w-3.5 h-3.5" style={{ color: '#EF4444' }} />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ─── Food Page ────────────────────────────────────────────────────────────────

export default function FoodPage() {
  const [dayType, setDayType] = useState('training');
  const [meals, setMeals] = useState<MealEntry[]>(MOCK_MEALS);
  const [searchQ, setSearchQ] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMeal, setNewMeal] = useState({
    name: '',
    quantity_g: 100,
    meal_type: 'lunch' as const,
  });

  const totalCals = meals.reduce((s, m) => s + m.calories, 0);
  const totalProtein = meals.reduce((s, m) => s + m.protein_g, 0);

  const handleDelete = (id: string) => setMeals((prev) => prev.filter((m) => m.id !== id));

  const handleAdd = () => {
    if (!newMeal.name.trim()) return;
    // Simple calorie estimate: ~2 kcal/g, 0.1g protein/g as placeholder
    const entry: MealEntry = {
      id: Date.now().toString(),
      name: newMeal.name.trim().replace(/[<>]/g, ''),
      quantity_g: Number(newMeal.quantity_g),
      calories: Math.round(Number(newMeal.quantity_g) * 1.8),
      protein_g: Math.round(Number(newMeal.quantity_g) * 0.08),
      carbs_g: Math.round(Number(newMeal.quantity_g) * 0.25),
      fat_g: Math.round(Number(newMeal.quantity_g) * 0.05),
      meal_type: newMeal.meal_type,
    };
    setMeals((prev) => [...prev, entry]);
    setNewMeal({ name: '', quantity_g: 100, meal_type: 'lunch' });
    setShowAddForm(false);
  };

  const activeDayType = DAY_TYPES.find((d) => d.id === dayType);

  return (
    <div className="space-y-4 pb-24 md:pb-6">
      {/* Page Header */}
      <div>
        <h1 className="font-heading font-black text-2xl" style={{ color: 'var(--text-primary)' }}>
          Food Log
        </h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          Use the 🎤 mic to log all at once, or add manually below
        </p>
      </div>

      {/* Calorie Summary Banner */}
      <div className="card p-4 flex items-center gap-4">
        <div className="flex-1 space-y-1.5">
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-black text-3xl" style={{ color: 'var(--text-primary)' }}>
              {totalCals}
            </span>
            <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>/ 1,800 kcal</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill-green"
              style={{ width: `${Math.min(100, Math.round((totalCals / 1800) * 100))}%` }}
            />
          </div>
        </div>
        <div className="text-right shrink-0">
          <div className="font-heading font-bold text-lg" style={{ color: 'var(--green-primary)' }}>
            {totalProtein}g
          </div>
          <div className="text-xs" style={{ color: 'var(--text-muted)' }}>Protein</div>
        </div>
      </div>

      {/* Day Type Selector */}
      <div className="card p-4 space-y-3">
        <h3 className="font-heading font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
          Day Type
          <span className="ml-2 font-normal text-xs" style={{ color: 'var(--text-secondary)' }}>
            — {activeDayType?.description}
          </span>
        </h3>
        <div className="flex gap-2 flex-wrap">
          {DAY_TYPES.map((dt) => (
            <button
              key={dt.id}
              onClick={() => setDayType(dt.id)}
              className="mode-chip"
              style={dayType === dt.id ? {
                background: 'var(--primary)',
                color: 'white',
                borderColor: 'var(--primary)',
              } : {}}
            >
              {dt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
        <input
          id="food-search"
          type="text"
          placeholder="Search logged foods…"
          value={searchQ}
          onChange={(e) => setSearchQ(e.target.value.replace(/[<>]/g, ''))}
          className="input-field pl-9"
          maxLength={100}
          aria-label="Search logged foods"
        />
      </div>

      {/* Meal Sections */}
      {MEAL_TYPES.map((type) => (
        <MealSection
          key={type}
          type={type}
          meals={meals.filter((m) =>
            !searchQ || m.name.toLowerCase().includes(searchQ.toLowerCase())
          )}
          onDelete={handleDelete}
        />
      ))}

      {/* Add Food Form */}
      {showAddForm ? (
        <div className="card p-4 space-y-3">
          <h3 className="font-heading font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
            Add Food Manually
          </h3>
          <input
            id="food-name-input"
            type="text"
            placeholder="Food name (e.g. Rice, Chicken)"
            value={newMeal.name}
            onChange={(e) => setNewMeal((prev) => ({ ...prev, name: e.target.value.replace(/[<>]/g, '') }))}
            className="input-field"
            maxLength={100}
            aria-label="Food name"
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--text-secondary)' }}>
                Quantity (g)
              </label>
              <input
                id="food-quantity-input"
                type="number"
                min={1}
                max={2000}
                value={newMeal.quantity_g}
                onChange={(e) => setNewMeal((prev) => ({ ...prev, quantity_g: Math.min(2000, Math.max(1, Number(e.target.value))) }))}
                className="input-field"
                aria-label="Food quantity in grams"
              />
            </div>
            <div>
              <label className="text-xs font-medium mb-1 block" style={{ color: 'var(--text-secondary)' }}>
                Meal
              </label>
              <select
                id="food-meal-type-select"
                value={newMeal.meal_type}
                onChange={(e) => setNewMeal((prev) => ({ ...prev, meal_type: e.target.value as typeof newMeal.meal_type }))}
                className="input-field"
                aria-label="Select meal type"
              >
                {MEAL_TYPES.map((t) => (
                  <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setShowAddForm(false)} className="btn-ghost flex-1">Cancel</button>
            <button onClick={handleAdd} className="btn-green flex-1">
              <CheckCircle2 className="w-4 h-4" /> Add Food
            </button>
          </div>
        </div>
      ) : (
        <button
          id="add-food-btn"
          onClick={() => setShowAddForm(true)}
          className="btn-ghost w-full justify-center py-3"
        >
          <Plus className="w-4 h-4" /> Add food manually
        </button>
      )}
    </div>
  );
}
