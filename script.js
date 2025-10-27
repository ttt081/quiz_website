/* Quiz app logic - runs entirely on frontend */
(function(){
  // Sample questions array (easy to edit/add)
  const questions = [
    {
      q: 'Which language runs in a web browser?',
      choices: ['Java', 'C', 'Python', 'JavaScript'],
      answer: 3
    },
    {
      q: 'What does CSS stand for?',
      choices: ['Computer Style Sheets','Cascading Style Sheets','Creative Style System','Colorful Style Sheets'],
      answer: 1
    },
    {
      q: 'Which company developed the React library?',
      choices: ['Google','Facebook','Microsoft','Amazon'],
      answer: 1
    },
    {
      q: 'HTML is used to?',
      choices: ['Style webpages','Structure webpages','Program logic','Manage databases'],
      answer: 1
    },
    {
      q: 'Which tag is used for JavaScript?',
      choices: ['<script>','<js>','<code>','<scripting>'],
      answer: 0
    }
  ];

  // Config
  const TIME_PER_Q = 15; // seconds

  // State
  let current = 0;
  let score = 0;
  let correctCount = 0;
  let timer = TIME_PER_Q;
  let intervalId = null;
  let answered = false;

  // Elements
  const startBtn = document.getElementById('startBtn');
  const startScreen = document.getElementById('start-screen');
  const quizScreen = document.getElementById('quiz-screen');
  const resultScreen = document.getElementById('result-screen');
  const questionText = document.getElementById('questionText');
  const optionsList = document.getElementById('options');
  const nextBtn = document.getElementById('nextBtn');
  const progressBar = document.getElementById('progressBar');
  const timerEl = document.getElementById('timer');
  const scoreTotal = document.getElementById('scoreTotal');
  const scoreMax = document.getElementById('scoreMax');
  const correctCountEl = document.getElementById('correctCount');
  const playAgainBtn = document.getElementById('playAgainBtn');
  const scoreSummary = document.getElementById('scoreSummary');
  const themeToggle = document.getElementById('themeToggle');

  // Web Audio for simple sounds
  const audioCtx = (window.AudioContext || window.webkitAudioContext) ? new (window.AudioContext || window.webkitAudioContext)() : null;
  function beep(freq=440, duration=0.12, type='sine'){
    if(!audioCtx) return;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq; g.gain.value = 0.08;
    o.connect(g); g.connect(audioCtx.destination);
    o.start();
    setTimeout(()=>{o.stop()}, duration*1000);
  }

  // Helpers
  function showScreen(el){
    [startScreen, quizScreen, resultScreen].forEach(s=>s.classList.remove('active'));
    el.classList.add('active');
  }

  function startQuiz(){
    current = 0; score = 0; correctCount = 0;
    showScreen(quizScreen);
    renderQuestion();
    startTimer();
  }

  function renderQuestion(){
    const item = questions[current];
    questionText.textContent = `Q${current+1}. ${item.q}`;
    optionsList.innerHTML = '';
    item.choices.forEach((c,i)=>{
      const li = document.createElement('li');
      li.tabIndex = 0;
      li.className = 'option';
      li.dataset.index = i;
      li.innerHTML = `<span class="label">${String.fromCharCode(65+i)}</span>&nbsp;<span class="text">${c}</span>`;
      li.addEventListener('click', onChoose);
      li.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') onChoose.call(li,e); });
      optionsList.appendChild(li);
    });
    updateProgress();
    nextBtn.disabled = true;
    answered = false;
    timer = TIME_PER_Q;
    updateTimerUI();
  }

  function onChoose(e){
    if(answered) return;
    const li = e.currentTarget || this;
    const idx = Number(li.dataset.index);
    const correctIdx = questions[current].answer;
    answered = true;
    stopTimer();

    // Mark UI
    const all = Array.from(optionsList.children);
    all.forEach((el)=>{
      el.classList.add('disabled');
      if(Number(el.dataset.index) === correctIdx){
        el.classList.add('correct');
      }
    });

    if(idx === correctIdx){
      li.classList.add('correct');
      score += 10; // arbitrary scoring
      correctCount++;
      beep(880,0.12,'sine');
    } else {
      li.classList.add('wrong');
      beep(220,0.18,'sawtooth');
    }

    nextBtn.disabled = false;
  }

  function nextQuestion(){
    current++;
    if(current >= questions.length){
      showResults();
      return;
    }
    renderQuestion();
    startTimer();
  }

  function showResults(){
    stopTimer();
    showScreen(resultScreen);
    scoreTotal.textContent = score;
    scoreMax.textContent = questions.length * 10;
    correctCountEl.textContent = `Correct: ${correctCount}`;
    scoreSummary.textContent = `You scored ${score} out of ${questions.length*10}`;
  }

  function playAgain(){
    showScreen(startScreen);
  }

  function updateProgress(){
    const pct = ((current) / questions.length) * 100;
    progressBar.style.width = `${pct}%`;
  }

  function startTimer(){
    stopTimer();
    timer = TIME_PER_Q;
    updateTimerUI();
    intervalId = setInterval(()=>{
      timer--;
      updateTimerUI();
      if(timer <= 0){
        // time up: mark as answered and reveal correct
        onTimeUp();
      }
    },1000);
  }

  function stopTimer(){
    if(intervalId){clearInterval(intervalId);intervalId=null}
  }

  function updateTimerUI(){
    timerEl.textContent = timer;
    const frac = (TIME_PER_Q - timer) / TIME_PER_Q;
    progressBar.style.width = `${((current + frac) / questions.length) * 100}%`;
  }

  function onTimeUp(){
    stopTimer();
    if(answered) return;
    answered = true;
    // reveal correct
    const correctIdx = questions[current].answer;
    Array.from(optionsList.children).forEach(el=>{
      el.classList.add('disabled');
      if(Number(el.dataset.index) === correctIdx) el.classList.add('correct');
    });
    nextBtn.disabled = false;
    // gentle wrong sound
    beep(220,0.14,'sine');
  }

  // Theme toggle
  function applyTheme(dark){
    if(dark) document.documentElement.setAttribute('data-theme','dark');
    else document.documentElement.removeAttribute('data-theme');
    localStorage.setItem('quiz_dark', dark ? '1' : '0');
    themeToggle.checked = !!dark;
  }

  // Event bindings
  startBtn.addEventListener('click', ()=>{ startQuiz(); });
  nextBtn.addEventListener('click', ()=>{ nextQuestion(); });
  playAgainBtn.addEventListener('click', ()=>{ playAgain(); });
  themeToggle.addEventListener('change', ()=>{ applyTheme(themeToggle.checked); });

  // Init
  (function init(){
    // ensure elements exist (if script loaded before DOM, guard)
    if(!startBtn) return;
    const saved = localStorage.getItem('quiz_dark');
    applyTheme(saved === '1');
    showScreen(startScreen);
    // prefill result counts
    scoreMax.textContent = questions.length * 10;
  })();

})();
