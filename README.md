# Quiz Website (frontend-only)

Open `index.html` in your browser to play a small interactive quiz. The app is written with plain HTML, CSS and JavaScript and runs entirely on the frontend — no backend or database required.

Features
- Start Quiz button on homepage
- Single-question view with 4 options
- Correct / incorrect highlighting
- Next button to progress
- Results screen with total score and correct count
- Timer (15s per question)
- Light / Dark mode toggle (saved in localStorage)
- Simple sound feedback using Web Audio API

Editing questions
Open `script.js` and edit the `questions` array near the top. Each question object has the shape `{ q: 'Question text', choices: ['a','b','c','d'], answer: <index> }`.

Run
Just open `index.html` in any modern browser. Works offline.
