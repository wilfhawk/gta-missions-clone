# GTA Missions Clone

A Nuxt 3 recreation of the "Send Him GTA Missions" layout: a "Send a mission" sign-in card beside a live-style chat sidebar with reactions. All content is original placeholder data and nothing is sent to a server.

## Quickstart

```
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests (vitest)
npm run build
```

## Structure

- `components/MissionForm.vue` – email form with validation (demo only)
- `components/ChatSidebar.vue` – creator header, like/subscribe, messages, reactions, composer
- `utils/chat.ts` – pure helpers (email check, reaction toggle, avatar color), unit-tested in `tests/`

No environment variables are required.
