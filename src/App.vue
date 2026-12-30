<script setup>
import { computed, ref } from 'vue'
import LanguageSelector from './components/LanguageSelector.vue'
import VoiceForm from './components/VoiceForm.vue'
import { isSpeechRecognitionSupported } from './composables/useSpeechRecognition'

const LANGUAGES = [
  { value: 'en-US', label: 'English', native: 'English' },
  { value: 'bn-BD', label: 'Bangla', native: 'বাংলা' }
]

const language = ref('en-US')

const languageLabel = computed(() => {
  const match = LANGUAGES.find((option) => option.value === language.value)
  return match ? match.label : 'English'
})
</script>

<template>
  <div class="app">
    <div class="app__glow" aria-hidden="true"></div>

    <main class="app__main">
      <header class="hero">
        <div class="hero__top">
          <div class="hero__brand">
            <span class="hero__mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">
                <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" />
                <path
                  d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3M9 21h6"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.8"
                  stroke-linecap="round"
                />
              </svg>
            </span>
            <div>
              <h1 class="hero__title">Voice Form</h1>
              <p class="hero__tagline">Fill in forms by speaking — English or Bangla.</p>
            </div>
          </div>

          <LanguageSelector v-model="language" :options="LANGUAGES" />
        </div>

        <p v-if="!isSpeechRecognitionSupported" class="notice" role="alert">
          <strong>Voice input is not supported in this browser.</strong>
          You can still type every field. For speech, open this page in Chrome or Edge on desktop or
          Android.
        </p>
      </header>

      <VoiceForm :language="language" :language-label="languageLabel" />

      <footer class="app__footer">
        <p>
          Speech is processed by your browser’s speech service. Bangla recognition depends on
          browser support — if words are missing, switch to English or type instead.
        </p>
      </footer>
    </main>
  </div>
</template>

<style scoped>
.app {
  position: relative;
  min-height: 100vh;
  padding: clamp(1.5rem, 5vw, 3.5rem) 1rem 2.5rem;
  box-sizing: border-box;
  overflow: hidden;
}

.app__glow {
  position: absolute;
  top: -18rem;
  left: 50%;
  width: min(60rem, 130vw);
  height: 34rem;
  transform: translateX(-50%);
  background: radial-gradient(
    closest-side,
    rgba(99, 102, 241, 0.22),
    rgba(99, 102, 241, 0.06) 55%,
    transparent 100%
  );
  pointer-events: none;
}

.app__main {
  position: relative;
  width: 100%;
  max-width: 46rem;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.hero {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.hero__top {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem 1.5rem;
}

.hero__brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.hero__mark {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  flex: 0 0 auto;
  border-radius: 14px;
  color: #fff;
  background: linear-gradient(150deg, var(--accent), var(--accent-strong));
  box-shadow: 0 12px 24px -12px rgba(67, 56, 202, 0.95);
}

.hero__mark svg {
  width: 1.45rem;
  height: 1.45rem;
}

.hero__title {
  margin: 0;
  font-size: clamp(1.4rem, 3.4vw, 1.7rem);
  font-weight: 700;
  letter-spacing: -0.02em;
}

.hero__tagline {
  margin: 0.15rem 0 0;
  font-size: 0.88rem;
  color: var(--text-muted);
}

.notice {
  margin: 0;
  padding: 0.7rem 0.9rem;
  font-size: 0.84rem;
  line-height: 1.5;
  color: var(--warning);
  background: var(--warning-soft);
  border: 1px solid rgba(180, 83, 9, 0.25);
  border-radius: var(--radius-md);
}

.notice strong {
  display: block;
  margin-bottom: 0.1rem;
}

.app__footer p {
  margin: 0;
  padding: 0 0.25rem;
  font-size: 0.76rem;
  line-height: 1.55;
  color: var(--text-faint);
  text-align: center;
}

@media (max-width: 560px) {
  .hero__top {
    flex-direction: column;
  }
}
</style>
