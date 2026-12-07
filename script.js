// Birthday Surprise Website — editable content + browser-local media storage
const DEFAULT_CONFIG = {
  herName: "SAHAZADI (Lucki)",
  introMessage: "Amar pokkhe ekta choto surprise ache tor jonno...",
  birthdayHeading: "Happy Birthday",
  tagline: "Amar jiboner sobcheye sundor chapter — Lucki 💕",
  secretMessage: "Tui amar jiboner sobcheye misti jinish 🍰💕",
  cakeHint: "Cake ta 3 bar tap koro 👀",
  letterHeading: "💌 Amar Chithi Lucki'r Jonno",
  galleryHeading: "📸 Amar Priyo Smriti Gulo",
  reasonsHeading: "❤️ Kano Ami Lucki Ke Bhalobasi",
  loveLetter: `Priyo Lucki,\n\nAmi mone kori na ami kokhono kono manush ke eto bhalobaste parbo, joto ta ami toke bhalobasi. Tui amar jibone ashar por sob kichu bodle geche — amar hashi, amar sopno, amar din, amar raat, sob kichu. Tor hashi dekhe mone hoy jibon ta eto sundor keno bujhi na. Tor chokh e je ekta alo ache, sei alo te ami haraye jai bar bar. Tui jokhon kotha bolis, mone hoy pakhir gulo o tham e daray tor kotha sonar jonno. Tui jokhon hashis, mone hoy ful gulo o lukiye pore tor hashi dekhte. Ami jani na bhalobasha ki, kintu ami jani toke chara amar din gulo adhura. Tui amar sobcheye kache, sobcheye priyo, sobcheye special manush. Tor jonno ami jibon ta o diye dite pari, karon tui amar jibon. Ei din ta tor jonno eto special hok jemon tui amar jonno special. Tor sob sopno purno hok, tor sob ichha puron hok, tor jibone sob somoy hashi thakuk. Ami sob somoy tor pashe thakbo — bhalo din e, kharap din e, sob din e. Tui amar SAHAZADI, amar queen, amar sob kichu. Happy Birthday, amar jibon. Ami toke onek onek onek bhalobasi. 💖`,
  reasons: [
    "Tor hashi ta amar din ta sundor kore dey 😊",
    "Tui amar kotha sob somoy bujhis 💭",
    "Tor chokh duto e amar duniya 🌍",
    "Tui amake better man banais 🌟",
    "Tor sathe somoy katle mone hoy time tham e geche ⏳",
    "Tui sobcheye caring manush ta ami jani ❤️",
    "Tor jonno ami sob kichu korte pari 💪",
    "Tui amar SAHAZADI — amar queen 👸🏻"
  ],
  finalHeading: "🎉 Happy Birthday, Lucki 🎉",
  finalMessage: "Toke ami onek bhalobasi. Ei bochor tor sob sopno purno hok. Tui sobcheye sundor manush ta — amar SAHAZADI. 💖",
  thankMessage: "Toke onek bhalobasi, Lucki 💕"
};

const CONFIG_KEY = 'birthdaySiteConfig_v2';
const DB_NAME = 'birthdaySiteMedia';
const STORE_NAME = 'assets';
let CONFIG = loadConfig();
let mediaURLs = { photos: [], music: null };
let audioCtx = null, melodyPlaying = false, melodyTimeout = null, mp3Playing = false;
let cakeTaps = 0, cakeRevealed = false, typed = false, reasonIndex = 0;
const $ = id => document.getElementById(id);

function loadConfig() {
  try { return { ...DEFAULT_CONFIG, ...JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}') }; }
  catch (_) { return { ...DEFAULT_CONFIG, reasons: [...DEFAULT_CONFIG.reasons] }; }
}
function saveConfig() { localStorage.setItem(CONFIG_KEY, JSON.stringify(CONFIG)); }
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE_NAME)) req.result.createObjectStore(STORE_NAME); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function putAsset(key, blob) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, key);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
async function getAsset(key) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => { db.close(); resolve(req.result || null); };
    req.onerror = () => { db.close(); reject(req.error); };
  });
}
async function deleteAssets(prefix) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const req = store.openCursor();
    req.onsuccess = () => {
      const cursor = req.result;
      if (cursor) { if (String(cursor.key).startsWith(prefix)) cursor.delete(); cursor.continue(); }
    };
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}
function revokeMediaURLs() {
  mediaURLs.photos.forEach(URL.revokeObjectURL);
  if (mediaURLs.music) URL.revokeObjectURL(mediaURLs.music);
  mediaURLs = { photos: [], music: null };
}
async function loadMedia() {
  revokeMediaURLs();
  for (let i = 0; i < 12; i++) {
    const blob = await getAsset(`photo_${i}`);
    if (blob) mediaURLs.photos[i] = URL.createObjectURL(blob);
  }
  const musicBlob = await getAsset('music');
  if (musicBlob) mediaURLs.music = URL.createObjectURL(musicBlob);
  renderGallery();
  if (mediaURLs.music) setMusicSource(mediaURLs.music);
}

// Audio fallback melody (used when no custom MP3 is selected).
function initAudio() {
  try {
    if (!audioCtx) { const AC = window.AudioContext || window.webkitAudioContext; audioCtx = new AC(); }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return true;
  } catch (_) { return false; }
}
const birthdayMelody = [
  [392,.3],[392,.15],[440,.45],[392,.45],[523,.45],[494,.9],
  [392,.3],[392,.15],[440,.45],[392,.45],[587,.45],[523,.9],
  [392,.3],[392,.15],[784,.45],[659,.45],[523,.45],[494,.45],[440,.9],
  [698,.3],[698,.15],[659,.45],[523,.45],[587,.45],[523,1]
];
function playNote(freq, start, duration) {
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = 'sine'; osc.frequency.value = freq;
  gain.gain.setValueAtTime(.0001, start);
  gain.gain.exponentialRampToValueAtTime(.18, start + .02);
  gain.gain.exponentialRampToValueAtTime(.001, start + duration);
  osc.connect(gain); gain.connect(audioCtx.destination); osc.start(start); osc.stop(start + duration + .05);
}
function playBirthdayMelody() {
  if (melodyPlaying || mediaURLs.music || !initAudio()) return;
  melodyPlaying = true;
  const loop = () => {
    if (!melodyPlaying || !audioCtx) return;
    let t = audioCtx.currentTime + .15;
    birthdayMelody.forEach(([note,dur]) => { playNote(note,t,dur); t += dur + .05; });
    melodyTimeout = setTimeout(loop, (t - audioCtx.currentTime) * 1000 + 1200);
  };
  loop();
}
function stopMelody() { melodyPlaying = false; clearTimeout(melodyTimeout); }
function setMusicSource(src) {
  const audio = $('bgMusic');
  audio.src = src;
  audio.load();
}

const screens = [...document.querySelectorAll('.screen')];
const navDots = $('navDots');
screens.forEach((_, i) => {
  const dot = document.createElement('button');
  dot.type = 'button'; dot.className = 'dot' + (i === 0 ? ' active' : '');
  dot.setAttribute('aria-label', `Go to page ${i + 1}`);
  dot.addEventListener('click', () => showScreen(i));
  navDots.appendChild(dot);
});
function showScreen(index) {
  if (!screens[index]) return;
  screens.forEach((screen, i) => screen.classList.toggle('active', i === index));
  [...document.querySelectorAll('.dot')].forEach((dot, i) => dot.classList.toggle('active', i === index));
  if (index === 2) startTypewriter();
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
function startJourney() {
  initAudio();
  const music = $('bgMusic');
  if (music.src) {
    music.volume = .75;
    music.play().then(() => { mp3Playing = true; stopMelody(); }).catch(() => playBirthdayMelody());
  } else playBirthdayMelody();
  showScreen(1); burstConfetti(50);
}
function tapCake() {
  if (cakeRevealed) { $('secretMsg').classList.add('show'); burstConfetti(30); return; }
  cakeTaps++;
  $('secretCake').style.transform = 'scale(1.15)';
  setTimeout(() => { $('secretCake').style.transform = ''; }, 150);
  if (cakeTaps >= 3) {
    cakeRevealed = true; $('secretMsg').textContent = CONFIG.secretMessage;
    $('secretMsg').classList.add('show'); $('tapHint').textContent = '🎉 Tui khuje pele!'; burstConfetti(80);
  } else $('tapHint').textContent = `Aro ${3 - cakeTaps} bar tap koro 👀`;
}
function startTypewriter() {
  if (typed) return;
  typed = true;
  const el = $('typewriter'), content = CONFIG.loveLetter || '';
  el.textContent = ''; let i = 0;
  (function type() { if (i < content.length) { el.textContent += content.charAt(i++); setTimeout(type, 18); } })();
}
function nextReason() {
  const list = CONFIG.reasons || [];
  if (!list.length) return;
  const el = $('reasonText'); el.style.opacity = 0;
  setTimeout(() => { el.textContent = list[reasonIndex % list.length]; reasonIndex++; el.style.opacity = 1; }, 220);
}
function burstConfetti(count = 60) {
  const colors = ['#ff4b6e','#ffd700','#ff8a9b','#fff','#ff6b9d'];
  for (let i=0;i<count;i++) {
    const c = document.createElement('div'); c.className = 'confetti';
    c.style.left = Math.random()*100+'vw'; c.style.top = '-20px';
    c.style.background = colors[Math.floor(Math.random()*colors.length)];
    c.style.animationDuration = (Math.random()*2+2)+'s';
    c.style.borderRadius = Math.random()>.5?'50%':'0'; document.body.appendChild(c);
    setTimeout(() => c.remove(), 4500);
  }
}
function thankYou() {
  const btn = document.querySelector('#final button.btn-main');
  btn.textContent = 'Thank You 💖'; btn.disabled = true;
  $('thankMsg').textContent = CONFIG.thankMessage || 'Thank you 💖'; burstConfetti(100);
}

function renderGallery() {
  const grid = document.querySelector('.gallery-grid');
  grid.innerHTML = '';
  const photos = mediaURLs.photos.filter(Boolean);
  if (!photos.length) {
    const empty = document.createElement('p'); empty.className = 'gallery-empty';
    empty.textContent = 'Your photos will appear here. Open ⚙️ to add up to 12 photos.';
    grid.appendChild(empty); return;
  }
  photos.forEach((src, i) => {
    const card = document.createElement('div'); card.className = 'photo-card';
    const img = document.createElement('img'); img.src = src; img.alt = `Memory ${i+1}`;
    card.appendChild(img); grid.appendChild(card);
  });
}
function applyConfig() {
  const displayName = (CONFIG.herName || 'Friend').split('(')[0].trim();
  document.title = `${CONFIG.birthdayHeading || 'Happy Birthday'} ${CONFIG.herName || ''}`;
  document.querySelector('.intro-content .name').textContent = displayName;
  document.querySelector('.intro-content .subtitle').textContent = CONFIG.introMessage;
  document.querySelector('.birthday-title').textContent = CONFIG.birthdayHeading;
  document.querySelector('.big-name').textContent = displayName;
  document.querySelector('.tagline').textContent = CONFIG.tagline;
  document.querySelector('.letter-card h2').textContent = CONFIG.letterHeading;
  document.querySelector('#gallery .section-title').textContent = CONFIG.galleryHeading;
  document.querySelector('#reasons .section-title').textContent = CONFIG.reasonsHeading;
  document.querySelector('#final .glow').textContent = CONFIG.finalHeading.replace(/Lucki/g, displayName);
  document.querySelector('.final-text').textContent = CONFIG.finalMessage;
  $('tapHint').textContent = CONFIG.cakeHint;
  $('secretMsg').textContent = CONFIG.secretMessage;
  $('thankMsg').textContent = '';
  $('reasonText').textContent = 'Click the button below 💕';
  typed = false; reasonIndex = 0;
  renderGallery();
}

function openAdmin() {
  const fields = {
    editName:'herName', editIntro:'introMessage', editBirthday:'birthdayHeading', editTagline:'tagline',
    editSecret:'secretMessage', editCakeHint:'cakeHint', editLetterHeading:'letterHeading',
    editGalleryHeading:'galleryHeading', editReasonsHeading:'reasonsHeading', editLetter:'loveLetter',
    editReasons:'reasons', editFinalHeading:'finalHeading', editFinal:'finalMessage', editThanks:'thankMessage'
  };
  Object.entries(fields).forEach(([id,key]) => { $(id).value = Array.isArray(CONFIG[key]) ? CONFIG[key].join('\n') : (CONFIG[key] || ''); });
  $('adminPanel').classList.add('open'); $('adminPanel').setAttribute('aria-hidden','false');
  $('adminToggle').setAttribute('aria-expanded','true');
  $('adminStatus').textContent = '';
}
function closeAdmin() {
  $('adminPanel').classList.remove('open'); $('adminPanel').setAttribute('aria-hidden','true');
  $('adminToggle').setAttribute('aria-expanded','false');
}
$('adminToggle').addEventListener('click', openAdmin);
$('adminClose').addEventListener('click', closeAdmin);
$('saveAdmin').addEventListener('click', async () => {
  const saveBtn = $('saveAdmin'); saveBtn.disabled = true; $('adminStatus').textContent = 'Saving…';
  try {
    const fields = {
      herName:'editName', introMessage:'editIntro', birthdayHeading:'editBirthday', tagline:'editTagline',
      secretMessage:'editSecret', cakeHint:'editCakeHint', letterHeading:'editLetterHeading',
      galleryHeading:'editGalleryHeading', reasonsHeading:'editReasonsHeading', loveLetter:'editLetter',
      finalHeading:'editFinalHeading', finalMessage:'editFinal', thankMessage:'editThanks'
    };
    Object.entries(fields).forEach(([key,id]) => { CONFIG[key] = $(id).value.trim(); });
    CONFIG.reasons = $('editReasons').value.split('\n').map(x => x.trim()).filter(Boolean);
    if (!CONFIG.reasons.length) CONFIG.reasons = [...DEFAULT_CONFIG.reasons];
    const files = [...($('editPhotos').files || [])].slice(0,12);
    if (files.length) {
      await deleteAssets('photo_');
      for (let i=0;i<files.length;i++) {
        if (!files[i].type.startsWith('image/')) throw new Error('Please select image files only.');
        await putAsset(`photo_${i}`, files[i]);
      }
    }
    const musicFile = $('editMusic').files?.[0];
    if (musicFile) {
      if (!musicFile.type.startsWith('audio/')) throw new Error('Please select an audio file.');
      await putAsset('music', musicFile);
    }
    saveConfig(); applyConfig(); await loadMedia();
    $('editPhotos').value = ''; $('editMusic').value = '';
    $('adminStatus').textContent = 'Saved on this browser/device ✓';
  } catch (err) {
    $('adminStatus').textContent = `Could not save: ${err.message || 'Storage error'}`;
  } finally { saveBtn.disabled = false; }
});
$('resetAdmin').addEventListener('click', async () => {
  if (!confirm('Reset text, photos and music to the original defaults?')) return;
  try {
    await deleteAssets('photo_'); await deleteAssets('music');
    localStorage.removeItem(CONFIG_KEY); CONFIG = { ...DEFAULT_CONFIG, reasons:[...DEFAULT_CONFIG.reasons] };
    if (mediaURLs.music) { URL.revokeObjectURL(mediaURLs.music); mediaURLs.music = null; }
    $('bgMusic').removeAttribute('src'); $('bgMusic').load();
    revokeMediaURLs(); applyConfig(); openAdmin();
    $('adminStatus').textContent = 'All defaults restored ✓';
  } catch (_) { $('adminStatus').textContent = 'Reset failed. Please try again.'; }
});

function spawnHeart() {
  const h = document.createElement('div'); h.className = 'heart-float';
  h.textContent = ['❤️','💖','💕','💗','👑'][Math.floor(Math.random()*5)];
  h.style.left = Math.random()*100+'vw'; h.style.fontSize = (Math.random()*18+12)+'px';
  h.style.animationDuration = (Math.random()*5+6)+'s'; $('hearts-container').appendChild(h);
  setTimeout(() => h.remove(), 12000);
}
setInterval(spawnHeart, 700);
for (let i=0;i<6;i++) setTimeout(spawnHeart, i*300);

applyConfig();
loadMedia().catch(() => { $('adminStatus').textContent = 'Browser media storage is unavailable in this mode.'; });
