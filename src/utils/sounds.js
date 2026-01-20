// Simple sound notification system using Web Audio API
const audioContext = new (window.AudioContext || window.webkitAudioContext)()

function createTone(frequency, duration, type = 'sine') {
  const oscillator = audioContext.createOscillator()
  const gainNode = audioContext.createGain()
  
  oscillator.connect(gainNode)
  gainNode.connect(audioContext.destination)
  
  oscillator.frequency.value = frequency
  oscillator.type = type
  
  gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration)
  
  oscillator.start(audioContext.currentTime)
  oscillator.stop(audioContext.currentTime + duration)
}

export function playSound(type) {
  try {
    switch (type) {
      case 'turn':
        // Pleasant chime for turn change
        createTone(523.25, 0.2, 'sine')
        setTimeout(() => createTone(659.25, 0.2, 'sine'), 100)
        break
      case 'pick':
        // Success sound
        createTone(659.25, 0.15, 'sine')
        setTimeout(() => createTone(783.99, 0.15, 'sine'), 80)
        setTimeout(() => createTone(987.77, 0.2, 'sine'), 160)
        break
      case 'warning':
        // Urgent beep
        createTone(800, 0.1, 'square')
        break
      case 'complete':
        // Celebration sound
        createTone(523.25, 0.2, 'sine')
        setTimeout(() => createTone(659.25, 0.2, 'sine'), 100)
        setTimeout(() => createTone(783.99, 0.2, 'sine'), 200)
        setTimeout(() => createTone(987.77, 0.3, 'sine'), 300)
        break
      default:
        createTone(440, 0.1, 'sine')
    }
  } catch (error) {
    console.warn('Sound playback failed:', error)
  }
}
