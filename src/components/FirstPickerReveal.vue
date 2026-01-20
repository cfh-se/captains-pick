<template>
  <div class="first-picker-reveal">
    <div class="reveal-container">
      <div class="reveal-header">
        <h2 class="reveal-title">Randomizing First Pick...</h2>
      </div>
      
      <div class="teams-shuffle">
        <div 
          v-for="team in shuffledTeams" 
          :key="team.id"
          class="team-card"
          :class="{ 'winner': team.id === firstPickerTeamId && !isShuffling, 'shuffling': isShuffling }"
          :style="team.id === firstPickerTeamId && !isShuffling ? { '--team-color': getTeamColor(team.id) } : {}"
        >
          <div class="team-name">{{ team.name }}</div>
          <div class="team-captain">{{ getCaptainName(team.id) }}</div>
        </div>
      </div>

      <div v-if="!isShuffling && firstPickerTeamId" class="winner-announcement">
        <div class="winner-badge">
          <div class="sparkle">✨</div>
          <div class="winner-text">First Pick!</div>
          <div class="sparkle">✨</div>
        </div>
        <div class="winner-team" :style="{ '--team-color': getTeamColor(firstPickerTeamId) }">
          <h3>{{ getTeamName(firstPickerTeamId) }}</h3>
          <p>{{ getCaptainName(firstPickerTeamId) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useDraftStore } from '../stores/draftStore.js'

const store = useDraftStore()

const isShuffling = ref(true)
const shuffleInterval = ref(null)
const shuffledTeams = ref([])

const teams = computed(() => store.teams)
const firstPickerTeamId = computed(() => {
  if (store.pickOrder && store.pickOrder.length > 0) {
    return store.pickOrder[0]
  }
  return null
})

const getTeamName = (teamId) => {
  const team = store.teams.find(t => t.id === teamId)
  return team ? team.name : 'Unknown'
}

const getCaptainName = (teamId) => {
  return store.getCaptainName(teamId) || 'Not set'
}

const getTeamColor = (teamId) => {
  const colors = ['#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c']
  const teamIndex = store.teams.findIndex(t => t.id === teamId)
  return colors[teamIndex % colors.length]
}

onMounted(() => {
  // Shuffle animation for 2 seconds
  shuffledTeams.value = [...teams.value]
  
  shuffleInterval.value = setInterval(() => {
    // Randomly shuffle the array for visual effect
    for (let i = shuffledTeams.value.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledTeams.value[i], shuffledTeams.value[j]] = [shuffledTeams.value[j], shuffledTeams.value[i]]
    }
  }, 150)

  // Stop shuffling after 2 seconds and reveal the winner
  setTimeout(() => {
    isShuffling.value = false
    if (shuffleInterval.value) {
      clearInterval(shuffleInterval.value)
      shuffleInterval.value = null
    }
    // Auto-advance to draft after 10 seconds
    setTimeout(() => {
      store.startDraft()
    }, 10000)
  }, 2000)
})

onUnmounted(() => {
  if (shuffleInterval.value) {
    clearInterval(shuffleInterval.value)
    shuffleInterval.value = null
  }
})
</script>

<style scoped>
.first-picker-reveal {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 60vh;
  padding: 2rem;
}

.reveal-container {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 3rem;
  text-align: center;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  animation: fadeIn 0.5s ease;
  max-width: 800px;
  width: 100%;
}

.reveal-header {
  margin-bottom: 2rem;
}

.reveal-title {
  margin: 0;
  color: #2c3e50;
  font-size: 2rem;
  font-weight: bold;
  animation: pulse 1.5s ease-in-out infinite;
}

.teams-shuffle {
  display: flex;
  gap: 1.5rem;
  justify-content: center;
  margin: 2rem 0;
  flex-wrap: wrap;
}

.team-card {
  background: white;
  border: 3px solid #ecf0f1;
  border-radius: 12px;
  padding: 1.5rem 2rem;
  min-width: 200px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.team-card.shuffling {
  animation: shuffle 0.15s ease-in-out infinite;
}

.team-card.winner {
  border-color: var(--team-color, #3498db);
  background: linear-gradient(135deg, var(--team-color, #3498db) 0%, rgba(52, 152, 219, 0.8) 100%);
  color: white;
  transform: scale(1.1);
  box-shadow: 0 8px 24px rgba(52, 152, 219, 0.4);
  animation: winnerReveal 0.6s ease-out;
}

.team-name {
  font-size: 1.5rem;
  font-weight: bold;
  margin-bottom: 0.5rem;
}

.team-captain {
  font-size: 1rem;
  opacity: 0.9;
}

.winner-announcement {
  margin-top: 2rem;
  animation: slideUp 0.6s ease-out 0.3s both;
}

.winner-badge {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
  font-size: 2rem;
  font-weight: bold;
  color: #2c3e50;
}

.sparkle {
  font-size: 2.5rem;
  animation: sparkle 1s ease-in-out infinite;
}

.winner-text {
  font-size: 2rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.winner-team {
  background: linear-gradient(135deg, var(--team-color, #3498db) 0%, rgba(52, 152, 219, 0.8) 100%);
  color: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.winner-team h3 {
  margin: 0 0 0.5rem 0;
  font-size: 2rem;
  font-weight: bold;
}

.winner-team p {
  margin: 0;
  font-size: 1.2rem;
  opacity: 0.95;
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

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}

@keyframes shuffle {
  0%, 100% {
    transform: translateY(0) rotate(0deg);
  }
  25% {
    transform: translateY(-10px) rotate(-2deg);
  }
  75% {
    transform: translateY(10px) rotate(2deg);
  }
}

@keyframes winnerReveal {
  0% {
    transform: scale(0.8) rotate(-5deg);
    opacity: 0;
  }
  50% {
    transform: scale(1.15) rotate(2deg);
  }
  100% {
    transform: scale(1.1) rotate(0deg);
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes sparkle {
  0%, 100% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }
  50% {
    transform: scale(1.2) rotate(180deg);
    opacity: 0.7;
  }
}
</style>
