<template>
  <nav class="tabs" aria-label="Sections">
    <NuxtLink to="/" exact-active-class="active">Map</NuxtLink>
    <NuxtLink to="/global" active-class="active">Global</NuxtLink>
    <NuxtLink to="/camera" active-class="active">Camera</NuxtLink>
    <NuxtLink class="create" to="/create" active-class="active">+ Create</NuxtLink>
  </nav>
</template>

<style scoped>
.tabs { display: flex; justify-content: center; gap: 28px; flex: none; height: 64px; padding: 0 16px; background: #151832; border-bottom: 1px solid var(--line); }
a { display: flex; align-items: center; height: 100%; color: var(--ink); font: 700 22px var(--display); letter-spacing: .02em; text-decoration: none; text-transform: uppercase; border-bottom: 3px solid transparent; }
a:hover { color: #ffd3ea; }
a.active { color: var(--accent); border-bottom-color: var(--accent); }
.create { margin-left: 24px; color: var(--muted); }
@media (max-width: 800px) { .tabs { gap: 16px; } .create { margin-left: 0; } }
</style>
