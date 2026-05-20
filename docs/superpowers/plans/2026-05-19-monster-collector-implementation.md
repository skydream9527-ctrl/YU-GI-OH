# 怪兽召唤师游戏实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个网页版怪兽收集养成游戏，玩家可以收集、进化怪兽卡牌，并通过关卡战斗获取新卡牌和素材。

**Architecture:** 采用Vue 3单页应用架构，数据存储在localStorage，组件化开发。主要模块包括：卡牌系统、进化系统、关卡系统、战斗系统、魔法卡系统。

**Tech Stack:** Vue 3 + Composition API + Vite + localStorage + CSS Animations

---

## 文件结构

```
monster-collector/
├── index.html                    # 主入口HTML
├── vite.config.js                # Vite配置
├── package.json                  # 依赖配置
├── src/
│   ├── main.js                   # 应用入口
│   ├── App.vue                   # 根组件
│   ├── components/               # UI组件
│   │   ├── Card.vue              # 卡牌展示组件
│   │   ├── CardDetail.vue        # 卡牌详情弹窗
│   │   ├── Team.vue              # 队伍展示组件
│   │   ├── LevelList.vue         # 关卡列表组件
│   │   ├── LevelDetail.vue       # 关卡详情组件
│   │   ├── BattleScene.vue       # 战斗场景组件
│   │   ├── SkillButton.vue       # 技能按钮组件
│   │   ├── MagicCard.vue         # 魔法卡组件
│   │   ├── EvolutionPanel.vue    # 进化面板组件
│   │   └── SummonPanel.vue       # 召唤/合成面板
│   ├── views/                    # 页面视图
│   │   ├── HomeView.vue          # 首页
│   │   ├── AdventureView.vue     # 冒险页面
│   │   ├── CardsView.vue         # 卡牌收藏页面
│   │   ├── SummonView.vue        # 召唤页面
│   │   └── SettingsView.vue      # 设置页面
│   ├── stores/                   # 状态管理
│   │   ├── gameStore.js          # 游戏状态
│   │   ├── cardStore.js          # 卡牌数据
│   │   ├── battleStore.js        # 战斗状态
│   │   └── progressStore.js      # 进度数据
│   ├── data/                     # 静态数据
│   │   ├── monsters.json         # 怪兽模板数据
│   │   ├── skills.json           # 技能数据
│   │   ├── magicCards.json       # 魔法卡数据
│   │   ├── levels.json           # 关卡配置
│   │   └── evolution.json        # 进化路线配置
│   ├── utils/                    # 工具函数
│   │   ├── storage.js            # 存储管理
│   │   ├── battle.js             # 战斗逻辑
│   │   ├── evolution.js          # 进化逻辑
│   │   └── random.js             # 随机掉落逻辑
│   ├── assets/                   # 资源文件
│   │   ├── images/               # 怪兽图像
│   │   ├── icons/                # UI图标
│   │   └── styles/               # 全局样式
│   │       ├── main.css          # 主样式
│   │       ├── cards.css         # 卡牌样式
│   │       ├── battle.css        # 战斗样式
└ └── router/
│   └── index.js                  # 路由配置
├── tests/                        # 测试文件
│   ├── battle.test.js            # 战斗逻辑测试
│   ├── evolution.test.js         # 进化逻辑测试
│   └── storage.test.js           # 存储测试
```

---

## Task 1: 项目初始化和基础配置

**Files:**
- Create: `package.json`
- Create: `vite.config.js`
- Create: `index.html`

- [ ] **Step 1: 创建项目目录和package.json**

```json
{
  "name": "monster-collector",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest"
  },
  "dependencies": {
    "vue": "^3.4.0",
    "vue-router": "^4.2.0",
    "pinia": "^2.1.0"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^5.0.0",
    "vite": "^5.0.0",
    "vitest": "^1.2.0"
  }
}
```

- [ ] **Step 2: 创建Vite配置文件**

```javascript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  test: {
    environment: 'jsdom'
  }
})
```

- [ ] **Step 3: 创建入口HTML文件**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>怪兽召唤师</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
```

- [ ] **Step 4: 安装依赖**

Run: `npm install`
Expected: 成功安装所有依赖包

- [ ] **Step 5: 创建基础目录结构**

Run: `mkdir -p src/components src/views src/stores src/data src/utils src/assets/images src/assets/icons src/assets/styles src/router tests`

- [ ] **Step 6: 初始化git仓库并提交**

```bash
git init
git add .
git commit -m "feat: 初始化项目结构"
```

---

## Task 2: 应用入口和路由配置

**Files:**
- Create: `src/main.js`
- Create: `src/App.vue`
- Create: `src/router/index.js`

- [ ] **Step 1: 创建应用入口main.js**

```javascript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import './assets/styles/main.css'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.mount('#app')
```

- [ ] **Step 2: 创建根组件App.vue**

```vue
<template>
  <div id="game-container">
    <nav class="bottom-nav">
      <router-link to="/" class="nav-item">首页</router-link>
      <router-link to="/adventure" class="nav-item">冒险</router-link>
      <router-link to="/cards" class="nav-item">卡牌</router-link>
      <router-link to="/summon" class="nav-item">召唤</router-link>
      <router-link to="/settings" class="nav-item">设置</router-link>
    </nav>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
</script>

<style scoped>
#game-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-around;
  padding: 10px;
  background: #2c3e50;
}

.nav-item {
  color: white;
  text-decoration: none;
  padding: 8px 16px;
}

.main-content {
  flex: 1;
  padding-bottom: 60px;
}
</style>
```

- [ ] **Step 3: 创建路由配置router/index.js**

```javascript
import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import AdventureView from '@/views/AdventureView.vue'
import CardsView from '@/views/CardsView.vue'
import SummonView from '@/views/SummonView.vue'
import SettingsView from '@/views/SettingsView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/adventure', component: AdventureView },
  { path: '/cards', component: CardsView },
  { path: '/summon', component: SummonView },
  { path: '/settings', component: SettingsView }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
```

- [ ] **Step 4: 创建基础全局样式main.css**

```css
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Segoe UI', sans-serif;
  background: linear-gradient(135deg, #2c3e50, #34495e);
  color: white;
  min-height: 100vh;
}

button {
  cursor: pointer;
  border: none;
  border-radius: 5px;
  padding: 10px 20px;
  font-size: 14px;
}

.card {
  border-radius: 12px;
  padding: 10px;
  transition: transform 0.2s;
}

.card:hover {
  transform: scale(1.05);
}
```

- [ ] **Step 5: 提交代码**

```bash
git add src/main.js src/App.vue src/router/index.js src/assets/styles/main.css
git commit -m "feat: 添加应用入口和路由配置"
```

---

## Task 3: 状态管理和存储系统

**Files:**
- Create: `src/utils/storage.js`
- Create: `src/stores/gameStore.js`
- Create: `tests/storage.test.js`

- [ ] **Step 1: 编写存储工具测试**

```javascript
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
```

- [ ] **Step 2: 运行测试验证失败**

Run: `npm test tests/storage.test.js`
Expected: FAIL - 模块不存在

- [ ] **Step 3: 实现存储工具storage.js**

```javascript
const STORAGE_KEY = 'monster_collector_data'

export function saveGame(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (e) {
    console.error('保存失败:', e)
    return false
  }
}

export function loadGame() {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : null
  } catch (e) {
    console.error('读取失败:', e)
    return null
  }
}

export function clearGame() {
  localStorage.removeItem(STORAGE_KEY)
}

export function exportGame(data) {
  const json = JSON.stringify(data, null, 2)
  const blob = new Blob([json], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'monster_collector_save.json'
  a.click()
  URL.revokeObjectURL(url)
}

export function importGame(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result)
        resolve(data)
      } catch (err) {
        reject(err)
      }
    }
    reader.onerror = reject
    reader.readAsText(file)
  })
}
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npm test tests/storage.test.js`
Expected: PASS - 所有测试通过

- [ ] **Step 5: 创建游戏状态管理gameStore.js**

```javascript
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
    if (team.value.length < 4) {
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
```

- [ ] **Step 6: 提交代码**

```bash
git add src/utils/storage.js src/stores/gameStore.js tests/storage.test.js
git commit -m "feat: 实现存储系统和游戏状态管理"
```

---

## Task 4: 静态数据模板

**Files:**
- Create: `src/data/monsters.json`
- Create: `src/data/skills.json`
- Create: `src/data/levels.json`
- Create: `src/data/evolution.json`

- [ ] **Step 1: 创建怪兽模板数据monsters.json**

```json
[
  {
    "id": "dragon_001",
    "name": "蓝眼幼龙",
    "attribute": "light",
    "race": "dragon",
    "rarity": "R",
    "baseAtk": 1500,
    "baseDef": 1200,
    "baseHp": 2000,
    "skills": ["fire_breath", "dragon_shield"],
    "evolutionTree": "blue_dragon_tree"
  },
  {
    "id": "dragon_002",
    "name": "火焰幼龙",
    "attribute": "fire",
    "race": "dragon",
    "rarity": "R",
    "baseAtk": 1400,
    "baseDef": 1000,
    "baseHp": 1800,
    "skills": ["fire_breath", "flame_armor"],
    "evolutionTree": "fire_dragon_tree"
  },
  {
    "id": "elf_001",
    "name": "树人守卫",
    "attribute": "earth",
    "race": "elf",
    "rarity": "R",
    "baseAtk": 1000,
    "baseDef": 1500,
    "baseHp": 2500,
    "skills": ["root_bind", "nature_heal"],
    "evolutionTree": "tree_elf_tree"
  },
  {
    "id": "shadow_001",
    "name": "暗影精灵",
    "attribute": "dark",
    "race": "spirit",
    "rarity": "R",
    "baseAtk": 1200,
    "baseDef": 800,
    "baseHp": 1500,
    "skills": ["shadow_strike", "dark_vision"],
    "evolutionTree": "shadow_tree"
  },
  {
    "id": "thunder_001",
    "name": "雷鸟",
    "attribute": "wind",
    "race": "bird",
    "rarity": "R",
    "baseAtk": 1300,
    "baseDef": 900,
    "baseHp": 1600,
    "skills": ["lightning_bolt", "wind_speed"],
    "evolutionTree": "thunder_tree"
  },
  {
    "id": "fire_monster_001",
    "name": "炎魔",
    "attribute": "fire",
    "race": "demon",
    "rarity": "N",
    "baseAtk": 800,
    "baseDef": 600,
    "baseHp": 1000,
    "skills": ["fire_ball"],
    "evolutionTree": "fire_monster_tree"
  }
]
```

- [ ] **Step 2: 创建技能数据skills.json**

```json
[
  {
    "id": "fire_breath",
    "name": "龙之火焰",
    "type": "attack",
    "damageMultiplier": 2.0,
    "energyCost": 2,
    "description": "造成200%攻击力伤害，火属性敌人额外50%"
  },
  {
    "id": "dragon_shield",
    "name": "龙之护盾",
    "type": "defense",
    "effect": { "defBoost": 0.3, "duration": 3 },
    "energyCost": 1,
    "description": "提升30%防御力，持续3回合"
  },
  {
    "id": "flame_armor",
    "name": "火焰铠甲",
    "type": "defense",
    "effect": { "defBoost": 0.2, "fireDamage": 100 },
    "energyCost": 2,
    "description": "提升20%防御力，攻击者受到100火焰伤害"
  },
  {
    "id": "root_bind",
    "name": "根须束缚",
    "type": "control",
    "effect": { "stunDuration": 2 },
    "energyCost": 2,
    "description": "束缚敌方2回合，无法行动"
  },
  {
    "id": "nature_heal",
    "name": "自然治愈",
    "type": "heal",
    "effect": { "healPercent": 0.25 },
    "energyCost": 2,
    "description": "恢复25%生命值"
  },
  {
    "id": "shadow_strike",
    "name": "暗影突袭",
    "type": "attack",
    "damageMultiplier": 1.5,
    "effect": { "ignoreDef": true },
    "energyCost": 3,
    "description": "造成150%攻击力伤害，无视防御"
  },
  {
    "id": "lightning_bolt",
    "name": "闪电突袭",
    "type": "attack",
    "damageMultiplier": 1.8,
    "energyCost": 2,
    "description": "造成180%攻击力伤害，速度快"
  },
  {
    "id": "fire_ball",
    "name": "火球术",
    "type": "attack",
    "damageMultiplier": 1.2,
    "energyCost": 1,
    "description": "造成120%攻击力伤害"
  }
]
```

- [ ] **Step 3: 创建关卡配置levels.json**

```json
{
  "chapters": [
    {
      "id": "chapter_1",
      "name": "新手森林",
      "levels": [
        {
          "id": "1-1",
          "name": "森林入口",
          "type": "normal",
          "recommendedLevel": 1,
          "enemies": [
            { "monsterId": "fire_monster_001", "level": 1 }
          ],
          "drops": {
            "cards": ["fire_monster_001"],
            "materials": ["gold", "basic_material"],
            "gold": 100
          }
        },
        {
          "id": "1-2",
          "name": "精灵营地",
          "type": "normal",
          "recommendedLevel": 5,
          "enemies": [
            { "monsterId": "elf_001", "level": 5 }
          ],
          "drops": {
            "cards": ["elf_001"],
            "materials": ["nature_material"],
            "gold": 150
          }
        },
        {
          "id": "1-3",
          "name": "森林守护者",
          "type": "boss",
          "recommendedLevel": 10,
          "enemies": [
            { "monsterId": "elf_001", "level": 10, "boosted": true }
          ],
          "drops": {
            "cards": ["elf_001"],
            "materials": ["boss_material", "nature_material"],
            "gold": 500
          },
          "unlocks": "chapter_2"
        }
      ]
    },
    {
      "id": "chapter_2",
      "name": "火焰山脉",
      "levels": [
        {
          "id": "2-1",
          "name": "火焰入口",
          "type": "normal",
          "recommendedLevel": 15,
          "enemies": [
            { "monsterId": "fire_monster_001", "level": 15 }
          ],
          "drops": {
            "cards": ["fire_monster_001"],
            "materials": ["fire_material"],
            "gold": 200
          }
        }
      ]
    }
  ]
}
```

- [ ] **Step 4: 创建进化配置evolution.json**

```json
{
  "trees": {
    "blue_dragon_tree": {
      "stages": [
        {
          "stage": 1,
          "minLevel": 1,
          "maxLevel": 30,
          "monsterId": "dragon_001"
        },
        {
          "stage": 2,
          "minLevel": 31,
          "maxLevel": 60,
          "branches": [
            {
              "id": "light_path",
              "name": "光属性强化",
              "resultMonster": "dragon_blue_eyes_sr",
              "requirements": {
                "level": 30,
                "materials": { "dragonScale": 5 },
                "gold": 2000
              }
            },
            {
              "id": "water_path",
              "name": "水属性转换",
              "resultMonster": "dragon_blue_sea_sr",
              "requirements": {
                "level": 30,
                "materials": { "dragonScale": 5, "waterEssence": 3 },
                "gold": 2000
              }
            }
          ]
        },
        {
          "stage": 3,
          "minLevel": 61,
          "maxLevel": 99,
          "branches": [
            {
              "id": "fire_king",
              "name": "炎帝蓝龙",
              "resultMonster": "dragon_fire_king_ssr",
              "requirements": {
                "level": 60,
                "materials": { "legendSoul": 10, "fireEssence": 5 },
                "gold": 10000
              }
            },
            {
              "id": "ice_king",
              "name": "冰霜帝王",
              "resultMonster": "dragon_ice_king_ssr",
              "requirements": {
                "level": 60,
                "materials": { "legendSoul": 10, "iceEssence": 5 },
                "gold": 10000
              }
            },
            {
              "id": "ultimate",
              "name": "终极白龙",
              "resultMonster": "dragon_ultimate_ssr",
              "requirements": {
                "level": 60,
                "materials": { "legendSoul": 15 },
                "gold": 15000
              }
            }
          ]
        }
      ]
    }
  },
  "evolvedMonsters": {
    "dragon_blue_eyes_sr": {
      "id": "dragon_blue_eyes_sr",
      "name": "蓝眼白龙",
      "attribute": "light",
      "race": "dragon",
      "rarity": "SR",
      "baseAtk": 2500,
      "baseDef": 2000,
      "baseHp": 3500,
      "skills": ["destruction_light", "dragon_shield", "light_aura"]
    },
    "dragon_fire_king_ssr": {
      "id": "dragon_fire_king_ssr",
      "name": "炎帝蓝龙",
      "attribute": "fire",
      "race": "dragon",
      "rarity": "SSR",
      "baseAtk": 3500,
      "baseDef": 2800,
      "baseHp": 5000,
      "skills": ["destruction_light", "inferno_blast", "fire_aura"]
    }
  }
}
```

- [ ] **Step 5: 提交数据文件**

```bash
git add src/data/
git commit -m "feat: 添加怪兽、技能、关卡、进化数据模板"
```

---

## Task 5: 卡牌组件和首页视图

**Files:**
- Create: `src/components/Card.vue`
- Create: `src/views/HomeView.vue`
- Create: `src/assets/styles/cards.css`

- [ ] **Step 1: 创建卡牌样式cards.css**

```css
.card-container {
  display: flex;
  flex-direction: column;
  border-radius: 12px;
  padding: 10px;
  transition: transform 0.2s;
  cursor: pointer;
}

.card-container:hover {
  transform: scale(1.05);
}

.card-ssr {
  background: linear-gradient(135deg, #ffd700, #ff8c00);
  border: 3px solid #ffd700;
  box-shadow: 0 0 10px rgba(255,215,0,0.5);
}

.card-sr {
  background: linear-gradient(135deg, #9932cc, #8e44ad);
  border: 2px solid #9932cc;
}

.card-r {
  background: linear-gradient(135deg, #4169e1, #00bfff);
  border: 2px solid #4169e1;
}

.card-n {
  background: linear-gradient(135deg, #888, #666);
  border: 1px solid #888;
}

.card-image {
  text-align: center;
  padding: 15px;
}

.card-stats {
  display: flex;
  justify-content: space-between;
  padding: 8px;
  background: rgba(0,0,0,0.3);
  border-radius: 5px;
  margin-top: 10px;
}
```

- [ ] **Step 2: 创建卡牌组件Card.vue**

```vue
<template>
  <div 
    class="card-container"
    :class="cardRarityClass"
    @click="$emit('click', card)"
  >
    <div class="card-image">
      <div class="card-icon">{{ icon }}</div>
    </div>
    <div class="card-info">
      <div class="card-name">{{ card.name }}</div>
      <div class="card-meta">
        {{ attributeText }} / {{ raceText }}
      </div>
      <div class="card-level">Lv.{{ card.level }}</div>
    </div>
    <div class="card-stats">
      <div>ATK: {{ card.atk }}</div>
      <div>DEF: {{ card.def }}</div>
    </div>
    <div v-if="card.rarity !== 'N'" class="card-rarity">
      {{ card.rarity }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  card: {
    type: Object,
    required: true
  }
})

defineEmits(['click'])

const cardRarityClass = computed(() => {
  return `card-${props.card.rarity.toLowerCase()}`
})

const attributeText = computed(() => {
  const attrs = {
    light: '光',
    dark: '暗',
    fire: '火',
    water: '水',
    earth: '地',
    wind: '风'
  }
  return attrs[props.card.attribute] || props.card.attribute
})

const raceText = computed(() => {
  const races = {
    dragon: '龙族',
    elf: '精灵族',
    spirit: '灵魂族',
    bird: '鸟族',
    demon: '恶魔族'
  }
  return races[props.card.race] || props.card.race
})

const icon = computed(() => {
  const icons = {
    dragon: '🐉',
    elf: '🌿',
    spirit: '👻',
    bird: '⚡',
    demon: '🔥'
  }
  return icons[props.card.race] || '⭐'
})
</script>

<style scoped>
.card-icon {
  font-size: 48px;
}

.card-name {
  font-weight: bold;
  font-size: 16px;
}

.card-meta {
  font-size: 12px;
  opacity: 0.8;
}

.card-level {
  font-size: 12px;
  margin-top: 5px;
}

.card-rarity {
  position: absolute;
  top: 5px;
  right: 5px;
  font-size: 10px;
  padding: 2px 6px;
  background: rgba(255,255,255,0.2);
  border-radius: 3px;
}
</style>
```

- [ ] **Step 3: 创建首页视图HomeView.vue**

```vue
<template>
  <div class="home-view">
    <header class="player-status">
      <div class="player-info">
        <span class="player-name">{{ gameStore.player.name }}</span>
        <span class="player-level">Lv.{{ gameStore.player.level }}</span>
      </div>
      <div class="player-resources">
        <span class="gold">💰 {{ gameStore.player.gold }}</span>
        <span class="gems">💎 {{ gameStore.player.gems }}</span>
      </div>
    </header>

    <main class="home-main">
      <h1 class="game-title">怪兽召唤师</h1>
      <p class="game-subtitle">收集 · 养成 · 进化</p>

      <section class="team-section">
        <h2>当前队伍</h2>
        <div class="team-grid">
          <Card 
            v-for="card in gameStore.team" 
            :key="card.id"
            :card="card"
            @click="showCardDetail"
          />
          <div v-if="gameStore.team.length < 4" class="empty-slot">
            点击"卡牌"添加怪兽
          </div>
        </div>
        <div class="team-power">
          队伍战力: {{ gameStore.teamPower }}
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import Card from '@/components/Card.vue'

const gameStore = useGameStore()

onMounted(() => {
  gameStore.initializeGame()
})

function showCardDetail(card) {
  // TODO: 显示卡牌详情弹窗
  console.log('卡牌详情:', card)
}
</script>

<style scoped>
.home-view {
  padding: 20px;
}

.player-status {
  display: flex;
  justify-content: space-between;
  padding: 15px;
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
  margin-bottom: 20px;
}

.game-title {
  text-align: center;
  font-size: 32px;
  margin-bottom: 10px;
}

.game-subtitle {
  text-align: center;
  opacity: 0.8;
  margin-bottom: 30px;
}

.team-section {
  background: rgba(255,255,255,0.1);
  padding: 20px;
  border-radius: 8px;
}

.team-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 15px;
  margin-top: 15px;
}

.empty-slot {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 150px;
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  font-size: 12px;
  opacity: 0.6;
}

.team-power {
  text-align: center;
  margin-top: 15px;
  font-size: 14px;
  color: #ffd700;
}
</style>
```

- [ ] **Step 4: 提交代码**

```bash
git add src/components/Card.vue src/views/HomeView.vue src/assets/styles/cards.css
git commit -m "feat: 实现卡牌组件和首页视图"
```

---

## Task 6: 卡牌收藏页面

**Files:**
- Create: `src/views/CardsView.vue`
- Create: `src/components/CardDetail.vue`

- [ ] **Step 1: 创建卡牌详情组件CardDetail.vue**

```vue
<template>
  <div v-if="card" class="card-detail-overlay" @click.self="$emit('close')">
    <div class="card-detail-panel">
      <button class="close-btn" @click="$emit('close')">✕</button>
      
      <div class="detail-header">
        <div class="detail-image">{{ icon }}</div>
        <div class="detail-info">
          <h2>{{ card.name }}</h2>
          <div class="detail-meta">
            {{ attributeText }} / {{ raceText }} / {{ card.rarity }}
          </div>
        </div>
      </div>

      <div class="detail-stats">
        <div class="stat-row">
          <span>等级</span>
          <span>Lv.{{ card.level }}</span>
        </div>
        <div class="stat-row">
          <span>攻击力</span>
          <span class="atk">{{ card.atk }}</span>
        </div>
        <div class="stat-row">
          <span>防御力</span>
          <span class="def">{{ card.def }}</span>
        </div>
        <div class="stat-row">
          <span>生命值</span>
          <span class="hp">{{ card.hp }}</span>
        </div>
      </div>

      <div class="detail-skills">
        <h3>技能列表</h3>
        <div class="skill-list">
          <div v-for="skill in card.skills" class="skill-item">
            {{ skill }}
          </div>
        </div>
      </div>

      <div class="detail-actions">
        <button 
          v-if="!inTeam"
          class="action-btn"
          @click="addToTeam"
        >
          加入队伍
        </button>
        <button 
          v-if="inTeam"
          class="action-btn remove"
          @click="removeFromTeam"
        >
          移出队伍
        </button>
        <button 
          v-if="canEvolve"
          class="action-btn evolve"
          @click="evolveCard"
        >
          进化
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'

const props = defineProps({
  card: Object
})

const emit = defineEmits(['close', 'evolve'])

const gameStore = useGameStore()

const icon = computed(() => {
  const icons = {
    dragon: '🐉',
    elf: '🌿',
    spirit: '👻',
    bird: '⚡',
    demon: '🔥'
  }
  return icons[props.card?.race] || '⭐'
})

const attributeText = computed(() => {
  const attrs = {
    light: '光属性',
    dark: '暗属性',
    fire: '火属性',
    water: '水属性',
    earth: '地属性',
    wind: '风属性'
  }
  return attrs[props.card?.attribute] || ''
})

const raceText = computed(() => {
  const races = {
    dragon: '龙族',
    elf: '精灵族',
    spirit: '灵魂族',
    bird: '鸟族',
    demon: '恶魔族'
  }
  return races[props.card?.race] || ''
})

const inTeam = computed(() => {
  return gameStore.team.some(c => c.id === props.card?.id)
})

const canEvolve = computed(() => {
  // TODO: 检查进化条件
  return props.card?.level >= 30
})

function addToTeam() {
  gameStore.addToTeam(props.card.id)
  emit('close')
}

function removeFromTeam() {
  gameStore.removeFromTeam(props.card.id)
  emit('close')
}

function evolveCard() {
  emit('evolve', props.card)
}
</script>

<style scoped>
.card-detail-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.7);
  display: flex;
  align-items: center;
  justify-content: center;
}

.card-detail-panel {
  background: #2c3e50;
  padding: 30px;
  border-radius: 12px;
  max-width: 400px;
  width: 90%;
}

.close-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background: transparent;
  color: white;
  font-size: 20px;
}

.detail-image {
  font-size: 64px;
  text-align: center;
}

.detail-stats {
  margin-top: 20px;
  padding: 15px;
  background: rgba(0,0,0,0.3);
  border-radius: 8px;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
}

.atk { color: #ff6b6b; }
.def { color: #4ecdc4; }
.hp { color: #95e1d3; }

.detail-skills {
  margin-top: 20px;
}

.skill-item {
  padding: 10px;
  background: rgba(255,255,255,0.1);
  border-radius: 5px;
  margin-top: 8px;
}

.detail-actions {
  margin-top: 20px;
  display: flex;
  gap: 10px;
}

.action-btn {
  flex: 1;
  padding: 10px;
  background: #3498db;
  color: white;
}

.action-btn.remove {
  background: #e74c3c;
}

.action-btn.evolve {
  background: #ffd700;
  color: #333;
}
</style>
```

- [ ] **Step 2: 创建卡牌收藏视图CardsView.vue**

```vue
<template>
  <div class="cards-view">
    <header class="cards-header">
      <h1>卡牌收藏</h1>
      <div class="collection-stats">
        收藏进度: {{ gameStore.cards.length }} / {{ totalMonsters }}
      </div>
    </header>

    <div class="filter-bar">
      <button 
        v-for="filter in filters"
        :key="filter.value"
        :class="{ active: currentFilter === filter.value }"
        @click="currentFilter = filter.value"
      >
        {{ filter.label }}
      </button>
    </div>

    <div class="cards-grid">
      <Card 
        v-for="card in filteredCards"
        :key="card.id"
        :card="card"
        @click="selectCard"
      />
    </div>

    <CardDetail 
      v-if="selectedCard"
      :card="selectedCard"
      @close="selectedCard = null"
      @evolve="handleEvolve"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import Card from '@/components/Card.vue'
import CardDetail from '@/components/CardDetail.vue'
import monstersData from '@/data/monsters.json'

const gameStore = useGameStore()

const selectedCard = ref(null)
const currentFilter = ref('all')

const filters = [
  { label: '全部', value: 'all' },
  { label: '龙族', value: 'dragon' },
  { label: '精灵', value: 'elf' },
  { label: '灵魂', value: 'spirit' },
  { label: '鸟族', value: 'bird' }
]

const totalMonsters = computed(() => monstersData.length)

const filteredCards = computed(() => {
  if (currentFilter.value === 'all') {
    return gameStore.cards
  }
  return gameStore.cards.filter(card => card.race === currentFilter.value)
})

function selectCard(card) {
  selectedCard.value = card
}

function handleEvolve(card) {
  // TODO: 跳转到进化页面或显示进化选项
  console.log('进化:', card)
  selectedCard.value = null
}

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.cards-view {
  padding: 20px;
}

.cards-header {
  margin-bottom: 20px;
}

.filter-bar {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.filter-bar button {
  padding: 8px 16px;
  background: rgba(255,255,255,0.2);
  color: white;
}

.filter-bar button.active {
  background: #3498db;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 15px;
}
</style>
```

- [ ] **Step 3: 提交代码**

```bash
git add src/views/CardsView.vue src/components/CardDetail.vue
git commit -m "feat: 实现卡牌收藏页面和详情组件"
```

---

## Task 7: 关卡系统和战斗逻辑

**Files:**
- Create: `src/views/AdventureView.vue`
- Create: `src/components/LevelList.vue`
- Create: `src/components/LevelDetail.vue`
- Create: `src/utils/battle.js`
- Create: `tests/battle.test.js`

- [ ] **Step 1: 编写战斗逻辑测试**

```javascript
import { describe, it, expect } from 'vitest'
import { calculateDamage, applySkill, checkAttributeBonus } from '@/utils/battle.js'

describe('Battle Utils', () => {
  it('should calculate basic damage', () => {
    const attacker = { atk: 1000 }
    const defender = { def: 500 }
    const damage = calculateDamage(attacker, defender, 1.0)
    expect(damage).toBe(500)
  })

  it('should apply skill multiplier', () => {
    const attacker = { atk: 1000 }
    const defender = { def: 500 }
    const damage = calculateDamage(attacker, defender, 2.0)
    expect(damage).toBe(1000)
  })

  it('should check attribute bonus', () => {
    expect(checkAttributeBonus('fire', 'water')).toBe(0.5)
    expect(checkAttributeBonus('water', 'fire')).toBe(-0.5)
    expect(checkAttributeBonus('light', 'dark')).toBe(0.5)
  })
})
```

- [ ] **Step 2: 运行测试验证失败**

Run: `npm test tests/battle.test.js`
Expected: FAIL - 模块不存在

- [ ] **Step 3: 实现战斗逻辑battle.js**

```javascript
const ATTRIBUTE_COUNTERS = {
  fire: 'water',
  water: 'fire',
  light: 'dark',
  dark: 'light',
  earth: 'wind',
  wind: 'earth'
}

export function calculateDamage(attacker, defender, multiplier = 1.0) {
  const baseDamage = attacker.atk * multiplier
  const defenseReduction = defender.def * 0.5
  const finalDamage = Math.max(1, Math.floor(baseDamage - defenseReduction))
  return finalDamage
}

export function checkAttributeBonus(attackerAttr, defenderAttr) {
  if (ATTRIBUTE_COUNTERS[attackerAttr] === defenderAttr) {
    return 0.5 // 克制敌方，伤害+50%
  }
  if (ATTRIBUTE_COUNTERS[defenderAttr] === attackerAttr) {
    return -0.5 // 被敌方克制，伤害-50%
  }
  return 0 // 无克制关系
}

export function applyDamage(attacker, defender, skill) {
  const multiplier = skill.damageMultiplier || 1.0
  const attributeBonus = checkAttributeBonus(attacker.attribute, defender.attribute)
  const finalMultiplier = multiplier + attributeBonus
  
  const damage = calculateDamage(attacker, defender, finalMultiplier)
  defender.hp -= damage
  
  return {
    damage,
    remainingHp: defender.hp,
    isDefeated: defender.hp <= 0
  }
}

export function applySkill(actor, target, skill) {
  switch (skill.type) {
    case 'attack':
      return applyDamage(actor, target, skill)
    
    case 'heal':
      const healAmount = Math.floor(actor.hp * skill.effect.healPercent)
      actor.hp = Math.min(actor.maxHp, actor.hp + healAmount)
      return { healAmount, newHp: actor.hp }
    
    case 'defense':
      actor.defBoost = skill.effect.defBoost
      actor.boostDuration = skill.effect.duration
      return { boosted: true }
    
    default:
      return null
  }
}

export function createBattleMonster(monsterTemplate, level) {
  const levelMultiplier = 1 + (level - 1) * 0.05
  return {
    id: monsterTemplate.id + '_' + level,
    name: monsterTemplate.name,
    attribute: monsterTemplate.attribute,
    race: monsterTemplate.race,
    rarity: monsterTemplate.rarity,
    level,
    atk: Math.floor(monsterTemplate.baseAtk * levelMultiplier),
    def: Math.floor(monsterTemplate.baseDef * levelMultiplier),
    hp: Math.floor(monsterTemplate.baseHp * levelMultiplier),
    maxHp: Math.floor(monsterTemplate.baseHp * levelMultiplier),
    skills: monsterTemplate.skills
  }
}
```

- [ ] **Step 4: 运行测试验证通过**

Run: `npm test tests/battle.test.js`
Expected: PASS

- [ ] **Step 5: 创建关卡列表组件LevelList.vue**

```vue
<template>
  <div class="level-list">
    <div class="chapter-header">
      <h2>{{ chapter.name }}</h2>
    </div>
    
    <div class="levels">
      <div 
        v-for="level in chapter.levels"
        :key="level.id"
        class="level-item"
        :class="{
          completed: isCompleted(level.id),
          locked: isLocked(level.id),
          current: isCurrent(level.id)
        }"
        @click="selectLevel(level)"
      >
        <div class="level-name">{{ level.name }}</div>
        <div class="level-type">{{ levelTypeText(level.type) }}</div>
        <div class="level-status">
          {{ statusText(level.id) }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useGameStore } from '@/stores/gameStore.js'

const props = defineProps({
  chapter: Object
})

const emit = defineEmits(['select'])

const gameStore = useGameStore()

function isCompleted(levelId) {
  return gameStore.progress.completedLevels.includes(levelId)
}

function isLocked(levelId) {
  // TODO: 实现关卡解锁逻辑
  return false
}

function isCurrent(levelId) {
  return false
}

function statusText(levelId) {
  if (isCompleted(levelId)) return '✅ 已通关'
  if (isLocked(levelId)) return '🔒 未解锁'
  return '⏳ 可挑战'
}

function levelTypeText(type) {
  const texts = {
    normal: '普通',
    elite: '精英',
    boss: 'Boss',
    special: '特殊'
  }
  return texts[type] || type
}

function selectLevel(level) {
  if (!isLocked(level.id)) {
    emit('select', level)
  }
}
</script>

<style scoped>
.level-item {
  padding: 15px;
  background: rgba(255,255,255,0.2);
  border-radius: 8px;
  margin-bottom: 10px;
  cursor: pointer;
}

.level-item.completed {
  background: linear-gradient(135deg, #27ae60, #2ecc71);
}

.level-item.locked {
  opacity: 0.5;
  cursor: not-allowed;
}

.level-item.current {
  border: 2px solid #ffd700;
}
</style>
```

- [ ] **Step 6: 创建冒险视图AdventureView.vue**

```vue
<template>
  <div class="adventure-view">
    <header class="adventure-header">
      <h1>冒险</h1>
    </header>

    <div class="chapters">
      <LevelList 
        v-for="chapter in chapters"
        :key="chapter.id"
        :chapter="chapter"
        @select="selectLevel"
      />
    </div>

    <LevelDetail 
      v-if="selectedLevel"
      :level="selectedLevel"
      @close="selectedLevel = null"
      @start="startBattle"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import LevelList from '@/components/LevelList.vue'
import LevelDetail from '@/components/LevelDetail.vue'
import levelsData from '@/data/levels.json'

const gameStore = useGameStore()

const chapters = ref(levelsData.chapters)
const selectedLevel = ref(null)

function selectLevel(level) {
  selectedLevel.value = level
}

function startBattle(level) {
  // TODO: 跳转到战斗场景
  console.log('开始战斗:', level)
  selectedLevel.value = null
}

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.adventure-view {
  padding: 20px;
}
</style>
```

- [ ] **Step 7: 提交代码**

```bash
git add src/views/AdventureView.vue src/components/LevelList.vue src/components/LevelDetail.vue src/utils/battle.js tests/battle.test.js
git commit -m "feat: 实现关卡系统和战斗逻辑"
```

---

## Task 8: 召唤/合成页面

**Files:**
- Create: `src/views/SummonView.vue`
- Create: `src/components/SummonPanel.vue`

- [ ] **Step 1: 创建召唤面板组件SummonPanel.vue**

```vue
<template>
  <div class="summon-panel">
    <div class="summon-options">
      <div 
        v-for="option in summonOptions"
        :key="option.id"
        class="summon-option"
      >
        <div class="option-icon">{{ option.icon }}</div>
        <div class="option-name">{{ option.name }}</div>
        <div class="option-requirements">
          <div v-for="(count, material) in option.requirements.materials">
            {{ material }}: {{ count }}
          </div>
          <div>金币: {{ option.requirements.gold }}</div>
        </div>
        <button 
          :disabled="!canSummon(option)"
          @click="performSummon(option)"
        >
          {{ canSummon(option) ? '召唤' : '素材不足' }}
        </button>
      </div>
    </div>

    <div v-if="resultMonster" class="summon-result">
      <h3>召唤成功！</h3>
      <Card :card="resultMonster" />
      <button @click="closeResult">确认</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import Card from '@/components/Card.vue'
import { createBattleMonster } from '@/utils/battle.js'
import monstersData from '@/data/monsters.json'

const gameStore = useGameStore()

const resultMonster = ref(null)

const summonOptions = [
  {
    id: 'random_r',
    name: '随机召唤(R)',
    icon: '✨',
    requirements: {
      materials: { summonStone: 1 },
      gold: 1000
    },
    resultRarity: 'R'
  },
  {
    id: 'random_sr',
    name: '随机召唤(SR)',
    icon: '💎',
    requirements: {
      materials: { summonStone: 3 },
      gold: 3000
    },
    resultRarity: 'SR'
  }
]

function canSummon(option) {
  const materials = option.requirements.materials
  for (const [name, count] of Object.entries(materials)) {
    if ((gameStore.materials[name] || 0) < count) {
      return false
    }
  }
  return gameStore.player.gold >= option.requirements.gold
}

function performSummon(option) {
  // 消耗素材
  for (const [name, count] of Object.entries(option.requirements.materials)) {
    gameStore.materials[name] -= count
  }
  gameStore.player.gold -= option.requirements.gold

  // 随机选择怪兽
  const filtered = monstersData.filter(m => m.rarity === option.resultRarity)
  const randomMonster = filtered[Math.floor(Math.random() * filtered.length)]
  
  // 创建新卡牌
  const newCard = createBattleMonster(randomMonster, 1)
  gameStore.addCard(newCard)
  
  resultMonster.value = newCard
  gameStore.saveGameData()
}

function closeResult() {
  resultMonster.value = null
}
</script>

<style scoped>
.summon-options {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.summon-option {
  padding: 20px;
  background: rgba(255,255,255,0.1);
  border-radius: 12px;
  text-align: center;
}

.option-icon {
  font-size: 48px;
}

.summon-result {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background: #2c3e50;
  padding: 30px;
  border-radius: 12px;
}
</style>
```

- [ ] **Step 2: 创建召唤视图SummonView.vue**

```vue
<template>
  <div class="summon-view">
    <header class="summon-header">
      <h1>召唤台</h1>
      <div class="materials-display">
        <div class="material-item">
          <span>召唤石</span>
          <span>{{ gameStore.materials.summonStone || 0 }}</span>
        </div>
      </div>
    </header>

    <SummonPanel />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import SummonPanel from '@/components/SummonPanel.vue'

const gameStore = useGameStore()

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.summon-view {
  padding: 20px;
}

.materials-display {
  display: flex;
  gap: 15px;
  margin-top: 10px;
}

.material-item {
  padding: 10px 15px;
  background: rgba(255,255,255,0.2);
  border-radius: 5px;
}
</style>
```

- [ ] **Step 3: 提交代码**

```bash
git add src/views/SummonView.vue src/components/SummonPanel.vue
git commit -m "feat: 实现召唤/合成页面"
```

---

## Task 9: 设置页面

**Files:**
- Create: `src/views/SettingsView.vue`

- [ ] **Step 1: 创建设置视图SettingsView.vue**

```vue
<template>
  <div class="settings-view">
    <h1>设置</h1>

    <section class="settings-section">
      <h2>音量设置</h2>
      <div class="setting-item">
        <label>音乐音量</label>
        <input 
          type="range" 
          v-model="volume" 
          min="0" 
          max="100"
        />
        <span>{{ volume }}%</span>
      </div>
    </section>

    <section class="settings-section">
      <h2>存档管理</h2>
      <button class="save-btn" @click="exportSave">导出存档</button>
      <input 
        type="file" 
        accept=".json"
        @change="importSave"
        ref="fileInput"
        style="display: none"
      />
      <button class="load-btn" @click="triggerImport">导入存档</button>
      <button class="clear-btn" @click="clearSave">清除存档</button>
    </section>

    <section class="settings-section">
      <h2>游戏信息</h2>
      <div class="info-item">
        <span>版本</span>
        <span>1.0.0</span>
      </div>
      <div class="info-item">
        <span>收藏数</span>
        <span>{{ gameStore.cards.length }}</span>
      </div>
      <div class="info-item">
        <span>通关关卡</span>
        <span>{{ gameStore.progress.completedLevels.length }}</span>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import { exportGame, importGame, clearGame } from '@/utils/storage.js'

const gameStore = useGameStore()
const volume = ref(80)
const fileInput = ref(null)

function exportSave() {
  const data = {
    player: gameStore.player,
    cards: gameStore.cards,
    team: gameStore.team,
    materials: gameStore.materials,
    magicCards: gameStore.magicCards,
    progress: gameStore.progress
  }
  exportGame(data)
}

function triggerImport() {
  fileInput.value.click()
}

async function importSave(event) {
  const file = event.target.files[0]
  if (file) {
    try {
      const data = await importGame(file)
      gameStore.player = data.player
      gameStore.cards = data.cards
      gameStore.team = data.team
      gameStore.materials = data.materials
      gameStore.magicCards = data.magicCards
      gameStore.progress = data.progress
      gameStore.saveGameData()
      alert('存档导入成功！')
    } catch (err) {
      alert('存档导入失败：' + err.message)
    }
  }
}

function clearSave() {
  if (confirm('确定要清除所有存档吗？此操作不可恢复！')) {
    clearGame()
    gameStore.player = { name: '龙之使者', level: 1, gold: 1000, gems: 10 }
    gameStore.cards = []
    gameStore.team = []
    gameStore.materials = {}
    gameStore.magicCards = []
    gameStore.progress = { currentChapter: 1, completedLevels: [], achievements: [] }
    alert('存档已清除')
  }
}

onMounted(() => {
  gameStore.initializeGame()
})
</script>

<style scoped>
.settings-view {
  padding: 20px;
}

.settings-section {
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(255,255,255,0.1);
  border-radius: 8px;
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 15px;
}

.save-btn, .load-btn {
  background: #3498db;
  margin-right: 10px;
}

.clear-btn {
  background: #e74c3c;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
}
</style>
```

- [ ] **Step 2: 提交代码**

```bash
git add src/views/SettingsView.vue
git commit -m "feat: 实现设置页面"
```

---

## Task 10: 启动开发服务器验证

**Files:**
- Modify: `package.json` (添加测试脚本)

- [ ] **Step 1: 启动开发服务器**

Run: `npm run dev`
Expected: Vite开发服务器启动，显示本地访问地址

- [ ] **Step 2: 在浏览器中验证功能**

打开浏览器访问 `http://localhost:5173`

验证项目：
- 首页显示玩家信息和队伍
- 底部导航可以切换页面
- 卡牌页面显示收藏列表
- 冒险页面显示关卡列表
- 召唤页面显示召唤选项
- 设置页面显示存档管理

- [ ] **Step 3: 运行所有测试**

Run: `npm test`
Expected: 所有测试通过

- [ ] **Step 4: 构建生产版本**

Run: `npm run build`
Expected: 构建成功，生成dist目录

- [ ] **Step 5: 最终提交**

```bash
git add .
git commit -m "feat: 完成游戏核心功能开发"
git tag v1.0.0
```

---

## 完成检查清单

- [ ] 项目结构完整
- [ ] 所有页面可访问
- [ ] 卡牌系统正常工作
- [ ] 关卡系统显示正确
- [ ] 战斗逻辑测试通过
- [ ] 存档功能正常
- [ ] 所有测试通过
- [ ] 生产构建成功

---

**实现计划完成！**