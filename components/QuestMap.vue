<script setup lang="ts">
import type { Map as MapInstance, Marker } from 'maplibre-gl'

export interface Pin { id: string; lat: number; lng: number; icon: string; title?: string; passed?: boolean }
export interface Focus { lat: number; lng: number; zoom: number }

const props = defineProps<{ pins: Pin[]; focus: Focus; pickable?: boolean }>()
const emit = defineEmits<{ pick: [point: { lat: number; lng: number }]; select: [id: string] }>()

const container = ref<HTMLElement | null>(null)
const failed = ref(false)
let map: MapInstance | null = null
let lib: typeof import('maplibre-gl') | null = null
let markers: Marker[] = []
let loaded = false

function drawPins() {
  if (!map || !lib || !loaded) return
  markers.forEach(m => m.remove())
  markers = props.pins.map((pin) => {
    const el = document.createElement('button')
    el.type = 'button'
    el.className = `quest-pin${pin.passed ? ' passed' : ''}`
    el.setAttribute('aria-label', pin.title ?? 'Mission pin')
    el.title = pin.title ?? ''
    const icon = document.createElement('span')
    icon.textContent = pin.icon
    el.append(icon)
    el.addEventListener('click', (event) => {
      event.stopPropagation()
      emit('select', pin.id)
    })
    return new lib!.Marker({ element: el, anchor: 'bottom' }).setLngLat([pin.lng, pin.lat]).addTo(map!)
  })
}

function fly(focus: Focus) {
  map?.flyTo({ center: [focus.lng, focus.lat], zoom: focus.zoom, essential: true })
}

onMounted(async () => {
  try {
    lib = await import('maplibre-gl')
    const { default: workerUrl } = await import('maplibre-gl/dist/maplibre-gl-worker.mjs?url')
    lib.setWorkerUrl(workerUrl)
    map = new lib.Map({
      container: container.value!,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [props.focus.lng, props.focus.lat],
      zoom: props.focus.zoom,
      attributionControl: { compact: true }
    })
    map.on('load', () => {
      loaded = true
      if (map?.getLayer('water')) map.setPaintProperty('water', 'fill-color', '#2a9bd0')
      drawPins()
    })
    map.on('click', (event) => {
      if (props.pickable) emit('pick', { lat: event.lngLat.lat, lng: event.lngLat.lng })
    })
    map.on('error', () => { if (!loaded) failed.value = true })
  } catch {
    failed.value = true
  }
})

onBeforeUnmount(() => {
  markers.forEach(m => m.remove())
  map?.remove()
})

watch(() => props.pins, drawPins, { deep: true })
watch(() => props.focus, fly)
</script>

<template>
  <div class="quest-map" :class="{ pickable }">
    <div ref="container" class="canvas" />
    <p v-if="failed" class="map-error" role="alert">The map couldn't load. Check your connection and refresh.</p>
    <button class="recenter" type="button" aria-label="Recenter map" @click="fly(focus)">➤</button>
  </div>
</template>

<style scoped>
.quest-map { position: relative; width: 100%; height: 100%; min-height: 280px; }
.canvas { position: absolute; inset: 0; }
.pickable :deep(.maplibregl-canvas) { cursor: crosshair; }
.recenter { position: absolute; right: 20px; bottom: 28px; width: 42px; height: 42px; background: #1b1f3b; border: 1px solid var(--line); border-radius: 2px; }
.recenter:hover { background: #2a2f55; }
.map-error { position: absolute; inset: auto 20px 80px; margin: 0; padding: 10px 14px; background: #1b1f3b; border: 1px solid var(--accent); font-size: 13px; }
</style>

<style>
.quest-pin { display: grid; place-items: center; width: 38px; height: 44px; padding: 0 0 6px; font-size: 18px; background: #1b1f3b; border: 2px solid var(--accent); border-radius: 50% 50% 50% 0; transform: rotate(-45deg); transform-origin: 50% 100%; box-shadow: 0 2px 6px #0006; cursor: pointer; }
.quest-pin span { display: block; transform: rotate(45deg); }
.quest-pin.passed { opacity: .55; border-color: #86efac; }
.quest-pin:hover, .quest-pin:focus-visible { background: #2a2f55; }
.maplibregl-ctrl-attrib { font-size: 11px; }
</style>
