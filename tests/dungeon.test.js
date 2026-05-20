import { describe, it, expect } from 'vitest'
import { 
  generateDungeon, 
  getRoomByType, 
  calculateDifficulty,
  completeRoom 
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

describe('getRoomByType', () => {
  it('should find first uncompleted room of given type', () => {
    const dungeon = generateDungeon(1)
    const battleRoom = getRoomByType(dungeon, 'battle')
    expect(battleRoom).toBeDefined()
    expect(battleRoom.type).toBe('battle')
    expect(battleRoom.completed).toBe(false)
  })

  it('should return undefined if no uncompleted rooms of type exist', () => {
    const dungeon = generateDungeon(1)
    dungeon.rooms.forEach(r => {
      if (r.type === 'shop') r.completed = true
    })
    const shopRoom = getRoomByType(dungeon, 'shop')
    expect(shopRoom).toBeUndefined()
  })
})

describe('completeRoom', () => {
  it('should mark room as completed and increment currentRoomIndex', () => {
    const dungeon = generateDungeon(1)
    const firstRoom = dungeon.rooms[0]
    const initialIndex = dungeon.currentRoomIndex
    
    const result = completeRoom(dungeon, firstRoom.id)
    
    expect(result.rooms[0].completed).toBe(true)
    expect(result.currentRoomIndex).toBe(initialIndex + 1)
  })

  it('should not modify dungeon if room id does not exist', () => {
    const dungeon = generateDungeon(1)
    const initialIndex = dungeon.currentRoomIndex
    
    const result = completeRoom(dungeon, 'nonexistent_room')
    
    expect(result.currentRoomIndex).toBe(initialIndex)
  })
})