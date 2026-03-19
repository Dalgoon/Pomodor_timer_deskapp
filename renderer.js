const QS = (q) => document.querySelector(q);

// State defaults
let workTime = parseInt(localStorage.getItem('workTime')) || 25;
let breakTime = parseInt(localStorage.getItem('breakTime')) || 5;
let theme = localStorage.getItem('theme') || 'red';
let sound = localStorage.getItem('sound') || 'bell.mp3';
let alwaysOnTop = false;

let timeLeft = workTime * 60;
let isWork = true;
let isRunning = false;
let isMiniMode = false;
let timerId = null;

let dragStartX = 0;
let dragStartY = 0;
let isDragging = false;

QS('#app-container').addEventListener('mousedown', (e) => {
  if (e.target.closest('#center-control') || e.target.closest('.settings-btn') || e.target.closest('.settings-panel')) return;
  isDragging = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
});
window.addEventListener('mousemove', (e) => {
  if (isDragging && window.electronAPI) {
    window.electronAPI.dragWindow(e.screenX - dragStartX, e.screenY - dragStartY);
  }
});
window.addEventListener('mouseup', () => {
  isDragging = false;
});

// Initialize Settings Inputs
QS('#work-time').value = workTime;
QS('#break-time').value = breakTime;
QS('#theme-selector').value = theme;
QS('#sound-selector').value = sound;
document.body.setAttribute('data-theme', theme);

// Drawing Ticks
const ticksContainer = QS('#ticks-container');
const cx = 140, cy = 140;

// Draw 60 ticks
for (let i = 0; i < 60; i++) {
  const angle = (i * 6) * (Math.PI / 180);
  const isMajor = i % 5 === 0;
  const r1 = 125;
  const r2 = isMajor ? 112 : 118;
  
  const x1 = cx + r1 * Math.sin(angle);
  const y1 = cy - r1 * Math.cos(angle);
  const x2 = cx + r2 * Math.sin(angle);
  const y2 = cy - r2 * Math.cos(angle);
  
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  line.setAttribute('x1', x1); line.setAttribute('y1', y1);
  line.setAttribute('x2', x2); line.setAttribute('y2', y2);
  line.setAttribute('stroke', '#666');
  line.setAttribute('stroke-width', isMajor ? 2 : 1);
  ticksContainer.appendChild(line);

  if (isMajor) {
    const textR = 98;
    const tx = cx + textR * Math.sin(angle);
    const ty = cy - textR * Math.cos(angle);
    const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    text.setAttribute('x', tx); text.setAttribute('y', ty);
    text.setAttribute('class', 'tick-text');
    text.textContent = i === 0 ? 60 : i;
    ticksContainer.appendChild(text);
  }
}

function updateDisplay() {
  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;
  QS('#digital-clock').textContent = `${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
  
  const total = 3600; // 60 minutes = full circle
  let fraction = timeLeft / total;
  if (fraction > 1) fraction = 1;
  if (fraction < 0) fraction = 0;
  if (fraction === 1) fraction = 0.9999;
  
  const angle = fraction * 360 * (Math.PI / 180);
  const r = 125; 
  const targetX = cx + r * Math.sin(angle);
  const targetY = cy - r * Math.cos(angle);
  const largeArc = fraction > 0.5 ? 1 : 0;
  
  let d = `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${targetX} ${targetY} Z`;
  if (fraction === 0) d = '';
  QS('#pie-slice').setAttribute('d', d);
}

function playAlarm() {
  const audio = new Audio(`assets/sounds/${sound}`);
  audio.play().catch(e => console.error("Audio block: missing downloaded file?", e));
}

function tick() {
  timeLeft--;
  updateDisplay();
  if (timeLeft <= 0) {
    playAlarm();
    isWork = !isWork; // Auto loop flip
    timeLeft = (isWork ? workTime : breakTime) * 60;
    QS('#mode-label').textContent = isWork ? 'WORK' : 'BREAK';
    document.body.setAttribute('data-theme', isWork ? theme : 'green');
    // Does not stop timer so it automatically starts ticking the next phase
  }
}

function startPause() {
  if (isRunning) {
    clearInterval(timerId);
  } else {
    timerId = setInterval(tick, 1000);
  }
  isRunning = !isRunning;
}

// Interactivity
QS('#center-control').addEventListener('wheel', (e) => {
  const isUp = e.deltaY < 0;
  const currentMins = timeLeft / 60;
  let newMins;
  if (isUp) {
    newMins = Math.floor(currentMins / 5) * 5 + 5;
  } else {
    newMins = Math.ceil(currentMins / 5) * 5 - 5;
  }
  if (newMins < 5) newMins = 5;
  if (newMins > 60) newMins = 60;

  if (isWork) {
    workTime = newMins;
    QS('#work-time').value = workTime;
    localStorage.setItem('workTime', workTime);
  } else {
    breakTime = newMins;
    QS('#break-time').value = breakTime;
    localStorage.setItem('breakTime', breakTime);
  }
  timeLeft = newMins * 60;
  
  const wasRunning = isRunning;
  if(isRunning) { clearInterval(timerId); isRunning = false; }
  updateDisplay();
  if (wasRunning) startPause();
});

QS('#center-control').addEventListener('click', startPause);

QS('#app-container').addEventListener('dblclick', async (e) => {
  if (e.target.closest('#settings-panel') || e.target.closest('#settings-btn')) return;
  isMiniMode = !isMiniMode;
  if (isMiniMode) document.body.classList.add('mini-mode');
  else document.body.classList.remove('mini-mode');
  
  if (window.electronAPI) {
    await window.electronAPI.toggleMiniMode(isMiniMode);
  }
});

QS('#settings-btn').addEventListener('click', () => QS('#settings-panel').classList.remove('hidden'));
QS('#close-settings').addEventListener('click', () => QS('#settings-panel').classList.add('hidden'));

if (window.electronAPI) {
  QS('#close-app').addEventListener('click', () => window.electronAPI.close());
  
  QS('#always-on-top').addEventListener('change', async (e) => {
    alwaysOnTop = await window.electronAPI.toggleAlwaysOnTop();
    e.target.checked = alwaysOnTop;
  });
}

QS('#work-time').addEventListener('change', (e) => {
  workTime = Math.max(1, Math.min(60, parseInt(e.target.value)));
  e.target.value = workTime;
  localStorage.setItem('workTime', workTime);
  if (isWork) { timeLeft = workTime * 60; updateDisplay(); }
});

QS('#break-time').addEventListener('change', (e) => {
  breakTime = Math.max(1, Math.min(60, parseInt(e.target.value)));
  e.target.value = breakTime;
  localStorage.setItem('breakTime', breakTime);
  if (!isWork) { timeLeft = breakTime * 60; updateDisplay(); }
});

QS('#theme-selector').addEventListener('change', (e) => {
  theme = e.target.value;
  localStorage.setItem('theme', theme);
  if (isWork) document.body.setAttribute('data-theme', theme);
});

QS('#sound-selector').addEventListener('change', (e) => {
  sound = e.target.value;
  localStorage.setItem('sound', sound);
  playAlarm(); // Preview selection
});

// Init Display
updateDisplay();
