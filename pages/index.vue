<script setup lang="ts">
import type { Focus, Pin } from '~/components/QuestMap.vue'
import { decodeMission, progress, shareUrl, togglePassed, type Quest } from '~/utils/missions'
import { WELCOME_MISSION_ID } from '~/utils/seed'

const route = useRoute()
const { missions, ready, importShared, update } = useMissions()

const MIAMI: Focus = { lat: 25.7617, lng: -80.1918, zoom: 11 }
const focus = ref<Focus>(MIAMI)
const banner = ref(false)
const copyState = ref<'idle' | 'copied' | 'failed'>('idle')
let bannerTimer: ReturnType<typeof setTimeout> | undefined

const missionId = computed(() => (typeof route.query.s === 'string' ? route.query.s : WELCOME_MISSION_ID))

watch([ready, missionId], () => {
  const data = route.query.d
  if (!ready.value || typeof data !== 'string') return
  const shared = decodeMission(data)
  if (shared && shared.id === missionId.value) importShared(shared)
}, { immediate: true })

const mission = computed(() => missions.value.find(m => m.id === missionId.value) ?? null)
const stats = computed(() => (mission.value ? progress(mission.value) : null))
const pins = computed<Pin[]>(() =>
  (mission.value?.quests ?? []).map(q => ({ id: String(q.id), lat: q.lat, lng: q.lng, icon: q.icon, title: q.title, passed: q.passed }))
)

watch(() => mission.value?.id, () => {
  const first = mission.value?.quests[0]
  focus.value = first ? { lat: first.lat, lng: first.lng, zoom: 12 } : MIAMI
}, { immediate: true })

function select(quest: Quest) {
  focus.value = { lat: quest.lat, lng: quest.lng, zoom: 15 }
}

function selectPin(id: string) {
  const quest = mission.value?.quests.find(q => String(q.id) === id)
  if (quest) select(quest)
}

function toggle(quest: Quest) {
  if (!mission.value) return
  const wasPassed = quest.passed
  update(mission.value.id, m => togglePassed(m, quest.id))
  if (wasPassed) return
  banner.value = true
  clearTimeout(bannerTimer)
  bannerTimer = setTimeout(() => (banner.value = false), 2400)
}

async function copyLink() {
  if (!mission.value) return
  try {
    await navigator.clipboard.writeText(shareUrl(location.origin, mission.value))
    copyState.value = 'copied'
  } catch {
    copyState.value = 'failed'
  }
  setTimeout(() => (copyState.value = 'idle'), 2500)
}

onBeforeUnmount(() => clearTimeout(bannerTimer))
</script>

<template>
  <div class="stage">
    <aside class="panel">
      <template v-if="ready && mission && stats">
        <h1>{{ mission.title }}</h1>
        <p class="from">From <strong>{{ mission.from }}</strong> for {{ mission.to }}</p>

        <div class="progress">
          <span class="progress-label">{{ stats.passed }} of {{ stats.total }} passed</span>
          <div class="bar" role="progressbar" :aria-valuenow="stats.percent" aria-valuemin="0" aria-valuemax="100">
            <span :style="{ width: `${stats.percent}%` }" />
          </div>
        </div>
        <p v-if="stats.cleared" class="cleared">All quests cleared!</p>

        <ul class="quests">
          <li v-for="q in mission.quests" :key="q.id" :class="{ passed: q.passed }">
            <button class="quest" type="button" @click="select(q)">
              <span class="icon">{{ q.icon }}</span>
              <span class="text"><strong>{{ q.title }}</strong><small v-if="q.place">{{ q.place }}</small></span>
            </button>
            <button class="check" type="button" :aria-pressed="q.passed" :aria-label="`${q.passed ? 'Unmark' : 'Mark'} ${q.title} as passed`" @click="toggle(q)">
              {{ q.passed ? '✓' : '' }}
            </button>
          </li>
        </ul>

        <button class="ghost" type="button" @click="copyLink">
          {{ copyState === 'copied' ? 'Link copied!' : copyState === 'failed' ? 'Copy failed' : 'Copy share link' }}
        </button>
      </template>
      <p v-else-if="ready" class="notice">
        This mission couldn't be found. Ask the sender for a fresh link, or
        <NuxtLink to="/">open the welcome mission</NuxtLink>.
      </p>

      <NuxtLink class="cta" to="/create">
        <span>Want to build your own missions?</span>
        <strong>Make your own mission</strong>
      </NuxtLink>
    </aside>

    <div class="map">
      <QuestMap :pins="pins" :focus="focus" @select="selectPin" />
      <Transition name="banner">
        <div v-if="banner" class="passed-banner" role="status">
          <strong>Mission passed</strong>
          <span>Respect +</span>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.from { margin: 8px 0 16px; color: var(--muted); font-size: 13px; }
.from strong { color: var(--ink); }
.progress-label { display: block; margin-bottom: 6px; color: var(--accent); font: 700 13px var(--display); letter-spacing: .08em; text-transform: uppercase; }
.bar { height: 5px; background: #2a2f55; }
.bar span { display: block; height: 100%; background: #86efac; transition: width .3s; }
.cleared { margin: 12px 0 0; color: #86efac; font-size: 14px; }
.quests { margin: 16px 0; padding: 0; list-style: none; }
.quests li { display: flex; gap: 6px; margin-bottom: 8px; }
.quest { display: flex; flex: 1; align-items: center; gap: 10px; min-width: 0; padding: 10px 12px; text-align: left; background: transparent; border: 1px solid var(--line); border-radius: 2px; }
.quest:hover { background: #242850; }
.icon { font-size: 20px; }
.text { display: grid; min-width: 0; }
.text strong { font-size: 14px; overflow-wrap: anywhere; }
.text small { color: var(--muted); font-size: 12px; }
.passed .text strong { color: var(--muted); text-decoration: line-through; }
.check { width: 44px; flex: none; color: #86efac; font-size: 20px; background: transparent; border: 1px solid var(--line); border-radius: 2px; }
.check[aria-pressed='true'] { background: #1f3b34; border-color: #86efac; }
.ghost { width: 100%; height: 40px; margin-bottom: 20px; font: 700 15px var(--display); text-transform: uppercase; background: transparent; border: 1px solid var(--line); border-radius: 2px; }
.ghost:hover { background: #242850; }
.notice { color: var(--muted); font-size: 14px; line-height: 1.5; }
.notice a { color: var(--accent); }
.cta { display: grid; gap: 2px; margin-top: auto; padding: 12px 14px; color: var(--ink); text-decoration: none; border: 1px solid var(--line); border-left: 3px solid var(--accent); background: #151832; }
.cta span { color: var(--muted); font-size: 13px; }
.cta strong { font: 700 18px var(--display); text-transform: uppercase; }
.cta:hover { background: #242850; }
.passed-banner { position: absolute; inset: 40% 0 auto; display: grid; justify-items: center; padding: 18px 0; pointer-events: none; background: linear-gradient(90deg, transparent, #000a 20%, #000a 80%, transparent); }
.passed-banner strong { color: #facc15; font: 700 64px/1 var(--display); letter-spacing: .04em; text-transform: uppercase; text-shadow: 0 3px 0 #0008; }
.passed-banner span { color: #fff; font: 600 18px var(--display); letter-spacing: .1em; text-transform: uppercase; }
.banner-enter-active, .banner-leave-active { transition: opacity .35s, transform .35s; }
.banner-enter-from, .banner-leave-to { opacity: 0; transform: scale(1.08); }
</style>
