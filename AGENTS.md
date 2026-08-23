# Secure Vibe Coding Governance & Rules (`AGENTS.md`)

This repository follows **Secure Vibe Coding Standards (2026 Edition)** for production-ready software development. All AI agents working in this repository MUST strictly adhere to the rules, guardrails, and verification workflows defined below.

---

## 1. Core Operating Principles

1. **Planning Before Execution**
   - NEVER start writing application code without checking or creating the planning documents in `planning-files/` (`PRD.md`, `ARCHITECTURE.md`, `THREAT_MODEL.md`).
   - For non-trivial features, outline implementation steps and risk assessments prior to code generation.

2. **Security-First Mindset**
   - Zero tolerance for hardcoded secrets, API keys, credentials, or private access tokens.
   - All external inputs (HTTP queries, body payloads, CLI args, file reads) MUST be explicitly validated and sanitized.
   - Adhere strictly to the OWASP Top 10 guidelines (SQL/Command Injection, XSS, CSRF, Broken Auth, Insecure Deserialization).

3. **Strict Verification & Testing**
   - NO task is complete upon file edit alone. Every change MUST be verified by running builds, linters, and unit/integration tests.
   - If tests do not exist for new functionality, write them.

4. **Dependency & Package Safety**
   - DO NOT install third-party packages or modules without verifying their authenticity, maintenance status, and license.
   - Always run dependency security vulnerability checks before committing package updates.
   - Block execution of untrusted pre-install and post-install scripts.

5. **Preserve Architecture & API Contracts**
   - Do not perform unannounced breaking changes to public APIs, database schemas, or state interfaces.
   - Keep module boundaries clean and decoupled.

---

## 2. Vibe Coding Workflow Rules

### Phase A: Context & Architecture Alignment
- Always check `planning-files/PRD.md` for functional requirements.
- Always check `planning-files/ARCHITECTURE.md` for tech stack and structural rules.
- Check `planning-files/THREAT_MODEL.md` to identify security boundaries and sensitive assets.

### Phase B: Implementation Standards
- **Code Quality**: Write clean, modular, typed code (TypeScript / Python type hints / Go / strongly-typed languages preferred).
- **Error Handling**: Explicitly catch and handle exceptions. Never swallow errors silently or return dummy success responses.
- **Logging**: Implement structured, sanitized logging. NEVER log sensitive PII, passwords, JWT tokens, or secret keys.

### Phase C: Security Review & Pre-Commit
- Run static analysis and secret detection tools before committing code (`.pre-commit-config.yaml`).
- Trigger the `security-reviewer` agent skill to perform an automated code audit on modified lines.

---

## 3. Restricted Operations (Human Approval Required)

The following actions REQUIRE explicit human confirmation:
1. Mutating production database schemas or dropping tables/collections.
2. Modifying authentication mechanisms, JWT key rotation, or OAuth flows.
3. Adding new external network dependencies or third-party cloud integrations.
4. Upgrading major framework versions.

---

## 4. Directory Conventions & Structure

```
FitUs/
├── AGENTS.md                   # AI Agent System Instructions & Rules (This file)
├── planning-files/
│   ├── PRD.md                 # Product Requirements Document
│   ├── ARCHITECTURE.md        # Technical Architecture Blueprint
│   └── THREAT_MODEL.md        # STRIDE Threat Model & Security Controls
├── .agents/
│   ├── rules/                 # Modular agent rules & guidelines
│   └── skills/                # Agent specialized capabilities & review skills
│       └── security-reviewer/ # Security review skill definition
├── .github/
│   └── workflows/
│       └── security.yaml      # CI/CD Security pipeline (SAST, SBOM, Dependency Audit)
├── .vscode/
│   └── settings.json          # Hardened workspace settings & tool security
└── .pre-commit-config.yaml    # Pre-commit secret scanning and linting hooks
```
