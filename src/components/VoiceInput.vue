<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useSpeechRecognition } from '../composables/useSpeechRecognition'

const props = defineProps({
  modelValue: { type: String, default: '' },
  id: { type: String, required: true },
  label: { type: String, required: true },
  placeholder: { type: String, default: '' },
  type: { type: String, default: 'text' },
  autocomplete: { type: String, default: 'off' },
  multiline: { type: Boolean, default: false },
  rows: { type: Number, default: 3 },
  required: { type: Boolean, default: false },
  language: { type: String, default: 'en-US' },
  languageLabel: { type: String, default: 'English' },
  error: { type: String, default: '' }
})

const emit = defineEmits(['update:modelValue'])

const {
  status,
  interimTranscript,
  errorMessage,
  isListening,
  isProcessing,
  isSupported,
  start,
  stop,
  reset
} = useSpeechRecognition()

const inputRef = ref(null)
const isFocused = ref(false)

let successTimer = null

const hasValue = computed(() => props.modelValue.length > 0)

const isActive = computed(() => isListening.value || isProcessing.value || isFocused.value)

const isInvalid = computed(
  () => Boolean(props.error) || (status.value === 'error' && Boolean(errorMessage.value))
)

const statusText = computed(() => {
  if (!isSupported) return 'Voice input is unavailable in this browser — please type instead.'
  if (status.value === 'listening') return `Listening in ${props.languageLabel}…`
  if (status.value === 'processing') return 'Transcribing your speech…'
  if (status.value === 'success') return 'Voice text added to this field'
  if (status.value === 'error') return errorMessage.value
  if (props.error) return props.error
  return `Tap the mic to dictate in ${props.languageLabel}`
})

const statusClass = computed(() => `status--${isSupported ? status.value : 'unsupported'}`)

const micLabel = computed(() => {
  if (!isSupported) return 'Voice input is not supported in this browser'
  if (isListening.value) return `Stop listening for ${props.label}`
  if (isProcessing.value) return `Transcribing ${props.label}`
  return `Dictate ${props.label}`
})

function updateValue(value) {
  emit('update:modelValue', value)
}

/**
 * Voice results are appended to whatever is already in the field, separated by
 * a space, so spoken text never silently overwrites manual input.
 */
function applyVoiceText(text) {
  const spoken = text.trim()
  if (!spoken) return
  const existing = props.modelValue.trim()
  updateValue(existing ? `${existing} ${spoken}` : spoken)
}

function toggleMic() {
  if (!isSupported) return

  if (isListening.value || isProcessing.value) {
    stop()
    return
  }

  reset()
  const started = start({ lang: props.language, onResult: applyVoiceText })
  if (started && inputRef.value) inputRef.value.focus()
}

function clearField() {
  reset()
  updateValue('')
  if (inputRef.value) inputRef.value.focus()
}

watch(status, (value) => {
  if (successTimer) {
    clearTimeout(successTimer)
    successTimer = null
  }
  if (value === 'success') {
    successTimer = setTimeout(() => {
      successTimer = null
      reset()
    }, 2600)
  }
})

onBeforeUnmount(() => {
  if (successTimer) clearTimeout(successTimer)
})
</script>

<template>
  <div
    class="field"
    :class="{
      'field--active': isActive,
      'field--invalid': isInvalid,
      'field--listening': isListening
    }"
  >
    <div class="field__head">
      <label class="field__label" :for="id">
        {{ label }}
        <span v-if="required" class="field__required" aria-hidden="true">*</span>
      </label>
      <span v-if="hasValue" class="field__badge">Filled</span>
    </div>

    <div class="field__row">
      <div class="field__box">
        <textarea
          v-if="multiline"
          :id="id"
          ref="inputRef"
          class="field__input field__input--area"
          :value="modelValue"
          :placeholder="placeholder"
          :rows="rows"
          :required="required"
          :aria-invalid="isInvalid"
          :aria-describedby="`${id}-status`"
          @input="updateValue($event.target.value)"
          @focus="isFocused = true"
          @blur="isFocused = false"
        />
        <input
          v-else
          :id="id"
          ref="inputRef"
          class="field__input"
          :type="type"
          :value="modelValue"
          :placeholder="placeholder"
          :autocomplete="autocomplete"
          :required="required"
          :aria-invalid="isInvalid"
          :aria-describedby="`${id}-status`"
          @input="updateValue($event.target.value)"
          @focus="isFocused = true"
          @blur="isFocused = false"
        />

        <button
          v-if="hasValue"
          type="button"
          class="field__clear"
          :aria-label="`Clear ${label}`"
          title="Clear this field"
          @click="clearField"
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
            <path
              d="M6 6l8 8M14 6l-8 8"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </button>
      </div>

      <button
        type="button"
        class="mic-button"
        :class="{ 'is-listening': isListening, 'is-processing': isProcessing }"
        :disabled="!isSupported"
        :aria-pressed="isListening"
        :aria-label="micLabel"
        :title="micLabel"
        @click="toggleMic"
      >
        <svg v-if="!isListening && !isProcessing" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
          <path
            d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
        <svg v-else-if="isListening" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
        </svg>
        <span v-else class="mic-button__spinner" aria-hidden="true"></span>
      </button>
    </div>

    <p v-if="interimTranscript" class="field__interim" aria-live="polite">
      <span class="field__interim-label">Hearing</span>
      “{{ interimTranscript }}”
    </p>

    <p
      :id="`${id}-status`"
      class="field__status"
      :class="statusClass"
      role="status"
      aria-live="polite"
    >
      <span class="field__dot" aria-hidden="true"></span>
      <span>{{ statusText }}</span>
    </p>
  </div>
</template>

<style scoped>
.field {
  padding: 0.85rem 1rem 0.9rem;
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  transition: background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.field:hover {
  background: var(--surface-muted);
}

.field--active {
  background: var(--surface-muted);
  border-color: var(--border);
  box-shadow: inset 3px 0 0 var(--accent);
}

.field--listening {
  border-color: rgba(225, 29, 72, 0.35);
  box-shadow: inset 3px 0 0 var(--recording), 0 0 0 3px rgba(225, 29, 72, 0.08);
}

.field--invalid {
  border-color: rgba(192, 57, 43, 0.4);
  box-shadow: inset 3px 0 0 var(--danger);
}

.field__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.4rem;
}

.field__label {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text);
}

.field__required {
  color: var(--recording);
  margin-left: 0.15rem;
}

.field__badge {
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--success);
  background: var(--success-soft);
  border-radius: 999px;
  padding: 0.1rem 0.5rem;
}

.field__row {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
}

.field__box {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
}

.field__input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.68rem 2.4rem 0.68rem 0.8rem;
  font: inherit;
  font-size: 0.95rem;
  color: var(--text);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: 10px;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.field__input--area {
  resize: vertical;
  min-height: 4.4rem;
  line-height: 1.5;
}

.field__input::placeholder {
  color: var(--text-faint);
}

.field__input:hover:not(:disabled) {
  border-color: var(--accent-soft-border);
}

.field__input:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-ring);
}

.field__clear {
  position: absolute;
  top: 0.42rem;
  right: 0.4rem;
  display: grid;
  place-items: center;
  width: 1.75rem;
  height: 1.75rem;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.field__clear svg {
  width: 1rem;
  height: 1rem;
}

.field__clear:hover {
  background: var(--surface-contrast);
  color: var(--text);
}

.mic-button {
  position: relative;
  flex: 0 0 auto;
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  padding: 0;
  border: none;
  border-radius: 12px;
  background: linear-gradient(160deg, var(--accent), var(--accent-strong));
  color: #fff;
  cursor: pointer;
  box-shadow: 0 6px 16px -8px rgba(67, 56, 202, 0.9);
  transition: transform 0.15s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.mic-button svg {
  width: 1.25rem;
  height: 1.25rem;
}

.mic-button:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 10px 20px -8px rgba(67, 56, 202, 0.95);
}

.mic-button:active:not(:disabled) {
  transform: translateY(0) scale(0.97);
}

.mic-button.is-listening {
  background: linear-gradient(160deg, #f43f5e, #be123c);
  box-shadow: 0 8px 22px -8px rgba(225, 29, 72, 0.9);
}

.mic-button.is-listening::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  border: 2px solid var(--recording);
  animation: mic-pulse 1.6s ease-out infinite;
  pointer-events: none;
}

.mic-button.is-processing {
  background: linear-gradient(160deg, #f59e0b, #d97706);
  cursor: progress;
}

.mic-button:disabled {
  background: var(--surface-contrast);
  color: var(--text-faint);
  box-shadow: none;
  cursor: not-allowed;
}

.mic-button__spinner {
  width: 1.05rem;
  height: 1.05rem;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #fff;
  animation: mic-spin 0.8s linear infinite;
}

@keyframes mic-pulse {
  0% {
    transform: scale(1);
    opacity: 0.75;
  }
  70% {
    transform: scale(1.35);
    opacity: 0;
  }
  100% {
    transform: scale(1.35);
    opacity: 0;
  }
}

@keyframes mic-spin {
  to {
    transform: rotate(360deg);
  }
}

.field__interim {
  margin: 0.5rem 0 0;
  padding: 0.45rem 0.65rem;
  font-size: 0.85rem;
  color: var(--text);
  background: var(--accent-soft);
  border-left: 3px solid var(--accent);
  border-radius: 0 8px 8px 0;
  animation: fade-in 0.2s ease;
}

.field__interim-label {
  display: inline-block;
  margin-right: 0.4rem;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--accent-strong);
}

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(-2px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.field__status {
  display: flex;
  align-items: flex-start;
  gap: 0.4rem;
  margin: 0.5rem 0 0;
  font-size: 0.78rem;
  line-height: 1.35;
  color: var(--text-muted);
}

.field__dot {
  flex: 0 0 auto;
  width: 0.42rem;
  height: 0.42rem;
  margin-top: 0.32rem;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.6;
}

.status--listening {
  color: var(--recording);
  font-weight: 600;
}

.status--listening .field__dot {
  opacity: 1;
  animation: dot-blink 1.2s ease-in-out infinite;
}

.status--processing {
  color: #b45309;
  font-weight: 600;
}

.status--success {
  color: var(--success);
  font-weight: 600;
}

.status--error,
.status--unsupported {
  color: var(--danger);
}

@keyframes dot-blink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.25;
  }
}
</style>
