<script setup>
import { computed, reactive, ref } from 'vue'
import VoiceInput from './VoiceInput.vue'

const props = defineProps({
  language: { type: String, default: 'en-US' },
  languageLabel: { type: String, default: 'English' }
})

const FIELDS = [
  {
    key: 'fullName',
    id: 'full-name',
    label: 'Full Name',
    placeholder: 'e.g. Ayesha Rahman',
    autocomplete: 'name',
    required: true
  },
  {
    key: 'email',
    id: 'email',
    label: 'Email Address',
    type: 'email',
    placeholder: 'you@example.com',
    autocomplete: 'email',
    required: true
  },
  {
    key: 'phone',
    id: 'phone',
    label: 'Phone Number',
    type: 'tel',
    placeholder: '+880 1XXX XXXXXX',
    autocomplete: 'tel'
  },
  {
    key: 'address',
    id: 'address',
    label: 'Address',
    multiline: true,
    rows: 3,
    placeholder: 'House, road, area, city',
    autocomplete: 'street-address'
  },
  {
    key: 'notes',
    id: 'notes',
    label: 'Additional Notes',
    multiline: true,
    rows: 3,
    placeholder: 'Anything else we should know?'
  }
]

const form = reactive({
  fullName: '',
  email: '',
  phone: '',
  address: '',
  notes: ''
})

const errors = reactive({})
const submitted = ref(null)

const filledCount = computed(
  () => Object.values(form).filter((value) => value.trim().length > 0).length
)

const isDirty = computed(() => filledCount.value > 0)

const summary = computed(() => {
  if (!submitted.value) return []
  return FIELDS.map((field) => ({
    label: field.label,
    value: form[field.key].trim()
  }))
})

function clearErrors() {
  Object.keys(errors).forEach((key) => {
    delete errors[key]
  })
}

function validate() {
  clearErrors()
  if (!form.fullName.trim()) errors.fullName = 'Please enter your full name.'
  const email = form.email.trim()
  if (!email) errors.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = 'Enter a valid email address.'
  return Object.keys(errors).length === 0
}

function handleSubmit() {
  if (!validate()) return
  submitted.value = {
    at: new Date().toLocaleString()
  }
  // No backend in this version: the collected data is logged for reference.
  console.log('Voice form submission', { ...form })
}

function resetForm() {
  FIELDS.forEach((field) => {
    form[field.key] = ''
  })
  clearErrors()
  submitted.value = null
}

function backToForm() {
  submitted.value = null
}
</script>

<template>
  <section class="card" aria-labelledby="form-heading">
    <div class="card__head">
      <div>
        <h2 id="form-heading" class="card__title">Your details</h2>
        <p class="card__subtitle">
          Type normally, or tap the microphone on any field and speak. Spoken text is added to the
          end of what is already there.
        </p>
      </div>
      <p class="card__progress" v-if="isDirty" aria-live="polite">
        {{ filledCount }} of {{ FIELDS.length }} filled
      </p>
    </div>

    <!-- Confirmation view -->
    <div v-if="submitted" class="confirmation">
      <div class="confirmation__badge" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path
            d="M5 12.5l4.5 4.5L19 7"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>
      <h3 class="confirmation__title">Submission received</h3>
      <p class="confirmation__meta">Captured {{ submitted.at }}</p>

      <dl class="confirmation__list">
        <div v-for="entry in summary" :key="entry.label" class="confirmation__row">
          <dt>{{ entry.label }}</dt>
          <dd :class="{ 'is-empty': !entry.value }">{{ entry.value || '—' }}</dd>
        </div>
      </dl>

      <div class="actions">
        <button type="button" class="btn btn--ghost" @click="backToForm">Back to form</button>
        <button type="button" class="btn btn--primary" @click="resetForm">Start over</button>
      </div>
    </div>

    <!-- Form view -->
    <form v-else class="form" novalidate @submit.prevent="handleSubmit">
      <VoiceInput
        v-for="field in FIELDS"
        :key="field.key"
        v-model="form[field.key]"
        :id="field.id"
        :label="field.label"
        :placeholder="field.placeholder"
        :type="field.type || 'text'"
        :autocomplete="field.autocomplete || 'off'"
        :multiline="Boolean(field.multiline)"
        :rows="field.rows || 3"
        :required="Boolean(field.required)"
        :language="language"
        :language-label="languageLabel"
        :error="errors[field.key] || ''"
      />

      <div class="actions actions--footer">
        <button
          type="button"
          class="btn btn--ghost"
          :disabled="!isDirty"
          @click="resetForm"
        >
          Reset Form
        </button>
        <button type="submit" class="btn btn--primary">Submit</button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: 1.5rem clamp(1rem, 3vw, 1.9rem) 1.6rem;
}

.card__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  padding-bottom: 1rem;
  margin-bottom: 0.4rem;
  border-bottom: 1px solid var(--border);
}

.card__title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.card__subtitle {
  margin: 0.3rem 0 0;
  max-width: 46ch;
  font-size: 0.84rem;
  line-height: 1.5;
  color: var(--text-muted);
}

.card__progress {
  margin: 0;
  padding: 0.2rem 0.6rem;
  font-size: 0.74rem;
  font-weight: 600;
  color: var(--accent-strong);
  background: var(--accent-soft);
  border-radius: 999px;
  white-space: nowrap;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.6rem;
}

.actions--footer {
  margin-top: 1.1rem;
  padding-top: 1.1rem;
  border-top: 1px solid var(--border);
}

.btn {
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  padding: 0.62rem 1.25rem;
  border-radius: 10px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease,
    transform 0.15s ease, box-shadow 0.18s ease;
}

.btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.btn--primary {
  background: linear-gradient(160deg, var(--accent), var(--accent-strong));
  color: #fff;
  box-shadow: 0 10px 22px -14px rgba(67, 56, 202, 1);
}

.btn--primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 26px -14px rgba(67, 56, 202, 1);
}

.btn--primary:active {
  transform: translateY(0);
}

.btn--ghost {
  background: var(--surface);
  border-color: var(--border-strong);
  color: var(--text-muted);
}

.btn--ghost:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent-strong);
  background: var(--accent-soft);
}

.btn--ghost:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.confirmation {
  padding: 1.4rem 0 0.2rem;
  animation: rise 0.25s ease;
}

.confirmation__badge {
  display: grid;
  place-items: center;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 50%;
  background: var(--success-soft);
  color: var(--success);
}

.confirmation__badge svg {
  width: 1.4rem;
  height: 1.4rem;
}

.confirmation__title {
  margin: 0.8rem 0 0.2rem;
  font-size: 1.05rem;
  font-weight: 700;
}

.confirmation__meta {
  margin: 0 0 1.1rem;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.confirmation__list {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  margin: 0 0 1.4rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.confirmation__row {
  display: grid;
  grid-template-columns: minmax(9rem, 13rem) 1fr;
  gap: 0.75rem;
  padding: 0.65rem 0.9rem;
  font-size: 0.88rem;
  background: var(--surface);
}

.confirmation__row:nth-child(odd) {
  background: var(--surface-muted);
}

.confirmation__row dt {
  font-weight: 600;
  color: var(--text-muted);
}

.confirmation__row dd {
  margin: 0;
  color: var(--text);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.confirmation__row dd.is-empty {
  color: var(--text-faint);
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 520px) {
  .confirmation__row {
    grid-template-columns: 1fr;
    gap: 0.15rem;
  }

  .actions {
    justify-content: stretch;
  }

  .btn {
    flex: 1 1 auto;
  }
}
</style>
