import { computed, onBeforeUnmount, ref } from 'vue'

/**
 * Reusable Web Speech API wrapper.
 *
 * One instance per form field. Only a single recognition session may run at a
 * time across the whole app, so starting a session on one field aborts any
 * session that is already running on another.
 */

const SpeechRecognitionEngine =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : undefined

export const isSpeechRecognitionSupported = Boolean(SpeechRecognitionEngine)

export const UNSUPPORTED_MESSAGE =
  'Voice input is not available in this browser. Please type instead, or try Chrome or Edge.'

const ERROR_MESSAGES = {
  'not-allowed': 'Microphone access was denied. Allow it in your browser settings and try again.',
  'service-not-allowed':
    'Speech recognition is blocked by the browser. Check microphone permissions and try again.',
  'audio-capture': 'No microphone was found. Connect a microphone and try again.',
  network: 'The speech service could not be reached. Check your connection and try again.',
  'language-not-supported': 'This language is not supported here. Try switching to English.',
  'no-speech': 'We did not hear anything. Tap the microphone and try again.',
  'audio-busy': 'The microphone is being used by another application. Close it and try again.',
  'bad-grammar': 'Speech recognition could not start. Please try again.',
  'aborted': 'Voice input was stopped.'
}

const DEFAULT_ERROR_MESSAGE = 'Speech recognition failed. Please try again.'
const EMPTY_RESULT_MESSAGE = 'We did not catch any words. Tap the microphone and try again.'

/** The abort handle of whichever field currently owns the microphone. */
let activeAbort = null

export function useSpeechRecognition() {
  const status = ref('idle') // idle | listening | processing | success | error
  const interimTranscript = ref('')
  const finalTranscript = ref('')
  const errorMessage = ref('')

  const isListening = computed(() => status.value === 'listening')
  const isProcessing = computed(() => status.value === 'processing')
  const isActive = computed(
    () => status.value === 'listening' || status.value === 'processing'
  )
  const isSupported = isSpeechRecognitionSupported

  let recognition = null
  let stopRequested = false
  let onFinalResult = null

  function detach(instance) {
    if (!instance) return
    instance.onstart = null
    instance.onresult = null
    instance.onerror = null
    instance.onend = null
  }

  /** Stop recognition without reporting a result. */
  function abort() {
    const instance = recognition
    recognition = null
    onFinalResult = null
    stopRequested = false
    detach(instance)
    if (instance) {
      try {
        instance.abort()
      } catch {
        // Session may already be finished; nothing to clean up.
      }
    }
    if (activeAbort === abort) activeAbort = null
    interimTranscript.value = ''
    status.value = 'idle'
  }

  /** Return to the idle state and clear any feedback. */
  function reset() {
    abort()
    finalTranscript.value = ''
    errorMessage.value = ''
  }

  /** Ask the engine to finish; final results still arrive through onresult. */
  function stop() {
    if (!recognition) return
    stopRequested = true
    status.value = 'processing'
    try {
      recognition.stop()
    } catch {
      abort()
    }
  }

  function fail(message) {
    const instance = recognition
    recognition = null
    onFinalResult = null
    stopRequested = false
    detach(instance)
    if (instance) {
      try {
        instance.abort()
      } catch {
        // Ignore: the engine is already tearing down.
      }
    }
    if (activeAbort === abort) activeAbort = null
    interimTranscript.value = ''
    status.value = 'error'
    errorMessage.value = message
  }

  function start({ lang = 'en-US', onResult = null } = {}) {
    if (!isSupported) {
      fail(UNSUPPORTED_MESSAGE)
      return false
    }

    if (isActive.value) return false

    // A different field is listening: hand the microphone over gracefully.
    if (activeAbort && activeAbort !== abort) activeAbort()

    finalTranscript.value = ''
    interimTranscript.value = ''
    errorMessage.value = ''
    stopRequested = false
    onFinalResult = onResult

    let instance
    try {
      instance = new SpeechRecognitionEngine()
    } catch {
      fail(DEFAULT_ERROR_MESSAGE)
      return false
    }

    instance.lang = lang
    instance.continuous = false
    instance.interimResults = true
    instance.maxAlternatives = 1

    instance.onstart = () => {
      status.value = 'listening'
    }

    instance.onresult = (event) => {
      let interim = ''
      let finalText = finalTranscript.value

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i]
        const text = result[0] ? result[0].transcript : ''
        if (result.isFinal) finalText += text
        else interim += text
      }

      finalTranscript.value = finalText
      interimTranscript.value = interim
      if (!isProcessing.value) status.value = 'listening'
    }

    instance.onerror = (event) => {
      const code = event && event.error ? event.error : 'unknown'
      // Aborts are caused by stop()/abort(); onend decides how they end.
      if (code === 'aborted') return
      const message = ERROR_MESSAGES[code] || DEFAULT_ERROR_MESSAGE
      fail(message)
    }

    instance.onend = () => {
      recognition = null
      detach(instance)
      if (activeAbort === abort) activeAbort = null

      const text = finalTranscript.value.trim()
      interimTranscript.value = ''

      if (text) {
        status.value = 'success'
        if (onFinalResult) onFinalResult(text)
        onFinalResult = null
      } else if (stopRequested) {
        // The user stopped before anything was captured: no error noise.
        status.value = 'idle'
      } else {
        status.value = 'error'
        errorMessage.value = EMPTY_RESULT_MESSAGE
      }

      stopRequested = false
    }

    recognition = instance
    activeAbort = abort

    try {
      instance.start()
      status.value = 'listening'
    } catch {
      fail('Voice input could not start. Wait a moment and try again.')
      return false
    }

    return true
  }

  onBeforeUnmount(() => {
    abort()
  })

  return {
    status,
    interimTranscript,
    finalTranscript,
    errorMessage,
    isListening,
    isProcessing,
    isActive,
    isSupported,
    start,
    stop,
    abort,
    reset
  }
}
