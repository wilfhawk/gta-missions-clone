<script setup lang="ts">
import type { Message } from '~/utils/chat'

const messages = ref<Message[]>([
  { id: 1, user: 'pixelfox', text: 'Is this just a website for now?', reactions: [] },
  { id: 2, user: 'nightowl', text: 'Pick up groceries', mission: true, reactions: [{ emoji: '❤️', count: 3, mine: false }] },
  { id: 3, user: 'mintjelly', text: 'Would love a mobile version!', reactions: [{ emoji: '🐢', count: 1, mine: false }] },
  { id: 4, user: 'orbitkid', text: 'Walk the dog before sunset', mission: true, reactions: [] },
  { id: 5, user: 'sunnyside', text: 'Can missions be marked done by the sender?', reactions: [{ emoji: '❤️', count: 2, mine: false }] }
])
const draft = ref('')
const likes = ref(187)
const liked = ref(false)
const subscribed = ref(false)
const list = ref<HTMLElement | null>(null)
let nextId = 100

function toggleLike() {
  liked.value = !liked.value
  likes.value += liked.value ? 1 : -1
}

function react(index: number, emoji: string) {
  messages.value[index] = toggleReaction(messages.value[index], emoji)
}

async function send() {
  const text = draft.value.trim()
  if (!text) return
  messages.value.push({ id: nextId++, user: 'you', text, reactions: [] })
  draft.value = ''
  await nextTick()
  list.value?.scrollTo({ top: list.value.scrollHeight })
}

onMounted(() => list.value?.scrollTo({ top: list.value.scrollHeight }))
</script>

<template>
  <aside class="chat">
    <header>
      <h2>Send Him Missions</h2>
      <div class="creator">
        <span class="avatar" style="background:#c084fc">✦</span>
        <span class="handle">@demo_creator</span>
        <button class="pill" :aria-pressed="liked" @click="toggleLike">{{ liked ? '♥' : '♡' }} {{ likes }}</button>
        <button class="pill sub" :aria-pressed="subscribed" @click="subscribed = !subscribed">
          {{ subscribed ? 'Subscribed' : 'Subscribe' }}
        </button>
      </div>
    </header>

    <ol ref="list" class="messages">
      <li v-for="(m, i) in messages" :key="m.id">
        <span class="avatar" :style="{ background: avatarColor(m.user) }">★</span>
        <div class="body">
          <strong>{{ m.user }}</strong>
          <span v-if="!m.mission" class="text"> {{ m.text }}</span>
          <div v-else class="card">{{ m.text }}</div>
          <div class="reactions">
            <button
              v-for="r in m.reactions"
              :key="r.emoji"
              :class="{ mine: r.mine }"
              :aria-label="`${r.emoji}, ${r.count} reactions`"
              @click="react(i, r.emoji)"
            >{{ r.emoji }} {{ r.count }}</button>
            <span class="picker">
              <button v-for="e in REACTION_CHOICES" :key="e" :aria-label="`React ${e}`" @click="react(i, e)">{{ e }}</button>
            </span>
          </div>
        </div>
      </li>
    </ol>

    <form class="composer" @submit.prevent="send">
      <span class="avatar" style="background:#e5e7eb;color:#111">☺</span>
      <input v-model="draft" placeholder="Join the conversation" aria-label="Message">
    </form>
  </aside>
</template>

<style scoped>
.chat { display: flex; flex-direction: column; min-height: 0; height: 100%; border-left: 1px solid var(--line); }
@media (max-width: 800px) { .chat { height: 70dvh; border-left: 0; border-top: 1px solid var(--line); } }
header { padding: 16px 20px 10px; }
h2 { margin: 0 0 12px; font-size: 17px; letter-spacing: -.02em; }
.creator { display: flex; align-items: center; gap: 8px; }
.handle { font-size: 14px; font-weight: 600; margin-right: auto; }
.pill { padding: 6px 12px; font-size: 12px; font-weight: 600; background: #2a2f55; border: 0; border-radius: 99px; }
.pill.sub { background: #cfd2e3; color: #1b1f3b; }
.avatar { display: grid; place-items: center; flex: none; width: 28px; height: 28px; border-radius: 50%; font-size: 14px; color: #fff; }
.messages { flex: 1; display: flex; flex-direction: column; margin: 0; padding: 8px 20px; list-style: none; overflow-y: auto; }
.messages li:first-child { margin-top: auto; }
.text { margin-left: 6px; }
.messages li { display: flex; gap: 10px; padding: 8px 0; }
.body { min-width: 0; font-size: 14px; line-height: 1.4; overflow-wrap: anywhere; }
.card { margin-top: 4px; padding: 10px 14px; border: 1px solid var(--muted); border-radius: 10px; font-weight: 600; }
.reactions { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 4px; }
.reactions button { padding: 2px 6px; font-size: 12px; background: #151832; border: 1px solid var(--line); border-radius: 6px; }
.reactions button.mine { border-color: var(--accent); }
.picker { display: none; gap: 4px; }
li:hover .picker, li:focus-within .picker { display: inline-flex; }
.composer { display: flex; align-items: center; gap: 10px; padding: 12px 20px; }
.composer input { flex: 1; height: 36px; padding: 0 16px; background: #262b4f; border: 0; border-radius: 99px; }
.composer input:focus-visible { outline: 2px solid var(--accent); }
</style>
