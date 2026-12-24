# New-North — Plans

_Last updated: 2026-12-01_

New-North is a minimalist blogging platform for the youth of Yakutia. The core
product is usable as an MVP; this file tracks what is done, what is next, and
what is still risky.

## Current status

**MVP — usable, not production-ready.**

Shipped:

- Feed, article view, block-based editor, comments, emoji reactions.
- Social timeline on the homepage: full short posts, previews of long posts with
  "Читать далее", inline images, and club labels above content.
- Own and other member profiles render publications with the homepage's shared
  `FeedPost` component and 16px spacing, including author headers, text/image
  previews, reactions, bookmarks, comments, and views.
- The authenticated homepage follows the supplied `new-north-home.zip` HTML/CSS:
  Onest typography, a 72px header, 1248px layout, 320px sidebar, and 48px column gap.
  Below 960px the columns stack; small phones use a compact write action.
  Post cards have 20px corners, a separate 48px avatar column, 26px titles,
  three-line previews, 320px covers (220px below 960px), and bordered 36px reaction
  pills with 44px targets. Comments, bookmark counts, and views appear in that order.
  Titles duplicated by the body are shown once as short text posts.
- The homepage shows one public feed with infinite scrolling and retry on failed
  loads. The "Все / Новое / Мои сообщества" tabs and their filtering logic were
  removed for now while there are few posts; legacy `?tab=` URLs show the same feed.
- Feed sidebar shows "Новые люди": the three latest registrations, sorted by
  `joinedAt` descending, with avatar, full name, @nickname (Telegram fallback),
  occupation and city (country fallback) from the profile questionnaire. The sidebar
  uses white 20px rounded sections, 48px avatars, stacked name/nickname, and a pale
  row hover. "Все" opens `/authors?sort=newest`. "Сообщества" shows up to three
  compact rows with square illustrations, short descriptions, member avatars and
  counts. Supplied SVG artwork is served locally under `/home/`; actual profile
  pictures and custom community covers continue to come from API data. Per the
  approved reference, there are no sidebar follow/join buttons or follow-state reads.
  The "Что такое блог?" block and publication ranking are absent.
- Post headers include the author's name, @nickname (Telegram fallback for legacy
  users), and relative publication time: just now, minutes, hours, days ("сутки"
  for 24–48 elapsed hours), then months of 30 days. At 360 days, show a short
  calendar date with year, following the Bluesky benchmark. The same formatter
  is used by homepage, profile cards (including your own), and community article lists. Labels update
  on time boundaries and when the browser tab becomes visible; hover shows the
  exact publication date/time.
- Reactions and bookmarks directly in the feed. Author follows are available in
  member profiles; community joins are available inside the community page.
- Removed the label fields from posts, registration, profiles, API models, mock
  data, and the active database schema. Historical migrations remain intact.
- Persistent post bookmarks with aggregate counts and each viewer's saved state;
  available in the feed and article view, protected by article visibility checks.
- Communities: create, join/leave, members, promote, block, community feed.
- Profiles, follows, author leaderboard, editable profile fields.
- Signed-in pages share the homepage header. Member profiles use that header and
  the profile mock below it: a cover card with an overlapping avatar, name and
  @nickname, occupation, location, reader avatars, Telegram, and a follow or edit
  action; a separate «Обо мне» card for the bio, club offers, and community
  subscriptions; publications use the homepage `FeedPost` cards. The layout wraps
  on mobile.
- Profile editing covers every registration field and profile images, with
  validation, cancel, saving/error feedback, and immediate header updates.
- Telegram-code auth flow (development stub).
- Local mock login has a "Войти в тестовый аккаунт" action: creates `test_north`
  on first use, preserves the profile on later sign-ins, and opens its profile.
  The shortcut is available only with Vite DEV and mocks; it does not enable
  shared-code authentication on production or the real API.
- PostgreSQL schema + migrations + seed data.
- Docker Compose setup (db, backend, frontend).
- Frontend-only mode with a localStorage mock API.
- Global toast notifications for auth, profile edits, follows, community
  membership/moderation, publishing and deleting posts, comments, reactions, and
  bookmarks. Success/info toasts auto-dismiss; errors stay longer and are announced
  as alerts.
- Mock images for backend seeds (`/mocks/...`, shared with the frontend).
- `community_only` post protection (author, members, admins, creator only).
- Offset pagination + infinite scroll for feed, community posts, profile posts.
- 15 seed articles (13 public, 2 community-only) to exercise pagination and access rules.
- Biome + TypeScript checks; `go vet` clean.

## P0 — before production

### 1. Real authentication

The current flow accepts the fixed code `123456` for any known handle
(`backend/store/store.go`), and sessions are predictable, non-expiring
`sess_<UnixNano>_<userID>` tokens.

**Auth architecture:** keep the Telegram bot inside the Go monolith as a
webhook handler — no separate service and no long polling. Telegram posts updates
to `POST /api/telegram/webhook`; the handler verifies
`X-Telegram-Bot-Api-Secret-Token`, dedupes by `update_id`, and responds `200`
quickly.

- `POST /api/auth/request-code` creates a short-lived login token and returns
  `https://t.me/<bot>?start=<token>`.
- The bot handles `/start <token>` and links the Telegram user to the pending
  login.
- The frontend polls `GET /api/auth/status/<token>` until approved, then receives
  a session.
- Store pending logins and Telegram identities in PostgreSQL/Neon.
- Env: `TELEGRAM_BOT_TOKEN`, `TELEGRAM_WEBHOOK_SECRET`.
- Alternative: Telegram Login Widget — the frontend receives signed user data
  and the Go backend verifies the HMAC; no webhook or polling needed.

Long polling does not fit Vercel; use webhooks, or a separate worker
(Railway/Fly/VPS) only if polling or high-volume broadcasting is required.

- Store codes with expiry (e.g. 5 minutes), attempt limits, and single use.
- Generate cryptographically random session tokens.
- Add token expiry, logout, and (optionally) refresh.
- Rate limit `request-code`, `verify-code`, and `register`.
- Replace the `123456` shortcut with an explicit dev-only flag.

**Done when:** a new user can only sign in by receiving a real code, and a stolen
token cannot be reused forever.

### 2. Tests and CI

There are currently no tests and no CI pipeline.

- Go: store/handler integration tests against a throwaway PostgreSQL
  (seed → request → assert), covering auth, pagination, and access control.
- API contract tests for `community_only` visibility.
- Frontend: at least smoke tests for the infinite-scroll hook and mock API
  pagination.
- GitHub Actions workflow:
  - `go vet ./...` and `go test ./...` in `backend/`
  - `pnpm exec tsc --noEmit`, `pnpm exec biome check .`, `pnpm build` in `frontend/`

**Done when:** every push to `main` is checked automatically.

### 3. Access-control follow-ups

- Enforce community membership when creating a post for a community
  (`POST /api/articles` currently trusts the provided `communityId`).
- Decide whether hidden posts should return `403` or `404` (currently `403`).
- Filter or annotate comments/reaction totals consistently for hidden posts
  when used in list views.
- Consider showing `community_only` posts in the main feed for members of that
  community.

### 4. Operations

- Add a healthcheck to the `db` service and `depends_on: condition: service_healthy`
  so the backend doesn't fatal on a cold start.
- Add a restart policy for the backend.
- Make `/api/health` check DB connectivity, not just process liveness.
- Fix README: the production stack needs `docker compose --profile production up --build`.

## P1 — important, not blocking launch

- **Media uploads:** replace base64 data URLs with object storage (S3-compatible),
  enforce size/type limits, and clean up unused files.
- **Frontend data layer:** adopt TanStack Query (or an equivalent) for caching,
  retries, error states, and deduplication instead of per-page `useEffect` loads.
- **Cursor pagination:** switch from `limit`/`offset` to keyset pagination once
  lists grow; offsets can shift when new posts arrive.
- **More pagination:** paginate `/api/users` and the leaderboard without breaking
  author/profile resolution (likely a separate lightweight "users by ids" lookup).
- **Search** on the feed and communities.
- **SEO / sharing:** Open Graph tags for articles and profiles, canonical URLs.
- **Error handling:** friendly empty/error states for every page; no infinite spinners.

## P2 — ideas

- Restore homepage filters ("Все", "Новое" for the last seven days, and
  "Мои сообщества") once there are enough publications to make them useful.
- Drafts and scheduled publishing.
- Notifications (new followers, comments, community activity).
- Rich text/markdown polish and image captions.
- Accessibility pass (keyboard navigation, focus states, contrast).
- Russian/English localization.
- Basic analytics for posts and communities.
- Moderation log for community admins.

## Deployment

### Production

- **Frontend:** https://new-north.vercel.app — project `new-north-frontend`,
  root directory `frontend`.
- **Backend:** https://new-north-backend.vercel.app — project `new-north-backend`,
  root directory `backend`.
- **Database:** Neon Postgres (`new-north-db`) provisioned through the Vercel Marketplace.
- **Auth:** `ALLOW_DEV_AUTH` is unset, so `/api/auth/*` returns `503` and no new
  sessions can be created. Existing sessions were cleared. Production is
  read-only until real Telegram auth ships.
- **API routing:** the frontend rewrites `/api/*` to
  `https://new-north-backend.vercel.app/api` via `frontend/vercel.json`.

### Preview (staging)

- **Frontend:** https://new-north-preview.vercel.app — project domain assigned to
  the `preview` branch of `new-north-frontend`; follows preview deployments
  automatically.
- **Backend:** https://new-north-backend-preview.vercel.app — project domain
  assigned to the `preview` branch of `new-north-backend`; follows preview
  deployments automatically.
- **Database:** separate Neon Postgres, exposed as `PREVIEW_DATABASE_URL` only in
  the Preview environment; the backend selects it when `VERCEL_ENV=preview`.
- **Auth:** `ALLOW_DEV_AUTH=true`; sign in with `admin_north` or `lena_dev` and
  code `123456`. Registration is enabled.
- **API routing:** Preview sets
  `VITE_API_BASE_URL=https://new-north-backend-preview.vercel.app/api`; the
  backend's Preview `FRONTEND_URL` allows the preview origins.
- **Protection:** previews are public and contain test data only.

### Shared

- Pushes to `preview` deploy Preview. Production is updated through a pull
  request from `preview` to `main`; direct pushes to `main` are blocked by
  branch protection. Merge `main` back into `preview` to keep staging current.
- Do not create separate Vercel projects per environment. Use the built-in
  Production/Preview environments and their env vars.

## Known limitations

- Only the author, members, admins, and creator can read `community_only` posts;
  non-members receive `403`.
- The main feed excludes `community_only` posts even for members.
- `/api/users` and the leaderboard still return the full list.
- Offset pagination may duplicate or skip entries when posts are created between pages.
- Uploaded images are stored as base64 data URLs in PostgreSQL.
- Mock mode persists data in `localStorage` under `new-north:mock:v15:`; v15 resets
  older local mock data so new "today" seed posts are loaded.
- Seed IDs and data are intended for development/testing only.
- Production login/registration return `503` until real Telegram auth is
  implemented; the production site is read-only.
- Preview uses the shared code `123456` and must not contain real data.
- Preview and production use separate Neon databases in the same two Vercel
  projects (Production/Preview environments).

## Local testing checklist

Run the frontend with mocks:

```sh
cd frontend
pnpm dev
```

Sign in with `admin_north` or `lena_dev` and code `123456`.

Alternatively, open `/login` in local mock mode and click "Войти в тестовый
аккаунт". This creates `test_north` on first use (code `123456`) and opens the
profile. Change its bio, sign out, and use the shortcut again: the changes
persist and no duplicate user is added. Check a nickname collision and rejected
browser storage. The shortcut must be absent in production builds and real API
mode; a direct call must also reject in those modes.

- Feed: first page shows 10 posts, scrolling loads the remaining 3, then "Это все публикации".
- Feed sidebar: "Что такое блог?" and "Топ пользователей" are absent. "Новые люди"
  has no subtitle and shows the three newest members by registration date,
  regardless of post count. Register a member and return to the feed: they appear
  first with avatar, name, @nickname, occupation, and city (country fallback). Check a
  nickname distinct from Telegram, blank optional fields, long text, and 375px
  and desktop widths. "Все" opens all members newest first; each row opens that
  member's profile. `/authors` continues to show the publication leaderboard.
- Homepage design: check the supplied header, Onest throughout the homepage,
  48px person avatars, names above nicknames, compact square community icons,
  overlapping member avatars and counts, 16px section gaps, and visible keyboard
  focus. The sidebar has no follow/join controls; profile and community links work.
  Check 320px, 375px, 768px, and desktop widths without horizontal overflow.
  Browser visual verification of this homepage update remains pending: this
  environment did not grant Computer Use access; TypeScript, Biome, and build
  checks passed.
- Homepage feed: the heading is followed directly by posts, with no filter tabs
  or reserved space for them. Old `?tab=new` and `?tab=communities` URLs show the
  full public feed. Check infinite scrolling, empty results, and retry after a
  failed request. The guest landing and other pages retain their styling.
- Community `c1`: `admin_north` sees 5 posts; a non-member sees 4 (the `community_only`
  post is hidden).
- Open a `community_only` post as a non-member: access denied screen; as a member:
  full article, comments, and reactions work.
- Profiles use the same infinite-scroll hook and page size; the current seed data
  fits on a single profile page.
- Profile publications: compare your own and another member's posts with the
  homepage at desktop and 375px widths. Both use `FeedPost`, including the author
  avatar/name/handle/time, community link, three-line preview, cover, "Читать
  дальше", reactions, bookmarks, comments, and views. React and save a post;
  both states and counts update without overwriting each other and persist after
  reload. Article, comment, author, and community links still work.
- Register a member with a nickname distinct from their Telegram handle and fill
  in country, city, bio with a link, occupation, company, and club offers.
  Open their profile: the avatar overlaps the cover, edit/follow sits on the
  right, and the name, handle, and inline connection/community counts sit below.
  Bio, work, location, Telegram, registration date, club offers, and community
  links share the same surface, with no separate information cards. Bio links,
  Telegram, and communities are clickable. Check Russian count labels at 0, 1,
  2, 5, 11, and 21. Empty optional fields have a clear empty state or are
  omitted from the header. Check at 320px, 375px, 768px, and desktop widths; long
  names, handles, work, and locations must wrap without horizontal overflow.
  Check both edit and follow actions, including their pending states.
- Follow/unfollow another member, then open your own profile: the connection count
  reflects outgoing follows, including zero. Repeat with the real API (its empty
  following response can be `null`, normalized to an empty list by the client).
- Open another member's profile: communities belong to that member, even when
  the viewer belongs to different communities. Switching profiles resets edit mode.
- Edit your profile: change name, nickname, Telegram, country, city, bio, work,
  company, club offers, and images. Save and reload: every change
  persists, the header updates immediately, and the registration date stays the
  same. Cancel discards the entire draft, including image previews. Clear optional
  fields and selections and confirm they remain empty after reload.
- Empty required fields, invalid nicknames, and another member's nickname or
  Telegram show errors without saving. A failed request preserves the draft for
  retry. Check both mock and real API modes; another member's profile is not editable.
- Feed posts: short text is readable in full; previews exceeding three rendered
  lines show "Читать дальше". Long posts still show their first image as a 320px
  cover. Additional text/images open on the full article page. Club chips link to
  their community, and the feed has no follow/join actions. Resize to 375px and
  confirm the preview/link updates correctly.
- React from the feed by clicking an existing reaction or the smile button;
  select an emoji, check the count and selected state, then click again to remove.
  The picker works by keyboard (including Escape) and fits a 375px viewport.
- Post headers: verify name, @nickname, and time appear in that order. At 2 hours
  show "2 часа"; below an hour show minutes, and below a minute show "Только что".
  At exactly 24 hours show "сутки", at 48 hours "2 дня", at 30 days "1 месяц",
  and at 360 days a short date with year, even if the feed stays open. Check
  Russian plural forms at 1, 2, 5, 11, and 21; future and invalid timestamps;
  live updates across minute/hour/day/month boundaries and after returning from
  a background tab. Relative time uses elapsed hours across midnight. Hovering
  reveals the full date/time. Reaction emoji are smaller, with 44px touch targets.
- Follow/unfollow an author from their profile, and join/leave a club from its
  community page. Confirm the homepage has no follow/join controls or follow-state
  requests. Registration, profile editing, article editing, article view,
  and profile cards have no retired label/interest fields.
- Save and unsave a post: its icon and count update, persist after reload, and
  reflect the same state in article view. A second user sees the aggregate count
  and only their own selected state. Repeated save requests do not double count.
  Failed requests restore the previous count; simultaneous reactions and saving
  preserve both changes. Private posts reject non-member bookmark requests with 403.
  The homepage shows the bookmark icon and aggregate count; the count is also
  available in the tooltip and accessible name, and remains visible on the article page.

Run against the real backend:

```sh
docker compose up -d db backend
cd frontend
VITE_USE_MOCKS=false pnpm dev
```

Docker Compose sets `ALLOW_DEV_AUTH=true`. If you run the backend directly,
export it yourself:

```sh
cd backend
ALLOW_DEV_AUTH=true go run .
```

Backend checks:

```sh
cd backend
gofmt -l . && go vet ./... && go build ./...
```
