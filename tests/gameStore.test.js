import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useGameStore } from '@/stores/gameStore.js'

// Mock the storage module
vi.mock('@/utils/storage.js', () => ({
  saveGame: vi.fn(),
  loadGame: vi.fn(() => null)
}))

import { saveGame, loadGame } from '@/utils/storage.js'

describe('GameStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  describe('initializeGame', () => {
    it('should load saved data when available', () => {
      const savedData = {
        player: { name: 'SavedPlayer', level: 5, gold: 500, gems: 50 },
        cards: [{ id: 'card1', atk: 100 }],
        team: [{ id: 'card1', atk: 100 }],
        materials: { wood: 10 },
        magicCards: [],
        progress: { currentChapter: 2, completedLevels: ['1-1'], achievements: [] }
      }
      loadGame.mockReturnValue(savedData)

      const store = useGameStore()
      store.initializeGame()

      expect(store.player.name).toBe('SavedPlayer')
      expect(store.player.level).toBe(5)
      expect(store.cards).toHaveLength(1)
      expect(store.team).toHaveLength(1)
      expect(store.materials.wood).toBe(10)
      expect(store.progress.currentChapter).toBe(2)
    })

    it('should use default values when no saved data', () => {
      loadGame.mockReturnValue(null)

      const store = useGameStore()
      store.initializeGame()

      expect(store.player.name).toBe('龙之使者')
      expect(store.player.level).toBe(1)
      expect(store.player.gold).toBe(1000)
      expect(store.cards).toHaveLength(0)
      expect(store.team).toHaveLength(0)
    })
  })

  describe('addCard', () => {
    it('should add card to collection', () => {
      const store = useGameStore()
      const card = { id: 'card1', name: 'Dragon', atk: 100 }

      store.addCard(card)

      expect(store.cards).toHaveLength(1)
      expect(store.cards[0]).toEqual(card)
      expect(saveGame).toHaveBeenCalled()
    })

    it('should add multiple cards to collection', () => {
      const store = useGameStore()
      const card1 = { id: 'card1', name: 'Dragon', atk: 100 }
      const card2 = { id: 'card2', name: 'Phoenix', atk: 150 }

      store.addCard(card1)
      store.addCard(card2)

      expect(store.cards).toHaveLength(2)
    })
  })

  describe('addToTeam', () => {
    it('should add card to team', () => {
      const store = useGameStore()
      const card = { id: 'card1', name: 'Dragon', atk: 100 }
      store.addCard(card)

      store.addToTeam('card1')

      expect(store.team).toHaveLength(1)
      expect(store.team[0].id).toBe('card1')
      expect(saveGame).toHaveBeenCalled()
    })

    it('should respect 4 card limit', () => {
      const store = useGameStore()
      // Add 5 cards to collection
      for (let i = 1; i <= 5; i++) {
        store.addCard({ id: `card${i}`, name: `Monster${i}`, atk: 100 })
      }

      // Try to add all 5 to team
      for (let i = 1; i <= 5; i++) {
        store.addToTeam(`card${i}`)
      }

      expect(store.team).toHaveLength(4)
    })

    it('should not add duplicate cards to team', () => {
      const store = useGameStore()
      const card = { id: 'card1', name: 'Dragon', atk: 100 }
      store.addCard(card)

      store.addToTeam('card1')
      store.addToTeam('card1') // Try to add same card again

      expect(store.team).toHaveLength(1)
    })

    it('should not add card that does not exist in collection', () => {
      const store = useGameStore()

      store.addToTeam('nonexistent')

      expect(store.team).toHaveLength(0)
    })
  })

  describe('removeFromTeam', () => {
    it('should remove card from team', () => {
      const store = useGameStore()
      const card = { id: 'card1', name: 'Dragon', atk: 100 }
      store.addCard(card)
      store.addToTeam('card1')

      store.removeFromTeam('card1')

      expect(store.team).toHaveLength(0)
      expect(saveGame).toHaveBeenCalled()
    })

    it('should only remove specified card', () => {
      const store = useGameStore()
      store.addCard({ id: 'card1', name: 'Dragon', atk: 100 })
      store.addCard({ id: 'card2', name: 'Phoenix', atk: 150 })
      store.addToTeam('card1')
      store.addToTeam('card2')

      store.removeFromTeam('card1')

      expect(store.team).toHaveLength(1)
      expect(store.team[0].id).toBe('card2')
    })
  })

  describe('addMaterial', () => {
    it('should add new material', () => {
      const store = useGameStore()

      store.addMaterial('wood', 5)

      expect(store.materials.wood).toBe(5)
      expect(saveGame).toHaveBeenCalled()
    })

    it('should increment existing material count', () => {
      const store = useGameStore()
      store.addMaterial('wood', 5)

      store.addMaterial('wood', 3)

      expect(store.materials.wood).toBe(8)
    })

    it('should handle different materials separately', () => {
      const store = useGameStore()
      store.addMaterial('wood', 5)
      store.addMaterial('stone', 10)

      expect(store.materials.wood).toBe(5)
      expect(store.materials.stone).toBe(10)
    })
  })

  describe('addGold', () => {
    it('should add gold to player', () => {
      const store = useGameStore()
      const initialGold = store.player.gold

      store.addGold(500)

      expect(store.player.gold).toBe(initialGold + 500)
      expect(saveGame).toHaveBeenCalled()
    })

    it('should handle zero gold addition', () => {
      const store = useGameStore()
      const initialGold = store.player.gold

      store.addGold(0)

      expect(store.player.gold).toBe(initialGold)
    })

    it('should handle negative gold addition (penalty)', () => {
      const store = useGameStore()
      const initialGold = store.player.gold

      store.addGold(-100)

      expect(store.player.gold).toBe(initialGold - 100)
    })
  })

  describe('completeLevel', () => {
    it('should add level to completed levels', () => {
      const store = useGameStore()

      store.completeLevel('1-1')

      expect(store.progress.completedLevels).toContain('1-1')
      expect(saveGame).toHaveBeenCalled()
    })

    it('should not add duplicate level', () => {
      const store = useGameStore()

      store.completeLevel('1-1')
      store.completeLevel('1-1')

      expect(store.progress.completedLevels).toHaveLength(1)
    })

    it('should add multiple different levels', () => {
      const store = useGameStore()

      store.completeLevel('1-1')
      store.completeLevel('1-2')
      store.completeLevel('2-1')

      expect(store.progress.completedLevels).toHaveLength(3)
      expect(store.progress.completedLevels).toContain('1-1')
      expect(store.progress.completedLevels).toContain('1-2')
      expect(store.progress.completedLevels).toContain('2-1')
    })
  })

  describe('teamPower', () => {
    it('should calculate total team power', () => {
      const store = useGameStore()
      store.addCard({ id: 'card1', name: 'Dragon', atk: 100 })
      store.addCard({ id: 'card2', name: 'Phoenix', atk: 150 })
      store.addToTeam('card1')
      store.addToTeam('card2')

      expect(store.teamPower).toBe(250)
    })

    it('should return 0 for empty team', () => {
      const store = useGameStore()

      expect(store.teamPower).toBe(0)
    })
  })
})