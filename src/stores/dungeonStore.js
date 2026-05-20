import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { generateDungeon, completeRoom } from '@/utils/dungeon.js'

export const useDungeonStore = defineStore('dungeon', () => {
  const currentDungeon = ref(null)
  const relics = ref([])
  const blessings = ref([])
  const tempCards = ref([])
  const currentFloor = ref(1)
  const isInDungeon = ref(false)

  const currentRoom = computed(() => {
    if (!currentDungeon.value) return null
    return currentDungeon.value.rooms[currentDungeon.value.currentRoomIndex]
  })

  const progress = computed(() => {
    if (!currentDungeon.value) return 0
    return currentDungeon.value.currentRoomIndex / currentDungeon.value.rooms.length
  })

  function startDungeon(chapter) {
    currentDungeon.value = generateDungeon(chapter)
    relics.value = []
    blessings.value = []
    tempCards.value = []
    currentFloor.value = 1
    isInDungeon.value = true
  }

  function enterRoom(roomId) {
    if (!currentDungeon.value) return null
    const room = currentDungeon.value.rooms.find(r => r.id === roomId)
    return room
  }

  function completeCurrentRoom() {
    if (!currentDungeon.value) return
    const room = currentRoom.value
    if (room) {
      completeRoom(currentDungeon.value, room.id)
    }
  }

  function addRelic(relic) {
    relics.value.push(relic)
  }

  function removeRelic(relicId) {
    relics.value = relics.value.filter(r => r.id !== relicId)
  }

  function addBlessing(blessing) {
    const existing = blessings.value.find(b => b.type === blessing.type)
    if (existing) {
      existing.value += blessing.value
    } else {
      blessings.value.push(blessing)
    }
  }

  function addTempCard(card) {
    tempCards.value.push(card)
  }

  function endDungeon() {
    const dungeon = currentDungeon.value
    currentDungeon.value = null
    relics.value = []
    blessings.value = []
    tempCards.value = []
    isInDungeon.value = false
    return dungeon
  }

  function nextFloor() {
    currentFloor.value++
  }

  return {
    currentDungeon,
    relics,
    blessings,
    tempCards,
    currentFloor,
    isInDungeon,
    currentRoom,
    progress,
    startDungeon,
    enterRoom,
    completeCurrentRoom,
    addRelic,
    removeRelic,
    addBlessing,
    addTempCard,
    endDungeon,
    nextFloor
  }
})
