<template>
  <div class="summon-view">
    <header class="summon-header">
      <h1>召唤台</h1>
      <div class="materials-display">
        <div class="material-item">
          <span>召唤石</span>
          <span>{{ gameStore.materials.summonStone || 0 }}</span>
        </div>
      </div>
    </header>

    <SummonPanel />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import SummonPanel from '@/components/SummonPanel.vue'

const gameStore = useGameStore()

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.summon-view {
  padding: 20px;
}

.summon-header {
  margin-bottom: 20px;
}

.summon-header h1 {
  font-size: 24px;
}

.materials-display {
  display: flex;
  gap: 15px;
  margin-top: 10px;
}

.material-item {
  padding: 10px 15px;
  background: rgba(255,255,255,0.2);
  border-radius: 5px;
  display: flex;
  gap: 10px;
}

.material-item span:first-child {
  opacity: 0.8;
}

.material-item span:last-child {
  font-weight: bold;
}
</style>