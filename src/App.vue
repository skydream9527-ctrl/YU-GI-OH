<template>
  <div id="game-container">
    <nav class="bottom-nav">
      <router-link to="/" class="nav-item">首页</router-link>
      <router-link to="/adventure" class="nav-item">冒险</router-link>
      <router-link to="/cards" class="nav-item">卡牌</router-link>
      <router-link to="/summon" class="nav-item">召唤</router-link>
      <router-link to="/settings" class="nav-item">设置</router-link>
    </nav>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'

const gameStore = useGameStore()
onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
#game-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  padding: 10px;
  background: #2c3e50;
}

.nav-item {
  color: white;
  text-decoration: none;
  padding: 8px 16px;
}

.main-content {
  flex: 1;
  padding-bottom: 60px;
}
</style>