// "Can you spell the winner?" — hear a winning word via the browser's speech
// synthesis, ask the pronouncer's questions, then spell it. No audio files ship;
// the bell is synthesized with Web Audio after the player clicks.
//
// Voice quality depends on the device. We rank the browser's voices and pick the
// most natural English one (cloud "Natural"/"Neural" voices, Google voices, and
// Apple's Enhanced/Premium voices beat the old robotic defaults), and let the
// player switch voices; the choice is remembered on this device.
const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const RARITY = (z) => (z === 0 ? 'not found in modern English text' : z >= 3 ? 'an everyday word' : z >= 2 ? 'uncommon today' : 'rare today');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

let audio;
function bell(kind) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const now = audio.currentTime;
    const notes = kind === 'ok' ? [[1318.5, 0], [1760, 0.12]] : [[880, 0]];
    for (const [freq, at] of notes) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, now + at);
      g.gain.exponentialRampToValueAtTime(0.25, now + at + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + at + 1.2);
      o.connect(g).connect(audio.destination);
      o.start(now + at); o.stop(now + at + 1.3);
    }
  } catch { /* audio unavailable: silent */ }
}

// ---- voice ranking ---------------------------------------------------------------
// macOS ships novelty and legacy voices (Zarvox, Bubbles, Fred...) that sound robotic.
const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy)\b/i;
function voiceScore(v) {
  if (!/^en([-_]|$)/i.test(v.lang)) return -1;
  if (NOVELTY.test(v.name)) return 0;
  let s = 1;
  if (/en[-_]US/i.test(v.lang)) s += 3; else if (/en[-_](GB|CA|AU|IE|NZ)/i.test(v.lang)) s += 2;
  if (/natural|neural|premium|enhanced|online/i.test(v.name)) s += 6;
  if (/google/i.test(v.name)) s += 4;
  if (/\b(samantha|ava|allison|susan|zoe|evan|nathan|aria|jenny|guy|libby|sonia|ryan|serena|daniel|karen|moira|tessa)\b/i.test(v.name)) s += 2;
  if (!v.localService) s += 1;
  return s;
}
const store = {
  get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } },
};

export function initGame({ words, champions }) {
  const $ = (id) => document.getElementById(id);
  const decadeSel = $('g-decade');
  const voiceSel = $('g-voice');
  const decades = [...new Set(words.map((w) => w.decade))].sort();
  decadeSel.insertAdjacentHTML('beforeend', decades.map((d) => `<option value="${d}">the ${d}s</option>`).join(''));

  let current = null, right = 0, tried = 0, scored = false;
  const canSpeak = 'speechSynthesis' in window;

  // ---- voices ----
  let voices = [];
  function loadVoices() {
    if (!canSpeak) return;
    voices = speechSynthesis.getVoices().map((v) => ({ v, score: voiceScore(v) })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.v.name.localeCompare(b.v.name));
    if (!voices.length) return;
    const saved = store.get('sb-voice');
    const pick = voices.find((x) => x.v.name === saved) ?? voices[0];
    voiceSel.innerHTML = voices.map((x) => `<option value="${esc(x.v.name)}"${x === pick ? ' selected' : ''}>${esc(x.v.name.replace(/\s*\(.*?\)\s*/g, ' ').trim())} · ${x.v.lang}</option>`).join('');
    $('g-voice-wrap').hidden = false;
  }
  if (canSpeak) {
    loadVoices();
    speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
  }
  voiceSel.addEventListener('change', () => { store.set('sb-voice', voiceSel.value); say(); });
  function speak(text, rate) {
    if (!canSpeak) return false;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    const chosen = voices.find((x) => x.v.name === voiceSel.value)?.v;
    if (chosen) { u.voice = chosen; u.lang = chosen.lang; } else u.lang = 'en-US';
    u.rate = rate;
    speechSynthesis.speak(u);
    return true;
  }

  const pool = () => (decadeSel.value === 'all' ? words : words.filter((w) => w.decade === +decadeSel.value));
  const answer = (html) => { $('g-answer').innerHTML = html; };
  // Hide the word (and simple inflections such as a plural) in on-screen text.
  const blank = (text) => text.replace(new RegExp(`${current.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\p{L}]*`, 'giu'), '<span class="blank" aria-label="the word">______</span>');

  function show(word) {
    current = word; scored = false;
    $('g-input').value = '';
    $('g-result').innerHTML = '';
    answer(canSpeak ? 'Press “Say the word” to hear it.' : `Your browser can’t read words aloud. It starts with “${esc(current.word[0])}”.`);
  }
  function next() {
    const p = pool().filter((w) => w !== current);
    show(p[Math.floor(Math.random() * p.length)] ?? current);
  }
  function say() {
    if (!current) return;
    if (!speak(current.word, 0.85)) return answer(`Your browser can’t read words aloud. It starts with “${esc(current.word[0])}”.`);
    answer('Listen, then ask a question or spell it below.');
  }
  function reveal(ok) {
    const champs = champions.filter((c) => c.year === current.year && fold(c.word) === fold(current.word));
    const who = champs.map((c) => `${c.name}, ${c.age}, of ${c.hometown ?? `${c.city}, ${c.region}`}`).join('; ');
    const origin = current.origin && current.origin !== 'Unknown' ? ` · from ${current.origin}` : '';
    $('g-result').innerHTML = `
      <div class="verdict ${ok ? 'ok' : 'no'}">${ok ? '✓ That is correct.' : '✗ That is incorrect. The correct spelling is'}</div>
      <div class="spelled">${[...current.word].map((c) => c.toUpperCase()).join('-')}</div>
      <div class="meta"><i>${current.part_of_speech}</i>: ${esc(current.definition)}<br>“${esc(current.sentence)}”</div>
      <div class="meta">${current.year} championship word · ${current.letters} letters${origin} · ${RARITY(current.zipf)}<br>Won by ${esc(who)}.</div>`;
  }

  $('g-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const guess = $('g-input').value;
    if (!guess.trim() || !current) return;
    const ok = fold(guess) === fold(current.word);
    if (!scored) { tried++; if (ok) right++; scored = true; }
    $('g-score').textContent = `${right} of ${tried} spelled correctly`;
    if ($('g-sound').checked) bell(ok ? 'ok' : 'no');
    reveal(ok);
  });
  $('g-say').addEventListener('click', say);
  $('g-sentence').addEventListener('click', () => {
    if (!current) return;
    speak(current.sentence, 0.95);
    answer(`“${blank(esc(current.sentence))}”`);
  });
  $('g-def').addEventListener('click', () => {
    if (!current) return;
    speak(`${current.part_of_speech}. ${current.definition}`, 0.95);
    answer(`<i>${current.part_of_speech}</i>: ${blank(esc(current.definition))}`);
  });
  $('g-origin').addEventListener('click', () => {
    if (!current) return;
    const text = current.origin && current.origin !== 'Unknown' ? `The language of origin is ${current.origin}.` : 'The language of origin isn’t recorded in our data for this word.';
    speak(text, 0.95); answer(`“${text}”`);
  });
  $('g-year').addEventListener('click', () => { if (!current) return; const t = `This word won the ${current.year} Bee.`; speak(t, 0.95); answer(`“${t}”`); });
  $('g-count').addEventListener('click', () => { if (!current) return; const t = `It has ${current.letters} letters.`; speak(t, 0.95); answer(`“${t}”`); });
  $('g-next').addEventListener('click', () => { next(); say(); });
  decadeSel.addEventListener('change', next);
  next();

  return {
    load(year, word) {
      const w = words.find((x) => x.year === year && x.word === word);
      if (!w) return;
      decadeSel.value = 'all';
      show(w);
      $('g-input').focus({ preventScroll: true });
    },
  };
}
