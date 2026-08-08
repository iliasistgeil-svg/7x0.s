# 7x0.site

A FiveM detection hub for PC checkers. Covers common cheat tools (HX, Susano, Ambani, KaZo, Keyser, TZ/TZX, Seryx), color/trigger bots, and bypass detection techniques — with an AI-powered chat assistant, user lookup, and step-by-step guides.

## Tech Stack

- **Framework:** Next.js 16 + React 19 + TypeScript
- **Styling:** Tailwind CSS v4, shadcn/ui, tw-animate-css
- **Auth:** better-auth (sessions, two-factor)
- **Database:** LibSQL / Turso (`@libsql/client`), better-sqlite3
- **Cache:** Upstash Redis
- **Other:** OGL (WebGL animations), lucide-react, qrcode

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command         | Description              |
| --------------- | ------------------------ |
| `npm run dev`   | Start development server |
| `npm run build` | Build for production     |
| `npm run start` | Start production server  |
| `npm run lint`  | Run ESLint               |

## Project Structure

```
app/
  page.tsx              # Landing page
  dashboard/            # Authenticated dashboard
    page.tsx            # Overview (AI Chat, Check User, How To, Changelogs)
    ai-chat/            # AI assistant
    check-user/         # Player detection lookup
    how-to/             # PC check guides
    changelogs/         # Update history
    settings/           # Account, profile, security, sessions
    admin/              # Admin panel (changelog management)
  api/
    auth/               # better-auth handler
    chat/               # AI chat + sessions
    check-user/         # Detection lookup
  login/                # Auth pages
  two-factor/
  privacy/
  tos/
```
