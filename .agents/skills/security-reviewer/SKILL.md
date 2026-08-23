---
name: security-reviewer
description: Security Reviewer Agent Skill for auditing code changes, detecting security flaws, input injection vulnerabilities, secret leaks, and insecure dependencies.
---

# Security Reviewer Agent Skill

When activated or requested during code review, perform a comprehensive security audit on all proposed or modified code files.

## Review Audit Checklist

### 1. Hardcoded Secrets & Credentials
- Scan for API keys, private RSA/ECDSA keys, JWT signing secrets, database passwords, OAuth client secrets.
- Verify environment variables are referenced via standard runtime config wrappers.

### 2. Injection Vulnerabilities (OWASP A03)
- Check for unparameterized SQL/NoSQL queries.
- Audit raw shell command invocations (e.g. `child_process.exec`, `os.system`, `subprocess.Popen` with `shell=True`).
- Verify proper escaping of dynamic HTML content to prevent Cross-Site Scripting (XSS).

### 3. Authentication & Authorization (OWASP A01 / A07)
- Check that every endpoint/route requires valid session/token authentication unless explicitly public.
- Confirm server-side authorization checks are performed on resource IDs (prevent IDOR - Insecure Direct Object Reference).

### 4. Input Sanitization & Data Validation
- Ensure schemas (e.g. Zod, Joi, Pydantic, JSON Schema) validate request payloads before processing.
- Verify file upload handlers sanitize filenames and restrict allowed MIME types / extensions.

### 5. Error Handling & Information Leakage
- Confirm production error handlers do not leak detailed stack traces, internal paths, or database schemas in HTTP responses.
- Ensure sensitive data (passwords, tokens, PII) is redacted from application log streams.

## Audit Output Format

When delivering a security audit report, present findings in the following format:

```markdown
# Security Audit Report

## Risk Summary
- **Critical Vulnerabilities**: [Count]
- **High Severity Risks**: [Count]
- **Medium / Informational Warnings**: [Count]

## Findings & Remediation

### [SEVERITY: CRITICAL / HIGH / MEDIUM] Issue Title
- **Location**: `path/to/file.ext:L12-L18`
- **Vulnerability Type**: e.g., SQL Injection / Secret Leak / Unauthenticated Endpoint
- **Description**: Detailed explanation of the vulnerability and attack vector.
- **Recommended Fix**:
  ```diff
  - vulnerable_code()
  + secure_code_fix()
  ```
```
