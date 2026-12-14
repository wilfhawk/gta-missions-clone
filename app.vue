<script setup lang="ts">
const missions = useMissions()
const player = usePlayer()

onMounted(() => {
  missions.load()
  player.load()
})
</script>

<template>
  <div class="layout">
    <main id="main-content" class="main">
      <MissionTabs />
      <NuxtPage />
    </main>
    <ChatSidebar />
  </div>
</template>
