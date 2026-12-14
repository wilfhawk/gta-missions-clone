<script setup lang="ts">
import type { Focus, Pin } from '~/components/QuestMap.vue'
import { buildMission, LIMITS, QUEST_ICONS, shareUrl, type Mission, type QuestInput } from '~/utils/missions'

const { player, signOut } = usePlayer()
const { add } = useMissions()

const title = ref('')
const to = ref('Player One')
const quests = ref<QuestInput[]>([])
const draft = reactive({ title: '', icon: QUEST_ICONS[0], place: '' })
const picked = ref<{ lat: number; lng: number } | null>(null)
const focus = ref<Focus>({ lat: 25.7617, lng: -80.1918, zoom: 11 })
const created = ref<Mission | null>(null)
const link = ref('')
const error = ref('')
const copyState = ref<'idle' | 'copied' | 'failed'>('idle')
const canShare = ref(false)

onMounted(() => { canShare.value = typeof navigator.share === 'function' })

const canAdd = computed(() => !!draft.title.trim() && !!picked.value && quests.value.length < LIMITS.quests)
const canCreate = computed(() => !!title.value.trim() && quests.value.length > 0)
const pins = computed<Pin[]>(() => [
  ...quests.value.map((q, i) => ({ id: `q${i}`, lat: q.lat, lng: q.lng, icon: q.icon, title: q.title })),
  ...(picked.value ? [{ id: 'picked', ...picked.value, icon: '📍', title: 'New quest location' }] : [])
])

function pick(point: { lat: number; lng: number }) {
  picked.value = point
}

function addQuest() {
  if (!canAdd.value || !picked.value) return
  quests.value.push({ title: draft.title, icon: draft.icon, place: draft.place, ...picked.value })
  draft.title = ''
  draft.place = ''
  picked.value = null
}

function locate() {
  error.value = ''
  if (!navigator.geolocation) {
    error.value = 'Your browser does not support location.'
    return
  }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      picked.value = { lat: pos.coords.latitude, lng: pos.coords.longitude }
      focus.value = { ...picked.value, zoom: 15 }
    },
    () => { error.value = 'Could not get your location. Click the map instead.' }
  )
}

function create() {
  error.value = ''
  const mission = buildMission({ title: title.value, from: player.value, to: to.value, quests: quests.value })
  if (!mission) {
    error.value = 'Give your mission a name and at least one quest.'
    return
  }
  add(mission)
  created.value = mission
  link.value = shareUrl(location.origin, mission)
}

async function copy() {
  try {
    await navigator.clipboard.writeText(link.value)
    copyState.value = 'copied'
  } catch {
    copyState.value = 'failed'
  }
  setTimeout(() => (copyState.value = 'idle'), 2500)
}

async function share() {
  if (!created.value) return
  try {
    await navigator.share({ title: created.value.title, text: `${created.value.from} sent you a mission`, url: link.value })
  } catch {
    // Dismissing the share sheet is not an error.
  }
}

function reset() {
  created.value = null
  link.value = ''
  title.value = ''
  quests.value = []
  picked.value = null
}
</script>

<template>
  <section v-if="!player" class="gate"><SignInCard /></section>

  <div v-else-if="created" class="done">
    <div class="done-card">
      <p class="eyebrow">New mission</p>
      <h1>Mission created</h1>
      <p class="name">{{ created.title }}</p>
      <p class="sub">{{ created.quests.length }} quest{{ created.quests.length === 1 ? '' : 's' }} for {{ created.to }}. Send them this link; it works on any device.</p>
      <label for="share-link">Share link</label>
      <div class="link-row">
        <input id="share-link" :value="link" readonly @focus="($event.target as HTMLInputElement).select()">
        <button class="primary" type="button" @click="copy">{{ copyState === 'copied' ? 'Copied!' : copyState === 'failed' ? 'Copy failed' : 'Copy' }}</button>
      </div>
      <div class="row">
        <button v-if="canShare" class="secondary" type="button" @click="share">Share…</button>
        <NuxtLink class="secondary" :to="{ path: '/', query: { s: created.id } }">Open mission</NuxtLink>
        <button class="secondary" type="button" @click="reset">Create another</button>
      </div>
    </div>
  </div>

  <div v-else class="stage">
    <aside class="panel">
      <p class="eyebrow">Signed in as {{ player }} · <button class="linklike" type="button" @click="signOut">Sign out</button></p>
      <h1>Make a mission</h1>

      <label for="m-title">Mission name</label>
      <input id="m-title" v-model="title" :maxlength="LIMITS.title" placeholder="Bring me snacks">

      <label for="m-to">For</label>
      <input id="m-to" v-model="to" :maxlength="LIMITS.name" placeholder="Player One">

      <fieldset class="builder">
        <legend>Add a quest</legend>
        <input v-model="draft.title" :maxlength="LIMITS.title" placeholder="What should they do?" aria-label="Quest">
        <input v-model="draft.place" :maxlength="LIMITS.place" placeholder="Place name (optional)" aria-label="Place name">
        <div class="icons" role="radiogroup" aria-label="Quest icon">
          <button v-for="i in QUEST_ICONS" :key="i" type="button" role="radio" :aria-checked="draft.icon === i" :class="{ on: draft.icon === i }" @click="draft.icon = i">{{ i }}</button>
        </div>
        <p class="hint">
          {{ picked ? `Pinned at ${picked.lat.toFixed(4)}, ${picked.lng.toFixed(4)}` : 'Click the map to drop a pin' }}
          · <button class="linklike" type="button" @click="locate">Use my location</button>
        </p>
        <button class="secondary" type="button" :disabled="!canAdd" @click="addQuest">Add quest</button>
      </fieldset>

      <ol v-if="quests.length" class="added">
        <li v-for="(q, i) in quests" :key="i">
          <span>{{ q.icon }} {{ q.title }}</span>
          <button type="button" :aria-label="`Remove ${q.title}`" @click="quests.splice(i, 1)">✕</button>
        </li>
      </ol>

      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button class="primary" type="button" :disabled="!canCreate" @click="create">Create mission</button>
    </aside>
    <div class="map"><QuestMap :pins="pins" :focus="focus" pickable @pick="pick" /></div>
  </div>
</template>

<style scoped>
.gate, .done { display: grid; place-items: center; flex: 1; min-height: 0; padding: 24px; overflow-y: auto; }
.done-card { width: min(460px, 100%); }
.eyebrow { margin: 0 0 4px; color: var(--accent); font: 700 14px var(--display); letter-spacing: .15em; text-transform: uppercase; }
.name { margin: 6px 0 0; font: 600 22px var(--display); text-transform: uppercase; overflow-wrap: anywhere; }
.sub { margin: 8px 0 20px; color: var(--muted); font-size: 14px; line-height: 1.5; }
label { display: block; margin: 14px 0 6px; color: var(--muted); font: 600 13px var(--display); letter-spacing: .1em; text-transform: uppercase; }
input { width: 100%; height: 40px; padding: 0 12px; background: #151832; border: 1px solid var(--line); border-radius: 2px; }
input:focus-visible { outline: 2px solid var(--accent); }
.link-row { display: flex; gap: 8px; }
.row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.primary, .secondary { display: grid; place-items: center; height: 44px; padding: 0 18px; font: 700 17px var(--display); letter-spacing: .04em; text-transform: uppercase; text-decoration: none; color: var(--ink); border-radius: 2px; }
.primary { background: var(--button); border: 0; }
.panel > .primary { width: 100%; margin-top: 16px; }
.primary:hover:enabled { background: #94508a; }
.secondary { background: transparent; border: 1px solid var(--line); }
.secondary:hover:enabled { background: #242850; }
button:disabled { opacity: .5; cursor: not-allowed; }
.builder { margin: 18px 0 0; padding: 12px; display: grid; gap: 8px; border: 1px solid var(--line); }
.builder legend { padding: 0 6px; color: var(--accent); font: 700 14px var(--display); letter-spacing: .1em; text-transform: uppercase; }
.icons { display: flex; flex-wrap: wrap; gap: 6px; }
.icons button { width: 38px; height: 38px; font-size: 18px; background: transparent; border: 1px solid var(--line); border-radius: 2px; }
.icons button.on { border-color: var(--accent); background: #2a2f55; }
.hint { margin: 0; color: var(--muted); font-size: 12px; }
.linklike { padding: 0; color: var(--accent); background: none; border: 0; text-decoration: underline; font-size: inherit; }
.added { margin: 14px 0 0; padding: 0; list-style: none; }
.added li { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 8px 10px; margin-bottom: 6px; font-size: 14px; border: 1px solid var(--line); overflow-wrap: anywhere; }
.added button { flex: none; background: none; border: 0; color: var(--muted); }
.error { margin: 12px 0 0; color: var(--accent); font-size: 13px; }
h1 { margin: 0; font: 700 40px/1 var(--display); text-transform: uppercase; }
</style>
