<template>
  <div class="draft-results">
    <div class="results-content">
      <div class="teams-display">
        <div v-for="team in teams" :key="team.id" class="team-result">
          <div class="team-header" :style="{ '--team-color': getTeamColor(team.id) }">
            <h3>{{ team.name }}</h3>
            <div class="team-captain">Captain: {{ getCaptainName(team.id) || 'Not set' }}</div>
            <div class="team-count">{{ team.players.length }} players</div>
            <div class="team-handicap" v-if="getTeamAverageHandicap(team.id) !== null">
              Avg Handicap: {{ getTeamAverageHandicap(team.id) }}
            </div>
            <div class="team-handicap" v-else-if="team.players.length > 0">
              Avg Handicap: N/A
            </div>
          </div>
          <div class="team-players">
            <transition-group name="player-list" tag="div" class="players-list">
              <PlayerCard
                v-for="player in team.players"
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

      <div class="results-sidebar">
        <DraftReplay :pick-history="draftState.pickHistory" />
        
        <div class="draft-summary">
          <h3>Draft Summary</h3>
          <div class="summary-stats">
            <div class="stat-item">
              <span class="stat-label">Total Players:</span>
              <span class="stat-value">{{ players.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Total Teams:</span>
              <span class="stat-value">{{ teams.length }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Draft Type:</span>
              <span class="stat-value">{{ draftSettings.draftType === 'snake' ? 'Snake' : 'Linear' }}</span>
            </div>
          </div>
        </div>

        <button @click="resetDraft" class="btn btn-secondary">Start New Draft</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useDraftStore } from '../stores/draftStore.js'
import PlayerCard from './PlayerCard.vue'
import DraftReplay from './DraftReplay.vue'

const store = useDraftStore()

const teams = computed(() => store.teams)
const players = computed(() => store.players)
const draftState = computed(() => store.draftState)
const draftSettings = computed(() => store.draftSettings)

const teamColors = [
  '#3498db', '#e74c3c', '#2ecc71', '#f39c12',
  '#9b59b6', '#1abc9c', '#e67e22', '#34495e'
]

const getTeamColor = (teamId) => {
  const index = parseInt(teamId.split('-')[1]) - 1
  return teamColors[index % teamColors.length]
}

const getCaptainName = (teamId) => {
  return store.getCaptainName(teamId)
}

const getTeamAverageHandicap = (teamId) => {
  return store.getTeamAverageHandicap(teamId)
}

const resetDraft = () => {
  if (confirm('Are you sure you want to start a new draft? This will reset all teams.')) {
    store.resetDraft()
    emit('reset')
  }
}

const emit = defineEmits(['reset'])
</script>

<style scoped>
.draft-results {
  padding: 2rem;
}

.results-content {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
}

.teams-display {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 2rem;
}

.team-result {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.team-header {
  background: var(--team-color);
  color: white;
  padding: 1.5rem;
  text-align: center;
}

.team-header h3 {
  margin: 0 0 0.5rem 0;
  font-size: 1.5rem;
}

.team-captain,
.team-count {
  font-size: 0.9rem;
  opacity: 0.9;
}

.team-handicap {
  font-size: 0.9rem;
  opacity: 0.9;
  margin-top: 0.25rem;
  font-weight: 500;
}

.team-players {
  padding: 1rem;
}

.players-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
}

.results-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.draft-summary {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.draft-summary h3 {
  margin: 0 0 1rem 0;
  color: #2c3e50;
}

.summary-stats {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  border-bottom: 1px solid #ecf0f1;
}

.stat-label {
  color: #7f8c8d;
}

.stat-value {
  font-weight: bold;
  color: #2c3e50;
}

.btn {
  padding: 0.75rem 1.5rem;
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
  width: 100%;
}

.btn-secondary:hover {
  background: #7f8c8d;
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
</style>
