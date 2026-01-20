<template>
  <div id="app">
    <main class="app-main">
      <!-- Setup Phase -->
      <div v-if="draftState.status === 'setup'" class="setup-phase">
        <div class="setup-tabs">
          <button 
            v-for="tab in tabs" 
            :key="tab.id"
            @click="activeTab = tab.id"
            class="tab-button"
            :class="{ active: activeTab === tab.id }"
          >
            {{ tab.label }}
          </button>
        </div>

        <div class="tab-content">
          <PlayerManagement v-if="activeTab === 'players'" />
          <TeamSetup v-if="activeTab === 'teams'" />
          <DraftSettings 
            v-if="activeTab === 'settings'" 
            @start-countdown="handleStartCountdown"
          />
        </div>
      </div>

      <!-- Countdown Phase -->
      <div v-if="draftState.status === 'countdown'" class="countdown-phase">
        <div class="countdown-container">
          <h2>Draft Starting Soon!</h2>
          <CountdownTimer 
            :time-left="countdownTime" 
            label="Starting in..."
          />
          <p class="countdown-message">Get ready for the draft to begin!</p>
        </div>
      </div>

      <!-- First Picker Reveal Phase (only for random order) -->
      <FirstPickerReveal v-if="draftState.status === 'reveal'" />

      <!-- Draft Phase -->
      <DraftInterface v-if="draftState.status === 'active'" />

      <!-- Results Phase -->
      <DraftResults 
        v-if="draftState.status === 'complete'" 
        @reset="handleReset"
      />
    </main>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useDraftStore } from './stores/draftStore.js'
import PlayerManagement from './components/PlayerManagement.vue'
import TeamSetup from './components/TeamSetup.vue'
import DraftSettings from './components/DraftSettings.vue'
import DraftInterface from './components/DraftInterface.vue'
import DraftResults from './components/DraftResults.vue'
import CountdownTimer from './components/CountdownTimer.vue'
import FirstPickerReveal from './components/FirstPickerReveal.vue'

const store = useDraftStore()

const activeTab = ref('players')
const countdownTime = ref(store.draftSettings.countdownDuration)
let countdownInterval = null

const tabs = [
  { id: 'players', label: 'Players' },
  { id: 'teams', label: 'Teams' },
  { id: 'settings', label: 'Settings' }
]

const draftState = computed(() => store.draftState)

const handleStartCountdown = () => {
  countdownTime.value = store.draftSettings.countdownDuration
  if (countdownInterval) clearInterval(countdownInterval)
  
  countdownInterval = setInterval(() => {
    countdownTime.value--
    if (countdownTime.value <= 0) {
      clearInterval(countdownInterval)
      countdownInterval = null
      // If random order, show reveal phase, otherwise go straight to draft
      if (store.draftSettings.draftOrder === 'random') {
        store.$patch({ draftState: { ...store.draftState, status: 'reveal' } })
      } else {
        store.startDraft()
      }
    }
  }, 1000)
}

const handleReset = () => {
  activeTab.value = 'players'
  if (countdownInterval) {
    clearInterval(countdownInterval)
    countdownInterval = null
  }
}

watch(() => draftState.value.status, (newStatus) => {
  if (newStatus !== 'countdown' && countdownInterval) {
    clearInterval(countdownInterval)
    countdownInterval = null
  }
})

onUnmounted(() => {
  if (countdownInterval) {
    clearInterval(countdownInterval)
  }
})
</script>

<style scoped>
#app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.app-main {
  padding: 0.75rem;
  max-width: 1400px;
  margin: 0 auto;
}

.setup-phase {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.setup-tabs {
  display: flex;
  gap: 0.25rem;
  margin-bottom: 1rem;
  border-bottom: 2px solid #ecf0f1;
}

.tab-button {
  padding: 0.5rem 1rem;
  border: none;
  background: transparent;
  font-size: 0.9rem;
  font-weight: 600;
  color: #7f8c8d;
  cursor: pointer;
  border-bottom: 3px solid transparent;
  transition: all 0.3s ease;
  margin-bottom: -2px;
}

.tab-button:hover {
  color: #3498db;
}

.tab-button.active {
  color: #3498db;
  border-bottom-color: #3498db;
}

.tab-content {
  min-height: 300px;
}

.countdown-phase {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
}

.countdown-container {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  padding: 4rem;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  animation: fadeIn 0.5s ease;
}

.countdown-container h2 {
  margin: 0 0 2rem 0;
  color: #2c3e50;
  font-size: 2.5rem;
}

.countdown-message {
  margin-top: 2rem;
  font-size: 1.2rem;
  color: #7f8c8d;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
