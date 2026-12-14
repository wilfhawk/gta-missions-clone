# GTA Missions Clone

A Nuxt 3 recreation of the "Send Him GTA Missions" idea: send real-life missions to someone as GTA-style quests on a map, and share them with a link. All content is original placeholder data; there is no backend.

## Features

- **Map** (`/`): a mission panel with progress, a quest list and a live map. Mark quests passed and get a "Mission passed" banner.
- **Global** (`/global`): a world map of missions with a list; click one to fly to it.
- **Camera** (`/camera`): snap a proof photo with a "Mission passed" stamp. Photos stay on the device.
- **Create** (`/create`): sign in, name a mission, add quests by clicking the map (or "Use my location"), then get a share link.
- **Chat sidebar**: creator header, like/subscribe, reactions and a composer (in-memory demo).

## Share links

A link looks like `/?s=<mission id>&d=<encoded mission>`. The mission is encoded in the URL, so it opens on any device with no server. Each recipient tracks their own progress in `localStorage`. Links are untrusted input: ids, lengths, icons and coordinates are validated before use.

## Quickstart

```
npm install
npm run dev      # http://localhost:3000
npm test         # unit tests (vitest)
npm run build
```

No environment variables are required. The map uses the free [OpenFreeMap](https://openfreemap.org) tiles with data from OpenStreetMap, rendered by MapLibre GL.

## Structure

- `pages/` – `index` (map), `global`, `camera`, `create`
- `components/` – `QuestMap`, `MissionTabs`, `SignInCard`, `ChatSidebar`
- `composables/` – `useMissions` (saved missions and progress), `usePlayer` (demo sign-in)
- `utils/` – pure, unit-tested helpers (`missions.ts` for validation and share links, `chat.ts`, `seed.ts` for placeholder data)
- `tests/` – vitest unit tests
