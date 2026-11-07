// "Can you spell the winner?" — hear a winning word via the browser's speech
// synthesis, ask the pronouncer's questions, then spell it. No audio files ship;
// the bell is synthesized with Web Audio after the player clicks.
const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
const RARITY = (z) => (z === 0 ? 'not found in modern English text' : z >= 3 ? 'an everyday word' : z >= 2 ? 'uncommon today' : 'rare today');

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

export function initGame({ words, champions }) {
  const $ = (id) => document.getElementById(id);
  const decadeSel = $('g-decade');
  const decades = [...new Set(words.map((w) => w.decade))].sort();
  decadeSel.insertAdjacentHTML('beforeend', decades.map((d) => `<option value="${d}">the ${d}s</option>`).join(''));

  let current = null, right = 0, tried = 0, scored = false;
  const canSpeak = 'speechSynthesis' in window;

  const pool = () => (decadeSel.value === 'all' ? words : words.filter((w) => w.decade === +decadeSel.value));
  const answer = (text) => { $('g-answer').textContent = text; };

  function show(word) {
    current = word; scored = false;
    $('g-input').value = '';
    $('g-result').innerHTML = '';
    answer(canSpeak ? 'Press “Say the word” to hear it.' : `Your browser can’t read words aloud. It starts with “${current.word[0]}”.`);
  }
  function next() {
    const p = pool().filter((w) => w !== current);
    show(p[Math.floor(Math.random() * p.length)] ?? current);
  }
  function say() {
    if (!current) return;
    if (!canSpeak) return answer(`Your browser can’t read words aloud. It starts with “${current.word[0]}”.`);
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(current.word);
    u.lang = 'en-US'; u.rate = 0.72;
    speechSynthesis.speak(u);
    answer('Listen, then ask a question or spell it below.');
  }
  function reveal(ok) {
    const champs = champions.filter((c) => c.year === current.year && fold(c.word) === fold(current.word));
    const who = champs.map((c) => `${c.name}, ${c.age}, of ${c.hometown ?? `${c.city}, ${c.region}`}`).join('; ');
    const origin = current.origin && current.origin !== 'Unknown' ? ` · from ${current.origin}` : '';
    $('g-result').innerHTML = `
      <div class="verdict ${ok ? 'ok' : 'no'}">${ok ? '✓ That is correct.' : '✗ That is incorrect. The correct spelling is'}</div>
      <div class="spelled">${[...current.word].map((c) => c.toUpperCase()).join('-')}</div>
      <div class="meta">${current.year} championship word · ${current.letters} letters${origin} · ${RARITY(current.zipf)}<br>Won by ${who}.</div>`;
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
  $('g-origin').addEventListener('click', () => current && answer(current.origin && current.origin !== 'Unknown'
    ? `“The language of origin is ${current.origin}.”` : '“The language of origin isn’t recorded in our data for this word.”'));
  $('g-year').addEventListener('click', () => current && answer(`“This word won the ${current.year} Bee.”`));
  $('g-count').addEventListener('click', () => current && answer(`“It has ${current.letters} letters.”`));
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
