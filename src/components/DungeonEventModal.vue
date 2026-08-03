<template>
  <div class="event-modal-overlay">
    <div class="event-modal-panel">
      <div class="event-header">
        <span class="event-icon">{{ eventData.icon || '🔮' }}</span>
        <h2>{{ eventData.name || '神秘地牢事件' }}</h2>
      </div>

      <div class="event-content">
        <p class="event-desc">{{ eventData.description || '在深邃的暗黑地牢通道中，你遭遇了神秘的存在...' }}</p>

        <div class="event-options">
          <button
            v-for="(opt, index) in eventOptions"
            :key="index"
            class="event-opt-btn"
            @click="chooseOption(opt)"
          >
            <span class="opt-text">{{ opt.text }}</span>
            <span class="opt-desc">{{ opt.hint }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useGameStore } from '@/stores/gameStore.js'
import eventsData from '@/data/events.json'

const emit = defineEmits(['finish'])
const gameStore = useGameStore()

const eventData = ref({})
const eventOptions = ref([])

onMounted(() => {
  pickRandomEvent()
})

function pickRandomEvent() {
  const randEvent = eventsData[Math.floor(Math.random() * eventsData.length)] || {
    id: 'chest',
    name: '古代法老宝箱',
    icon: '🎁',
    description: '石台中央停放着雕刻着千年眼铭文的黄金宝箱。',
    options: [
      { text: '打开宝箱', hint: '获得 300 金币', action: 'gold' },
      { text: '虔诚祷告', hint: '恢复全体 30% 生命值', action: 'heal' }
    ]
  }

  eventData.value = randEvent
  eventOptions.value = randEvent.options || [
    { text: '探索宝箱', hint: '获得 200 金币', action: 'gold' },
    { text: '离开', hint: '安全通过', action: 'leave' }
  ]
}

function chooseOption(opt) {
  if (opt.action === 'gold') {
    gameStore.addGold(300)
    alert('💰 你获得了 300 金币！')
  } else if (opt.action === 'heal') {
    gameStore.team.forEach(m => {
      m.hp = Math.min(m.maxHp, Math.floor(m.hp + m.maxHp * 0.3))
    })
    alert('💖 古老的力量恢复了全队 30% 生命值！')
  } else if (opt.action === 'gems') {
    gameStore.player.gems += 50
    alert('💎 你获得了 50 钻石！')
  } else {
    alert('✨ 你平安无事地离开了事件场所。')
  }

  emit('finish')
}
</script>

<style scoped>
.event-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.event-modal-panel {
  background: linear-gradient(135deg, #1c142c, #0a0812);
  border: 2px solid var(--ygo-gold);
  border-radius: 16px;
  padding: 30px 40px;
  width: 90%;
  max-width: 600px;
  text-align: center;
  box-shadow: 0 0 40px rgba(243, 210, 96, 0.5);
}

.event-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 20px;
}

.event-icon {
  font-size: 52px;
  margin-bottom: 8px;
}

.event-header h2 {
  color: var(--ygo-gold-bright);
  font-size: 22px;
}

.event-desc {
  font-size: 14px;
  color: #d0c8da;
  line-height: 1.6;
  margin-bottom: 25px;
}

.event-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.event-opt-btn {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px;
  background: linear-gradient(135deg, #2b2040, #171124);
  border: 1px solid var(--ygo-dark-gold);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
  color: #fff;
}

.event-opt-btn:hover {
  border-color: var(--ygo-gold-bright);
  box-shadow: 0 0 15px rgba(243, 210, 96, 0.3);
  transform: translateX(4px);
}

.opt-text {
  font-weight: bold;
  font-size: 14px;
  color: var(--ygo-gold-bright);
}

.opt-desc {
  font-size: 12px;
  color: #00f0ff;
}
</style>
