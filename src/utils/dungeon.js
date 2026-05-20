import relicsData from '@/data/relics.json'
import eventsData from '@/data/events.json'
import monstersData from '@/data/monsters.json'

const ROOM_TYPES = {
  BATTLE: 'battle',
  ELITE: 'elite',
  EVENT: 'event',
  SHOP: 'shop',
  REST: 'rest',
  BOSS: 'boss'
}

const ROOM_DISTRIBUTION = {
  [ROOM_TYPES.BATTLE]: 0.55,
  [ROOM_TYPES.EVENT]: 0.20,
  [ROOM_TYPES.SHOP]: 0.10,
  [ROOM_TYPES.REST]: 0.15
}

const BASE_ROOM_COUNT = 15
const MAX_ROOM_COUNT = 20
const ROOM_COUNT_DIVISOR = 5
const ELITE_ROOM_POSITIONS = [0.6, 0.8]
const RELIC_SELECT_COUNT = 3
const ENEMY_STAT_SCALE_PER_LEVEL = 0.05
const BOSS_ATK_MULTIPLIER = 1.5
const BOSS_HP_MULTIPLIER = 2
const BOSS_LEVEL_MULTIPLIER = 5
const ELITE_LEVEL_BONUS = 5
const ENEMY_LEVEL_VARIANCE = 3
const CHAPTER_LEVEL_MULTIPLIER = 3
const DIFFICULTY_DIVISOR = 2
const MAX_DIFFICULTY = 10
const MONSTER_RARITY_CHAPTER_THRESHOLDS = { early: 3, mid: 7 }
const BASE_GOLD_REWARD = 50
const GOLD_PER_CHAPTER = 20
const ELITE_GOLD_BONUS = 100
const BASE_EXP_REWARD = 30
const EXP_PER_CHAPTER = 10
const ELITE_EXP_BONUS = 50
const BOSS_BASE_GOLD = 200
const BOSS_GOLD_PER_CHAPTER = 50
const BOSS_BASE_EXP = 100
const BOSS_EXP_PER_CHAPTER = 30
const BOSS_STONE_BASE_AMOUNT = 1
const BOSS_STONE_CHAPTER_DIVISOR = 5
const SHOP_HEAL_COST_BASE = 100
const SHOP_HEAL_COST_PER_CHAPTER = 20
const SHOP_HEAL_PERCENT = 0.3
const SHOP_RELIC_COST_BASE = 300
const SHOP_RELIC_COST_PER_CHAPTER = 50
const SHOP_MATERIAL_COST_BASE = 200
const SHOP_MATERIAL_COST_PER_CHAPTER = 30
const MAX_ENEMIES_PER_BATTLE = 2
const MIN_ENEMIES_PER_BATTLE = 1

export function generateDungeon(chapter) {
  const roomCount = calculateRoomCount(chapter)
  const difficulty = calculateDifficulty(chapter)
  const rooms = []
  
  // Generate rooms
  for (let i = 0; i < roomCount; i++) {
    const isLastRoom = i === roomCount - 1
    const isEliteRoom = ELITE_ROOM_POSITIONS.some(pos => i === Math.floor(roomCount * pos))
    
    let roomType
    if (isLastRoom) {
      roomType = ROOM_TYPES.BOSS
    } else if (isEliteRoom) {
      roomType = ROOM_TYPES.ELITE
    } else {
      roomType = selectRoomType()
    }
    
    const room = createRoom(roomType, chapter, difficulty, i)
    rooms.push(room)
  }
  
  // Generate paths (simplified - linear for now)
  const paths = generatePaths(rooms)
  
  return {
    chapter,
    difficulty,
    rooms,
    paths,
    relics: selectRelics(RELIC_SELECT_COUNT),
    currentRoomIndex: 0
  }
}

function calculateRoomCount(chapter) {
  const extraRooms = Math.floor(chapter / ROOM_COUNT_DIVISOR)
  return Math.min(MAX_ROOM_COUNT, BASE_ROOM_COUNT + extraRooms)
}

export function calculateDifficulty(chapter) {
  return Math.min(MAX_DIFFICULTY, Math.floor(chapter / DIFFICULTY_DIVISOR) + 1)
}

function selectRoomType() {
  const random = Math.random()
  let cumulative = 0
  
  for (const [type, probability] of Object.entries(ROOM_DISTRIBUTION)) {
    cumulative += probability
    if (random <= cumulative) {
      return type
    }
  }
  
  return ROOM_TYPES.BATTLE
}

function createRoom(type, chapter, difficulty, index) {
  const baseRoom = {
    id: `room_${index}`,
    type,
    index,
    completed: false
  }
  
  switch (type) {
    case ROOM_TYPES.BATTLE:
      return {
        ...baseRoom,
        enemies: generateEnemies(chapter, difficulty, false),
        rewards: generateRewards(chapter, false)
      }
    case ROOM_TYPES.ELITE:
      return {
        ...baseRoom,
        enemies: generateEnemies(chapter, difficulty, true),
        rewards: generateRewards(chapter, true)
      }
    case ROOM_TYPES.EVENT:
      return {
        ...baseRoom,
        event: selectRandomEvent()
      }
    case ROOM_TYPES.SHOP:
      return {
        ...baseRoom,
        items: generateShopItems(chapter)
      }
    case ROOM_TYPES.REST:
      return {
        ...baseRoom,
        options: ['heal', 'upgrade']
      }
    case ROOM_TYPES.BOSS:
      return {
        ...baseRoom,
        enemies: generateBossEnemy(chapter),
        rewards: generateBossRewards(chapter)
      }
    default:
      return baseRoom
  }
}

function generateEnemies(chapter, difficulty, isElite) {
  if (monstersData.length === 0) return []
  const count = isElite ? 1 : Math.floor(Math.random() * MAX_ENEMIES_PER_BATTLE) + MIN_ENEMIES_PER_BATTLE
  const enemies = []
  
  for (let i = 0; i < count; i++) {
    const monster = selectRandomMonster(chapter)
    if (!monster) continue
    const level = calculateEnemyLevel(chapter, difficulty, isElite)
    const statMultiplier = 1 + (level - 1) * ENEMY_STAT_SCALE_PER_LEVEL
    enemies.push({
      ...monster,
      level,
      atk: Math.floor(monster.baseAtk * statMultiplier),
      def: Math.floor(monster.baseDef * statMultiplier),
      hp: Math.floor(monster.baseHp * statMultiplier),
      maxHp: Math.floor(monster.baseHp * statMultiplier)
    })
  }
  
  return enemies
}

function generateBossEnemy(chapter) {
  if (monstersData.length === 0) return []
  let bossMonsters = monstersData.filter(m => m.rarity === 'SR' || m.rarity === 'SSR')
  if (bossMonsters.length === 0) {
    bossMonsters = monstersData
  }
  const boss = bossMonsters[Math.floor(Math.random() * bossMonsters.length)]
  const level = chapter * BOSS_LEVEL_MULTIPLIER
  const statMultiplier = 1 + (level - 1) * ENEMY_STAT_SCALE_PER_LEVEL
  
  return [{
    ...boss,
    level,
    atk: Math.floor(boss.baseAtk * statMultiplier * BOSS_ATK_MULTIPLIER),
    def: Math.floor(boss.baseDef * statMultiplier * BOSS_ATK_MULTIPLIER),
    hp: Math.floor(boss.baseHp * statMultiplier * BOSS_HP_MULTIPLIER),
    maxHp: Math.floor(boss.baseHp * statMultiplier * BOSS_HP_MULTIPLIER),
    isBoss: true
  }]
}

function selectRandomMonster(chapter) {
  if (monstersData.length === 0) return null
  const availableMonsters = monstersData.filter(m => {
    if (chapter <= MONSTER_RARITY_CHAPTER_THRESHOLDS.early) return m.rarity === 'N' || m.rarity === 'R'
    if (chapter <= MONSTER_RARITY_CHAPTER_THRESHOLDS.mid) return m.rarity === 'R' || m.rarity === 'SR'
    return true
  })
  if (availableMonsters.length === 0) return monstersData[0]
  return availableMonsters[Math.floor(Math.random() * availableMonsters.length)]
}

function calculateEnemyLevel(chapter, difficulty, isElite) {
  const baseLevel = chapter * CHAPTER_LEVEL_MULTIPLIER
  const eliteBonus = isElite ? ELITE_LEVEL_BONUS : 0
  return baseLevel + eliteBonus + Math.floor(Math.random() * ENEMY_LEVEL_VARIANCE)
}

function generateRewards(chapter, isElite) {
  const rewards = {
    gold: BASE_GOLD_REWARD + chapter * GOLD_PER_CHAPTER + (isElite ? ELITE_GOLD_BONUS : 0),
    exp: BASE_EXP_REWARD + chapter * EXP_PER_CHAPTER + (isElite ? ELITE_EXP_BONUS : 0)
  }
  
  if (isElite) {
    rewards.materials = [
      { name: 'summonStoneFragment', amount: 1 }
    ]
  }
  
  return rewards
}

function generateBossRewards(chapter) {
  return {
    gold: BOSS_BASE_GOLD + chapter * BOSS_GOLD_PER_CHAPTER,
    exp: BOSS_BASE_EXP + chapter * BOSS_EXP_PER_CHAPTER,
    materials: [
      { name: 'summonStone', amount: BOSS_STONE_BASE_AMOUNT + Math.floor(chapter / BOSS_STONE_CHAPTER_DIVISOR) }
    ]
  }
}

function selectRandomEvent() {
  if (eventsData.length === 0) return null
  return eventsData[Math.floor(Math.random() * eventsData.length)]
}

function generateShopItems(chapter) {
  return [
    { type: 'heal', name: '治疗药水', cost: SHOP_HEAL_COST_BASE + chapter * SHOP_HEAL_COST_PER_CHAPTER, effect: { healPercent: SHOP_HEAL_PERCENT } },
    { type: 'relic', name: '随机遗物', cost: SHOP_RELIC_COST_BASE + chapter * SHOP_RELIC_COST_PER_CHAPTER, effect: { randomRelic: true } },
    { type: 'material', name: '召唤石碎片', cost: SHOP_MATERIAL_COST_BASE + chapter * SHOP_MATERIAL_COST_PER_CHAPTER, effect: { material: 'summonStoneFragment', amount: 1 } }
  ]
}

function selectRelics(count) {
  if (relicsData.length === 0) return []
  const shuffled = [...relicsData]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled.slice(0, count)
}

function generatePaths(rooms) {
  const paths = []
  for (let i = 0; i < rooms.length - 1; i++) {
    paths.push({ from: rooms[i].id, to: rooms[i + 1].id })
  }
  return paths
}

export function getRoomByType(dungeon, type) {
  return dungeon.rooms.find(r => r.type === type && !r.completed)
}

export function completeRoom(dungeon, roomId) {
  const room = dungeon.rooms.find(r => r.id === roomId)
  if (room) {
    room.completed = true
    dungeon.currentRoomIndex++
  }
  return dungeon
}