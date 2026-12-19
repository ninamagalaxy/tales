const pages = [
  {
    chapter: 'CHAPTER ONE', kicker: 'A VERY BIG IDEA', title: 'Johnny<br><span>Builds</span> to Mars',
    body: "Johnny has a toolbox, a head full of moon-sized ideas, and one very important question: what if Mars isn't so far away after all?",
    mission: "Tap around Johnny's workbench.", meta: 'EXPLORE THE WORKBENCH', hint: 'Tap the wiggly bits',
    captionTitle: 'Every adventure starts with a scribble.', captionText: "Johnny's notebook is ready for a new idea. Can you spot the tiny Mars doodle?", type: 'idea'
  },
  {
    chapter: 'CHAPTER TWO', kicker: 'THE BUILDING BEGINS', title: 'Piece by<br><span>piece</span>',
    body: 'A rocket is a puzzle with a very tall answer. Johnny lines up the parts, checks his list, and gets building.',
    mission: 'Tap the three rocket parts.', meta: 'BUILD THE ROCKET', hint: 'Find all 3 pieces',
    captionTitle: 'A little help makes a big lift.', captionText: 'Tap each part to snap it into place. A rocket this shiny needs every piece!', type: 'build'
  },
  {
    chapter: 'CHAPTER THREE', kicker: 'POWERING UP', title: 'Charge the<br><span>stars</span>',
    body: 'The rocket needs a spark of starlight. Johnny knows just where to find it: hidden in the twinkles between here and Mars.',
    mission: 'Tap all five star sparks.', meta: 'COLLECT STAR POWER', hint: 'Find 5 star sparks',
    captionTitle: 'The sky is full of tiny batteries.', captionText: 'Collect every star to fill the rocket with enough zoom to reach Mars.', type: 'power'
  },
  {
    chapter: 'CHAPTER FOUR', kicker: 'LAUNCH DAY', title: 'Ready,<br><span>set…</span>',
    body: 'Helmet on. Boots tied. Johnny takes one brave breath, pulls the big red lever, and counts down from three.',
    mission: 'Pull the launch lever.', meta: 'PREPARE FOR LIFTOFF', hint: 'Press the big button',
    captionTitle: 'Big dreams need a little whoosh.', captionText: 'Press the button to send Johnny and his rocket soaring through the sky.', type: 'launch'
  },
  {
    chapter: 'CHAPTER FIVE', kicker: 'A NEW PLACE TO EXPLORE', title: 'Hello,<br><span>Mars!</span>',
    body: 'The red planet is quiet, rocky, and full of surprises. Johnny plants a flag, looks up at the stars, and starts drawing again.',
    mission: 'Tap the Mars craters.', meta: 'EXPLORE MARS', hint: 'Tap the hidden surprises',
    captionTitle: 'The best adventures make room for more.', captionText: 'Johnny made it to Mars—but this is only the beginning. What will you build next?', type: 'mars'
  }
];

const app = document.querySelector('#app');
const bookPage = document.querySelector('#bookPage');
const scene = document.querySelector('#scene');
const nextButton = document.querySelector('#nextButton');
const nextRoundButton = document.querySelector('#nextRoundButton');
const prevButton = document.querySelector('#prevButton');
const readButton = document.querySelector('#readButton');
const soundToggle = document.querySelector('#soundToggle');
const helpModal = document.querySelector('#helpModal');
const toast = document.querySelector('#toast');

let currentPage = 0;
let soundOn = true;
let readTimer = null;
let toastTimer = null;
const found = pages.map(() => new Set());

const icons = {
  eye: '<span class="eye one"></span><span class="eye two"></span><span class="smile"></span>',
};

function playTone(kind = 'tap') {
  if (!soundOn) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const audio = playTone.ctx || (playTone.ctx = new AudioContext());
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = kind === 'success' ? 'triangle' : 'sine';
    const base = kind === 'success' ? 420 : kind === 'launch' ? 170 : 270;
    oscillator.frequency.setValueAtTime(base, audio.currentTime);
    if (kind === 'success') oscillator.frequency.exponentialRampToValueAtTime(760, audio.currentTime + .18);
    if (kind === 'launch') oscillator.frequency.exponentialRampToValueAtTime(720, audio.currentTime + .65);
    gain.gain.setValueAtTime(.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(kind === 'launch' ? .16 : .08, audio.currentTime + .02);
    gain.gain.exponentialRampToValueAtTime(.0001, audio.currentTime + (kind === 'launch' ? .72 : .25));
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + (kind === 'launch' ? .74 : .27));
  } catch { /* Sound is an enhancement; story interaction still works. */ }
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add('is-visible');
  toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

function setText(id, value, html = false) {
  const element = document.querySelector(`#${id}`);
  if (!element) return;
  if (html) element.innerHTML = value;
  else element.textContent = value;
}

function renderIdea() {
  scene.innerHTML = `
    <div class="scene-idea scene-fill">
      <div class="sky-blob"></div><div class="window"><div class="moon"></div></div>
      <div class="floor"></div><div class="desk"></div><div class="notebook"></div><div class="pencil"></div>
      <div class="boy"><div class="head">${icons.eye}<div class="hair"></div></div><div class="neck"></div><div class="shirt"></div><div class="arm left"></div><div class="arm right"></div><div class="hand"></div></div>
      <button class="scene-button star-button" data-scene-action="star" aria-label="Tap the idea star">✦</button>
      <button class="scene-button gear-button" data-scene-action="gear" aria-label="Spin Johnny's gear">⚙</button>
      <span class="sparkle little-star"></span><span class="sparkle little-star two"></span><span class="scene-dots"></span>
      <span class="scene-label" style="top:22px;left:31px;transform:rotate(-5deg)">new idea!</span>
    </div>`;
}

function renderBuild() {
  const built = found[1];
  scene.innerHTML = `
    <div class="scene-build scene-fill">
      <div class="build-sky"></div><div class="sun"></div><div class="hills"></div><div class="ground"></div>
      <div class="build-progress"><span>BUILD METER</span><div class="build-progress-bar"><span style="width:${built.size * 33.33}%"></span></div><b>${built.size}/3</b></div>
      <div class="build-rocket"><div class="nose"></div><div class="body"></div><div class="window"></div><div class="fin left"></div><div class="fin right"></div><div class="flame"></div></div>
      <button class="part-chip nose-chip ${built.has('nose') ? 'is-built' : ''}" data-scene-action="nose" aria-label="${built.has('nose') ? 'Nose cone built' : 'Build nose cone'}">${built.has('nose') ? 'Built!' : 'Nose cone'}</button>
      <button class="part-chip body-chip ${built.has('body') ? 'is-built' : ''}" data-scene-action="body" aria-label="${built.has('body') ? 'Rocket body built' : 'Build rocket body'}">${built.has('body') ? 'Built!' : 'Rocket body'}</button>
      <button class="part-chip fin-chip ${built.has('fin') ? 'is-built' : ''}" data-scene-action="fin" aria-label="${built.has('fin') ? 'Fins built' : 'Build fins'}">${built.has('fin') ? 'Built!' : 'Fins'}</button>
      <span class="build-burst">✳</span><span class="scene-dots"></span>
    </div>`;
}

function renderPower() {
  const charge = found[2].size;
  scene.innerHTML = `
    <div class="scene-power scene-fill">
      <div class="power-sky"></div><div class="planet"></div>
      <div class="charge-meter">STAR CHARGE<div><span style="width:${charge * 20}%"></span></div></div>
      <div class="power-rocket"><span class="wing left"></span><span class="wing right"></span><span class="trail"></span></div>
      ${['s1','s2','s3','s4','s5'].map((star, index) => `<button class="power-star ${star} ${found[2].has(String(index)) ? 'is-found' : ''}" data-scene-action="star-${index}" aria-label="${found[2].has(String(index)) ? 'Star collected' : 'Collect star'}"></button>`).join('')}
      <span class="scene-label" style="bottom:28px;left:28px;transform:rotate(-3deg)">follow the glow</span>
    </div>`;
}

function renderLaunch() {
  const launched = found[3].has('launch');
  scene.innerHTML = `
    <div class="scene-launch scene-fill">
      <div class="launch-sky"></div><div class="launch-moon"></div><div class="launch-pad"></div>
      <div class="countdown">COUNTDOWN <strong>${launched ? '0!' : '3'}</strong></div>
      <div class="launch-rocket ${launched ? 'is-launched' : ''}"><div class="rocket-nose"></div><div class="rocket-body"></div><div class="rocket-window"></div><div class="rocket-fin left"></div><div class="rocket-fin right"></div><div class="rocket-flame"></div></div>
      <div class="launch-control"><div class="lever ${launched ? 'is-pulled' : ''}"><span class="lever-cap"></span></div><p>LEVER</p></div>
      <button class="launch-button" data-scene-action="launch" ${launched ? 'disabled' : ''}>${launched ? 'LIFTOFF!' : 'PULL TO LAUNCH'}</button>
      <span class="scene-label" style="top:30px;left:33px;transform:rotate(4deg)">mission control</span>
    </div>`;
}

function renderMars() {
  const discovered = found[4];
  const finished = discovered.size === 3;
  scene.innerHTML = `
    <div class="scene-mars scene-fill">
      <div class="mars-sky"></div><div class="mars-planet"></div>
      <div class="mars-final">${finished ? 'You made it, <em>space builder!</em>' : 'Welcome to <em>Mars.</em>'}</div>
      <div class="mars-flag"></div><div class="mars-boy"><div class="helmet"></div><div class="suit"></div><div class="arm left"></div><div class="arm right"></div><div class="boot left"></div><div class="boot right"></div></div>
      ${['c1','c2','c3'].map((crater, index) => `<button class="crater ${crater} ${discovered.has(String(index)) ? 'is-found' : ''}" data-scene-action="crater-${index}" aria-label="${discovered.has(String(index)) ? 'Surprise found' : 'Tap crater'}">${discovered.has(String(index)) ? '✦' : ''}</button>`).join('')}
      <div class="mars-confetti ${finished ? 'is-visible' : ''}"><span>✦</span><span>◆</span><span>✦</span><span>+</span><span>◆</span></div>
    </div>`;
}

function renderScene() {
  ({ idea: renderIdea, build: renderBuild, power: renderPower, launch: renderLaunch, mars: renderMars }[pages[currentPage].type])();
  scene.querySelectorAll('[data-scene-action]').forEach(button => button.addEventListener('click', handleSceneAction));
}

function updatePageChrome() {
  const page = pages[currentPage];
  setText('chapterLabel', page.chapter); setText('storyKicker', page.kicker); setText('storyTitle', page.title, true); setText('storyBody', page.body);
  setText('missionText', page.mission); setText('pageMeta', `PAGE ${String(currentPage + 1).padStart(2, '0')}`); setText('pageHint', page.meta);
  setText('captionNumber', String(currentPage + 1).padStart(2, '0')); setText('captionTitle', page.captionTitle); setText('captionText', page.captionText); setText('tapNote', page.hint);
  setText('topPage', `${String(currentPage + 1).padStart(2, '0')} / ${String(pages.length).padStart(2, '0')}`);
  document.querySelector('#topProgress').style.width = `${((currentPage + 1) / pages.length) * 100}%`;
  nextButton.querySelector('#nextButtonText').textContent = currentPage === 0 ? 'Start the story' : currentPage === pages.length - 1 ? 'Read again' : 'Next page';
  setText('readButtonText', readTimer ? 'Stop reading' : 'Read it aloud');
  prevButton.disabled = currentPage === 0;
  nextRoundButton.disabled = currentPage === pages.length - 1;
  document.querySelectorAll('.chapter-dot').forEach((dot, index) => dot.classList.toggle('is-active', index === currentPage));
  renderScene();
}

function goToPage(index, animate = true) {
  const next = Math.max(0, Math.min(pages.length - 1, index));
  if (next === currentPage && animate) { playTone('tap'); return; }
  currentPage = next;
  if (animate) {
    bookPage.classList.remove('is-flipping');
    void bookPage.offsetWidth;
    bookPage.classList.add('is-flipping');
    playTone('tap');
  }
  updatePageChrome();
  window.requestAnimationFrame(() => document.querySelector('.book-column')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
}

function finishFound(message, pageIndex, setKey) {
  found[pageIndex].add(setKey);
  playTone('success');
  showToast(message);
  renderScene();
}

function handleSceneAction(event) {
  const action = event.currentTarget.dataset.sceneAction;
  const button = event.currentTarget;
  if (currentPage === 0 && action === 'star') {
    button.classList.add('is-found'); playTone('success'); showToast('A Mars idea! Johnny is onto something.');
  }
  if (currentPage === 0 && action === 'gear') {
    button.classList.add('is-found'); playTone('tap'); showToast('Whirr, click, whirr! The plans are coming together.');
    setTimeout(() => button.classList.remove('is-found'), 650);
  }
  if (currentPage === 1 && ['nose', 'body', 'fin'].includes(action)) {
    if (!found[1].has(action)) finishFound(found[1].size === 2 ? 'Rocket complete! Time to power up.' : 'Nice click! That piece is in place.', 1, action);
  }
  if (currentPage === 2 && action.startsWith('star-')) {
    const key = action.split('-')[1];
    if (!found[2].has(key)) finishFound(found[2].size === 4 ? 'Star power full! The rocket is glowing.' : 'Spark collected!', 2, key);
  }
  if (currentPage === 3 && action === 'launch' && !found[3].has('launch')) {
    found[3].add('launch'); playTone('launch'); showToast('3… 2… 1… BLAST OFF!'); renderScene();
    setTimeout(() => { if (currentPage === 3) showToast('Johnny is on his way to Mars!'); }, 1100);
  }
  if (currentPage === 4 && action.startsWith('crater-')) {
    const key = action.split('-')[1];
    if (!found[4].has(key)) finishFound(found[4].size === 2 ? 'You found every Mars surprise!' : 'A tiny Mars surprise!', 4, key);
  }
}

function readAloud() {
  if (!('speechSynthesis' in window)) { showToast('Read-aloud is not supported in this browser.'); return; }
  if (readTimer) { window.speechSynthesis.cancel(); clearTimeout(readTimer); readTimer = null; updatePageChrome(); return; }
  const page = pages[currentPage];
  const utterance = new SpeechSynthesisUtterance(`${page.kicker}. ${page.body} ${page.captionTitle} ${page.captionText}`);
  utterance.rate = .92; utterance.pitch = 1.1;
  utterance.onend = () => { readTimer = null; updatePageChrome(); };
  window.speechSynthesis.cancel(); window.speechSynthesis.speak(utterance); readTimer = true;
  updatePageChrome(); playTone('tap');
}

function setSound() {
  soundOn = !soundOn;
  soundToggle.setAttribute('aria-pressed', String(soundOn));
  soundToggle.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
  soundToggle.querySelector('.button-label').textContent = soundOn ? 'Sound on' : 'Sound off';
  if (soundOn) playTone('tap');
}

function openHelp() { helpModal.hidden = false; document.querySelector('#closeModal').focus(); }
function closeHelp() { helpModal.hidden = true; document.querySelector('#howToPlay').focus(); }

nextButton.addEventListener('click', () => goToPage(currentPage === pages.length - 1 ? 0 : currentPage + 1));
nextRoundButton.addEventListener('click', () => goToPage(currentPage + 1));
prevButton.addEventListener('click', () => goToPage(currentPage - 1));
readButton.addEventListener('click', readAloud);
soundToggle.addEventListener('click', setSound);
document.querySelector('#howToPlay').addEventListener('click', openHelp);
document.querySelector('#closeModal').addEventListener('click', closeHelp);
document.querySelector('#gotItButton').addEventListener('click', closeHelp);
helpModal.addEventListener('click', event => { if (event.target === helpModal) closeHelp(); });
document.querySelectorAll('.chapter-dot').forEach(dot => dot.addEventListener('click', () => goToPage(Number(dot.dataset.page))));

document.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') goToPage(currentPage + 1);
  if (event.key === 'ArrowLeft') goToPage(currentPage - 1);
  if (event.key === 'Escape' && !helpModal.hidden) closeHelp();
});

updatePageChrome();
