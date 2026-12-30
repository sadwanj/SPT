<script setup>
const props = defineProps({
  modelValue: {
    type: String,
    required: true
  },
  options: {
    type: Array,
    required: true
  }
})

const emit = defineEmits(['update:modelValue'])

function select(value) {
  emit('update:modelValue', value)
}

const current = () => props.options.find((option) => option.value === props.modelValue)
</script>

<template>
  <div class="language-selector">
    <span class="language-selector__label" id="speech-language-label">Speak in</span>
    <div class="language-selector__group" role="group" aria-labelledby="speech-language-label">
      <button
        v-for="option in options"
        :key="option.value"
        type="button"
        class="language-selector__option"
        :class="{ 'is-selected': option.value === modelValue }"
        :aria-pressed="option.value === modelValue"
        :title="`${option.label} (${option.value})`"
        @click="select(option.value)"
      >
        <span class="language-selector__name">{{ option.native }}</span>
        <span class="language-selector__code">{{ option.value }}</span>
      </button>
    </div>
    <p class="language-selector__hint" aria-live="polite">
      Recognition uses
      <strong>{{ current() ? current().label : 'English' }}</strong
      >.
    </p>
  </div>
</template>

<style scoped>
.language-selector {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.75rem;
}

.language-selector__label {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.language-selector__group {
  display: inline-flex;
  padding: 3px;
  gap: 3px;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: 999px;
}

.language-selector__option {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.85rem;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--text-muted);
  font: inherit;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease, box-shadow 0.18s ease;
}

.language-selector__option:hover {
  color: var(--text);
  background: rgba(79, 70, 229, 0.08);
}

.language-selector__option.is-selected {
  background: var(--surface);
  color: var(--accent-strong);
  box-shadow: 0 1px 2px rgba(19, 26, 43, 0.12);
}

.language-selector__code {
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--text-muted);
  opacity: 0.8;
}

.language-selector__option.is-selected .language-selector__code {
  color: var(--accent);
}

.language-selector__hint {
  flex-basis: 100%;
  margin: 0;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.language-selector__hint strong {
  color: var(--text);
  font-weight: 600;
}

@media (max-width: 480px) {
  .language-selector__hint {
    flex-basis: auto;
  }
}
</style>
