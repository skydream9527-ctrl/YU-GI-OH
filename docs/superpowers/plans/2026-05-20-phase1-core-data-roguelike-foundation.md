# Phase 1: 核心数据与Roguelike基础 实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 扩展游戏存储系统以支持Roguelike特性，创建地牢生成系统基础

**Architecture:** 基于现有Vue 3 + Pinia架构，扩展gameStore以支持地牢状态、遗物、祝福等Roguelike元素，创建dungeon.js工具函数实现地牢生成算法

**Tech Stack:** Vue 3, Pinia, Vite, localStorage

---

## 文件结构

### 新建文件
- `src/utils/dungeon.js` - 地牢生成算法
- `src/data/relics.json` - 遗物数据
- `src/data/events.json` - 事件数据
- `src/stores/dungeonStore.js` - 地牢状态管理
- `tests/dungeon.test.js` - 地牢生成测试

### 修改文件
- `src/stores/gameStore.js` - 扩展支持Roguelike数据
- `src/utils/storage.js` - 扩展存储结构

---

## Task 1: 扩展游戏存储结构

**Files:**
- Modify: `src/stores/gameStore.js`
- Modify: `src/utils/storage.js`

- [ ] **Step 1: 扩展player数据结构**

在 `src/stores/gameStore.js` 中修改player初始化：

```javascript
const player = ref({
  name: '龙之使者',
  level: 1,
  exp: 0,
  gold: 1000,
  gems: 10
})
```

- [ ] **Step 2: 添加pity（保底）数据**

在 `src/stores/gameStore.js` 中添加pity状态：

```javascript
const pity = ref({
  normal: { count: 0, guaranteed: 'R' },
  premium: { count: 0, guaranteed: 'SR' },
  limited: { count: 0, guaranteed: 'SSR' }
})
```

- [ ] **Step 3: 扩展progress数据**

在 `src/stores/gameStore.js` 中修改progress初始化：

```javascript
const progress = ref({
  currentChapter: 1,
  completedLevels: [],
  achievements: [],
  highestEndlessFloor: 0,
  totalBattles: 0,
  totalWins: 0
})
```

- [ ] **Step 4: 更新saveGameData函数**

在 `src/stores/gameStore.js` 中修改saveGameData函数：

```javascript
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
```

- [ ] **Step 5: 更新initializeGame函数**

在 `src/stores/gameStore.js` 中修改initializeGame函数：

```javascript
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
```

- [ ] **Step 6: 添加addExp函数**

在 `src/stores/gameStore.js` 中添加：

```javascript
function addExp(amount) {
  player.value.exp += amount
  const expNeeded = player.value.level * 100
  while (player.value.exp >= expNeeded && player.value.level < 100) {
    player.value.exp -= expNeeded
    player.value.level++
  }
  saveGameData()
}
```

- [ ] **Step 7: 添加updatePity函数**

在 `src/stores/gameStore.js` 中添加：

```javascript
function updatePity(type, rarity) {
  pity.value[type].count++
  if (rarity === pity.value[type].guaranteed || 
      rarity === 'SR' || rarity === 'SSR') {
    pity.value[type].count = 0
  }
  saveGameData()
}
```

- [ ] **Step 8: 更新return语句**

在 `src/stores/gameStore.js` 的return语句中添加新函数：

```javascript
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
```

- [ ] **Step 9: 运行测试验证**

Run: `npm test`
Expected: 所有现有测试通过

- [ ] **Step 10: 提交代码**

```bash
git add src/stores/gameStore.js
git commit -m "feat: extend game store for roguelike features"
```

---

## Task 2: 创建遗物数据

**Files:**
- Create: `src/data/relics.json`

- [ ] **Step 1: 创建遗物数据文件**

创建 `src/data/relics.json`：

```json
[
  {
    "id": "energy_crystal",
    "name": "能量水晶",
    "description": "战斗开始时获得1点能量",
    "rarity": "common",
    "effect": {
      "type": "battle_start",
      "energy": 1
    }
  },
  {
    "id": "healing_potion",
    "name": "治疗药水",
    "description": "每回合恢复5% HP",
    "rarity": "common",
    "effect": {
      "type": "turn_start",
      "healPercent": 0.05
    }
  },
  {
    "id": "gold_magnet",
    "name": "金币磁铁",
    "description": "击败怪兽获得额外50%金币",
    "rarity": "common",
    "effect": {
      "type": "battle_end",
      "goldBonus": 0.5
    }
  },
  {
    "id": "attribute_amplifier",
    "name": "属性增幅器",
    "description": "属性克制伤害额外+20%",
    "rarity": "rare",
    "effect": {
      "type": "attribute_bonus",
      "bonus": 0.2
    }
  },
  {
    "id": "energy_capacitor",
    "name": "能量电容器",
    "description": "能量上限+2",
    "rarity": "rare",
    "effect": {
      "type": "energy_cap",
      "bonus": 2
    }
  },
  {
    "id": "revival_charm",
    "name": "复活护符",
    "description": "怪兽死亡时30%概率复活（每局1次）",
    "rarity": "epic",
    "effect": {
      "type": "revival",
      "chance": 0.3,
      "usesPerRun": 1
    }
  },
  {
    "id": "critical_lens",
    "name": "暴击透镜",
    "description": "暴击率+15%",
    "rarity": "rare",
    "effect": {
      "type": "critical",
      "bonus": 0.15
    }
  },
  {
    "id": "defense_shield",
    "name": "防御护盾",
    "description": "受到伤害减少10%",
    "rarity": "common",
    "effect": {
      "type": "damage_reduction",
      "reduction": 0.1
    }
  },
  {
    "id": "exp_book",
    "name": "经验书",
    "description": "战斗获得经验+30%",
    "rarity": "common",
    "effect": {
      "type": "exp_bonus",
      "bonus": 0.3
    }
  },
  {
    "id": "summon_stone_fragment",
    "name": "召唤石碎片",
    "description": "探索结束时获得1个召唤石碎片",
    "rarity": "rare",
    "effect": {
      "type": "run_end",
      "material": "summonStoneFragment",
      "amount": 1
    }
  }
]
```

- [ ] **Step 2: 提交代码**

```bash
git add src/data/relics.json
git commit -m "feat: add relics data for roguelike system"
```

---

## Task 3: 创建事件数据

**Files:**
- Create: `src/data/events.json`

- [ ] **Step 1: 创建事件数据文件**

创建 `src/data/events.json`：

```json
[
  {
    "id": "mysterious_merchant",
    "name": "神秘商人",
    "description": "你遇到了一个神秘的商人，他愿意用金币交换你的素材。",
    "choices": [
      {
        "id": "trade",
        "text": "用100金币交换1个召唤石碎片",
        "cost": { "gold": 100 },
        "reward": { "material": "summonStoneFragment", "amount": 1 }
      },
      {
        "id": "refuse",
        "text": "拒绝交易",
        "cost": null,
        "reward": null
      }
    ]
  },
  {
    "id": "treasure_chest",
    "name": "宝箱",
    "description": "你发现了一个闪闪发光的宝箱。",
    "choices": [
      {
        "id": "open",
        "text": "打开宝箱",
        "cost": null,
        "reward": { "gold": 500, "chance": { "material": "summonStone", "chance": 0.3, "amount": 1 } }
      },
      {
        "id": "leave",
        "text": "离开",
        "cost": null,
        "reward": null
      }
    ]
  },
  {
    "id": "healing_spring",
    "name": "治愈之泉",
    "description": "你发现了一处清澈的泉水，散发着治愈的能量。",
    "choices": [
      {
        "id": "drink",
        "text": "饮用泉水（恢复30% HP）",
        "cost": null,
        "reward": { "healPercent": 0.3 }
      },
      {
        "id": "bottle",
        "text": "装瓶带走（获得1个治疗药水）",
        "cost": null,
        "reward": { "relic": "healing_potion" }
      }
    ]
  },
  {
    "id": "dark_altar",
    "name": "黑暗祭坛",
    "description": "你发现了一个散发着黑暗能量的祭坛。",
    "choices": [
      {
        "id": "pray",
        "text": "祈祷（随机获得1个遗物，但损失20% HP）",
        "cost": { "healPercent": -0.2 },
        "reward": { "randomRelic": true }
      },
      {
        "id": "destroy",
        "text": "摧毁祭坛（获得500金币）",
        "cost": null,
        "reward": { "gold": 500 }
      }
    ]
  },
  {
    "id": "lost_adventurer",
    "name": "迷路的冒险者",
    "description": "你遇到了一个迷路的冒险者，他愿意用素材交换你的帮助。",
    "choices": [
      {
        "id": "help",
        "text": "帮助他（获得随机素材x3）",
        "cost": null,
        "reward": { "randomMaterial": 3 }
      },
      {
        "id": "ignore",
        "text": "无视他",
        "cost": null,
        "reward": null
      }
    ]
  }
]
```

- [ ] **Step 2: 提交代码**

```bash
git add src/data/events.json
git commit -m "feat: add events data for roguelike system"
```

---

## Task 4: 创建地牢生成工具函数

**Files:**
- Create: `src/utils/dungeon.js`
- Create: `tests/dungeon.test.js`

- [ ] **Step 1: 创建测试文件**

创建 `tests/dungeon.test.js`：

```javascript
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
```

- [ ] **Step 2: 运行测试验证失败**

Run: `npm test tests/dungeon.test.js`
Expected: FAIL with "Cannot find module"

- [ ] **Step 3: 创建地牢生成工具函数**

创建 `src/utils/dungeon.js`：

```javascript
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
  const bossMonsters = monstersData.filter(m => m.rarity === 'SR' || m.rarity === 'SSR')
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
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npm test tests/dungeon.test.js`
Expected: PASS

- [ ] **Step 5: 提交代码**

```bash
git add src/utils/dungeon.js tests/dungeon.test.js
git commit -m "feat: add dungeon generation utility functions"
```

---

## Task 5: 创建地牢状态管理

**Files:**
- Create: `src/stores/dungeonStore.js`

- [ ] **Step 1: 创建地牢Store**

创建 `src/stores/dungeonStore.js`：

```javascript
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
```

- [ ] **Step 2: 提交代码**

```bash
git add src/stores/dungeonStore.js
git commit -m "feat: add dungeon store for roguelike state management"
```

---

## Task 6: 更新路由配置

**Files:**
- Modify: `src/router/index.js`

- [ ] **Step 1: 添加地牢和战斗路由**

修改 `src/router/index.js`：

```javascript
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import AdventureView from '@/views/AdventureView.vue'
import CardsView from '@/views/CardsView.vue'
import SummonView from '@/views/SummonView.vue'
import SettingsView from '@/views/SettingsView.vue'
import DungeonView from '@/views/DungeonView.vue'
import BattleView from '@/views/BattleView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/adventure', component: AdventureView },
  { path: '/cards', component: CardsView },
  { path: '/summon', component: SummonView },
  { path: '/settings', component: SettingsView },
  { path: '/dungeon/:chapter', component: DungeonView, props: true },
  { path: '/battle/:roomId', component: BattleView, props: true }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
```

- [ ] **Step 2: 提交代码**

```bash
git add src/router/index.js
git commit -m "feat: add dungeon and battle routes"
```

---

## Task 7: 创建地牢视图页面

**Files:**
- Create: `src/views/DungeonView.vue`

- [ ] **Step 1: 创建地牢视图**

创建 `src/views/DungeonView.vue`：

```vue
<template>
  <div class="dungeon-view">
    <header class="dungeon-header">
      <h1>第{{ chapter }}章 地牢</h1>
      <div class="floor-info">
        层数: {{ dungeonStore.currentFloor }}
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
      </div>
    </header>

    <div v-if="currentRoom" class="room-container">
      <div class="room-info">
        <h2>{{ roomTitle }}</h2>
        <p>{{ roomDescription }}</p>
      </div>

      <div class="room-actions">
        <button 
          v-if="currentRoom.type === 'battle' || currentRoom.type === 'elite' || currentRoom.type === 'boss'"
          class="action-btn battle"
          @click="enterBattle"
        >
          进入战斗
        </button>
        
        <button 
          v-if="currentRoom.type === 'rest'"
          class="action-btn heal"
          @click="healTeam"
        >
          恢复HP (30%)
        </button>
        
        <button 
          v-if="currentRoom.type === 'shop'"
          class="action-btn shop"
          @click="openShop"
        >
          打开商店
        </button>
        
        <button 
          v-if="currentRoom.type === 'event'"
          class="action-btn event"
          @click="triggerEvent"
        >
          触发事件
        </button>
      </div>

      <div v-if="rewards" class="rewards-panel">
        <h3>获得奖励</h3>
        <div class="reward-list">
          <div v-if="rewards.gold" class="reward-item">
            金币: +{{ rewards.gold }}
          </div>
          <div v-if="rewards.exp" class="reward-item">
            经验: +{{ rewards.exp }}
          </div>
        </div>
        <button class="action-btn" @click="collectRewards">确认</button>
      </div>
    </div>

    <div v-else class="dungeon-complete">
      <h2>地牢探索完成！</h2>
      <button class="action-btn" @click="returnToTown">返回城镇</button>
    </div>

    <div class="relics-panel">
      <h3>遗物</h3>
      <div class="relic-list">
        <div v-for="relic in dungeonStore.relics" :key="relic.id" class="relic-item">
          {{ relic.name }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useDungeonStore } from '@/stores/dungeonStore.js'
import { useGameStore } from '@/stores/gameStore.js'

const props = defineProps({
  chapter: {
    type: String,
    required: true
  }
})

const router = useRouter()
const dungeonStore = useDungeonStore()
const gameStore = useGameStore()

const rewards = ref(null)

const currentRoom = computed(() => dungeonStore.currentRoom)

const progressPercent = computed(() => {
  return Math.floor(dungeonStore.progress * 100)
})

const roomTitle = computed(() => {
  if (!currentRoom.value) return ''
  const titles = {
    battle: '普通战斗',
    elite: '精英战斗',
    boss: 'Boss战斗',
    event: '随机事件',
    shop: '商店',
    rest: '休息点'
  }
  return titles[currentRoom.value.type] || '未知房间'
})

const roomDescription = computed(() => {
  if (!currentRoom.value) return ''
  switch (currentRoom.value.type) {
    case 'battle':
      return `遭遇 ${currentRoom.value.enemies.length} 只怪兽`
    case 'elite':
      return `遭遇精英怪兽: ${currentRoom.value.enemies[0]?.name}`
    case 'boss':
      return `Boss战: ${currentRoom.value.enemies[0]?.name}`
    case 'event':
      return currentRoom.value.event?.description || '你遇到了一个神秘事件'
    case 'shop':
      return '商人愿意与你交易'
    case 'rest':
      return '一处安全的休息点'
    default:
      return ''
  }
})

onMounted(() => {
  if (!dungeonStore.isInDungeon) {
    dungeonStore.startDungeon(parseInt(props.chapter))
  }
})

function enterBattle() {
  router.push(`/battle/${currentRoom.value.id}`)
}

function healTeam() {
  // Heal logic will be implemented
  dungeonStore.completeCurrentRoom()
}

function openShop() {
  // Shop logic will be implemented
}

function triggerEvent() {
  // Event logic will be implemented
}

function collectRewards() {
  if (rewards.value) {
    gameStore.addGold(rewards.value.gold || 0)
    gameStore.addExp(rewards.value.exp || 0)
    rewards.value = null
    dungeonStore.completeCurrentRoom()
  }
}

function returnToTown() {
  dungeonStore.endDungeon()
  router.push('/adventure')
}
</script>

<style scoped>
.dungeon-view {
  padding: 20px;
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
}

.dungeon-header {
  margin-bottom: 20px;
}

.dungeon-header h1 {
  margin: 0 0 10px 0;
  color: #ffd700;
}

.progress-bar {
  height: 8px;
  background: rgba(255,255,255,0.2);
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #3498db;
  transition: width 0.3s ease;
}

.room-container {
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
}

.room-info {
  margin-bottom: 20px;
}

.room-info h2 {
  margin: 0 0 10px 0;
  color: #fff;
}

.room-info p {
  margin: 0;
  opacity: 0.8;
}

.room-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.action-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  transition: transform 0.2s, background 0.2s;
}

.action-btn:hover {
  transform: scale(1.05);
}

.action-btn.battle {
  background: #e74c3c;
  color: white;
}

.action-btn.heal {
  background: #2ecc71;
  color: white;
}

.action-btn.shop {
  background: #f39c12;
  color: white;
}

.action-btn.event {
  background: #9b59b6;
  color: white;
}

.rewards-panel {
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
  padding: 15px;
  margin-top: 20px;
}

.rewards-panel h3 {
  margin: 0 0 10px 0;
  color: #ffd700;
}

.reward-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 15px;
}

.reward-item {
  padding: 8px;
  background: rgba(255,255,255,0.1);
  border-radius: 4px;
}

.relics-panel {
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  padding: 20px;
}

.relics-panel h3 {
  margin: 0 0 10px 0;
  color: #ffd700;
}

.relic-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.relic-item {
  padding: 8px 12px;
  background: rgba(255,215,0,0.2);
  border: 1px solid #ffd700;
  border-radius: 4px;
  font-size: 14px;
}

.dungeon-complete {
  text-align: center;
  padding: 40px;
}

.dungeon-complete h2 {
  color: #ffd700;
  margin-bottom: 20px;
}
</style>
```

- [ ] **Step 2: 提交代码**

```bash
git add src/views/DungeonView.vue
git commit -m "feat: add dungeon view page"
```

---

## Task 8: 运行完整测试

- [ ] **Step 1: 运行所有测试**

Run: `npm test`
Expected: 所有测试通过

- [ ] **Step 2: 运行开发服务器**

Run: `npm run dev`
Expected: 服务器启动成功，可以访问所有页面

- [ ] **Step 3: 提交最终代码**

```bash
git add .
git commit -m "feat: complete phase 1 - core data and roguelike foundation"
```

---

## 总结

Phase 1 完成了以下功能：

1. ✅ 扩展游戏存储结构（player、pity、progress）
2. ✅ 创建遗物数据（10种遗物）
3. ✅ 创建事件数据（5种事件）
4. ✅ 创建地牢生成工具函数
5. ✅ 创建地牢状态管理Store
6. ✅ 更新路由配置
7. ✅ 创建地牢视图页面

**下一步**: Phase 2 将实现战斗系统增强，包括完整的回合制战斗、技能系统、属性克制等。
