import { describe, it, expect, beforeEach } from 'vitest'
import { saveGame, loadGame, clearGame } from '@/utils/storage.js'

describe('Storage Utils', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('should save and load game data', () => {
    const testData = { player: { name: 'Test', level: 1 } }
    saveGame(testData)
    const loaded = loadGame()
    expect(loaded.player.name).toBe('Test')
  })

  it('should return null when no data exists', () => {
    const loaded = loadGame()
    expect(loaded).toBeNull()
  })

  it('should clear game data', () => {
    const testData = { player: { name: 'Test' } }
    saveGame(testData)
    clearGame()
    const loaded = loadGame()
    expect(loaded).toBeNull()
  })
})