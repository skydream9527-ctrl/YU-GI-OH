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

export function generateDungeon(chapter) {
  const roomCount = calculateRoomCount(chapter)
  const difficulty = calculateDifficulty(chapter)
  const rooms = []
  
  // Generate rooms
  for (let i = 0; i < roomCount; i++) {
    const isLastRoom = i === roomCount - 1
    const isEliteRoom = i === Math.floor(roomCount * 0.6) || i === Math.floor(roomCount * 0.8)
    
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
    relics: selectRelics(3),
    currentRoomIndex: 0
  }
}

function calculateRoomCount(chapter) {
  const baseCount = 15
  const extraRooms = Math.floor(chapter / 5)
  return Math.min(20, baseCount + extraRooms)
}

export function calculateDifficulty(chapter) {
  return Math.min(10, Math.floor(chapter / 2) + 1)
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
  const count = isElite ? 1 : Math.floor(Math.random() * 2) + 1
  const enemies = []
  
  for (let i = 0; i < count; i++) {
    const monster = selectRandomMonster(chapter)
    const level = calculateEnemyLevel(chapter, difficulty, isElite)
    enemies.push({
      ...monster,
      level,
      atk: Math.floor(monster.baseAtk * (1 + (level - 1) * 0.05)),
      def: Math.floor(monster.baseDef * (1 + (level - 1) * 0.05)),
      hp: Math.floor(monster.baseHp * (1 + (level - 1) * 0.05)),
      maxHp: Math.floor(monster.baseHp * (1 + (level - 1) * 0.05))
    })
  }
  
  return enemies
}

function generateBossEnemy(chapter) {
  let bossMonsters = monstersData.filter(m => m.rarity === 'SR' || m.rarity === 'SSR')
  if (bossMonsters.length === 0) {
    bossMonsters = monstersData
  }
  const boss = bossMonsters[Math.floor(Math.random() * bossMonsters.length)]
  const level = chapter * 5
  
  return [{
    ...boss,
    level,
    atk: Math.floor(boss.baseAtk * (1 + (level - 1) * 0.05) * 1.5),
    def: Math.floor(boss.baseDef * (1 + (level - 1) * 0.05) * 1.5),
    hp: Math.floor(boss.baseHp * (1 + (level - 1) * 0.05) * 2),
    maxHp: Math.floor(boss.baseHp * (1 + (level - 1) * 0.05) * 2),
    isBoss: true
  }]
}

function selectRandomMonster(chapter) {
  const availableMonsters = monstersData.filter(m => {
    if (chapter <= 3) return m.rarity === 'N' || m.rarity === 'R'
    if (chapter <= 7) return m.rarity === 'R' || m.rarity === 'SR'
    return true
  })
  return availableMonsters[Math.floor(Math.random() * availableMonsters.length)]
}

function calculateEnemyLevel(chapter, difficulty, isElite) {
  const baseLevel = chapter * 3
  const eliteBonus = isElite ? 5 : 0
  return baseLevel + eliteBonus + Math.floor(Math.random() * 3)
}

function generateRewards(chapter, isElite) {
  const rewards = {
    gold: 50 + chapter * 20 + (isElite ? 100 : 0),
    exp: 30 + chapter * 10 + (isElite ? 50 : 0)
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
    gold: 200 + chapter * 50,
    exp: 100 + chapter * 30,
    materials: [
      { name: 'summonStone', amount: 1 + Math.floor(chapter / 5) }
    ]
  }
}

function selectRandomEvent() {
  return eventsData[Math.floor(Math.random() * eventsData.length)]
}

function generateShopItems(chapter) {
  return [
    { type: 'heal', name: '治疗药水', cost: 100 + chapter * 20, effect: { healPercent: 0.3 } },
    { type: 'relic', name: '随机遗物', cost: 300 + chapter * 50, effect: { randomRelic: true } },
    { type: 'material', name: '召唤石碎片', cost: 200 + chapter * 30, effect: { material: 'summonStoneFragment', amount: 1 } }
  ]
}

function selectRelics(count) {
  const shuffled = [...relicsData].sort(() => Math.random() - 0.5)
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