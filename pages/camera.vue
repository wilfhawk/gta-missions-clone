<script setup lang="ts">
const video = ref<HTMLVideoElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const stream = ref<MediaStream | null>(null)
const photo = ref('')
const error = ref('')

async function start() {
  error.value = ''
  photo.value = ''
  if (!navigator.mediaDevices?.getUserMedia) {
    error.value = 'Your browser does not support camera access.'
    return
  }
  try {
    stream.value = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
    await nextTick()
    if (video.value) video.value.srcObject = stream.value
  } catch {
    error.value = 'Camera access was blocked. Allow it in your browser settings and try again.'
  }
}

function stop() {
  stream.value?.getTracks().forEach(t => t.stop())
  stream.value = null
}

function snap() {
  const v = video.value
  const c = canvas.value
  if (!v || !c || !v.videoWidth) return
  c.width = v.videoWidth
  c.height = v.videoHeight
  const ctx = c.getContext('2d')
  if (!ctx) return
  ctx.drawImage(v, 0, 0)
  ctx.fillStyle = '#000a'
  ctx.fillRect(0, c.height * 0.4, c.width, c.height * 0.2)
  ctx.fillStyle = '#facc15'
  ctx.font = `700 ${Math.round(c.width / 9)}px "Barlow Condensed", sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText('MISSION PASSED', c.width / 2, c.height * 0.54)
  photo.value = c.toDataURL('image/jpeg', 0.9)
  stop()
}

onBeforeUnmount(stop)
</script>

<template>
  <section class="camera">
    <h1>Proof camera</h1>
    <p class="sub">Snap a photo to prove you finished the quest. Photos stay on your device.</p>

    <div class="view">
      <video v-show="stream" ref="video" autoplay playsinline muted />
      <img v-if="photo" :src="photo" alt="Your captured proof photo">
      <p v-if="!stream && !photo" class="empty">Camera is off</p>
    </div>
    <canvas ref="canvas" hidden />

    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <div class="actions">
      <button v-if="!stream" class="primary" type="button" @click="start">{{ photo ? 'Retake' : 'Start camera' }}</button>
      <button v-else class="primary" type="button" @click="snap">Snap proof</button>
      <a v-if="photo" class="secondary" :href="photo" download="quest-proof.jpg">Save photo</a>
    </div>
  </section>
</template>

<style scoped>
.camera { display: grid; align-content: center; justify-items: center; flex: 1; min-height: 0; padding: 24px; text-align: center; overflow-y: auto; }
h1 { margin: 0; font: 700 44px/1 var(--display); text-transform: uppercase; }
.sub { margin: 8px 0 20px; color: var(--muted); font-size: 14px; }
.view { display: grid; place-items: center; width: min(560px, 100%); aspect-ratio: 4 / 3; background: #151832; border: 1px solid var(--line); overflow: hidden; }
.view video, .view img { width: 100%; height: 100%; object-fit: cover; }
.empty { color: var(--muted); }
.error { margin: 12px 0 0; color: var(--accent); font-size: 13px; }
.actions { display: flex; gap: 10px; margin-top: 16px; }
.primary, .secondary { display: grid; place-items: center; min-width: 150px; height: 44px; padding: 0 18px; font: 700 18px var(--display); text-transform: uppercase; text-decoration: none; color: var(--ink); border-radius: 2px; }
.primary { background: var(--button); border: 0; }
.primary:hover { background: #94508a; }
.secondary { border: 1px solid var(--line); }
</style>
