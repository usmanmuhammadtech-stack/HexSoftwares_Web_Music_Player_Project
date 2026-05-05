// ============================================
//  SOUNDWAVE — app.js
// ============================================

const tracks = [
  { title: "Deewana_Krrha_Hai",   artist: "Emran Hashmi",     duration: 200, emoji: "🌙", bg: "#1a0f2e", glow: "#c084fc", src: "audio/Deewana_Krrha_Hai.mp3"},
  { title: "Golden Hour",      artist: "The Wanderers",  duration: 198, emoji: "🌅", bg: "#2a1e0a", glow: "#fbbf24" },
  { title: "Electric Feel",    artist: "Nova Static",    duration: 245, emoji: "⚡", bg: "#0e0e2a", glow: "#818cf8" },
  { title: "Lost in Tokyo",    artist: "City Lights",    duration: 210, emoji: "🌆", bg: "#0a1e22", glow: "#38bdf8" },
  { title: "Cassette Dreams",  artist: "Retrowave",      duration: 237, emoji: "📼", bg: "#200a1a", glow: "#f472b6" },
  { title: "Desert Road",      artist: "Sun Riders",     duration: 189, emoji: "🏜️", bg: "#1e1208", glow: "#fb923c" },
  { title: "Blue Morpho",      artist: "Jungle Sound",   duration: 256, emoji: "🦋", bg: "#0a1e10", glow: "#4ade80" },
  { title: "Neon Pulse",       artist: "Synthwave City", duration: 203, emoji: "🔮", bg: "#100a1e", glow: "#a78bfa" }
];

let currentIndex = 0;
let isPlaying    = false;
let isShuffle    = false;
let isRepeat     = false;
let elapsed      = 0;
let ticker       = null;
let audio = new Audio();

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

function getNextIndex() {
  if (isShuffle) {
    let next;
    do { next = Math.floor(Math.random() * tracks.length); }
    while (next === currentIndex && tracks.length > 1);
    return next;
  }
  return (currentIndex + 1) % tracks.length;
}

function getPrevIndex() {
  return (currentIndex - 1 + tracks.length) % tracks.length;
}

const playerTitle   = document.getElementById('playerTitle');
const playerArtist  = document.getElementById('playerArtist');
const playerTag     = document.getElementById('playerTag');
const artEmoji      = document.getElementById('artEmoji');
const artBox        = document.getElementById('artBox');
const artGlow       = document.getElementById('artGlow');
const heroEmoji     = document.getElementById('heroEmoji');
const heroVinyl     = document.getElementById('heroVinyl');
const playIcon      = document.getElementById('playIcon');
const playBtn       = document.getElementById('playBtn');
const prevBtn       = document.getElementById('prevBtn');
const nextBtn       = document.getElementById('nextBtn');
const shuffleBtn    = document.getElementById('shuffleBtn');
const repeatBtn     = document.getElementById('repeatBtn');
const progressFill  = document.getElementById('progressFill');
const progressThumb = document.getElementById('progressThumb');
const progressWrap  = document.getElementById('progressWrap');
const curTime       = document.getElementById('curTime');
const totTime       = document.getElementById('totTime');
const volSlider     = document.getElementById('volSlider');
const volFill       = document.getElementById('volFill');
const volLabel      = document.getElementById('volLabel');
const waveformEl    = document.getElementById('waveform');
const playlistGrid  = document.getElementById('playlistGrid');

function buildWaveform() {
  waveformEl.innerHTML = '';
  const count = 28;
  for (let i = 0; i < count; i++) {
    const bar = document.createElement('div');
    bar.className = 'wave-bar';
    const mid = count / 2;
    const dist = Math.abs(i - mid);
    const height = Math.max(6, 28 - dist * 1.6);
    bar.style.height = height + 'px';
    bar.style.animationDelay = (i * 0.05) + 's';
    bar.style.animationDuration = (0.7 + Math.random() * 0.6) + 's';
    waveformEl.appendChild(bar);
  }
}

function setWaveformActive(active) {
  const bars = waveformEl.querySelectorAll('.wave-bar');
  bars.forEach(b => {
    b.classList.toggle('active', active);
    b.style.animationPlayState = active ? 'running' : 'paused';
  });
}

function loadTrack(index) {
  currentIndex = index;
  elapsed = 0;
  const t = tracks[index];
  audio.src = t.src;
  playerTitle.textContent  = t.title;
  playerArtist.textContent = t.artist;
  playerTag.textContent    = `Track ${index + 1} of ${tracks.length}`;
  artEmoji.textContent     = t.emoji;
  artBox.style.background  = t.bg;
  artGlow.style.background = t.glow;
  heroEmoji.textContent    = t.emoji;
  heroVinyl.style.background = t.bg;
  totTime.textContent      = formatTime(t.duration);
  curTime.textContent      = '0:00';
  progressFill.style.transition = 'none';
  progressThumb.style.transition = 'none';
  progressFill.style.width = '0%';
  progressThumb.style.left = '0%';
  renderPlaylist();
}

function updateProgress() {
  const t = tracks[currentIndex];
  const pct = Math.min((elapsed / t.duration) * 100, 100);
  progressFill.style.transition = 'width 0.5s linear';
  progressFill.style.width = pct.toFixed(2) + '%';
  progressThumb.style.transition = 'left 0.5s linear';
  progressThumb.style.left = pct.toFixed(2) + '%';
  curTime.textContent = formatTime(Math.round(elapsed));
}

function startPlay() {
  isPlaying = true;
   audio.play(); 
  playIcon.innerHTML = '<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>';
  heroVinyl.classList.add('spinning');
  setWaveformActive(true);
  clearInterval(ticker);
  ticker = setInterval(() => {
    elapsed += 0.5;
    if (elapsed >= tracks[currentIndex].duration) {
      elapsed = 0;
      if (isRepeat) { startPlay(); }
      else { loadTrack(getNextIndex()); startPlay(); }
      return;
    }
    updateProgress();
  }, 500);
  renderPlaylist();
}

function pausePlay() {
  isPlaying = false;
  audio.pause();
  clearInterval(ticker);
  playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
  heroVinyl.classList.remove('spinning');
  setWaveformActive(false);
  renderPlaylist();
}

function togglePlay() {
  isPlaying ? pausePlay() : startPlay();
}

function renderPlaylist() {
  playlistGrid.innerHTML = tracks.map((t, i) => {
    const active = i === currentIndex;
    const eqBars = `<div class="eq-mini">
      <div class="eq-mini-bar${!isPlaying ? ' paused' : ''}"></div>
      <div class="eq-mini-bar${!isPlaying ? ' paused' : ''}"></div>
      <div class="eq-mini-bar${!isPlaying ? ' paused' : ''}"></div>
    </div>`;
    return `<div class="pl-card${active ? ' active' : ''}" data-index="${i}">
      <div class="pl-num">${active ? eqBars : i + 1}</div>
      <div class="pl-art" style="background:${t.bg}">${t.emoji}</div>
      <div class="pl-info">
        <div class="pl-name">${t.title}</div>
        <div class="pl-artist">${t.artist}</div>
      </div>
      <div class="pl-dur">${formatTime(t.duration)}</div>
    </div>`;
  }).join('');
  playlistGrid.querySelectorAll('.pl-card').forEach(card => {
    card.addEventListener('click', () => {
      loadTrack(parseInt(card.dataset.index));
      startPlay();
    });
  });
}

playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', () => { loadTrack(getPrevIndex()); if (isPlaying) startPlay(); else updateProgress(); });
nextBtn.addEventListener('click', () => { loadTrack(getNextIndex()); if (isPlaying) startPlay(); else updateProgress(); });
shuffleBtn.addEventListener('click', () => { isShuffle = !isShuffle; shuffleBtn.classList.toggle('active', isShuffle); });
repeatBtn.addEventListener('click', () => { isRepeat = !isRepeat; repeatBtn.classList.toggle('active', isRepeat); });

progressWrap.addEventListener('click', (e) => {
  const rect = progressWrap.getBoundingClientRect();
  elapsed = ((e.clientX - rect.left) / rect.width) * tracks[currentIndex].duration;
  updateProgress();
});

volSlider.addEventListener('input', () => {
  volFill.style.width = volSlider.value + '%';
  volLabel.textContent = volSlider.value + '%';
});

window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
});

document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('mobileMenu').classList.toggle('open');
});

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.player-card, .pl-card, .acard, .section-header').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  observer.observe(el);
});

document.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
  if (e.code === 'ArrowRight') { e.preventDefault(); loadTrack(getNextIndex()); if (isPlaying) startPlay(); }
  if (e.code === 'ArrowLeft') { e.preventDefault(); loadTrack(getPrevIndex()); if (isPlaying) startPlay(); }
  if (e.code === 'KeyS') { isShuffle = !isShuffle; shuffleBtn.classList.toggle('active', isShuffle); }
  if (e.code === 'KeyR') { isRepeat = !isRepeat; repeatBtn.classList.toggle('active', isRepeat); }
});

buildWaveform();
loadTrack(0);