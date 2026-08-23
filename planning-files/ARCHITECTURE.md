# Technical Architecture Blueprint (`ARCHITECTURE.md`) — FitUs

> **Project**: FitUs — AI Fat-Loss Coach  
> **Core Pattern**: Single Shared User Context Layer + Deterministic Logic Engine + Agentic Reasoning

---

## 1. High-Level Architecture

```
                       ┌──────────────────────────────────────────────┐
                       │          Client (Web App / PWA)              │
                       └──────────────────────┬───────────────────────┘
                                              │ (TLS 1.3 / HTTPS / WSS)
                                              ▼
                       ┌──────────────────────────────────────────────┐
                       │       Supabase Gateway / API Auth            │
                       └──────────────────────┬───────────────────────┘
                                              │
         ┌────────────────────────────────────┼────────────────────────────────────┐
         ▼                                    ▼                                    ▼
┌──────────────────┐               ┌──────────────────────┐               ┌──────────────────┐
│  Profile Agent   │               │ Goal & Nutrition Eng │               │   Coach Agent    │
└────────┬─────────┘               └──────────┬───────────┘               └────────┬─────────┘
         │                                    │                                    │
         └─────────────────────────┐          │          ┌─────────────────────────┘
                                   ▼          ▼          ▼
                       ┌──────────────────────────────────────────────┐
                       │             USER CONTEXT LAYER               │
                       │     (Unified Shared PostgreSQL State)        │
                       └──────────────────────┬───────────────────────┘
                                              │
         ┌────────────────────────────────────┼────────────────────────────────────┐
         ▼                                    ▼                                    ▼
┌──────────────────┐               ┌──────────────────────┐               ┌──────────────────┐
│ Monitoring Eng   │               │ Notification Engine  │               │ Weekly Review    │
└──────────────────┘               └──────────────────────┘               └──────────────────┘
```

---

## 2. Core Database Schema & Entities

All tables enforce Row Level Security (`user_id = auth.uid()`).

```sql
-- Core User Profile
create table profiles (
  id uuid references auth.users not null primary key,
  age int,
  sex text,
  height_cm numeric,
  current_weight_kg numeric,
  target_weight_kg numeric,
  waist_cm numeric,
  body_fat_pct numeric,
  occupation text,
  daily_activity_level text,
  avg_steps_target int,
  sleep_schedule text,
  cooking_ability text,
  diet_type text, -- vegetarian, non-veg, eggitarian, etc.
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Target Strategy History (Immutable Audit Log)
create table nutrition_target_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  calorie_target int not null,
  protein_target_g int not null,
  fat_target_g int not null,
  carbs_target_g int not null,
  step_target int not null,
  calculation_method text not null,
  reason_for_change text not null,
  created_at timestamptz default now()
);

-- Meal Plans & Day Types
create table meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  day_type text not null, -- 'veg_protein_powder', 'non_veg', 'high_satiety', 'travel', etc.
  meals_json jsonb not null,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Food Logs
create table meal_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  logged_text text not null,
  parsed_foods jsonb not null,
  total_calories int not null,
  total_protein_g int not null,
  total_carbs_g int not null,
  total_fat_g int not null,
  confidence_score numeric default 1.0,
  logged_at timestamptz default now()
);

-- Training Plans & Logs
create table workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  split_type text not null,
  exercises_json jsonb not null,
  created_at timestamptz default now()
);

create table workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  workout_plan_id uuid references workout_plans,
  completed_at timestamptz default now(),
  logs_json jsonb not null
);

-- Daily Metrics & Check-ins
create table daily_checkins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  date date not null,
  weight_kg numeric,
  waist_cm numeric,
  steps int,
  sleep_hours numeric,
  hunger_rating int,
  energy_rating int,
  notes text,
  unique (user_id, date)
);

-- Event Monitoring & Intervention Engine
create table monitoring_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  event_type text not null, -- 'MISSING_2_DAYS', 'CALORIE_OVER', 'WEIGHT_PLATEAU', etc.
  severity text not null,
  event_payload jsonb not null,
  intervened boolean default false,
  created_at timestamptz default now()
);

-- Weekly Reviews & Agent Audit Logs
create table weekly_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  start_date date not null,
  end_date date not null,
  weight_avg_start numeric,
  weight_avg_end numeric,
  adherence_pct numeric,
  decision text not null, -- 'CONTINUE', 'MODIFY', 'INVESTIGATE'
  summary text not null,
  created_at timestamptz default now()
);
```

---

## 3. The Shared User Context Layer (DTO Format)

Every agent receives a subset of this unified Context Object:

```json
{
  "user_profile": {
    "user_id": "uuid",
    "sex": "male",
    "current_weight_kg": 73.0,
    "target_weight_kg": 65.0,
    "diet_type": "vegetarian"
  },
  "current_targets": {
    "calories": 1850,
    "protein_g": 130,
    "fat_g": 55,
    "carbs_g": 190,
    "steps": 9000
  },
  "recent_7day_summary": {
    "avg_calories": 1890,
    "avg_protein": 126,
    "avg_steps": 8600,
    "weight_trend_kg": -0.4,
    "adherence_score": 0.88
  },
  "active_day_type": "veg_protein_powder_day",
  "active_constraints": ["no_paneer_today", "eating_out_dinner"],
  "recent_agent_memories": {
    "friday_eating_out": true,
    "disliked_foods": ["tofu"]
  }
}
```

---

## 4. Deterministic vs LLM Boundaries

| Task | Execution Component | Logic Type |
|------|---------------------|------------|
| BMR / TDEE Calculation | `GoalEngine` Module | **Deterministic (Mifflin-St Jeor Formula)** |
| Macronutrient Distribution | `GoalEngine` Module | **Deterministic Rules Ratio** |
| Target Record History | PostgreSQL Trigger | **Deterministic Audit Log** |
| Natural Food Log Parsing | OpenAI API GPT-4o | **Agentic Reasoning + JSON Schema** |
| Meal Plan Substitutions | `MealPlanner` Module | **Deterministic Matrix + LLM Satiety Adjust** |
| Proactive Intervention Trigger | `MonitoringEngine` | **Deterministic Rule Evaluation** |
| Conversational Coach | `CoachAgent` | **Agentic Reasoning with Context Cards** |
| Weekly Review Decision | `WeeklyReviewAgent` | **Hybrid Deterministic Rules + LLM Explanation** |

---

## 5. Security & Isolation Strategy

1. **Row Level Security (RLS)**: Enforced on PostgreSQL for 100% of user data tables.
2. **Deterministic Validation**: All LLM JSON responses validated via Zod schemas before DB write.
3. **No Direct Prompts Pass-Through**: Agents never pass raw prompts to each other; they communicate strictly through PostgreSQL data writes.
