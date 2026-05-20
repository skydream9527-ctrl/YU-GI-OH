import { describe, it, expect } from 'vitest'
import { 
  generateDungeon, 
  getRoomByType, 
  calculateDifficulty 
} from '../src/utils/dungeon.js'

describe('Dungeon Generation', () => {
  it('should generate dungeon with correct room count', () => {
    const dungeon = generateDungeon(1)
    expect(dungeon.rooms.length).toBeGreaterThanOrEqual(15)
    expect(dungeon.rooms.length).toBeLessThanOrEqual(20)
  })

  it('should have boss room at the end', () => {
    const dungeon = generateDungeon(1)
    const lastRoom = dungeon.rooms[dungeon.rooms.length - 1]
    expect(lastRoom.type).toBe('boss')
  })

  it('should have correct room type distribution', () => {
    const dungeon = generateDungeon(1)
    const battleRooms = dungeon.rooms.filter(r => r.type === 'battle')
    const eventRooms = dungeon.rooms.filter(r => r.type === 'event')
    const shopRooms = dungeon.rooms.filter(r => r.type === 'shop')
    const restRooms = dungeon.rooms.filter(r => r.type === 'rest')
    
    // Battle rooms should be ~60%
    expect(battleRooms.length / dungeon.rooms.length).toBeGreaterThan(0.4)
    expect(battleRooms.length / dungeon.rooms.length).toBeLessThan(0.8)
  })

  it('should scale difficulty with chapter', () => {
    const easyDungeon = generateDungeon(1)
    const hardDungeon = generateDungeon(10)
    
    expect(hardDungeon.difficulty).toBeGreaterThan(easyDungeon.difficulty)
  })
})