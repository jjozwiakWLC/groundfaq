# Crawl Hardening (Point 3c) — Design Spec

**Date:** 2026-07-30  
**Status:** Implemented  

## Delivered
- robots.txt respect (`User-agent: *`)
- MAX_PAGES 25 → 40
- Dashboard **Re-index** for URL sources (`POST .../sources/[id]/resync`)
- Auto-refresh while pending/crawling
- Humanized error messages (robots / no pages / no text / queue / embed)
