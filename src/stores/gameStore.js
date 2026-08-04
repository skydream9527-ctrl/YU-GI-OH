import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { saveGame, loadGame } from '@/utils/storage.js'
import monstersData from '@/data/monsters.json'
import { createBattleMonster } from '@/utils/battle.js'

const MAX_TEAM_SIZE = 4
const MAX_LEVEL = 100

export const useGameStore = defineStore('game', () => {
  const player = ref({
    name: '龙之使者',
    level: 1,
    exp: 0,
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
    achievements: [],
    highestEndlessFloor: 0,
    totalBattles: 0,
    totalWins: 0
  })

  const pity = ref({
    normal: { count: 0, guaranteed: 'R' },
    premium: { count: 0, guaranteed: 'SR' },
    limited: { count: 0, guaranteed: 'SSR' }
  })

  const teamPower = computed(() => {
    return team.value.reduce((sum, card) => sum + (card.atk || 0), 0)
  })

  function initializeGame() {
    const saved = loadGame()
    if (saved) {
      player.value = saved.player || player.value
      cards.value = saved.cards || []
      team.value = saved.team || []
      materials.value = saved.materials || {}
      magicCards.value = saved.magicCards || []
      progress.value = saved.progress || progress.value
      pity.value = saved.pity || pity.value
    }
  }

  function unlockAllCardsAndInfiniteResources() {
    player.value.name = '暗黑决斗者·海马'
    player.value.gold = 999999999
    player.value.gems = 999999
    player.value.level = 99

    const all100Cards = monstersData.map((m, idx) => {
      return createBattleMonster(m, 10 + (idx % 10))
    })

    cards.value = all100Cards

    // Set top 4 LR monsters as initial team
    team.value = all100Cards.slice(0, 4)
    saveGameData()
  }

  function saveGameData() {
    saveGame({
      player: player.value,
      cards: cards.value,
      team: team.value,
      materials: materials.value,
      magicCards: magicCards.value,
      progress: progress.value,
      pity: pity.value
    })
  }

  function addCard(card) {
    cards.value.push(card)
    saveGameData()
  }

  function addToTeam(cardId) {
    if (team.value.length < MAX_TEAM_SIZE && !team.value.some(c => c.id === cardId)) {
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

  function addExp(amount) {
    player.value.exp += amount
    while (player.value.exp >= player.value.level * 100 && player.value.level < MAX_LEVEL) {
      player.value.exp -= player.value.level * 100
      player.value.level++
    }
    saveGameData()
  }

  function updatePity(type, rarity) {
    if (!pity.value[type]) return
    pity.value[type].count++
    if (rarity === pity.value[type].guaranteed || 
        rarity === 'SR' || rarity === 'SSR') {
      pity.value[type].count = 0
    }
    saveGameData()
  }

  return {
    player,
    cards,
    team,
    materials,
    magicCards,
    progress,
    pity,
    teamPower,
    initializeGame,
    unlockAllCardsAndInfiniteResources,
    saveGameData,
    addCard,
    addToTeam,
    removeFromTeam,
    addMaterial,
    addGold,
    completeLevel,
    addExp,
    updatePity
  }
})