# STRIDE & Security Threat Model (`THREAT_MODEL.md`) — FitUs

> **Project**: FitUs — AI Fat-Loss Coach  
> **Security Boundaries**: Health/Nutrition Data Protection, Multi-Tenant Isolation, Health Safety Boundaries

---

## 1. High-Value Assets & Trust Boundaries

### High-Value Assets
1. **User Health & Physical PII**: Body weight, waist measurements, diet logs, medical boundary flags, sleep logs.
2. **Authentication Credentials**: Passwords, Supabase Auth tokens, session cookies.
3. **Agent Decision Memory**: Historical nutrition strategy targets, user behavioral traits, conversation history.

### Security & Privacy Boundaries
- **Boundary 1 (External Public)**: User Client ↔ Supabase API Gateway (TLS 1.3 / HTTPS).
- **Boundary 2 (Tenant Isolation)**: User A Data Space ↔ User B Data Space (Enforced by PostgreSQL RLS `auth.uid() = user_id`).
- **Boundary 3 (AI Guardrail)**: User Input ↔ LLM API (Sanitized DTOs, Zod schema validation, no prompt injection execution).
- **Boundary 4 (Health & Safety)**: System Decisions ↔ Clinical Boundary (Automatic trigger of `MEDICAL_REVIEW_REQUIRED`).

---

## 2. Health & Safety Threat Matrix (AI Specific)

| Threat / Risk Vector | Potential Harm | System Mitigation / Guardrail |
|----------------------|----------------|--------------------------------|
| **Dangerous Caloric Deficit Recommendation** | Malnutrition, extreme metabolic damage, muscle wasting | Hard limit: Min 1200 kcal/day (women) & 1500 kcal/day (men). Rate of loss capped at max 1% bodyweight/week. |
| **Post-Overeating Starvation Advice** | Encouraging eating disorder / binge-restrict cycles | Explicit system rule: **Never** adjust targets downwards or advocate compensatory fasting following an overeating log. |
| **Medical / Clinical Advice Misrepresentation** | Unlicensed medical diagnosis (e.g. thyroid issues, eating disorders) | Boundary Engine: Immediately outputs `MEDICAL_REVIEW_REQUIRED` disclaimer and refrains from diagnostic claims. |
| **Prompt Injection to Bypass Safety Rules** | User prompts AI to provide unsafe diet drugs or extreme fasting | Strict system prompt framing, Zod structured output validation, non-LLM calculation engine. |

---

## 3. STRIDE Vulnerability Analysis & Mitigations

| Threat | Description | Implemented Security Control |
|--------|-------------|------------------------------|
| **S**poofing | Attacker accesses another user's health profile | Supabase JWT Auth + HTTP-Only Secure Cookies. |
| **T**ampering | User modifies historical target audit records | PostgreSQL Triggers append-only for `nutrition_target_history` & `weekly_reviews`. |
| **R**epudiation | Unaudited AI target change or user action | Audit logging table (`audit_logs`) tracking all agent execution outputs and manual overrides. |
| **I**nformation Disclosure | Health metrics or logs exposed across users | Strict Row Level Security (RLS) policies on all tables. Secrets stored in env variables. |
| **D**enial of Service | Rapid natural language log parsing spamming OpenAI API | Client & API rate-limiting per user per minute. Response caching for common food queries. |
| **E**levation of Privilege | Standard user attempting to modify multi-tenant global settings | RBAC policy on Supabase; user namespace isolation. |

---

## 4. Emergency Incident & Vulnerability Protocol

- **Prompt Leak / Injection Incident**: Reset system prompts, update output schema filters, sanitize user input handlers.
- **Data Isolation Violation**: Block compromised route immediately, audit RLS policies, trigger security review skill `.agents/skills/security-reviewer/SKILL.md`.
