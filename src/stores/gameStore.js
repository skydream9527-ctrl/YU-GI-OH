import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { saveGame, loadGame } from '@/utils/storage.js'

export const useGameStore = defineStore('game', () => {
  const player = ref({
    name: '龙之使者',
    level: 1,
    gold: 1000,
    gems: 10
  })

  const cards = ref([])
  const team = ref([])
  const materials = ref({})
  const magicCards = ref([])
  const progress = ref({
    currentChapter: 1,
    completedLevels: [],
    achievements: []
  })

  const teamPower = computed(() => {
    return team.value.reduce((sum, card) => sum + card.atk, 0)
  })

  function initializeGame() {
    const saved = loadGame()
    if (saved) {
      player.value = saved.player
      cards.value = saved.cards
      team.value = saved.team
      materials.value = saved.materials
      magicCards.value = saved.magicCards
      progress.value = saved.progress
    }
  }

  function saveGameData() {
    saveGame({
      player: player.value,
      cards: cards.value,
      team: team.value,
      materials: materials.value,
      magicCards: magicCards.value,
      progress: progress.value
    })
  }

  function addCard(card) {
    cards.value.push(card)
    saveGameData()
  }

  function addToTeam(cardId) {
    if (team.value.length < 4 && !team.value.some(c => c.id === cardId)) {
      const card = cards.value.find(c => c.id === cardId)
      if (card) {
        team.value.push(card)
        saveGameData()
      }
    }
  }

  function removeFromTeam(cardId) {
    team.value = team.value.filter(c => c.id !== cardId)
    saveGameData()
  }

  function addMaterial(name, count) {
    materials.value[name] = (materials.value[name] || 0) + count
    saveGameData()
  }

  function addGold(amount) {
    player.value.gold += amount
    saveGameData()
  }

  function completeLevel(levelId) {
    if (!progress.value.completedLevels.includes(levelId)) {
      progress.value.completedLevels.push(levelId)
      saveGameData()
    }
  }

  return {
    player,
    cards,
    team,
    materials,
    magicCards,
    progress,
    teamPower,
    initializeGame,
    saveGameData,
    addCard,
    addToTeam,
    removeFromTeam,
    addMaterial,
    addGold,
    completeLevel
  }
})