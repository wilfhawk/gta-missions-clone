<script setup lang="ts">
import { addMission, toggleMission, type Mission } from '~/utils/missions'

const email = ref('')
const error = ref('')
const sent = ref(false)
const signedIn = ref(false)
const missions = ref<Mission[]>([])
const title = ref('')

function submit() {
  if (!isValidEmail(email.value)) {
    error.value = 'Enter a valid email address.'
    sent.value = false
    return
  }
  error.value = ''
  sent.value = true
}

function signInDemo() {
  signedIn.value = true
  error.value = ''
  sent.value = false
}

function sendMission() {
  missions.value = addMission(missions.value, title.value)
  title.value = ''
}
</script>

<template>
  <section class="mission">
    <form v-if="!signedIn" novalidate @submit.prevent="submit">
      <p class="eyebrow">Quest drop</p>
      <h1>Send a mission</h1>
      <p class="sub">Sign in to create and share real-life missions.</p>

      <label for="email">Email</label>
      <input id="email" v-model="email" type="email" placeholder="you@example.com" autocomplete="email">
      <p v-if="error" class="feedback" role="alert">{{ error }}</p>
      <p v-if="sent" class="feedback ok" role="status">Demo only: a sign-in link would be sent to {{ email }}.</p>

      <button class="primary" type="submit">Continue with email</button>
      <div class="or"><span>or</span></div>
      <button class="secondary" type="button" @click="signInDemo">Sign in with Demo</button>
    </form>

    <div v-else class="panel">
      <p class="eyebrow">Signed in as demo</p>
      <h1>Send a mission</h1>
      <form novalidate @submit.prevent="sendMission">
        <label for="title">Mission</label>
        <input id="title" v-model="title" placeholder="Pick up milk on the way home" autocomplete="off">
        <button class="primary" type="submit" :disabled="!title.trim()">Send mission</button>
      </form>
      <ul class="missions">
        <li v-for="m in missions" :key="m.id" :class="{ done: m.done }">
          <label><input type="checkbox" :checked="m.done" @change="missions = toggleMission(missions, m.id)"> {{ m.title }}</label>
        </li>
      </ul>
      <p v-if="!missions.length" class="sub">No missions yet. Send your first one.</p>
      <button class="secondary" type="button" @click="signedIn = false">Sign out</button>
    </div>
  </section>
</template>

<style scoped>
.mission { display: grid; place-items: center; height: 100%; padding: 24px; }
form { width: min(390px, 100%); }
.eyebrow { margin: 0; color: var(--accent); font: 700 14px var(--display); letter-spacing: .15em; text-transform: uppercase; }
h1 { margin: 4px 0 8px; font: 700 48px/1 var(--display); text-transform: uppercase; }
.sub { margin: 0 0 20px; color: var(--muted); font-size: 14px; }
label { display: block; margin-bottom: 6px; color: var(--muted); font: 600 13px var(--display); letter-spacing: .1em; text-transform: uppercase; }
input { width: 100%; height: 40px; padding: 0 12px; background: #151832; border: 1px solid var(--line); border-radius: 2px; }
input:focus-visible { outline: 2px solid var(--accent); }
.primary, .secondary { width: 100%; height: 48px; margin-top: 14px; font: 700 18px var(--display); text-transform: uppercase; letter-spacing: .04em; border-radius: 2px; }
.primary { background: var(--button); border: 0; }
.primary:hover { background: #94508a; }
.secondary { background: transparent; border: 1px solid var(--line); }
.secondary:hover { background: #242850; }
.or { display: flex; align-items: center; gap: 12px; margin: 14px 0 0; color: var(--muted); font-size: 12px; text-transform: uppercase; }
.or::before, .or::after { content: ''; flex: 1; height: 1px; background: var(--line); }
.feedback { margin: 8px 0 0; color: var(--accent); font-size: 13px; }
.feedback.ok { color: #86efac; }
.panel { width: min(390px, 100%); }
.panel form { margin-bottom: 16px; }
.primary:disabled { opacity: .5; cursor: not-allowed; }
.missions { margin: 16px 0; padding: 0; list-style: none; max-height: 40dvh; overflow-y: auto; }
.missions li { padding: 10px 12px; margin-bottom: 6px; border: 1px solid var(--line); border-radius: 2px; }
.missions li label { display: flex; align-items: center; gap: 10px; margin: 0; color: var(--ink); font: 500 15px Inter, sans-serif; letter-spacing: 0; text-transform: none; cursor: pointer; }
.missions li input { width: auto; height: auto; }
.missions li.done label { color: var(--muted); text-decoration: line-through; }
</style>
