# Cosmic Obsidian redesign

## Current request — advanced admin continuation
- [x] Complete remaining verification and deploy changed ai-chat and wallet-transfer handlers; both deployments succeeded and live invalid-input calls were denied.
- [x] Enforce eTok upload, wallet transfer, calls and AI switches at the implemented server operations and entry points (direct database/storage denial and re-enable tested).
- [x] Add an audited global announcement with enable/disable and expiry controls; audit existing verification changes (announcement rules tested in an isolated database, not broadcast to real users).
- [x] Validate authorization, disabled operations, and signed-in admin save/read-back without moving funds (107 focused tests passed; real admin desktop/mobile, ordinary-user 404/RPC denial, unchanged maintenance save/reload/audit and test-account badge assignment/removal verified; temporary role removed).
- [ ] Force logout across all existing sessions — blocked: available Auth admin logout requires a target user's access token; no supported arbitrary-user session-revocation API is exposed. Banning does not revoke sessions. Do not impersonate users, mutate managed auth tables, or present a local-only logout as revocation.

## Current request — private app error logs
- [x] Add privacy-filtered startup/runtime reporting with bounded offline retry and server ingestion limits.
- [x] Add super-admin-only App Logs and safe user-facing fallbacks with one-shot module recovery.
- [x] Test privacy, recovery, permissions and real report-to-dashboard delivery (13 tests; signed-in dashboard, anonymous denial, offline retry, one-shot recovery and mobile layout verified).

## Current request — eTok loading speed
- [x] Separate feed metadata from video downloads; prioritize visible playback and prefetch only its successor.
- [x] Add short-lived viewer-scoped memory reuse without persistent media URLs or privacy bypasses.
- [x] Run focused regression tests and signed-in playback/navigation checks (16 tests; playback, unmute, next video and return from chats verified).

## Current request — original eTok experience
- [ ] Redesign the existing feed, creator overlays and controls using the uploaded visual reference and Cosmic tokens.
- [ ] Refresh category navigation and shared bottom navigation, preserving existing destinations and actions.
- [ ] Verify real signed-in playback, sound, comments, saving and mobile layouts without sharing personal data.
- [ ] Physical Android safe-area and audio checks require a user-held device.

## Launch readiness — eTok and withdrawals
- [ ] Separate sound and LIVE controls, add unmute action, and prevent double-tap from pausing.
- [ ] Record with explicit audio codecs and verify a microphone track is present.
- [ ] Add PIN-confirmed Telebirr/eBirr withdrawal form (minimum 50 ETB, zero fee) using the existing authorized RPC.
- [ ] Run focused tests and signed-in checks; report physical-device or payment-verification blockers.

## Sender email setup
- [x] Initialize managed email infrastructure, brand auth templates, and deploy the authentication email handler for notify.echat.online; deployment succeeded and setup now waits only on DNS. Public logo upload was blocked by workspace policy, so templates use the Echat wordmark.
- [ ] Sender activation waits on DNS verification in More → Emails.

## Strict profile access
- [x] Enforce established-interaction/contact access on profile reads and username search; protect alternate disclosure paths.
- [x] Keep hidden names/avatars stable across messaging, call history, channels and contact screens.
- [x] Test authorized and unauthorized access and verify the signed-in app flow.
- [ ] Verify voice/video calls and delivered notifications on two physical phones; requires user-held devices.

## Previous redesign work (outside this request)
- [ ] Apply the shared design tokens, typography, controls, overlays, and navigation.
- [ ] Restyle all routed page families and feature-specific components.
- [ ] Verify mobile layouts, routes, interactions, typecheck, tests, and production build.
- [ ] Report any Android SDK-only checks that still require a local device build.
## A-Z audit (step by step)
- [x] 1. General health: tests, errors (presence offline-on-leave fixed, denied-notification noise quieted)
- [x] 2. Sign-in & account (password reset page added, signup email-confirm handling)
- [x] 3. Chat (undo-send deleted the wrong message — fixed)
- [x] 4. Calls — fixed stale setup/signaling, immediate capture release, rapid mute/camera races, sender reuse, sound control and live history; 23 call tests and signed-in hangup/redial verified. Two-phone audio/video and lock-screen delivery remain pending above.
- [ ] 5. Wallet — active audit; preserve financial data.
  - [x] Atomic transfers/payment requests, shared PIN lockout, server device checks and secure activation.
  - [x] Account-scoped caches, consistent wallet gates, full history/detail access and working payment links.
  - [x] Stop fabricated scheduled/savings payments; show pending deposits honestly.
  - [x] Require per-purchase PIN/device authorization for Stars and AI wallet spending; isolate local goals per account.
  - [x] Automated financial/security tests (111 total passing); signed-in device guard and invalid-link checks; Stars/AI PIN prompts opened without moving existing funds.
  - [ ] Complete real authorized transfer/request/airtime read-back; blocked by new-device email verification and no authorized payment test input. No live funds moved.
  - [ ] Real deposit settlement needs a payment provider; airtime remains pending as requested.
  - [x] Answer credit-cost concern; Stage 6 scope subsequently expanded at the user's explicit request.
- [ ] 6. eTok, Stories, Channels
  - [x] 6a. eTok fixes: server-owned counters, comment/reply validation, safe search, authenticated private uploads, favorite races and Live shutdown/reconnection.
  - [x] 6b. Stories fixes: server-enforced audiences/expiry, durable close-friends/polls, private media, owner viewing and viewer identity handling; signed-in create/view/delete verified.
  - [x] 6c. Channels fixes: owner-only posting/attribution, private subscription checks, newest-post pagination and synchronized viewer caches; signed-in create/post/reload/delete verified.
  - [x] 6d. Regression tests and signed-in checks: private eTok upload/reload/playback, comments/replies, favorite/QR, Story publish/view/delete and Channel reload persistence; Live capture/playback/end confirmed in stored state. Audit artifacts cleaned; private media buckets/policies verified.
  - [ ] 6e. Real host-to-viewer Live audio/video and reconnect on two physical phones; blocked by access to user-held devices. Browser capture used simulated camera/microphone, not two-phone delivery.
- [x] 7. Notifications & privacy — settings now obeyed by server (messages/groups/missed calls/preview), Story alerts only to its audience, eTok new-video alerts fixed. Lock-screen check on two phones pending.
- [x] 8. Design & mobile — 51 pages swept at phone size: no overflow or errors; repeated "Login successful" and faded Features banner fixed.

## Telegram parity features
- [x] Two-step verification enforced at sign-in: 6-digit authenticator gate before any screen opens; disabling 2FA requires the code.
- [x] Channel post comments: server-owned counters and authorization, comment panel with delete, owner comments on/off switch, push alerts to the post author and channel owner.
- [x] Shareable folder links: durable account-scoped folders, secure group/channel invite preview and acceptance, owner revocation; 179 tests passed and signed-in create/reload/accept/revoke/delete verified. Private direct chats are excluded by the database. Legacy unscoped device folders are retained locally but not automatically assigned to an account.


## Telegram parity — round 2
- [~] Stage 1: Telegram-style channel page (done: share/copy post link, open-at-post links, jump-to-latest; todo: media posts, channel photo, admins, real scheduled posts, media/files/links tabs)
- [ ] Stage 2: Saved Messages
- [ ] Stage 3: Sticker & GIF search (needs GIF provider key)
- [ ] Stage 4: Group voice chat
- [ ] Stage 5: Multiple accounts
