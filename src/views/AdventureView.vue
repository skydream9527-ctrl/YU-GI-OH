<template>
  <div class="adventure-view">
    <header class="adventure-header">
      <h1>冒险</h1>
    </header>

    <div class="chapters">
      <LevelList
        v-for="chapter in chapters"
        :key="chapter.id"
        :chapter="chapter"
        @select="selectLevel"
      />
    </div>

    <LevelDetail
      v-if="selectedLevel"
      :level="selectedLevel"
      @close="selectedLevel = null"
      @start="startBattle"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import LevelList from '@/components/LevelList.vue'
import LevelDetail from '@/components/LevelDetail.vue'
import levelsData from '@/data/levels.json'

const gameStore = useGameStore()

const chapters = ref(levelsData.chapters)
const selectedLevel = ref(null)

function selectLevel(level) {
  selectedLevel.value = level
}

function startBattle(level) {
  // TODO: 跳转到战斗场景
  console.log('开始战斗:', level)
  selectedLevel.value = null
}

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.adventure-view {
  padding: 20px;
}
</style>