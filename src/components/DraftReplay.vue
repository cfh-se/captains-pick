<template>
  <div class="draft-replay">
    <h3>Draft Replay</h3>
    <div class="replay-controls">
      <button @click="togglePlay" class="btn btn-primary">
        {{ isPlaying ? 'Pause' : 'Play' }}
      </button>
      <button @click="resetReplay" class="btn btn-secondary">Reset</button>
      <div class="speed-control">
        <label>Speed:</label>
        <select v-model="playbackSpeed">
          <option :value="0.5">0.5x</option>
          <option :value="1">1x</option>
          <option :value="2">2x</option>
          <option :value="4">4x</option>
        </select>
      </div>
    </div>
    <div class="replay-display">
      <div class="replay-info">
        <span>Pick {{ currentReplayPick }} of {{ pickHistory.length }}</span>
      </div>
      <div v-if="currentPick" class="replay-pick">
        <transition name="pick-animation">
          <div :key="currentReplayPick" class="pick-card">
            <div class="pick-number">Pick #{{ currentPick.pickNumber }}</div>
            <div class="team-name">{{ currentPick.captainName || currentPick.teamName }}</div>
            <div class="player-name">{{ currentPick.playerName }}</div>
            <div v-if="currentPick.autoPick" class="auto-pick-badge">Auto Pick</div>
          </div>
        </transition>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'

const props = defineProps({
  pickHistory: {
    type: Array,
    required: true
  }
})

const isPlaying = ref(false)
const currentReplayPick = ref(0)
const playbackSpeed = ref(1)
let replayInterval = null

const currentPick = computed(() => {
  if (currentReplayPick.value > 0 && currentReplayPick.value <= props.pickHistory.length) {
    return props.pickHistory[currentReplayPick.value - 1]
  }
  return null
})

const togglePlay = () => {
  isPlaying.value = !isPlaying.value
  
  if (isPlaying.value) {
    startReplay()
  } else {
    stopReplay()
  }
}

const startReplay = () => {
  if (currentReplayPick.value >= props.pickHistory.length) {
    currentReplayPick.value = 0
  }
  
  replayInterval = setInterval(() => {
    currentReplayPick.value++
    if (currentReplayPick.value > props.pickHistory.length) {
      stopReplay()
      currentReplayPick.value = props.pickHistory.length
    }
  }, 1000 / playbackSpeed.value)
}

const stopReplay = () => {
  if (replayInterval) {
    clearInterval(replayInterval)
    replayInterval = null
  }
  isPlaying.value = false
}

const resetReplay = () => {
  stopReplay()
  currentReplayPick.value = 0
}

watch(playbackSpeed, () => {
  if (isPlaying.value) {
    stopReplay()
    startReplay()
  }
})

watch(() => props.pickHistory.length, () => {
  if (currentReplayPick.value > props.pickHistory.length) {
    currentReplayPick.value = props.pickHistory.length
  }
})

onUnmounted(() => {
  stopReplay()
})
</script>

<style scoped>
.draft-replay {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.draft-replay h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
}

.replay-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1.5rem;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary {
  background: #3498db;
  color: white;
}

.btn-primary:hover {
  background: #2980b9;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover {
  background: #7f8c8d;
}

.speed-control {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-left: auto;
}

.speed-control label {
  font-weight: 600;
  color: #2c3e50;
}

.speed-control select {
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.replay-display {
  text-align: center;
}

.replay-info {
  margin-bottom: 1rem;
  font-size: 1.1rem;
  color: #7f8c8d;
}

.replay-pick {
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.pick-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  min-width: 300px;
}

.pick-number {
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 1rem;
}

.team-name {
  font-size: 2rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.player-name {
  font-size: 1.5rem;
  opacity: 0.9;
}

.auto-pick-badge {
  display: inline-block;
  margin-top: 1rem;
  padding: 0.5rem 1rem;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 20px;
  font-size: 0.9rem;
}

.pick-animation-enter-active {
  transition: all 0.5s ease;
}

.pick-animation-enter-from {
  opacity: 0;
  transform: scale(0.8) translateY(20px);
}

.pick-animation-enter-to {
  opacity: 1;
  transform: scale(1) translateY(0);
}
</style>
