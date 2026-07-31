# Lifecycle email (MailerSend + MailerLite)

**Date:** 2026-07-31  
**Status:** Implementing (user: „leć”, option C)

## Providers

- **MailerSend** (`MAILERSEND_API_TOKEN`, `EMAIL_FROM`) — transactional: welcome×2, weekly gaps digest, lead/gap/reset (preferred over Resend).
- **MailerLite** (`MAILERLITE_API_KEY`, `MAILERLITE_GROUP_ID`) — upsert subscriber on register.
- Fallback: Resend if configured, else console.log.

## Emails

1. Welcome #1 — after register → finish onboarding CTA  
2. Welcome #2 — after onboarding complete → dashboard / widget live  
3. Weekly gaps digest — cron Monday; open gaps per tenant → owner email  

## Cron

`GET|POST /api/cron/weekly-gaps` with `Authorization: Bearer $CRON_SECRET` (optional if unset in local).
