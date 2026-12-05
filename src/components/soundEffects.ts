let audioContext: AudioContext | null = null
let audioSupportWarningShown = false

function getAudioContext(enabled: boolean) {
  if (!enabled) {
    return null
  }

  if (typeof window === 'undefined' || !window.AudioContext) {
    if (!audioSupportWarningShown) {
      console.warn('Game sounds are unavailable because Web Audio is not supported.')
      audioSupportWarningShown = true
    }
    return null
  }

  audioContext ??= new window.AudioContext()

  if (audioContext.state === 'suspended') {
    void audioContext.resume().catch((error: unknown) => {
      console.error('Could not resume game audio.', error)
    })
  }

  return audioContext
}

function playTone(
  context: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
  volume: number,
  type: OscillatorType,
  endFrequency = frequency,
) {
  const oscillator = context.createOscillator()
  const gain = context.createGain()

  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, startTime)
  if (endFrequency !== frequency) {
    oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration)
  }

  gain.gain.setValueAtTime(0.0001, startTime)
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(startTime)
  oscillator.stop(startTime + duration)
}

export function playBetSound(enabled: boolean) {
  const context = getAudioContext(enabled)
  if (!context) {
    return
  }

  const now = context.currentTime
  playTone(context, 660, now, 0.12, 0.035, 'triangle')
  playTone(context, 880, now + 0.055, 0.16, 0.025, 'sine')
}

export function playRoundStartSound(enabled: boolean) {
  const context = getAudioContext(enabled)
  if (!context) {
    return
  }

  const now = context.currentTime
  playTone(context, 587.33, now, 0.42, 0.04, 'sine')
  playTone(context, 880, now + 0.035, 0.38, 0.025, 'sine')
  playTone(context, 1174.66, now + 0.07, 0.32, 0.018, 'sine')
}

export function playCardFlipSound(enabled: boolean) {
  const context = getAudioContext(enabled)
  if (!context) {
    return
  }

  playTone(context, 760, context.currentTime, 0.09, 0.018, 'triangle', 360)
}
