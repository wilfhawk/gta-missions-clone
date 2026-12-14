<script setup lang="ts">
const email = ref('')
const error = ref('')
const sent = ref(false)

function submit() {
  if (!isValidEmail(email.value)) {
    error.value = 'Enter a valid email address.'
    sent.value = false
    return
  }
  error.value = ''
  sent.value = true
}
</script>

<template>
  <section class="mission">
    <form novalidate @submit.prevent="submit">
      <p class="eyebrow">Quest drop</p>
      <h1>Send a mission</h1>
      <p class="sub">Sign in to create and share real-life missions.</p>

      <label for="email">Email</label>
      <input id="email" v-model="email" type="email" placeholder="you@example.com" autocomplete="email">
      <p v-if="error" class="feedback" role="alert">{{ error }}</p>
      <p v-if="sent" class="feedback ok" role="status">Demo only: a sign-in link would be sent to {{ email }}.</p>

      <button class="primary" type="submit">Continue with email</button>
      <div class="or"><span>or</span></div>
      <button class="secondary" type="button">Sign in with Demo</button>
    </form>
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
</style>
