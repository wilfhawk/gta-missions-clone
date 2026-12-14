<script setup lang="ts">
import type { Focus, Pin } from '~/components/QuestMap.vue'
import { GLOBAL_PINS } from '~/utils/seed'

interface Entry { id: string; title: string; by: string; place: string; icon: string; lat: number; lng: number }

const { missions } = useMissions()
const WORLD: Focus = { lat: 20, lng: 10, zoom: 1.6 }
const focus = ref<Focus>(WORLD)

const entries = computed<Entry[]>(() => [
  ...missions.value.flatMap(m =>
    m.quests.map(q => ({ id: `${m.id}-${q.id}`, title: q.title, by: m.from, place: q.place || m.title, icon: q.icon, lat: q.lat, lng: q.lng }))
  ),
  ...GLOBAL_PINS
])
const pins = computed<Pin[]>(() => entries.value.map(e => ({ id: e.id, lat: e.lat, lng: e.lng, icon: e.icon, title: e.title })))

function go(entry: Entry) {
  focus.value = { lat: entry.lat, lng: entry.lng, zoom: 10 }
}

function goById(id: string) {
  const entry = entries.value.find(e => e.id === id)
  if (entry) go(entry)
}
</script>

<template>
  <div class="stage">
    <aside class="panel">
      <h1>Global map</h1>
      <p class="sub">Missions dropped around the world.</p>
      <ul class="list">
        <li v-for="e in entries" :key="e.id">
          <button type="button" @click="go(e)">
            <span class="icon">{{ e.icon }}</span>
            <span class="text"><strong>{{ e.title }}</strong><small>{{ e.by }} · {{ e.place }}</small></span>
          </button>
        </li>
      </ul>
    </aside>
    <div class="map"><QuestMap :pins="pins" :focus="focus" @select="goById" /></div>
  </div>
</template>

<style scoped>
.sub { margin: 8px 0 16px; color: var(--muted); font-size: 14px; }
.list { margin: 0; padding: 0; list-style: none; }
.list button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 10px 4px; text-align: left; background: transparent; border: 0; border-bottom: 1px solid var(--line); }
.list button:hover { background: #242850; }
.icon { font-size: 20px; }
.text { display: grid; min-width: 0; }
.text strong { font-size: 14px; overflow-wrap: anywhere; }
.text small { color: var(--muted); font-size: 12px; overflow-wrap: anywhere; }
</style>
