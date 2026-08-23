# Secure Vibe Coding Rules

This rule file provides granular directives for AI agents operating in this workspace under the Antigravity Agentic Framework.

## Guidelines

### 1. Code Generation Rules
- Write type-safe code with explicit interfaces or type declarations.
- Enforce strict parameter validation at entry points for all functions exposed to external boundaries.
- Ensure all async/await blocks have appropriate try/catch handling and clean teardowns.

### 2. Security Defense
- **Secrets Management**: Read environment variables via secure config wrappers (e.g. `process.env` or `os.getenv`). Never hardcode values.
- **Input Sanitization**: Use parameterization for SQL/NoSQL queries, escape HTML/DOM output, and validate JSON payloads against schemas.
- **Encryption & Hashing**: Use modern crypto standards (e.g., Argon2id/bcrypt for password hashing, AES-256-GCM for payload encryption).

### 3. Verification Protocol
- Prior to declaring any sub-task complete:
  1. Check for syntax errors and static analysis linter outputs.
  2. Execute unit tests covering success and edge-case failure modes.
  3. Run `.pre-commit-config.yaml` checks or secret detection scripts.

### 4. Planning Synchronization
- When new features alter data schemas or API contracts, immediately update `planning-files/PRD.md`, `planning-files/ARCHITECTURE.md`, and `planning-files/THREAT_MODEL.md`.
