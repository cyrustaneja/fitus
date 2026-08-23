# Product Requirements Document (PRD) — FitUs (Multi-Agent System)

> **Status**: Approved Product Specification (Multi-Agent Pivot)
> **Project**: FitUs — Deterministic AI Fat-Loss System  
> **Core Thesis**: *"Solving the problem of staying on track through deterministic multi-agent planning and WhatsApp-based accountability."*

---

## 1. Product Vision & Architecture

FitUs is no longer a passive tracking dashboard. It is a **Sequential Multi-Agent Pipeline**. The system guarantees results if followed by completely removing the cognitive load of diet and workout planning.

### The Pipeline Architecture
User context flows sequentially through specialized agents:
1. **Onboarding Agent**: Collects baseline data (height, weight, activity, Indian/Veg preference, Whey usage) AND behavioral data (cravings, bad habits, historical failure points).
2. **Goal & Engine Agent (The Core)**: Uses strict deterministic math to establish BMR, TDEE, and the exact Goal Date. It strictly enforces safety limits.
3. **Fitness Agent**: Generates a rigorous, deterministic workout schedule. Understands metabolic limits and adjusts volume if the deficit is high.
4. **Diet Agent**: Generates an exact, rigorous meal plan (specific Indian dishes, exact quantities, with/without whey) tailored to cravings to prevent bingeing.
5. **Doctor / Wellness Agent**: Evaluates specific physiological contexts (e.g., menstrual cycle, injuries) and safely modifies the plan.

---

## 2. The "One-Button Re-Plan" & Safety Limits

The core feature of FitUs is its ability to mathematically auto-correct when a user goes off track.

- **The Mechanism**: If a user slips, they trigger the Re-Plan. The system calculates the required deficit from their *current* state to the *original* Goal Date.
- **The Metabolic Safety Guardrail**: If the newly required deficit exceeds the safe maximum (e.g., >1000 kcal deficit/day), the Engine will **refuse** to prescribe starvation calories. Instead, it will automatically extend the Goal Date and inform the user, prioritizing metabolic health over deadlines. Both the Diet and Fitness agents are aware of this limit and adjust their output accordingly.

---

## 3. WhatsApp Integration (Frictionless Accountability)

FitUs will operate primarily through WhatsApp to eliminate app-friction.
- **Proactive Interventions**: "It's 6 PM. Time for your rigorous pull workout."
- **Frictionless Logging**: Users reply directly to WhatsApp ("Ate 2 rotis and dal"). The system parses and updates context.
- **Reminders**: Automated check-ins to ensure the user is following the plan to a T.

---

## 4. Multi-User Isolation & Shared Context

- **Strict Isolation**: Each user has an entirely separate, isolated context layer backed by PostgreSQL (Row Level Security).
- **Skill Injection**: Each Agent uses highly specialized, localized "Skills" (system prompts and heuristics stored in `.agents/skills/`) to ensure responses are deterministic and based on verified fitness science, not generic LLM hallucinations.
