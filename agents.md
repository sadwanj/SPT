AGENT.md
Project: Voice-Filled Form
1. Project Overview

Build a simple, modern web application that allows users to fill out form fields using their voice.

The primary goal is to make form completion easier through speech recognition, supporting both English and Bangla.

For the initial version, this is a frontend-only application. Do not introduce a backend, database, authentication, or unnecessary infrastructure.

2. Preferred Technology Stack

Use the following technologies:

Frontend Framework: Vue.js 3
Language: JavaScript
Build Tool: Vite
Styling: CSS (clean, modern, responsive design)
Speech Recognition: Web Speech API
Architecture: Vue Composition API with <script setup>

Use native browser capabilities wherever possible. Avoid unnecessary dependencies.

3. Core Features
3.1 Voice Input

Each form field must have its own microphone button.

When a user clicks a microphone button:

Request microphone permission if necessary.
Start speech recognition.
Listen to the user's voice.
Convert speech into text.
Populate the corresponding form field.
Stop recognition when the speech session ends.
3.2 Language Selection

Provide a language selector with the following options:

English (en-US)
Bangla (bn-BD)

The selected language must be applied to speech recognition.

Users should be able to change the language at any time.

3.3 Form Fields

Create a simple form containing:

Full Name
Email Address
Phone Number
Address
Additional Notes

Each field must support both:

Traditional keyboard input.
Voice input through its own microphone button.
3.4 Speech Recognition Feedback

Provide clear visual feedback for speech recognition states:

Idle: Microphone is ready.
Listening: Microphone is actively listening.
Processing: Speech is being converted.
Success: Text has been populated.
Error: Recognition failed or permission was denied.

Use appropriate visual indicators, such as microphone icons, status labels, and subtle animations.

3.5 Form Behavior
Users can edit recognized text manually.
Voice input should populate only the field associated with the clicked microphone.
Do not overwrite existing content without a clear and consistent interaction rule.
Allow users to clear individual fields.
Provide a Reset Form button.
Provide a Submit button.
For this initial version, submitting the form should display the collected form data in a readable confirmation view or console. No backend integration is required.
4. User Interface Requirements

Create a clean, modern, minimal interface.

Design guidelines:

Responsive layout for desktop and mobile.
Use a centered form container.
Clear labels for all form fields.
Microphone buttons should be visually distinct.
Show the selected speech language.
Highlight the currently active field.
Display recognition status near the relevant field.
Use accessible colors and sufficient contrast.
Include hover, focus, and active states.

The interface should feel like a polished productivity tool rather than a basic HTML form.

5. Suggested Project Structure
text
voice-form/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── VoiceInput.vue
│   │   ├── VoiceForm.vue
│   │   └── LanguageSelector.vue
│   ├── composables/
│   │   └── useSpeechRecognition.js
│   ├── App.vue
│   ├── main.js
│   └── style.css
├── index.html
├── package.json
└── AGENT.md

6. Speech Recognition Implementation

Implement speech recognition in a reusable Vue composable named:

useSpeechRecognition.js

Requirements:

Use window.SpeechRecognition with window.webkitSpeechRecognition as a fallback.
Configure recognition language dynamically.
Support English and Bangla.
Use interimResults for live transcription feedback.
Handle onresult, onerror, and onend events.
Prevent multiple recognition sessions from running simultaneously.
Properly clean up active recognition sessions when components are unmounted.
Expose reactive recognition state and transcription data to Vue components.
Handle unsupported browsers gracefully.

Important: Web Speech API support varies by browser. Do not assume that every browser supports Bangla recognition.

7. Architecture Guidelines

Keep the application simple and maintainable.

Use Vue 3 Composition API.
Use reusable components.
Keep speech recognition logic separate from UI components.
Use Vue ref and computed for reactive state.
Avoid unnecessary global state management.
Avoid unnecessary third-party libraries.
Do not use jQuery.
Do not introduce TypeScript for this initial version.
Do not introduce a backend or database.
8. Error Handling

Handle the following cases gracefully:

Browser does not support speech recognition.
Microphone permission is denied.
Microphone is unavailable.
No speech is detected.
Speech recognition service fails.
User stops recognition manually.
Recognition session ends unexpectedly.

Show understandable messages instead of exposing technical errors directly to users.

9. Development Workflow
Initialize a Vue 3 project using Vite.
Build the basic form UI.
Create the reusable speech recognition composable.
Integrate microphone buttons into individual fields.
Implement English and Bangla language selection.
Add recognition feedback and error handling.
Implement form reset and submission preview.
Test the application in supported browsers.
Ensure responsive behavior on mobile and desktop.
10. Scope Restrictions

For this initial version, DO NOT implement:

Backend APIs.
ASP.NET Core.
C#.
SQL Server or other databases.
User authentication.
Cloud speech recognition services.
AI-based field extraction.
Automatic interpretation of long spoken sentences into multiple fields.

The initial goal is strictly field-by-field voice input.

11. Acceptance Criteria

The project is considered complete when:

The Vue application starts successfully using Vite.
All five form fields are displayed.
Every field has an individual microphone button.
English speech recognition works in a supported browser.
Bangla speech recognition works where supported.
Users can switch languages.
Recognized speech populates the correct field.
Users can manually edit recognized text.
Listening status is clearly visible.
Errors are handled gracefully.
Multiple recognition sessions do not conflict.
Form reset works.
Form submission displays the entered data.
The application is responsive.
12. Final Instruction to the Coding Agent

Prioritize a working, simple, clean implementation over unnecessary abstraction.

Build the application incrementally, keep components reusable, and ensure that the voice recognition functionality works before adding visual polish.

Do not expand the project scope beyond the requirements in this document.

The final result should be a functional Vue.js voice-filled form supporting English and Bangla speech recognition.