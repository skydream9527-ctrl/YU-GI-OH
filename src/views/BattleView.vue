<template>
  <div class="battle-view">
    <BattleUI @finish="handleBattleFinish" />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useBattleStore } from '@/stores/battleStore.js'
import { useDungeonStore } from '@/stores/dungeonStore.js'
import { useGameStore } from '@/stores/gameStore.js'
import { createBattleMonster } from '@/utils/battle.js'
import BattleUI from '@/components/BattleUI.vue'
import monstersData from '@/data/monsters.json'

const router = useRouter()
const route = useRoute()
const battleStore = useBattleStore()
const dungeonStore = useDungeonStore()
const gameStore = useGameStore()

onMounted(() => {
  const roomId = route.params.roomId
  
  if (dungeonStore.isInDungeon && dungeonStore.currentRoom) {
    const room = dungeonStore.currentRoom
    if (room.enemies) {
      const playerMonsters = gameStore.team.map(card => ({
        ...card,
        hp: card.hp || card.maxHp,
        maxHp: card.maxHp || card.hp
      }))
      battleStore.initializeBattle(playerMonsters, room.enemies)
    }
  } else {
    const testEnemy = createBattleMonster(monstersData[0], 5)
    const playerMonsters = gameStore.team.length > 0 
      ? gameStore.team 
      : [createBattleMonster(monstersData[0], 1)]
    battleStore.initializeBattle(playerMonsters, [testEnemy])
  }
})

function handleBattleFinish() {
  if (dungeonStore.isInDungeon) {
    if (battleStore.battleStatus === 'victory') {
      dungeonStore.completeCurrentRoom()
    }
    router.push(`/dungeon/${dungeonStore.currentDungeon?.chapter || 1}`)
  } else {
    router.push('/adventure')
  }
}
</script>

<style scoped>
.battle-view {
  min-height: 100vh;
}
</style>
