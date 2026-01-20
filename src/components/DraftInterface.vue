<template>
  <div class="draft-interface">
    <div class="draft-main">
      <!-- Left: Team 1 -->
      <div 
        v-if="team1" 
        class="team-column team-left"
        :class="{ 'active-turn': currentTeam === team1.id }"
        :style="currentTeam === team1.id ? { '--team-color': getTeamColor(team1.id) } : {}"
      >
        <div class="team-header" :style="{ '--team-color': getTeamColor(team1.id) }">
          <h3>{{ getTeamName(team1.id) }}</h3>
          <div class="team-captain">{{ getCaptainName(team1.id) || 'Not set' }}</div>
          <div class="team-count">{{ team1.players.length || 0 }} players</div>
          <div class="team-handicap" v-if="getTeamAverageHandicap(team1.id) !== null">
            Avg Handicap: {{ getTeamAverageHandicap(team1.id) }}
          </div>
          <div class="team-handicap" v-else-if="team1.players.length > 0">
            Avg Handicap: N/A
          </div>
        </div>
        <div class="team-roster">
          <div v-if="team1.players.length === 0" class="empty-roster">
            No players yet
          </div>
          <transition-group name="player-list" tag="div" class="roster-list">
            <PlayerCard
              v-for="player in team1.players"
              :key="player.id"
              :player="player"
              :is-available="false"
              :is-captain="store.isCaptain(player.id)"
              class="player-list-item"
            />
          </transition-group>
        </div>
      </div>

      <!-- Middle: Current Turn & Available Players -->
      <div class="draft-center">
        <div class="draft-controls">
          <div class="draft-info">
            <span>Pick {{ draftState.currentPick + 1 }} of {{ totalPicks }}</span>
            <span>{{ picksRemaining }} remaining</span>
          </div>
          <button 
            @click="handleUndo" 
            class="btn btn-secondary btn-small"
            :disabled="!draftState.canUndo"
          >
            Undo Last Pick
          </button>
        </div>
        
        <div 
          v-if="currentTeam" 
          class="current-turn-wrapper"
        >
          <div 
            class="turn-indicator"
            :class="{ 'arrow-left': currentTeam === team1?.id, 'arrow-right': currentTeam === team2?.id }"
          >
            {{ currentTeam === team1?.id ? '←' : currentTeam === team2?.id ? '→' : '' }}
          </div>
          <div 
            class="current-turn" 
            :style="{ '--team-color': getTeamColor(currentTeam) }"
            :class="{ 'team-left-active': currentTeam === team1?.id, 'team-right-active': currentTeam === team2?.id }"
          >
            <div class="turn-content">
            <div class="turn-label">Current Turn</div>
            <div class="team-highlight">
              {{ getTeamName(currentTeam) }}
            </div>
            <div class="captain-name">{{ getCaptainName(currentTeam) }}</div>
            <div class="timer-in-turn">
              <CountdownTimer 
                :time-left="pickTimeLeft" 
                label="Time Remaining"
              />
            </div>
          </div>
        </div>
        </div>

        <div class="available-players">
          <h3>Available Players</h3>
          <div v-if="availablePlayers.length === 0" class="empty-state">
            All players have been selected!
          </div>
          <div v-else class="players-grid">
            <transition-group name="player-list" tag="div" class="players-grid">
              <PlayerCard
                v-for="player in availablePlayers"
                :key="player.id"
                :player="player"
                :is-available="true"
                :is-clickable="true"
                :is-captain="false"
                @click="handlePick"
                class="player-list-item"
              />
            </transition-group>
          </div>
        </div>
      </div>

      <!-- Right: Team 2 -->
      <div 
        v-if="team2" 
        class="team-column team-right"
        :class="{ 'active-turn': currentTeam === team2.id }"
        :style="currentTeam === team2.id ? { '--team-color': getTeamColor(team2.id) } : {}"
      >
        <div class="team-header" :style="{ '--team-color': getTeamColor(team2.id) }">
          <h3>{{ getTeamName(team2.id) }}</h3>
          <div class="team-captain">{{ getCaptainName(team2.id) || 'Not set' }}</div>
          <div class="team-count">{{ team2.players.length || 0 }} players</div>
          <div class="team-handicap" v-if="getTeamAverageHandicap(team2.id) !== null">
            Avg Handicap: {{ getTeamAverageHandicap(team2.id) }}
          </div>
          <div class="team-handicap" v-else-if="team2.players.length > 0">
            Avg Handicap: N/A
          </div>
        </div>
        <div class="team-roster">
          <div v-if="team2.players.length === 0" class="empty-roster">
            No players yet
          </div>
          <transition-group name="player-list" tag="div" class="roster-list">
            <PlayerCard
              v-for="player in team2.players"
              :key="player.id"
              :player="player"
              :is-available="false"
              :is-captain="store.isCaptain(player.id)"
              class="player-list-item"
            />
          </transition-group>
        </div>
      </div>
    </div>

    <!-- Bottom: Pick History -->
    <div class="draft-footer">
      <div class="pick-history">
        <h3>Pick History</h3>
        <div class="history-list">
          <div 
            v-for="pick in draftState.pickHistory.slice().reverse()" 
            :key="pick.pickNumber"
            class="history-item"
          >
            <span class="pick-num">#{{ pick.pickNumber }}</span>
            <span class="pick-details">
              <strong>{{ pick.captainName || pick.teamName }}</strong> selected <strong>{{ pick.playerName }}</strong>
              <span v-if="pick.autoPick" class="auto-pick-badge">Auto</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useDraftStore } from '../stores/draftStore.js'
import CountdownTimer from './CountdownTimer.vue'
import PlayerCard from './PlayerCard.vue'

const store = useDraftStore()

const pickTimeLeft = ref(store.draftSettings.selectionTime)
let timeInterval = null

const draftState = computed(() => store.draftState)
const currentTeam = computed(() => store.currentTeam)
const availablePlayers = computed(() => store.availablePlayers)
const totalPicks = computed(() => store.totalPicks)
const picksRemaining = computed(() => store.picksRemaining)
const draftSettings = computed(() => store.draftSettings)
const teams = computed(() => store.teams)
const team1 = computed(() => teams.value[0])
const team2 = computed(() => teams.value[1])

const teamColors = [
  '#3498db', '#e74c3c', '#2ecc71', '#f39c12',
  '#9b59b6', '#1abc9c', '#e67e22', '#34495e'
]

const getTeamColor = (teamId) => {
  if (!teamId) return teamColors[0]
  const index = parseInt(teamId.split('-')[1]) - 1
  return teamColors[index % teamColors.length]
}

const getTeamName = (teamId) => {
  if (!teamId) return 'Unknown'
  const team = teams.value.find(t => t.id === teamId)
  return team ? team.name : 'Unknown'
}

const getCaptainName = (teamId) => {
  if (!teamId) return 'Captain: Not set'
  const captainName = store.getCaptainName(teamId)
  return captainName ? `Captain: ${captainName}` : 'Captain: Not set'
}

const getTeamAverageHandicap = (teamId) => {
  if (!teamId) return null
  return store.getTeamAverageHandicap(teamId)
}

const handlePick = (playerId) => {
  store.makePick(playerId)
  resetTimer()
}

const handleUndo = () => {
  if (store.undoLastPick()) {
    resetTimer()
  }
}

const resetTimer = () => {
  pickTimeLeft.value = store.draftSettings.selectionTime
  startTimer()
}

const startTimer = () => {
  if (timeInterval) clearInterval(timeInterval)
  
  if (store.draftState.status !== 'active') return
  
  pickTimeLeft.value = store.draftSettings.selectionTime
  
  timeInterval = setInterval(() => {
    if (store.draftState.status === 'active') {
      pickTimeLeft.value = Math.max(0, pickTimeLeft.value - 1)
      
      if (pickTimeLeft.value === 0) {
        clearInterval(timeInterval)
        timeInterval = null
      }
    } else {
      clearInterval(timeInterval)
      timeInterval = null
    }
  }, 1000)
}

watch(() => store.draftState.currentPick, () => {
  if (store.draftState.status === 'active') {
    resetTimer()
  }
})

watch(() => store.draftState.status, (newStatus) => {
  if (newStatus === 'active') {
    startTimer()
  } else {
    if (timeInterval) clearInterval(timeInterval)
  }
})

onMounted(() => {
  if (store.draftState.status === 'active') {
    startTimer()
  }
})

onUnmounted(() => {
  if (timeInterval) clearInterval(timeInterval)
})
</script>

<style scoped>
.draft-interface {
  padding: 0.75rem;
}

.draft-header h2 {
  margin: 0 0 0.25rem 0;
  color: #2c3e50;
  font-size: 1.25rem;
}

.draft-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 0.5rem 0.75rem;
  margin-bottom: 0.75rem;
}

.draft-info {
  display: flex;
  gap: 0.75rem;
  font-size: 0.85rem;
  color: white;
}

.draft-main {
  display: grid;
  grid-template-columns: 1fr 2fr 1fr;
  gap: 0.75rem;
}

.team-column {
  display: flex;
  flex-direction: column;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  transition: all 0.3s ease;
}

.team-column.active-turn {
  box-shadow: 0 0 0 4px var(--team-color, #3498db), 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: scale(1.02);
  animation: team-pulse 2s ease-in-out infinite;
}

.team-header {
  background: var(--team-color, #3498db);
  color: white;
  padding: 0.75rem;
  text-align: center;
}

.team-header h3 {
  margin: 0 0 0.25rem 0;
  font-size: 1.1rem;
}

.team-captain {
  font-size: 0.75rem;
  opacity: 0.9;
  margin-bottom: 0.15rem;
}

.team-count {
  font-size: 0.7rem;
  opacity: 0.8;
}

.team-handicap {
  font-size: 0.75rem;
  opacity: 0.9;
  margin-top: 0.15rem;
  font-weight: 500;
}

.team-roster {
  flex: 1;
  padding: 0.5rem;
  overflow-y: auto;
  min-height: 0;
}

.empty-roster {
  text-align: center;
  padding: 1rem;
  color: #7f8c8d;
  font-style: italic;
  font-size: 0.85rem;
}

.roster-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.draft-center {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.current-turn-wrapper {
  position: relative;
}

.current-turn {
  background: linear-gradient(135deg, var(--team-color, #3498db) 0%, var(--team-color, #3498db) 100%);
  border-radius: 8px;
  padding: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2), 0 0 0 3px rgba(255, 255, 255, 0.1);
  position: relative;
  overflow: hidden;
  animation: pulse-glow 2s ease-in-out infinite;
  border: 2px solid rgba(255, 255, 255, 0.3);
}

.current-turn::before {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
  animation: rotate-shine 3s linear infinite;
  pointer-events: none;
}

.current-turn.team-left-active {
  border-left: 6px solid white;
}

.current-turn.team-right-active {
  border-right: 6px solid white;
}

.turn-indicator {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  font-size: 4rem;
  color: white;
  font-weight: bold;
  opacity: 0.9;
  z-index: 10;
  transition: left 0.3s ease, right 0.3s ease;
  pointer-events: none;
  line-height: 1;
}

.turn-indicator.arrow-left {
  left: 10px;
  right: auto;
  animation: bounce-left 1s ease-in-out infinite;
}

.turn-indicator.arrow-right {
  right: 10px;
  left: auto;
  animation: bounce-right 1s ease-in-out infinite;
}

.turn-content {
  text-align: center;
  position: relative;
  z-index: 1;
}

.turn-label {
  font-size: 0.7rem;
  color: rgba(255, 255, 255, 0.9);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 0.25rem;
  font-weight: 600;
}

.team-highlight {
  font-size: 1.75rem;
  font-weight: bold;
  color: white;
  margin-bottom: 0.25rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  animation: fadeIn 0.5s ease;
}

.captain-name {
  font-size: 0.9rem;
  color: rgba(255, 255, 255, 0.95);
  font-weight: 500;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
  margin-bottom: 0.5rem;
}

.timer-in-turn {
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.timer-in-turn :deep(.timer-display) {
  color: white;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.timer-in-turn :deep(.timer-label) {
  color: rgba(255, 255, 255, 0.9);
}

.timer-in-turn :deep(.countdown-timer.urgent .timer-display) {
  color: #ffeb3b;
  text-shadow: 0 0 10px rgba(255, 235, 59, 0.5);
}

.timer-in-turn :deep(.countdown-timer.pulsing .timer-display) {
  animation: pulse 1s ease-in-out infinite;
}

.available-players h3 {
  margin: 0 0 0.5rem 0;
  color: white;
  font-size: 1rem;
}

.players-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.players-grid .player-card {
  flex: 0 0 auto;
  min-width: 140px;
}

.empty-state {
  text-align: center;
  padding: 1rem;
  color: #7f8c8d;
  background: white;
  border-radius: 8px;
  font-size: 0.85rem;
}

.draft-footer {
  margin-top: 0.75rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-secondary {
  background: #95a5a6;
  color: white;
}

.btn-secondary:hover:not(:disabled) {
  background: #7f8c8d;
}

.btn-secondary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-small {
  padding: 0.5rem 1rem;
  font-size: 0.85rem;
}

.pick-history {
  background: white;
  border-radius: 8px;
  padding: 0.75rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  max-height: 200px;
  overflow-y: auto;
}

.pick-history h3 {
  margin: 0 0 0.5rem 0;
  color: #2c3e50;
  font-size: 1rem;
}

.history-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.history-item {
  padding: 0.5rem;
  background: #f8f9fa;
  border-radius: 4px;
  display: flex;
  gap: 0.5rem;
  align-items: center;
  animation: slideIn 0.3s ease;
  font-size: 0.85rem;
}

.pick-num {
  font-weight: bold;
  color: #3498db;
  min-width: 40px;
}

.pick-details {
  flex: 1;
  color: #2c3e50;
}

.auto-pick-badge {
  display: inline-block;
  margin-left: 0.5rem;
  padding: 0.2rem 0.5rem;
  background: #f39c12;
  color: white;
  border-radius: 3px;
  font-size: 0.75rem;
}

.player-list-item {
  transition: all 0.3s ease;
}

.player-list-enter-active,
.player-list-leave-active {
  transition: all 0.3s ease;
}

.player-list-enter-from {
  opacity: 0;
  transform: scale(0.8);
}

.player-list-leave-to {
  opacity: 0;
  transform: scale(0.8);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes pulse-glow {
  0%, 100% {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2), 0 0 0 4px rgba(255, 255, 255, 0.1);
  }
  50% {
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3), 0 0 0 8px rgba(255, 255, 255, 0.2);
  }
}

@keyframes rotate-shine {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

@keyframes bounce-left {
  0%, 100% {
    transform: translateY(-50%) translateX(0);
  }
  50% {
    transform: translateY(-50%) translateX(5px);
  }
}

@keyframes bounce-right {
  0%, 100% {
    transform: translateY(-50%) translateX(0);
  }
  50% {
    transform: translateY(-50%) translateX(-5px);
  }
}

@keyframes team-pulse {
  0%, 100% {
    box-shadow: 0 0 0 4px var(--team-color, #3498db), 0 4px 12px rgba(0, 0, 0, 0.15);
  }
  50% {
    box-shadow: 0 0 0 8px var(--team-color, #3498db), 0 4px 16px rgba(0, 0, 0, 0.2);
  }
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}
</style>
