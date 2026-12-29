# Project memory

## Product intent & audience

- Mobile community web app prototype for people recovering from breakups/heartbreak.
- Core features: no-contact timer, daily journaling, private letters, theme-based anonymous chat rooms ("수다방").
- Korean-facing brand; internal/product name "새벽서랍" (Dawn Drawer) used in the UI.

## Brand personality & voice

- Empathetic, gentle, safe-space tone appropriate for emotional recovery content.

## Visual design & UX direction

- Mobile-first layout, single-page React app rendering at `main` entry.
- Wiring Supabase deliberately kept UI, screens, and wording unchanged — data-layer swaps must not alter design or behavior.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX), Tailwind, lucide-react icons; global tooling instructions live in `.bolt/prompt` and are not restated here.
- Entry point migrated from `main.tsx` to `main.jsx`; a stale dev-server cache once served the removed file, causing a blank preview. Fix pattern: clear dev-server cache and verify with a production build.
- Supabase is connected as backend for shared data: chat-room posts (with 8 seed posts) stored in a posts table; supports posting, comments, "안아주기" reactions, reconciliation votes, and real-time propagation (table added to realtime broadcast).
- Privacy split by design: journal entries ("나의 하루 기록") and private letters ("X에게 하는 비공개 편지") stay device-local and are never sent to the server; only community posts are server-side.
- No-login anonymous posting: DB-level safeguards include length limits, room-type validation, and blocking edit/delete of post bodies. Known limitation: anyone with direct server access can bypass these rules (no user auth).
- My page "내가 쓴 글" filter uses an `ownerKey` compared against device identity; `ownerKey` is threaded through UI conversion.
- Unused permissions (delete, body edit) intentionally blocked in DB rules to reduce security warnings.

## Open questions & assumptions

- Prototype stage; no user auth wired yet — any future credentials must be stored securely (env/secret storage), never in code or memory.
- Anonymous model means no per-user deletion; if sign-up/login is added later, per-author deletion and stronger protections were proposed.
- Timer persistence (across sessions/devices) still unresolved; journal/letter local storage may need sync or backup strategy later.
- Moderation/privacy expectations for anonymous chat rooms not yet addressed.