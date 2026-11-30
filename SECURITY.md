# Security Policy

ClearAir treats air quality data integrity, user privacy, and API key protection with high security standards.

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Security Architecture & Best Practices

1. **Zero Client-Side Secrets:**
   - All external API keys (`GEMINI_API_KEY`, etc.) are maintained exclusively on the server in `.env.local`.
   - Client bundles never package private credentials.

2. **Server-Side Input Validation:**
   - Every route handler parses incoming payloads and query arguments via strict Zod schemas (`lib/ai/schemas.ts`).
   - Payloads larger than 64 KB are rejected immediately with `413 Payload Too Large`.

3. **Rate Limiting & Abuse Defense:**
   - A sliding-window rate limiter protects AI inference endpoints (`/api/recommendations`) to prevent quota exhaustion and denial-of-service attempts.
   - Saturated requests receive HTTP `429 Too Many Requests` with dynamic `Retry-After` headers.

4. **Security Headers:**
   - Configured in `next.config.mjs` including `Strict-Transport-Security` (HSTS), strict Content Security Policy (`CSP`), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy`.

## Reporting a Vulnerability

If you discover a potential vulnerability within ClearAir:
- Do not open a public issue.
- Please email the project maintainer with full reproduction steps and environment details.
- Reports receive acknowledgment within 48 hours, followed by coordinated triage and patching.
