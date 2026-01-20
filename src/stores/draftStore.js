import { defineStore } from 'pinia'
import { saveToLocalStorage, loadFromLocalStorage } from '../utils/localStorage.js'
import { calculatePickOrder, getCurrentTeam, getNextPick } from '../utils/draftLogic.js'
import { playSound } from '../utils/sounds.js'

export const useDraftStore = defineStore('draft', {
  state: () => {
    const saved = loadFromLocalStorage()
    return {
      players: saved.players || [],
      teams: saved.teams || [],
      draftSettings: saved.draftSettings || {
        selectionTime: 60,
        countdownDuration: 10,
        draftOrder: 'random',
        draftType: 'snake'
      },
      draftState: saved.draftState || {
        status: 'setup',
        currentPick: 0,
        pickHistory: [],
        canUndo: false,
        previousState: null
      },
      pickOrder: saved.pickOrder || [],
      countdownTimer: null,
      pickTimer: null
    }
  },

  getters: {
    availablePlayers: (state) => {
      // Exclude players already on teams AND captains (captains are pre-assigned)
      const captainIds = state.teams.map(t => t.captainId).filter(Boolean)
      return state.players.filter(p => !p.teamId && !captainIds.includes(p.id))
    },
    currentTeam: (state) => {
      if (state.draftState.status !== 'active') return null
      return getCurrentTeam(state.pickOrder, state.draftState.currentPick, state.draftSettings.draftType)
    },
    totalPicks: (state) => {
      // Total picks = all players minus captains (captains are pre-assigned)
      const captainIds = state.teams.map(t => t.captainId).filter(Boolean)
      return state.players.length - captainIds.length
    },
    picksRemaining: (state) => {
      const captainIds = state.teams.map(t => t.captainId).filter(Boolean)
      const totalDraftable = state.players.length - captainIds.length
      return totalDraftable - state.draftState.currentPick
    },
    isDraftComplete: (state) => {
      const captainIds = state.teams.map(t => t.captainId).filter(Boolean)
      const totalDraftable = state.players.length - captainIds.length
      return state.draftState.currentPick >= totalDraftable && state.draftState.status === 'active'
    },
    teamBalances: (state) => {
      return state.teams.map(team => ({
        id: team.id,
        name: team.name,
        count: team.players.length
      }))
    },
    getCaptainName: (state) => (teamId) => {
      const team = state.teams.find(t => t.id === teamId)
      if (!team || !team.captainId) return null
      const player = state.players.find(p => p.id === team.captainId)
      return player ? player.name : null
    },
    isCaptain: (state) => (playerId) => {
      return state.teams.some(team => team.captainId === playerId)
    },
    getTeamAverageHandicap: (state) => (teamId) => {
      const team = state.teams.find(t => t.id === teamId)
      if (!team || !team.players || team.players.length === 0) return null
      
      const handicaps = team.players
        .map(p => {
          const player = state.players.find(pl => pl.id === p.id)
          return player?.handicap
        })
        .filter(h => h !== null && h !== undefined && !isNaN(h))
      
      if (handicaps.length === 0) return null
      
      const sum = handicaps.reduce((acc, h) => acc + h, 0)
      return Math.round((sum / handicaps.length) * 10) / 10 // Round to 1 decimal
    }
  },

  actions: {
    addPlayer(player) {
      const newPlayer = {
        id: Date.now().toString(),
        name: player.name,
        image: player.image || null,
        handicap: player.handicap || null,
        lastRanking: player.lastRanking || null,
        teamId: null
      }
      this.players.push(newPlayer)
      this.saveState()
    },

    updatePlayer(playerId, updates) {
      const index = this.players.findIndex(p => p.id === playerId)
      if (index !== -1) {
        this.players[index] = { ...this.players[index], ...updates }
        this.saveState()
      }
    },

    removePlayer(playerId) {
      this.players = this.players.filter(p => p.id !== playerId)
      this.saveState()
    },

    configureTeams(teamsData) {
      this.teams = teamsData.map((team, index) => ({
        id: team.id || `team-${index + 1}`,
        name: team.name,
        captainId: team.captainId || team.captain || null, // Support migration from old format
        players: team.players || []
      }))
      this.saveState()
    },

    setDraftSettings(settings) {
      this.draftSettings = { ...this.draftSettings, ...settings }
      this.saveState()
    },

    initializeDraft() {
      if (this.players.length === 0 || this.teams.length === 0) {
        return false
      }

      // Assign captains to their teams before draft starts
      this.teams.forEach(team => {
        if (team.captainId) {
          const captain = this.players.find(p => p.id === team.captainId)
          if (captain && !captain.teamId) {
            captain.teamId = team.id
            if (!team.players) {
              team.players = []
            }
            team.players.push(captain)
            
            // Record captain assignment in history
            this.draftState.pickHistory.push({
              pickNumber: 0,
              teamId: team.id,
              teamName: team.name,
              captainName: captain.name,
              playerId: captain.id,
              playerName: captain.name,
              timestamp: Date.now(),
              autoPick: true,
              isCaptain: true
            })
          }
        }
      })

      this.pickOrder = calculatePickOrder(this.teams, this.draftSettings.draftOrder)
      this.draftState.status = 'countdown'
      this.draftState.currentPick = 0
      this.draftState.canUndo = false
      this.saveState()
      return true
    },

    startDraft() {
      this.draftState.status = 'active'
      this.draftState.currentPick = 0
      this.startPickTimer()
      playSound('turn')
      
      // Auto-pick the last remaining player if only one is left
      if (this.availablePlayers.length === 1) {
        const lastPlayer = this.availablePlayers[0]
        this.makePick(lastPlayer.id, true)
        return
      }
      
      this.saveState()
    },

    makePick(playerId, isAutoPick = false) {
      if (this.draftState.status !== 'active') return false

      const player = this.players.find(p => p.id === playerId)
      if (!player || player.teamId) return false

      const currentTeamId = this.currentTeam
      if (!currentTeamId) return false

      // Store previous state for undo
      this.draftState.previousState = {
        playerId: player.id,
        previousTeamId: null,
        pickNumber: this.draftState.currentPick
      }

      // Assign player to team
      player.teamId = currentTeamId
      const team = this.teams.find(t => t.id === currentTeamId)
      if (team) {
        team.players.push(player)
      }

      // Get captain name
      const captainName = this.getCaptainName(currentTeamId) || team?.name || 'Unknown'
      
      // Record pick
      const pickRecord = {
        pickNumber: this.draftState.currentPick + 1,
        teamId: currentTeamId,
        teamName: team?.name || '',
        captainName: captainName,
        playerId: player.id,
        playerName: player.name,
        timestamp: Date.now(),
        autoPick: isAutoPick
      }
      this.draftState.pickHistory.push(pickRecord)
      this.draftState.currentPick++
      this.draftState.canUndo = true

      playSound('pick')

      // Check if draft is complete
      if (this.isDraftComplete) {
        this.draftState.status = 'complete'
        this.stopPickTimer()
        playSound('complete')
      } else {
        this.startPickTimer()
        playSound('turn')
        
        // Auto-pick the last remaining player if only one is left
        if (this.availablePlayers.length === 1) {
          const lastPlayer = this.availablePlayers[0]
          this.makePick(lastPlayer.id, true)
          return true
        }
      }

      this.saveState()
      return true
    },

    autoPick() {
      const available = this.availablePlayers
      if (available.length === 0) return false

      const randomIndex = Math.floor(Math.random() * available.length)
      return this.makePick(available[randomIndex].id, true)
    },

    undoLastPick() {
      if (!this.draftState.canUndo || !this.draftState.previousState) return false

      const prev = this.draftState.previousState
      const player = this.players.find(p => p.id === prev.playerId)
      if (!player) return false

      // Remove from team
      const team = this.teams.find(t => t.id === player.teamId)
      if (team) {
        team.players = team.players.filter(p => p.id !== prev.playerId)
      }

      // Restore player
      player.teamId = null

      // Remove from history
      this.draftState.pickHistory.pop()
      this.draftState.currentPick = prev.pickNumber
      this.draftState.canUndo = false
      this.draftState.previousState = null

      this.startPickTimer()
      this.saveState()
      return true
    },

    startPickTimer() {
      this.stopPickTimer()
      let timeLeft = this.draftSettings.selectionTime

      // Play warning sound immediately if starting at 10s or less
      if (timeLeft <= 10 && timeLeft > 0) {
        playSound('warning')
      }

      this.pickTimer = setInterval(() => {
        timeLeft--
        if (timeLeft <= 0) {
          this.stopPickTimer()
          if (timeLeft === 0) {
            playSound('warning')
          }
          if (this.draftState.status === 'active') {
            this.autoPick()
          }
        } else if (timeLeft <= 10 && timeLeft > 0) {
          playSound('warning')
        }
      }, 1000)
    },

    stopPickTimer() {
      if (this.pickTimer) {
        clearInterval(this.pickTimer)
        this.pickTimer = null
      }
    },

    startCountdown(callback) {
      let timeLeft = this.draftSettings.countdownDuration
      this.countdownTimer = setInterval(() => {
        timeLeft--
        if (timeLeft <= 0) {
          this.stopCountdown()
          callback()
        }
      }, 1000)
      return timeLeft
    },

    stopCountdown() {
      if (this.countdownTimer) {
        clearInterval(this.countdownTimer)
        this.countdownTimer = null
      }
    },

    saveState() {
      saveToLocalStorage({
        players: this.players,
        teams: this.teams,
        draftSettings: this.draftSettings,
        draftState: {
          ...this.draftState,
          previousState: null // Don't persist previous state
        },
        pickOrder: this.pickOrder
      })
    },

    resetDraft() {
      // Remove all players from teams (including captains)
      this.players.forEach(p => p.teamId = null)
      this.teams.forEach(t => t.players = [])
      this.draftState = {
        status: 'setup',
        currentPick: 0,
        pickHistory: [],
        canUndo: false,
        previousState: null
      }
      this.pickOrder = []
      this.stopPickTimer()
      this.stopCountdown()
      this.saveState()
    }
  }
})
