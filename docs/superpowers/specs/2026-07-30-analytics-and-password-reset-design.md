# Analytics + Forgot Password (Point 3a/3b) — Design Spec

**Date:** 2026-07-30  
**Status:** Implemented  

## 3a Analytics
- Env: `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_GTM_ID` (GroundFAQ-owned; do not reuse MEI IDs)
- Scripts in locale layout; `CtaTracker` → `cta_click` on `[data-cta]`
- `begin_checkout` on Upgrade clicks

## 3b Forgot password
- `/forgot-password` + `/reset-password?token=`
- Token hashed (SHA-256) on `users`, 1h TTL
- Email via Resend or console log
