const MODES = {
  dyslexia: {
    label: 'Yellow | OpenDyslexic',
    editorFont: "'OpenDyslexic', Arial, sans-serif",
    editorBg: '#FEFBD8',          // soft yellow — reduces visual stress/glare
    editorColor: '#2A2A2A',       // dark grey, not pure black
    editorLetterSpacing: '0.05em',
    editorLineHeight: '2.1',
    editorFontSize: '22px',
    editorMaxWidth: '620px',      // narrower line length reduces tracking difficulty
    dropBg: '#FEFBD8',
    dropColor: '#2A2A2A',
    bodyBg: '#FBF8E8',
    appBg: '#FBF8E8',
    desc: 'Soft yellow background · OpenDyslexic font · wide line spacing · narrow line width'
  },
  regular: {
    label: 'White | Arial',
    editorFont: 'Arial, sans-serif',
    editorBg: '#ffffff',
    editorColor: '#1a1a1a',
    editorLetterSpacing: 'normal',
    editorLineHeight: '1.75',
    editorFontSize: '22px',
    editorMaxWidth: '100%',
    dropBg: '#ffffff',
    dropColor: '#1a1a1a',
    bodyBg: '#f5f7fa',
    appBg: '#f5f7fa',
    desc: 'Standard view'
  },
  highcontrast: {
    label: 'Black & White | Arial',
    editorFont: 'Arial, sans-serif',
    editorBg: '#000000',
    editorColor: '#ffffff',
    editorLetterSpacing: '0.03em',
    editorLineHeight: '1.9',
    editorFontSize: '22px',
    editorMaxWidth: '100%',
    dropBg: '#111111',
    dropColor: '#ffffff',
    bodyBg: '#111111',
    appBg: '#111111',
    desc: 'Black background · white text · for low vision or bright environments'
  },
  darkblue: {
    label: 'Dark Blue | OpenDyslexic',
    editorFont: "'OpenDyslexic', Arial, sans-serif",
    editorBg: '#0A1628',          // dark navy — yellow-on-dark-blue has strong research support
    editorColor: '#FFE066',       // warm yellow text
    editorLetterSpacing: '0.05em',
    editorLineHeight: '2.1',
    editorFontSize: '22px',
    editorMaxWidth: '620px',
    dropBg: '#0D1F3C',
    dropColor: '#FFE066',
    bodyBg: '#07101E',
    appBg: '#07101E',
    desc: 'Yellow on dark blue · OpenDyslexic font · strong evidence for dyslexia support'
  },
  large: {
    label: 'Extra Large | OpenDyslexic',
    editorFont: "'OpenDyslexic', Arial, sans-serif",
    editorBg: '#FEFBD8',
    editorColor: '#2A2A2A',
    editorLetterSpacing: '0.06em',
    editorLineHeight: '2.3',
    editorFontSize: '36px',
    editorMaxWidth: '580px',
    dropBg: '#FEFBD8',
    dropColor: '#2A2A2A',
    bodyBg: '#FBF8E8',
    appBg: '#FBF8E8',
    desc: 'Extra large 36px text · very wide spacing · for younger students or low vision'
  }
};

let currentMode = 'dyslexia';


function setMode(key) {
  const m = MODES[key];
  if (!m) return;
  currentMode = key;

  // Editor
  const ed = document.getElementById('editor');
  ed.style.fontFamily = m.editorFont;
  ed.style.background = m.editorBg;
  ed.style.color = m.editorColor;
  ed.style.letterSpacing = m.editorLetterSpacing;
  ed.style.lineHeight = m.editorLineHeight;
  ed.style.fontSize = m.editorFontSize;
  ed.style.maxWidth = m.editorMaxWidth;

  // Placeholder colour — light on dark backgrounds, muted on light
  const isDark = m.editorBg === '#000000' || m.editorBg.startsWith('#0') || m.editorBg.startsWith('#07');
  ed.style.setProperty('--placeholder-color', isDark ? 'rgba(255,255,255,0.35)' : '#bbb');

  // Dropdown
  const dd = document.getElementById('dropdown');
  dd.style.background = m.dropBg;
  dd.style.borderColor = isDark ? '#444' : '#d0d0d0';
  dd.style.color = m.dropColor;
  // Restyle drop items text colour
  dd.querySelectorAll('.drop-item').forEach(el => { el.style.color = m.dropColor; });
  dd.querySelectorAll('.remain-part').forEach(el => {
    el.style.color = isDark ? 'rgba(255,255,255,0.5)' : '#999';
  });

  // Body + app background
  document.body.style.background = m.bodyBg;
  document.getElementById('app').style.background = m.appBg;

  // Active button highlight
  const msel=document.getElementById('mode-select');if(msel)msel.value=key;

  // Update hint
  document.getElementById('hint').textContent =
    m.desc + ' · Arrow keys / Tab to pick a suggestion · Esc to close';
}

// ── Inject dynamic placeholder style ──
(function() {
  const style = document.createElement('style');
  style.textContent = '#editor:empty:before { color: var(--placeholder-color, #bbb); }';
  document.head.appendChild(style);
})();


// ── Debug panel ──
const debugLines = [];

function debugLog(msg) {
  const ts = new Date().toLocaleTimeString();
  const line = '[' + ts + '] ' + msg;
  debugLines.push(line);
  const el = document.getElementById('debug-log');
  if (el) {
    el.textContent = debugLines.join('\n');
    el.scrollTop = el.scrollHeight;
  }
}

function toggleDebug() {
  const body = document.getElementById('debug-body');
  const arrow = document.getElementById('debug-arrow');
  const open = body.classList.toggle('open');
  arrow.innerHTML = open ? '&#9650;' : '&#9660;';
}

function copyDebug() {
  const text = debugLines.length
    ? 'Word Helper Debug Log\n' + new Date().toLocaleString() + '\n\n' + debugLines.join('\n')
    : 'No debug data yet.';
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.getElementById('debug-copy');
    const orig = btn.textContent;
    btn.textContent = '✅ Copied — paste into your email';
    setTimeout(() => { btn.textContent = orig; }, 2500);
  }).catch(() => {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.focus(); ta.select();
    document.execCommand('copy'); document.body.removeChild(ta);
    document.getElementById('debug-copy').textContent = '✅ Copied!';
  });
}

// ── Settings (this browser only) ──
// Word Helper's own settings live under their own key. The teacher
// connection is shared with PagePal instead — see "Send to teacher" below.
const WH_SETTINGS_KEY = 'wordhelper.settings';
function loadWHSettings() {
  try { return JSON.parse(localStorage.getItem(WH_SETTINGS_KEY)) || {}; } catch (e) { return {}; }
}
function saveWHSetting(name, value) {
  const s = loadWHSettings();
  s[name] = value;
  try { localStorage.setItem(WH_SETTINGS_KEY, JSON.stringify(s)); } catch (e) { /* private mode or storage full */ }
}
let onlineLookups = loadWHSettings().onlineLookups !== false; // default on

function setOnlineLookups(on) {
  onlineLookups = !!on;
  saveWHSetting('onlineLookups', onlineLookups);
  // Words judged with or without the online check shouldn't stay cached
  // the other way.
  verifiedWords.clear(); rejectedWords.clear();
  if (assistOn()) scheduleSpellPass();
}

function toggleSettings() {
  const body = document.getElementById('settings-body');
  const open = body.classList.toggle('open');
  document.getElementById('settings-arrow').classList.toggle('open', open);
  document.getElementById('settings-toggle').setAttribute('aria-expanded', open);
}

// Every online word lookup (Datamuse, dictionaryapi.dev) goes through here.
// Only ever pass a URL built from a single word: never a name or a sentence.
// No cookies and no Referer are sent. When "Look up unusual words online" is
// off this rejects straight away, so each caller's existing offline fallback
// (its .catch) runs instead.
function lookupFetch(url) {
  if (!onlineLookups) return Promise.reject(new Error('online lookups are off'));
  return fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' });
}

// ── Voice — simplified male/female only ──
let femaleVoice = null, maleVoice = null, currentVoice = null, voiceGender = 'female';

// Voices known to be novelty/robotic/non-human on Apple devices
const BAD_VOICES = new Set([
  'albert','bad news','bahh','bells','boing','bubbles','cellos','deranged',
  'good news','hysterical','junior','kathy','organ','pipe organ','princess',
  'Ralph','trinoids','whisper','wobble','zarvox','fred','jester','siri',
  'superstar','bruce','vicki','victoria','audrey'
]);

function isBadVoice(n) {
  return BAD_VOICES.has(n.toLowerCase().trim()) ||
         BAD_VOICES.has(n.toLowerCase().split(' ')[0]);
}

function rankFemale(v) {
  const n = v.name.toLowerCase();
  if (!v.lang.startsWith('en')) return -1;
  if (isBadVoice(v.name)) return -1;  // exclude novelty voices
  // Known high-quality female voices
  if (n.includes('google uk english female')) return 100;
  if (n.includes('samantha')) return 95;  // Apple Samantha — clear, natural
  if (n.includes('karen')) return 92;     // Apple Karen (Australian)
  if (n.includes('moira')) return 90;     // Apple Moira (Irish)
  if (n.includes('fiona')) return 88;     // Apple Fiona (Scottish)
  if (n.includes('kate')) return 85;      // Apple Kate (British)
  if (n.includes('aria')) return 82;      // Microsoft Aria
  if (n.includes('jenny')) return 80;     // Microsoft Jenny
  if (n.includes('sonia')) return 78;     // Microsoft Sonia
  if (n.includes('zira')) return 72;      // Microsoft Zira
  if (n.includes('google us english')) return 68;
  if (n.includes('female') || n.includes('woman') || n.includes('girl')) return 50;
  // Generic regional voices (Android) — neutral score, not preferred
  if (/english (australia|united kingdom|india|nigeria|united states)/i.test(v.name)) return 20;
  return -1; // reject anything unrecognised — safer than random selection
}

function rankMale(v) {
  const n = v.name.toLowerCase();
  if (!v.lang.startsWith('en')) return -1;
  if (isBadVoice(v.name)) return -1;  // exclude novelty voices
  // Known high-quality male voices
  if (n.includes('google uk english male')) return 100;
  if (n.includes('guy')) return 95;         // Microsoft Guy (neural)
  if (n.includes('ryan')) return 92;        // Microsoft Ryan
  if (n.includes('daniel')) return 90;      // Apple Daniel (British)
  if (n.includes('alex')) return 88;        // Apple Alex (US)
  if (n.includes('google us english')) return 82;
  if (n.includes('mark')) return 40;        // Microsoft Mark
  if (n.includes('david')) return 35;       // Microsoft David
  if (n.includes('male') || n.includes('man') || n.includes('boy')) return 50;
  // Generic regional voices (Android)
  if (/english (australia|united kingdom|india|nigeria|united states)/i.test(v.name)) return 20;
  return -1; // reject unrecognised voices
}

function loadVoices() {
  const all = speechSynthesis.getVoices().filter(v => v.lang.startsWith('en'));
  if (!all.length) return;
  const sortedF = [...all].sort((a,b) => rankFemale(b) - rankFemale(a));
  const sortedM = [...all].sort((a,b) => rankMale(b) - rankMale(a));
  // Only use voices with a positive rank — reject novelty/unrecognised voices
  femaleVoice = sortedF.find(v => rankFemale(v) > 0) || sortedF[0] || null;
  maleVoice   = sortedM.find(v => rankMale(v) > 0)   || sortedM[0] || null;
  // If both rankings picked the same voice, find the next best for male
  if (femaleVoice && maleVoice && femaleVoice.name === maleVoice.name) {
    const alternate = sortedM.find(v => v.name !== femaleVoice.name);
    if (alternate) maleVoice = alternate;
  }
  currentVoice = femaleVoice;
  // Hide voice toggle if male and female are identical (e.g. Android generic voices)
  const voicesDistinct = femaleVoice && maleVoice && femaleVoice.name !== maleVoice.name;
  const btn = document.getElementById('voice-toggle');
  if (btn) btn.style.display = voicesDistinct ? '' : 'none';
  // Log to debug panel
  debugLog('=== Voices on this device ===');
  all.forEach(v => debugLog('  ' + v.name + ' | ' + v.lang + (v.localService ? ' [local]' : ' [online]')));
  debugLog('Selected Female: ' + (femaleVoice ? femaleVoice.name : 'none'));
  debugLog('Selected Male: ' + (maleVoice ? maleVoice.name : 'none'));
  debugLog('Voice toggle: ' + (voicesDistinct ? 'shown' : 'hidden (no distinct voices)'));
}
speechSynthesis.onvoiceschanged = loadVoices;
loadVoices();
window.addEventListener('load', () => setMode('dyslexia'));

function toggleVoice() {
  voiceGender = voiceGender === 'female' ? 'male' : 'female';
  currentVoice = voiceGender === 'female' ? femaleVoice : maleVoice;
  const btn = document.getElementById('voice-toggle');
  if (btn) btn.textContent = '🔊 ' + (voiceGender === 'female' ? 'Female' : 'Male');
  if (currentVoice) speak(voiceGender === 'female' ? 'Female voice.' : 'Male voice.');
}

function speak(text, btn) {
  speechSynthesis.cancel();
  clearWordHighlight();
  const u = new SpeechSynthesisUtterance(text);
  if (currentVoice) u.voice = currentVoice;
  u.rate = 0.88; u.pitch = 1.0;
  if (btn) { const orig = btn.textContent; u.onend = () => { btn.textContent = orig; }; btn.textContent = '🔈'; }
  speechSynthesis.speak(u);
}

// ── JS-based spell underlines ──
// We underline misspelled words ourselves using <span class="misspelled">
// rather than relying on the browser's native spellcheck, which is
// inconsistent across browsers and sandboxed environments.

let spellTimer = null;

// Words verified as real by Datamuse — cache to avoid repeat API calls
const verifiedWords = new Set();
// Words confirmed as misspelled (not in Datamuse either)
const rejectedWords = new Set();
// Words currently being verified (pending API response)
const pendingWords = new Set();

// Check words not in our local list against Datamuse.
// If Datamuse confirms the word is real, cache it in verifiedWords
// and re-run the spell pass to remove the underline.
// Minimum Datamuse score for a word to be considered "real".
// Words like "tru", "abut", "happi" exist in obscure dictionaries
// but score very low. Common real words score 10,000+.
// We require a score of at least 2000 — well below common words
// but above archaic/obscure variants that aren't children's spelling.
const MIN_VALID_SCORE = 3000;

// Datamuse's `score` field is an internal relevance rank for the sp=
// (sounds-like) query — it reflects edit-closeness to the typed string,
// NOT real-world word frequency. A very common word (e.g. "eating") can
// still land far down the phonetic-closeness ranking and score below
// MIN_VALID_SCORE. So anywhere we'd otherwise reject on score alone, we
// also accept words whose real usage frequency (the md=f `f:` tag, uses
// per million words) clears this floor — genuinely common words should
// never be discarded just because Datamuse ranked them "not close enough".
const MIN_VALID_FREQ = 3;

// Rough heuristic for the classic "double the final consonant before a
// vowel suffix" spelling rule (run -> running, stop -> stopped, but
// begin -> beginning too — it applies beyond one-syllable words). If a
// root ends consonant-vowel-consonant (and doesn't end in w/x/y, which
// never double), a following "-ing"/"-ed"/"-er"/"-est" often needs the
// doubled consonant. We can't reliably resolve this from spelling alone
// (it really depends on syllable stress), so we don't try — we just use
// it below to avoid treating an un-doubled form as automatically valid.
function endsInCVC(w) {
  if (w.length < 3) return false;
  const vowels = 'aeiou';
  const a = w[w.length - 3], b = w[w.length - 2], c = w[w.length - 1];
  return !vowels.includes(a) && vowels.includes(b) && !vowels.includes(c) && !'wxy'.includes(c);
}

// Strip common inflectional suffixes off a word, returning a candidate root
// to check against our known-word list. Used only as an offline fallback
// (see below) so a word like "testing" — not itself in our compact
// ~4,000-word list, but plainly just "test" + "-ing" — isn't mistaken for
// a misspelling of some unrelated word purely because it's one letter away
// from it (e.g. "tasting").
//
// "Bare" strips (drop the suffix with nothing added back, e.g.
// testing -> test) are the ones vulnerable to the doubling-rule ambiguity
// above — begining -> begin would otherwise wrongly validate a genuine
// misspelling of "beginning" — so those are rejected when the root ends
// in that consonant-vowel-consonant pattern, and left for the ordinary
// edit-distance check below to catch instead.
function stripInflection(w) {
  const safe = [];  // not affected by consonant doubling
  const bare = [];  // is affected — needs the endsInCVC guard

  if (/ies$/.test(w)) safe.push(w.replace(/ies$/, 'y'));   // studies -> study
  if (/ied$/.test(w)) safe.push(w.replace(/ied$/, 'y'));   // studied -> study
  if (/ing$/.test(w)) {
    bare.push(w.replace(/ing$/, ''));                       // testing -> test
    safe.push(w.replace(/ing$/, 'e'));                      // hoping -> hope
  }
  if (/ed$/.test(w)) {
    bare.push(w.replace(/ed$/, ''));                        // tested -> test
    safe.push(w.replace(/ed$/, 'e'));                       // hoped -> hope
  }
  if (/es$/.test(w)) safe.push(w.replace(/es$/, ''));      // boxes -> box
  if (/s$/.test(w)) safe.push(w.replace(/s$/, ''));        // tests -> test
  if (/er$/.test(w)) bare.push(w.replace(/er$/, ''));      // tester -> test
  if (/est$/.test(w)) bare.push(w.replace(/est$/, ''));    // fastest -> fast

  const safeHit = safe.find(c => c.length >= 2 && WORD_SET.has(c));
  if (safeHit) return safeHit;
  return bare.find(c => c.length >= 2 && WORD_SET.has(c) && !endsInCVC(c)) || null;
}

function verifyWordWithDatamuse(word) {
  if (pendingWords.has(word)) return;
  pendingWords.add(word);

  // Ask Datamuse for words spelled/sounding like this one — no wildcard.
  // A wildcard prefix search (sp=word*) pulls in unrelated LONGER words and
  // multi-word phrases that just happen to start with the same letters,
  // and those routinely outrank the real word itself: "jelly*" topped with
  // the phrase "jelly roll", and "lived*" topped with the obscure medical
  // term "livedoid" — both beat the actual word on Datamuse's internal
  // rank score, which used to make this code wrongly reject them as
  // misspelled (it required the word to be the literal #1 result). Dropping
  // the wildcard restricts results to genuine close-spelling neighbors.
  //
  // Validity is judged by real-world usage frequency (md=f), not rank
  // score: the word must appear in the results, and its own frequency
  // must not be massively dwarfed by a much more common near-spelling.
  // That gap is the actual signature of a typo — "begining" appears at
  // 0.1 uses/million while "beginning" sits at 92/million (~900x more
  // common). Two unrelated real words of different everyday-ness never
  // differ anywhere near that much (e.g. "lived" 64/million vs "live"
  // 101/million; "jelly" 2.2/million vs "belly" 6.3/million).
  lookupFetch('https://api.datamuse.com/words?sp=' + encodeURIComponent(word) + '&max=10&md=f')
    .then(r => r.json())
    .then(data => {
      pendingWords.delete(word);
      const wl = word.toLowerCase();

      function freqOf(entry) {
        if (!entry || !entry.tags) return 0;
        const tag = entry.tags.find(t => t.startsWith('f:'));
        return tag ? (parseFloat(tag.slice(2)) || 0) : 0;
      }

      const self = data.find(d => d.word.toLowerCase() === wl);
      const exists = !!self;
      const selfFreq = freqOf(self);
      const others = data.filter(d => d.word.toLowerCase() !== wl);
      const topRival = others.reduce((best, d) => (freqOf(d) > freqOf(best) ? d : best), null);
      const maxOtherFreq = freqOf(topRival);

      // Not dominated: a rival can be more common (real words vary in
      // everyday-ness) as long as it's not >20x more common — that gap
      // consistently separates "different real word" from "typo of a
      // much more common one" in practice.
      const notDominated = maxOtherFreq === 0 || selfFreq * 20 >= maxOtherFreq;
      // Absolute floor — mainly guards the case where the word has no
      // rivals to compare against at all.
      const minFreq = others.length === 0 ? 1 : 0.05;
      const passesA = exists && notDominated && selfFreq >= minFreq;

      debugLog('verify "' + word + '" | freq: ' + selfFreq.toFixed(3) + '/million | top rival: ' +
        (topRival ? topRival.word + '(' + maxOtherFreq.toFixed(3) + ')' : 'none') + ' | ' +
        (passesA ? 'VALID' : 'FLAGGED'));
      if (passesA) {
        verifiedWords.add(word);
      } else {
        rejectedWords.add(word);
      }
      runSpellPass(true);
    })
    .catch(() => {
      pendingWords.delete(word);
      // Datamuse unavailable (offline, blocked by a network/firewall, API
      // down, etc.) — use local heuristics as fallback.
      const wl = word.toLowerCase();

      // First: is this just a common inflection (-ing/-ed/-s/-er/-est/...)
      // of a word we already know is real? Our curated list is only ~4,000
      // words and doesn't carry every conjugated form of every entry (e.g.
      // it has "test" but not "testing"/"tested"/"tests") — without this
      // check, a word like "testing" falls through to the edit-distance
      // check below, where it happens to be exactly one letter away from
      // the unrelated real word "tasting" and gets wrongly flagged.
      const root = stripInflection(wl);
      if (root && WORD_SET.has(root)) {
        debugLog('verify "' + word + '" | OFFLINE fallback | inflection of known word "' + root + '" | VALID');
        verifiedWords.add(word);
        runSpellPass(true);
        return;
      }

      // Otherwise: if the word is within edit distance 1 of a known word,
      // it's likely a misspelling. If no close match exists, give benefit
      // of the doubt.
      // A word is likely a misspelling if a known word exists within
      // edit distance 1 AND is the same length or longer (not just a
      // shorter root — "tells" is not a misspelling of "tell").
      const hasCloseMatch = WORD_LIST.some(cand => {
        const cl = cand.toLowerCase();
        if (cl.length < wl.length) return false; // ignore shorter roots
        if (Math.abs(cl.length - wl.length) > 1) return false;
        return levenshtein(wl, cl) === 1;
      });
      debugLog('verify "' + word + '" | OFFLINE fallback | close match: ' + hasCloseMatch + ' | ' + (hasCloseMatch ? 'FLAGGED' : 'VALID'));
      if (hasCloseMatch) {
        rejectedWords.add(word);
      } else {
        verifiedWords.add(word);
      }
      runSpellPass(true);
    });
}

// Common phonetic/text-speak spellings that happen to coincide with an
// obscure-but-real dictionary entry, which Datamuse's frequency check can't
// reliably tell apart from a legitimate rare word purely by how often it
// appears in a general text corpus: "sed" is the Latin conjunction "but"
// (2.97 uses/million), "wat" is a Thai Buddhist temple (1.28/million), "da"
// is Irish/Scottish dialect for "dad" (17.7/million) — and that last one is
// actually MORE frequent than a totally ordinary word like "hi"
// (15.5/million), so no frequency cutoff can cleanly separate them. Since
// correcting exactly this kind of phonetic spelling is the whole point of
// a literacy tool, we flag these explicitly rather than leaving it to
// Datamuse.
const TEXTSPEAK_MISSPELLINGS = new Set([
  'da', 'dis', 'dat', 'dem', 'dey', 'dere', 'deez',
  'wat', 'wot', 'wut', 'wen',
  'sed', 'sez',
]);

function isLikelyMisspelled(word) {
  const clean = word.toLowerCase().replace(/^[\'-]+|[\'-]+$/g, '');
  if (!clean) return false;
  if (clean.length === 1) {
    // "a" and "I" are the only real single-letter English words. Every
    // other lone letter ("r", "u", "b", "c", "y"...) is almost always
    // texting shorthand (are, you, be, see, why) rather than a genuine
    // word — and Datamuse is the wrong tool to tell the difference, since
    // single letters reliably show up in its corpus with real frequency
    // for their own reasons (e.g. "y" the chromosome/variable, "k" for
    // "okay") that have nothing to do with what a child meant.
    return clean !== 'a' && clean !== 'i';
  }
  if (TEXTSPEAK_MISSPELLINGS.has(clean)) return true; // known phonetic/text-speak — always underline
  if (WORD_SET.has(clean)) return false;          // in our curated list — fine
  if (verifiedWords.has(clean)) return false;     // confirmed real by Datamuse — fine
  if (rejectedWords.has(clean)) return true;      // confirmed bad by Datamuse — underline
  // Not yet verified — trigger async check, don't underline yet
  verifyWordWithDatamuse(clean);
  return false; // innocent until proven guilty
}

function runSpellPass(skipSchedule) {
  if (!assistOn() || !editor.isContentEditable) return;
  // Redrawing the writing while the corrections menu is open would throw away
  // the word the menu points at, so tapping a correction did nothing. hideDD()
  // schedules a fresh pass as soon as the menu closes.
  if (dropMode === 'spell' && dropdown.style.display === 'block') return;
  // Don't rewrite innerHTML while read-aloud is highlighting words
  if (document.getElementById('current-word-highlight')) return;

  const sel = window.getSelection();
  let caretOffset = 0;
  if (sel.rangeCount > 0) {
    const r = sel.getRangeAt(0).cloneRange();
    r.setStart(editor, 0);
    caretOffset = r.toString().length;
  }

  const fullText = editor.textContent;
  if (!fullText.trim()) return; // guard against empty
  const tokenRegex = /([a-zA-Z'\u2019-]+)|([^a-zA-Z'\u2019-]+)/g;
  let newHtml = '';
  let match;
  while ((match = tokenRegex.exec(fullText)) !== null) {
    if (match[1]) {
      const word = match[1];
      if (isLikelyMisspelled(word)) {
        newHtml += '<span class="misspelled">' + escHtml(word) + '</span>';
      } else {
        newHtml += escHtml(word);
      }
    } else {
      newHtml += match[2]
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\n/g, '<br>');
    }
  }

  // Use requestAnimationFrame on iOS to avoid Safari innerHTML issues
  if (/iphone|ipad|ipod/i.test(navigator.userAgent)) {
    requestAnimationFrame(() => {
      editor.innerHTML = newHtml;
      restoreCaretOffset(editor, caretOffset);
    });
  } else {
    editor.innerHTML = newHtml;
    restoreCaretOffset(editor, caretOffset);
  }
}
function getEditorTextOffset(editor, targetNode) {
  // Returns the character offset of the start of targetNode within editor's text
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  let offset = 0;
  let node;
  while ((node = walker.nextNode())) {
    if (node === targetNode) return offset;
    offset += node.textContent.length;
  }
  return offset;
}

function restoreCaretOffset(el, offset) {
  const sel = window.getSelection();
  sel.removeAllRanges();
  let remaining = offset;
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (remaining <= node.textContent.length) {
      const r = document.createRange();
      r.setStart(node, remaining);
      r.collapse(true);
      sel.addRange(r);
      return;
    }
    remaining -= node.textContent.length;
  }
  // Fallback: end of editor
  const r = document.createRange();
  r.selectNodeContents(el);
  r.collapse(false);
  sel.addRange(r);
}

function clearSpellMarks() {
  // Remove all misspelled spans, preserving text
  editor.querySelectorAll('.misspelled').forEach(span => {
    span.replaceWith(document.createTextNode(span.textContent));
  });
  editor.normalize();
}

function scheduleSpellPass() {
  clearTimeout(spellTimer);
  // Run after a short pause so we don't interrupt mid-word typing
  const delay = /iphone|ipad|ipod/i.test(navigator.userAgent) ? 1200 : 800;
  spellTimer = setTimeout(() => runSpellPass(false), delay);
}

function toggleAssist() {
  const on = document.getElementById('assist-toggle').checked;
  if (!on) {
    clearSpellMarks();
    hideDD('toggleAssist');
  } else {
    scheduleSpellPass();
    if (editor.isContentEditable) editor.focus();
  }
}

function onNameBlur() {
  if (assistOn() && editor.isContentEditable) {
    // Delay spell pass so it doesn't cancel the greeting speech
    setTimeout(() => scheduleSpellPass(), 1500);
  }
}

function assistOn() {
  return document.getElementById('assist-toggle').checked;
}

// ── Name gate ──
function onNameInput() {
  const name = document.getElementById('sname').value.trim();
  const msg = document.getElementById('name-msg');
  const label = document.getElementById('name-label');
  const inp = document.getElementById('sname');
  if (name.length > 0) {
    editor.contentEditable = 'true'; editor.style.opacity = ''; editor.style.cursor = '';
    editor.style.background = ''; editor.setAttribute('data-placeholder', 'Start typing here…');
    msg.style.display = 'none'; label.style.color = '#555'; label.style.fontWeight = '400';
    label.textContent = 'Student name:'; inp.style.borderColor = ''; inp.style.background = ''; inp.style.fontWeight = '';
    setMode(currentMode);
  } else {
    editor.contentEditable = 'false'; editor.style.opacity = '0.45'; editor.style.cursor = 'not-allowed';
    editor.style.background = '#f5f7fa'; editor.setAttribute('data-placeholder', 'Type your name above first…');
    msg.style.display = 'block'; label.style.color = '#993C1D'; label.style.fontWeight = '600';
    label.textContent = '★ Your name:'; inp.style.borderColor = '#F0997B'; inp.style.background = '#fdf3f0'; inp.style.fontWeight = '500';
  }
}

function toggleStats() {
  const body = document.getElementById('stats-body');
  const arrow = document.getElementById('stats-arrow');
  const open = body.classList.toggle('open');
  arrow.classList.toggle('open', open);
  document.getElementById('stats-toggle').setAttribute('aria-expanded', open);
}

// ── Session ──
// Writing time: counts only active periods (keypresses/insertions).
// Total time: wall clock from first action to last action.
// Idle threshold: if no activity for IDLE_MS ms, writing time pauses.
const IDLE_MS = 5000;

const sess = {
  start: null,
  timer: null,
  log: [], spellCount: 0,
  writingSecs: 0,
  activeStart: null,
  lastActivity: null,
  idleTimer: null,
  // Timeline events for graph: {type, t} where t is seconds from session start
  // types: 'write_start','write_end','listen','suggestion','correction'
  events: [],
};

function fmtTime(secs) {
  const m = Math.floor(secs/60), s = secs % 60;
  return m + '<span class="stat-unit">m ' + String(s).padStart(2,'0') + 's</span>';
}

function tSec() { return sess.start ? (Date.now() - sess.start - totalPausedMs - (sessionPaused && pauseStart ? Date.now() - pauseStart : 0)) / 1000 : 0; }

function recordActivity() {
  const now = Date.now();
  if (!sess.start) {
    sess.start = now;
    sess.timer = setInterval(refreshStats, 1000);
  }
  if (!sess.activeStart) {
    sess.activeStart = now;
    sess.events.push({ type: 'write_start', t: tSec() });
  }
  sess.lastActivity = now;
  clearTimeout(sess.idleTimer);
  sess.idleTimer = setTimeout(() => {
    if (sess.activeStart) {
      sess.writingSecs += Math.round((Date.now() - sess.activeStart) / 1000);
      sess.events.push({ type: 'write_end', t: tSec() });
      sess.activeStart = null;
    }
  }, IDLE_MS);
}

function recordListen(word) {
  if (sess.start) {
    sess.events.push({ type: 'listen', t: tSec(), word: word || null });
    if (word) logWord(word, 'listened');
  }
  recordActivity();
}

function recordDefinition(word) {
  if (sess.start) {
    sess.events.push({ type: 'definition', t: tSec(), word: word || null });
    if (word) logWord(word, 'defined');
  }
  recordActivity();
}

function recordSuggestion() {
  if (sess.start) sess.events.push({ type: 'suggestion', t: tSec() });
}

function recordCorrection() {
  if (sess.start) sess.events.push({ type: 'correction', t: tSec() });
}

function startTimer() { recordActivity(); }

function getWritingSecs() {
  return sess.activeStart
    ? sess.writingSecs + Math.round((Date.now() - sess.activeStart) / 1000)
    : sess.writingSecs;
}

function getTotalSecs() {
  return sess.start ? Math.floor((Date.now() - sess.start - totalPausedMs - (sessionPaused && pauseStart ? Date.now() - pauseStart : 0)) / 1000) : 0;
}

// How words got into the writing. Assistance rate = share of entered words
// (typed + dictated + suggestion + corrected) that were dictated, picked from
// a suggestion or spell-corrected — the same sum PagePal uses. Listen and
// definition log entries aren't words entered, so they don't count.
function entryCounts() {
  const count = how => sess.log.filter(e => e.how === how).length;
  const typed = count('typed'), dictated = count('dictated');
  const suggestion = count('suggestion'), corrected = count('corrected');
  const entered = typed + dictated + suggestion + corrected;
  return {
    typed, dictated, suggestion, corrected,
    assistanceRate: entered ? Math.round((dictated + suggestion + corrected) / entered * 100) : null,
  };
}

function refreshStats() {
  const wSecs = getWritingSecs();
  const tSecs = getTotalSecs();
  document.getElementById('s-wtime').innerHTML = fmtTime(wSecs);
  document.getElementById('s-ttime').innerHTML = fmtTime(tSecs);
  const pct = tSecs > 0 ? Math.round(wSecs / tSecs * 100) : 0;
  document.getElementById('s-wpct').textContent = sess.start ? pct + '%' : '—';
  const txt = editor.innerText.trim();
  const wc = txt ? txt.split(/\s+/).filter(Boolean).length : 0;
  document.getElementById('s-words').textContent = wc;
  const sugg = sess.log.filter(e => e.how === 'suggestion').length;
  const spell = sess.log.filter(e => e.how === 'corrected').length;
  const typed = sess.log.filter(e => e.how === 'typed').length;
  const voice = sess.log.filter(e => e.how === 'dictated').length;
  document.getElementById('s-sugg').textContent = sugg;
  document.getElementById('s-spell').textContent = spell;
  document.getElementById('s-voice').textContent = voice;
  document.getElementById('s-typed').textContent = typed;
  const rate = entryCounts().assistanceRate;
  document.getElementById('s-rate').textContent = rate !== null ? rate + '%' : '—';
  // ── TTR, WPM, connectives ──
  const rawText = editor.innerText.trim();
  const allWords = rawText ? rawText.toLowerCase().split(/\s+/).filter(w => /[a-z]/.test(w)) : [];
  const uniqueWords = new Set(allWords);
  const ttr = allWords.length >= 5 ? (uniqueWords.size / allWords.length).toFixed(2) : null;
  document.getElementById('s-ttr').textContent = ttr !== null ? ttr : '—';
  const wSecs2 = getWritingSecs();
  const wpm = (wSecs2 > 0 && allWords.length > 0) ? Math.round(allWords.length / (wSecs2 / 60)) : null;
  document.getElementById('s-wpm').textContent = wpm !== null ? wpm : '—';
  const CONNECTIVES = new Set(['and','but','or','so','yet','for','nor','because','although','though',
    'even','while','whereas','unless','until','since','after','before','when','if','that','which',
    'however','therefore','furthermore','meanwhile','nevertheless','consequently','additionally',
    'moreover','otherwise','instead','finally','firstly','secondly','also','then','next','suddenly',
    'eventually','later','earlier','besides','despite','except']);
  const connCount = allWords.filter(w => CONNECTIVES.has(w)).length;
  document.getElementById('s-conn').textContent = sess.start ? connCount : '—';


  drawGraph();
}
function logWord(word, how, fromWord) {
  const t = sess.start ? ((Date.now()-sess.start)/1000).toFixed(1) : '0';
  sess.log.push({ word, how, t, from: fromWord || null });
  const tbody = document.getElementById('log-body');
  if (sess.log.length === 1) tbody.innerHTML = '';
  const idx = sess.log.length;
  const tr = document.createElement('tr');
  const tagClass = how === 'suggestion' ? 'tag-s' : how === 'corrected' ? 'tag-c' : how === 'pasted' ? 'tag-p' : how === 'listened' ? 'tag-l' : how === 'defined' ? 'tag-d' : how === 'dictated' ? 'tag-v' : 'tag-t';
  const tagLabel = how === 'suggestion' ? '⬆ suggestion' : how === 'corrected' ? '✓ spell fix' : how === 'pasted' ? '📋 pasted' : how === 'listened' ? '🔊 listened' : how === 'defined' ? '❓ definition' : how === 'dictated' ? '🎤 dictated' : '⌨ typed';
  // "Typed" col: what they started with
  const typedDisplay = (fromWord && fromWord !== word) ? fromWord : (how === 'typed' || how === 'pasted' || how === 'listened' || how === 'defined' || how === 'dictated') ? word : '—';
  // "Final word" col: what ended up in the document
  tr.innerHTML = '<td style="text-align:right;padding:5px 8px">' + idx + '</td>'
    + '<td style="color:#888">' + typedDisplay + '</td>'
    + '<td><strong>' + word + '</strong></td>'
    + '<td class="' + tagClass + '">' + tagLabel + '</td>'
    + '<td style="text-align:right;padding:5px 8px;color:#888">' + t + 's</td>';
  tbody.appendChild(tr);
  document.getElementById('log-scroll').scrollTop = 99999;
  refreshStats();
}

// ── Word list ──
const BLOCK = new Set([
  'anus','anal','arse','arses','ass','asses','asshole','assholes','bastard','bastards',
  'bitch','bitches','bitching','bollock','bollocks','bonk','boob','boobs','booby',
  'boner','brothel','bugger','buggered','buggering','buggers','bullshit','butt','butts',
  'clitoris','cock','cocks','coital','coitus','condom','condoms','coon','coons',
  'crap','crapper','craps','cum','cums','cumming','cunt','cunts',
  'damn','damned','dick','dicks','dildo','dildos','dipshit','douche','douchebag',
  'dyke','dykes','erection','ejaculate','ejaculation','erotic','erotica',
  'fag','faggot','faggots','fags','fanny','fart','farts','farting',
  'fellatio','fetish','fondle','fuck','fucked','fucker','fuckers','fucking','fucks','fuckup',
  'gangbang','gay','gays','genitals','goddamn','gonorrhea',
  'handjob','hardcore','hentai','homo','homos','hooker','hookers','horny','hump','humping',
  'incest','intercourse',
  'jackass','jerkoff','jizz',
  'kike','kikes',
  'labia','lesbian','lesbians','lesbo','lesbos','lust','lusting',
  'masturbate','masturbation','milf','molest','molestation',
  'naked','nigga','niggas','nigger','niggers','nipple','nipples','nude','nudity','nympho',
  'orgasm','orgasms','orgy',
  'paki','pakis','panties','pecker','pedophile','penis','pervert','perverts','phallus',
  'pimp','pimps','piss','pissed','pisser','pissing','porno','pornography','pussy','pussies',
  'queer','queers',
  'rape','raped','rapist','rapists','rectum','retard','retarded','rimjob',
  'scrotum','semen','sex','sexting','sexual','sexually','sexy','shit','shits','shitty',
  'shitting','skank','skanks','slut','slutty','sluts','smegma','sodomy','spank','sperm',
  'spic','spics','stripper','strippers',
  'testicle','testicles','tit','tits','titties','titty','tosser','turd','twat','twats',
  'urethra','urine','vagina','vaginal','vibrator','vulva',
  'wank','wanker','wankers','wanking','wetback','whore','whores','whorehouse',
  'xxx',
  'dickhead','dickheads','asswipe','asswipes','butthead','buttheads',
  'nudie','nudies','fuckhead','fuckheads','shithead','shitheads','arsehead',
  'arsehole','arseholes','wanker','wankers','bellend','bellends','knobhead','knobheads'
]);

// Short roots that are safe to substring-check (won't appear inside innocent common words).
// Longer roots (5+ chars) in BLOCK are also substring-checked below.
const BLOCK_ROOTS = new Set([
  'fuck','shit','slut','twat','wank','rape','porn','arse','fart',
  'dyke','nude','lust','damn'
]);

function isBlocked(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  // 1. Exact whole-word match
  if (BLOCK.has(w)) return true;
  // 2. Substring check for longer roots (5+ chars) — low false-positive risk at this length
  //    Catches compound/hyphenated forms like "bullshitting", "assholes", "fucker" etc.
  for (const b of BLOCK) {
    if (b.length >= 5 && w.includes(b)) return true;
  }
  // 3. Substring check for safe short roots — catches "shithead", "fuck-boy", "wanker" etc.
  //    These roots were verified not to appear inside common innocent English words.
  for (const b of BLOCK_ROOTS) {
    if (w.includes(b) && w.length > b.length) return true;
  }
  return false;
}


const WORD_LIST = ["a","abandon","abide","abilities","ability","able","abnormal","abolish","about","above","absence","absorb","absorbing","abstract","abundant","abuse","academic","accelerate","accent","accept","accepting","access","accessing","accident","accidents","accommodate","accomplish","accomplishment","account","accumulate","accurate","ache","achieve","achievement","achieving","aching","acid","acknowledge","across","act","acted","acting","action","actions","activate","active","activity","actor","actress","actual","actually","acute","adapt","add","added","adding","addition","additional","address","addresses","adequate","adjust","admire","adopt","adorable","adore","adult","advance","advanced","advantage","adventure","adventures","adventurous","advertise","advertisement","advice","advise","affect","afford","affordable","afraid","Africa","after","afternoon","afternoons","again","against","aggressive","agree","agreement","ahead","aim","air","airfield","airport","alarm","album","alert","alerting","algebra","algorithm","alike","alive","all","alliance","alligator","allocate","allow","allowance","allowed","allowing","almighty","along","alphabet","also","alter","although","altogether","always","am","amazed","amazing","ambitious","ambulance","America","among","amongst","amount","amusing","an","analyse","ancestor","anchor","ancient","and","angle","angry","animal","animals","anniversary","announce","announcement","answer","answered","answering","answers","ant","Antarctica","anxiety","anxious","any","anyone","anything","anyway","anywhere","apart","apologise","apostrophe","app","apparently","appeal","appealing","appear","apple","apples","apply","applying","appointment","appreciate","approach","appropriate","approval","approve","approximate","approximately","April","archipelago","architect","Arctic","are","area","aren't","argue","argument","arguments","arm","around","arrange","arrangement","arranging","arrive","arrived","arriving","arrowroot","article","artificial","artist","artists","arvo","as","ashamed","Asia","aside","ask","asked","asking","assemble","assist","assume","astronaut","at","ate","athlete","athletes","Atlantic","atmosphere","atoll","atom","attach","attack","attempt","attempts","attend","attending","attention","attitude","attract","attractive","audience","August","aunt","Australia","author","authorise","automatic","autumn","available","average","avocado","avoid","avoiding","award","aware","awareness","away","awesome","awful","awkward","axe","axis","babies","baby","back","backbone","background","backyard","bacon","bacteria","badly","badminton","bag","bake","baked","baker","baking","balance","balanced","balancing","ball","ballet","balloon","balloons","ballpark","balls","ban","banana","bananas","band","bang","banged","banging","banning","bare","bargain","bark","barked","barking","barn","barricade","barrier","base","basement","basic","basin","basis","basketball","bat","bath","bathe","bathed","bathing","bathroom","battery","battle","bay","be","beach","beaches","bean","beans","bear","bears","beat","beautiful","beauty","beaver","because","becomes","bed","bedroom","bedrooms","bee","been","bees","beetle","beetles","before","began","begin","beginning","behave","behind","belief","believe","believed","believing","bell","bells","belong","belonged","belonging","below","beneath","beneficial","benefit","berries","berry","beside","besides","best","bestseller","better","between","beyond","bicycle","big","bill","billabong","billowing","biography","bird","birds","birthday","biscuit","biscuits","bite","bitten","bitter","black","blade","blame","blank","blanket","blankets","blast","blaze","blazing","blend","blending","bless","blessing","blew","blink","block","blocking","bloom","blossom","blossoms","blow","blowing","blue","blueprint","boast","boat","boats","body","boiling","bold","bone","bones","book","bookcase","bookmark","books","bookshelf","boomerang","border","bored","boring","borrowing","both","bother","bottle","bottles","bottom","boulders","bounce","bounced","bouncing","bound","boundary","bouquet","bowl","box","boxes","boy","boys","brain","branch","branches","brave","bravery","bread","break","breakfast","breaking","breath","breathe","breathless","breeze","brekkie","brew","brewery","bricks","bridge","bridges","brief","briefing","briefly","bright","brightness","brilliant","bring","broad","broccoli","broken","brolly","brother","brotherhood","brown","browsing","bruise","brush","bubble","bubbles","buffet","bug","bugs","build","builder","building","built","bumpy","bunch","bundle","bunny","burden","burn","burned","burning","bus","buses","bushfire","busy","but","butter","butterflies","butterfly","button","buttons","buy","buzzing","by","cabinet","cable","cactus","cage","cages","cake","cakes","calculate","calculating","calendar","call","called","calling","calm","came","camel","camera","campaign","camper","campfire","campus","can","canal","cancel","cancelling","candle","candles","candy","cannot","can't","canteen","canvas","canyon","capable","capacity","cape","capital","captain","caption","capture","car","caravan","carbon","cards","care","career","careful","careless","carelessness","caretaker","cargo","carried","carrot","carry","carrying","cars","cart","carton","cartoon","castle","cat","catch","catching","categorise","caterpillar","caught","cause","caused","causing","cautious","cave","caves","cease","ceiling","celebrate","celebrated","celebrating","celebration","cell","census","centimetre","century","cereal","certain","chair","chairs","challenge","challenging","champion","change","changed","changing","channel","chapel","chapter","character","characters","charge","charitable","chart","chase","chased","chasing","chat","check","checked","checking","cheek","cheer","cheerful","cheerfulness","cheese","cheetah","chef","chemical","chest","chew","chewed","chewing","chicken","child","childhood","children","chilly","chimney","chimpanzee","chin","chips","chlorophyll","chocolate","choice","chook","choose","choosing","chord","chorus","chose","chubby","circle","circumference","circus","citizen","city","civilian","claim","claimant","clap","clapped","clapping","clarify","clash","class","classify","classifying","classroom","clause","clay","clean","cleaned","cleaning","clearing","clever","cleverness","click","cliff","climate","climb","climbed","climbing","close","closed","closet","closing","cloud","clouds","cloudy","club","clubhouse","clue","clueless","clumsy","coach","coast","coat","cobra","cockroach","coconut","code","cognitive","coincide","cold","collaborate","collaborating","collage","collapse","collect","collected","collecting","collection","collide","colour","coloured","colourful","colours","column","combative","combine","combining","come","comfort","comfortable","comma","command","commanding","comment","commission","committee","commodity","communicate","community","compact","compare","comparing","compass","compassionate","compete","competing","compile","complaint","complete","completing","complex","compose","compost","compound","comprehensive","compress","computer","computers","concentrate","concentrating","concern","concerned","conclusion","condense","condition","cone","confidence","confident","confirm","confirming","conflict","confuse","confused","confusing","connect","consider","considering","consistent","consonant","constant","construct","constructing","consult","contain","content","contest","continent","continue","contraction","contrary","contrast","contribute","contribution","control","controlling","conventional","conversation","convince","convincing","cook","cookbook","cooked","cookie","cooking","cool","cooperate","cooperating","coordinate","cope","copper","copy","core","corn","corner","correct","costume","cottage","could","couldn't","council","counsel","count","counted","counting","countless","countries","country","countryside","courage","courageous","cousin","cover","covered","cow","cowardly","crab","craft","crane","crash","crawl","crawled","crawling","crazy","cream","create","created","creating","creation","creative","creature","creatures","creepy","crest","crew","cricket","cried","crime","crisis","crispy","critical","criticise","criticising","criticism","crocodile","cross","crowd","crowded","crown","crucial","crumble","cry","crying","crystal","cube","cucumber","cultural","culture","cunning","cup","cupboard","cups","curious","current","curriculum","curtain","curved","cushion","customise","customising","cut","cute","cycle","cyclone","cylinder","dad","daily","damage","damaging","damp","dance","danced","dancer","dances","dancing","danger","dangerous","dangers","daring","dark","darkness","data","daughter","dawn","day","daydream","daylight","days","daytime","dazzle","dazzling","deadline","deal","dear","debate","debating","decade","decay","December","decent","decide","decided","deciding","decimal","decision","decisions","decorating","decoration","decoy","decrease","dedicate","dedicating","deep","deeply","deer","defeat","defend","define","defining","definition","degree","delay","delaying","delete","delicate","delicious","delight","delighted","deliver","delta","demand","demanding","democracy","demonstrate","demonstrating","denominator","dense","dentist","depend","depict","depth","describe","described","describing","desert","design","designing","desire","desperate","despite","destination","destroy","detail","detailed","detective","determine","determined","determining","develop","developing","development","device","devote","devour","devout","diagonal","diagram","dialogue","diamond","dictionary","did","didn't","differ","difference","different","differing","difficult","dig","digest","digging","digit","digital","dimension","dingo","dinner","dinners","dinosaur","dinosaurs","direct","direction","dirt","dirty","disagree","disappear","disappointed","discard","discover","discovered","discovering","discovery","discuss","disgrace","disguise","disgusted","dishonest","dislike","dismiss","disorder","displace","display","displaying","dispute","dissolve","distance","distress","distribute","distributing","district","distrust","diverse","divide","division","dizzy","do","doctor","doctors","document","dodge","does","doesn't","dog","dogs","doll","dolphin","dolphins","dominant","dominate","dominating","done","don't","door","doorbell","doors","doorstep","doorway","double","doubling","doubt","dough","down","downfall","download","downstairs","downtown","dozen","drag","dragon","dragonfly","dragons","drama","dramatic","draw","drawer","drawing","drawings","drawn","dread","dream","dreamed","dreamer","dreaming","dreams","drench","dress","dressed","dressing","dribble","dried","drink","drive","driver","driveway","drop","dropped","dropping","drum","drums","dry","drying","duck","ducks","dug","dull","dunno","duplicate","durable","during","dusk","dusty","duty","dynamic","eager","eagle","eagles","ear","early","earn","earnest","earth","earthquake","earthworm","east","eat","eaten","eating","eats","eclipse","ecosystem","editorial","effect","effective","efficient","effort","egg","eggs","eight","eighteen","eighth","eighty","either","elaborate","elbow","election","electricity","elegant","element","elephant","elephants","eleven","eliminate","eliminating","elsewhere","email","embarrassed","embryo","emerald","emergency","emotion","emotional","emphasise","emphasising","employ","empty","enable","enabling","encourage","encouraging","ending","endless","endure","enemy","energetic","energy","enforce","engine","engineer","engines","enhance","enjoy","enjoyed","enjoying","enormous","entire","entrance","environment","environmental","equal","equation","equator","equipment","erosion","error","eruption","escape","esky","essay","essential","establish","establishing","estimate","estuary","ethical","eucalyptus","Europe","evaluate","evaluating","evaporate","even","evening","event","events","eventual","eventually","every","everyone","everything","everywhere","evidence","evident","evil","evoke","evolution","evolve","exact","examine","examining","example","examples","excellent","except","exception","exceptional","exchange","excited","exciting","exclamation","exclude","excluding","exclusive","excuse","execute","executing","executive","exercise","exhaust","exhausted","exhibit","exhibition","exist","exit","expand","expect","expedition","experience","experiencing","experiment","experimenting","explain","explanation","explicit","explode","explore","explored","explorer","exploring","express","expressing","expression","extend","extended","external","extra","extreme","eye","eyes","fable","faces","fact","factor","factory","fail","failing","failure","faint","fair","fairground","faithful","falcon","fall","fallen","falling","falter","fame","familiar","families","family","famous","fancy","fantastic","fantasy","far","farm","farmer","farmers","farmyard","fast","father","fault","fearful","fearless","feather","feature","featuring","February","feedback","feel","feeling","feelings","feet","felt","fern","ferry","fertilise","festival","fiction","field","fields","fierce","fifteen","fifth","fifty","fight","fighter","figurative","figure","file","fill","filled","filling","filter","filthy","final","finally","find","finger","fingers","finish","fire","firefighter","fires","firework","firm","first","fish","fitness","five","fix","fixed","flame","flames","flamingo","flashlight","flat","flavour","flee","flexible","flight","float","floated","flood","floor","flour","flourish","flow","flower","flowers","fluffy","fluster","flute","fly","flying","focus","focusing","folder","follow","followed","following","foolish","foot","football","footpath","footprint","footy","for","forbid","force","forehead","foreign","forest","forests","forever","forget","forgive","forgotten","formal","formula","formulate","formulating","forty","forward","fossil","fought","found","foundation","four","fourteen","fourth","fox","fraction","fragile","frail","frame","free","freedom","freeze","frenzy","frequent","fresh","friction","Friday","fridge","friend","friendly","friends","friendship","frightened","frightening","frog","frogs","from","frost","frosty","frown","frozen","frugal","fruit","fruits","frustrated","full","fulltime","function","fundamental","fungus","funny","furious","furniture","furthermore","fury","future","galah","galaxy","gallery","game","games","garage","garden","gardens","garlic","gas","gateway","gather","gathering","gave","gaze","gecko","gem","general","generate","generating","generation","generous","genius","gentle","genuine","geometry","germinate","gesture","get","giant","gift","gifts","gigabyte","gigantic","giggle","giggled","giggling","giraffe","girl","girls","give","given","giving","glacier","glad","gleam","glitch","global","gloom","gloomy","glorious","glory","glossary","glossy","glove","glow","glue","gnaw","go","goal","goals","goat","goes","going","gold","goldfish","golf","good","goodness","gorge","gorgeous","gorilla","got","govern","governing","government","grab","grabbed","grabbing","graceful","gracious","gradual","grammar","grandchild","grandeur","grandfather","grandma","grandmother","grandpa","grant","grape","grapes","graph","graphic","grass","grasses","grassland","grateful","gravity","great","greedy","green","greet","grey","grief","grin","ground","grounds","group","grow","growing","growl","grown","grownup","growth","grumpy","guard","guardian","guess","guessed","guessing","guide","guilt","gulf","gum","gymnasium","habit","habitat","had","hadn't","hair","half","hammer","hamster","hand","handbag","handball","handle","hands","handshake","hang","happen","happened","happening","happiness","happy","harbour","hard","hardship","harm","harmful","harmless","harmony","harsh","harvest","has","hasn't","haunted","have","haven't","he","head","headline","headphone","headquarters","healthy","hear","heard","hearing","heart","hearts","heavy","he'd","hedgehog","heel","height","helicopter","he'll","helmet","help","helper","helpful","helpless","hemisphere","her","here","here's","heritage","hero","hers","he's","hexagon","hi","hidden","hide","hiding","high","highland","highlight","highlighting","highway","hilarious","hill","hills","him","hip","hippopotamus","his","hockey","hold","hole","hollow","home","homeless","homes","homework","homophone","honest","honey","honeybee","honour","hop","hope","hoped","hopeful","hopeless","hopes","hoping","hopped","hopping","horizon","horizontal","horrible","horrified","horror","horse","horseback","horses","hot","hotel","hour","house","household","houses","how","however","how's","hug","huge","hugged","hugging","humble","humorous","hundred","hundredth","hungry","hunt","hunted","hunter","hunting","hurdle","hurricane","hurried","hurry","hurrying","hurt","hypothesis","i","I","ice","icy","I'd","idea","ideal","ideas","identical","identify","identity","idiom","idiotic","if","ignore","I'll","illustrate","illustrating","I'm","imagination","imagine","imagined","imagining","immediate","immediately","immense","impact","implement","implementing","impolite","important","impossible","impress","impression","improve","improvement","improving","in","inch","include","incorrect","increase","incredible","indeed","independence","independent","index","indicate","indicating","individual","indoor","inference","inferior","influence","inform","informal","information","ingredient","inherit","initial","injury","innocent","innovative","insect","insects","inside","insist","inspect","inspire","inspiring","install","instead","instinct","instruct","instructing","instruction","instrument","insulate","integer","intellectual","intelligent","intend","intense","interactive","interest","interesting","internal","internet","interpret","interpretation","interpreting","interview","into","introduce","introduction","invention","inventor","investigate","investigating","investigation","invisible","invitation","invite","invited","involve","is","island","islands","isn't","isolate","issue","it","itchy","item","it's","its","itself","I've","jacket","jagged","jaguar","jam","January","jar","jars","jaw","jawbone","jealous","jelly","jetty","jogging","joint","jolly","journal","journey","journeys","joyful","judge","juice","juicy","July","jump","jumped","jumping","jumpy","June","jungle","jungles","just","justify","justifying","kangaroo","kayak","keep","keeper","keyboard","kick","kicked","kicking","kilogram","kilometre","kind","kindness","king","kingdom","kings","kiss","kissed","kitchen","kitten","kittens","kitty","knee","knife","knock","knocked","knocking","know","knowledge","koala","kookaburra","label","lacrosse","ladder","ladders","ladybug","lagoon","lair","lake","lakes","lamp","lamps","land","landed","landing","lands","landscape","lane","language","large","larrikin","last","latitude","laugh","laughed","laughing","launch","launching","lava","layer","lazy","leader","leadership","leaf","lean","leap","learn","learned","learning","leave","leaves","left","leg","legend","lemon","length","leopard","let","let's","letter","letters","lettuce","librarian","libraries","library","lifelong","lifestyle","lift","lifted","lifting","light","lighthouse","lightning","lights","like","likelihood","likewise","limitation","limited","link","lion","lions","lip","liquid","listen","listened","listening","literacy","literature","litre","little","live","lived","livelihood","lively","lives","living","lizard","lizards","load","loaf","lobster","locate","location","logical","login","lonely","long","longitude","look","loosen","lose","loss","lost","loud","love","loved","lovely","loving","lowland","loyal","luck","lucky","lunch","lunchbox","lunchtime","ma'am","machinery","made","magazine","magic","magical","magnet","magnetic","magnificent","magpie","mailbox","main","mainstream","maintain","maintaining","major","make","maker","mammal","man","manage","managing","manatee","mango","manipulate","manipulating","manner","manual","many","map","marathon","march","March","marched","marching","mark","market","marsh","martial","marvel","mass","massive","match","mate","material","matter","mature","May","may","me","meadow","mean","meaning","meanwhile","measure","meat","median","medicine","Mediterranean","meerkat","meet","meeting","melancholy","melody","melon","melt","melted","melting","membership","memorise","memorising","memory","men","mental","mention","merit","message","messy","metaphor","meteor","method","metre","mice","microphone","microscope","middle","midnight","midpoint","mighty","milk","millimetre","mind","mine","mineral","miniature","minimal","minus","minute","miracle","mirror","miserable","mislead","misplace","misread","mission","mist","mistake","misuse","mix","mixture","mobile","mode","model","moderate","modify","moisture","molecule","moment","Monday","money","monitor","monitoring","monkey","monkeys","month","monthly","monument","moon","moonlight","moons","moose","moral","moreover","morning","mosaic","moss","mostly","moth","mother","mothers","motif","motion","motivate","motivating","motive","motorway","mount","mountain","mountains","mouse","move","moved","moving","mozzarella","much","mud","muddy","multiple","multiply","mum","mural","muscle","museum","mushroom","musical","musician","must","mustn't","mutual","my","myself","mysteries","mysterious","mystery","myth","nail","name","names","narrative","narrator","narrow","nasty","nation","national","natural","nature","naughty","navigate","navigating","near","nearby","neat","necessary","neck","negative","negotiate","negotiating","neighbour","neighbourhood","nervous","nest","nests","netball","network","neutral","never","nevertheless","new","next","nice","night","nightmare","nights","nighttime","nine","nineteen","ninety","ninth","no","noble","nobody","noisy","nonfiction","noodle","normal","north","northeast","northwest","nose","not","note","notebook","nothing","notice","notify","notifying","notion","novel","November","now","nowhere","number","numbers","numeracy","numerator","nurse","nut","nutrition","nutritious","oat","object","objective","observation","observe","observing","obstacle","obtain","obtuse","obvious","occur","ocean","oceans","o'clock","octagon","October","octopus","odd","of","off","offer","offline","often","oh","old","olive","on","once","one","onion","online","only","onomatopoeia","onto","open","operate","opinion","opportunity","oppose","opposite","optional","or","orange","oranges","orbit","orchestra","ordinary","organic","organisation","organise","organising","organism","origin","original","ostrich","otherwise","otter","our","ourselves","out","outback","outcome","outdoor","outline","outrage","outside","outstanding","oval","over","overcome","overcoming","overlook","overnight","overview","overwhelmed","overwhelming","owl","owls","own","ownership","oxygen","pace","Pacific","paddle","painful","paint","painted","painter","painting","paintings","palace","pale","palette","panda","paper","paperback","parable","paragraph","parallel","parent","park","parks","parrot","participate","participating","particle","particular","partnership","party","pass","passed","passport","password","past","pasta","path","paths","patience","pattern","pavement","pavlova","paws","paycheck","peaceful","peach","peacock","peak","pear","peculiar","pee","peel","peeled","peer","pelican","penalty","pencil","pencils","penguin","peninsula","penniless","pentagon","people","pepper","percentage","perfect","perform","performing","perhaps","perimeter","permanent","permission","permit","persist","personal","personality","perspective","persuade","persuading","persuasion","petal","phase","phone","photograph","photosynthesis","physical","pick","picked","picking","picture","pictures","pier","pierce","pig","pigs","pillow","pilot","pink","pixel","pizza","plain","plan","plane","planet","planets","plant","planted","planting","plants","plateau","platform","platypus","play","player","playful","playground","playing","please","pledge","plot","plum","plunge","plus","pocket","poem","pointed","pointless","police","polish","polished","polite","political","pollen","pollinate","pollution","polygon","pond","ponds","pools","popular","population","porcupine","port","portrait","position","positive","possess","possible","potato","potential","pottery","pound","pour","poured","powerful","powerless","practical","practice","practised","practising","praying","precious","precise","predator","predict","predicting","prefix","prehistoric","prepare","prepay","preschool","present","presentation","presenting","preserve","pressure","pretty","prevent","preventing","preview","prey","price","pride","primary","prime","primitive","prince","princess","principal","print","priority","prism","prison","privilege","prize","probability","problem","procedure","process","produce","producing","product","productive","profession","professional","profound","program","progress","progressive","project","promote","promoting","pronoun","proof","propaganda","proper","property","proportion","proposal","propose","protect","protein","protest","proud","prove","provide","providing","province","psychological","publication","publish","puddle","pull","pulling","pumpkin","punctuation","punishment","puppy","purple","purpose","pursue","pursuing","push","pushed","put","puzzle","puzzled","puzzles","pyramid","python","qualification","quality","quarter","queen","queens","question","questioning","quick","quickness","quiet","quotation","rabbit","rabbits","raccoon","race","radical","radius","rage","railway","rain","rainbow","rainbows","raincoat","rainforest","raise","ran","range","rapid","rare","ratio","rational","raven","raw","reach","reached","reaching","react","reacting","reaction","read","reader","reading","realise","realistic","reality","reason","reasonable","rebel","rebuild","recent","reckon","recognise","recognising","recommend","recommendation","recommending","record","recount","recover","recovering","rectangle","recycle","red","reduce","reducing","reef","refer","reference","reflect","reflecting","reflection","reflex","reform","region","regional","regular","regulate","regulation","rehearse","reign","reindeer","reinforce","relate","relationship","relaxation","relaxed","relay","release","relevant","reliable","relief","relieved","religion","rely","remainder","remains","remarkable","remedy","remember","remembered","remembering","remind","reminder","remote","remove","renew","repair","replace","report","reporting","represent","reproduce","reptile","reputation","request","requesting","require","reread","rescue","research","resist","resistance","resolution","resolve","resolving","resource","respire","respond","responding","responsibility","responsible","rest","restless","restore","result","rethink","retreat","retrieve","return","reuse","reveal","revenue","reverse","review","reviewing","revise","revolt","reward","rewrite","rhinoceros","rhyme","rhythm","rice","rich","ridden","ride","ridge","riding","right","rigid","ring","rise","rising","risk","rival","river","rivers","road","roads","robin","robot","robots","robust","rock","rocket","rocks","rocky","role","roll","rolled","rolling","roof","room","rooms","rooster","roots","rot","rotate","rough","round","route","routine","rubbish","rugby","rule","ruler","rulers","run","runner","running","runway","rural","rush","rusty","sacred","sacrifice","sad","sadness","safe","said","salad","salamander","salmon","sand","sandcastle","sandstorm","satellite","satisfaction","Saturday","sauce","savanna","save","saved","saving","saw","say","scale","scared","scary","scatter","scenery","schedule","school","schools","scientific","scientist","score","scorpion","scout","screen","scruffy","sculpture","seafood","seahorse","seal","search","searched","searching","seashore","seaside","season","seasons","seaweed","second","secondary","section","secure","see","seed","seeds","select","selecting","selection","selfish","send","sensation","sense","sensitive","sent","sentence","separate","separating","September","sequence","serious","serve","server","servo","setting","settle","seven","seventeen","seventh","seventy","severe","shadow","shake","shaken","shaking","shall","shape","share","shark","sharks","sharp","she","she'd","sheep","sheila","shelf","she'll","shell","shells","shelter","she's","shift","shine","shining","shiny","ship","shock","shocked","shoe","shoes","shone","shore","short","shortage","shoulder","shouldn't","shout","shouted","shouting","show","showing","shown","shy","sickness","side","signal","significant","silence","silly","silver","similar","simile","simple","simplicity","since","sing","singer","singular","sink","sister","sisterhood","sisters","sit","situation","six","sixteen","sixth","sixty","size","skateboard","sketch","skies","skill","skin","skinny","skip","skipped","skipping","sky","sleep","sleeping","sleepy","slept","slid","slide","sliding","slight","slippery","sloth","slow","small","smell","smelly","smile","smiled","smiles","smiling","smooth","snack","snail","snake","snakes","snow","snowball","snowflake","snowstorm","so","soar","soccer","social","society","soft","softball","softness","software","soggy","soil","solar","soldier","solid","soluble","solution","solve","solved","solving","some","somebody","somehow","someone","something","sometimes","somewhere","song","songs","soon","sort","sorted","sorting","soul","sounds","soup","source","south","southeast","southwest","space","span","sparkling","speak","speaker","speaking","spear","special","species","specific","spectacular","speech","speechless","spelling","sphere","spider","spiders","spiky","spinach","spiral","spirit","splash","splashed","splashing","spoken","spooky","spring","sprint","square","squirrel","stable","stadium","stage","stand","standard","standing","star","starfish","starlight","stars","start","state","statement","station","stations","statistic","statue","stay","stayed","staying","steady","steak","steep","stem","stencil","stick","sticky","stillness","stingray","stomach","stone","stones","stood","stop","stopped","stopping","storeroom","stories","stork","storm","storms","stormy","story","storytelling","straight","strait","strange","strategy","strawberry","stream","street","streetlight","streets","strength","stretch","stretched","stretching","strict","stride","stroke","strong","structure","struggle","stubborn","stuck","student","study","stun","stupid","style","subject","submarine","substance","substantial","subtle","subtract","suburb","success","successful","suddenly","suffix","sugar","suggest","sum","summarise","summer","summers","summit","sun","Sunday","sunflower","sunlight","sunrise","suns","sunset","sunshine","super","superior","supermarket","supervise","support","supporting","surf","surface","surfboard","surprise","surprised","surprises","surroundings","survival","survive","surviving","suspicious","sustain","swamp","swamps","swan","sweet","swift","swim","swimmer","swimming","sword","swum","syllable","symbol","symmetry","synonym","system","systematic","table","tables","tablet","tackle","take","talk","talked","talking","tall","tame","target","task","taste","tasted","tasting","taught","taxi","teach","teacher","teachers","teaching","team","teammate","teamwork","technical","technique","technology","tell","temperature","ten","tennis","tense","tension","tenth","terminal","terrific","territory","terror","test","tested","testing","tests","textbook","texture","than","thank","thankful","that","that's","the","theatre","their","them","theme","then","theory","there","therefore","there's","thesaurus","these","they","they'd","they'll","they're","they've","thick","thickness","thin","thing","things","think","thinker","third","thirteen","thirty","this","thong","thorough","those","though","thoughtful","thoughtfulness","thoughtless","thousand","thousandth","three","thrilled","thriving","through","throughout","throw","throwing","thrown","thumb","thunder","thunderstorm","Thursday","tide","tidy","tiger","tigers","tight","till","timber","time","timeline","timetable","timid","timing","tiny","tired","tissue","title","to","toast","today","toe","together","tolerance","tomato","tomorrow","tone","tongue","tonight","too","tooth","toothbrush","toothpaste","top","topic","torment","tornado","tortoise","total","toucan","touch","touched","touching","tournament","toward","towards","town","towns","toy","toys","trace","track","trade","tradition","traditional","traffic","tragedy","trail","train","trains","tram","transform","transforming","translate","translating","transparent","transport","trap","travel","travelled","travelling","treasure","treatment","treaty","tree","treehouse","trees","tremendous","trial","triangle","tribe","tributary","tricky","tried","trim","triumph","trouble","truck","trunk","trust","truthful","try","trying","tucker","Tuesday","tumble","tuna","tundra","tunnel","tunnels","turkey","turn","turned","turning","turtle","turtles","twelve","twenty","twist","two","typical","ugly","ultimate","umbrella","umbrellas","unable","uncle","unclear","uncomfortable","under","underground","underneath","understand","understanding","underwater","undo","unfair","unfriendly","unhappy","uniform","unique","unite","united","universal","universe","unless","unlike","until","unusual","unwell","up","update","updating","upload","upon","upper","upset","upstairs","urgent","us","use","useful","useless","username","usual","utilise","utter","vacation","valid","validate","validating","valley","valleys","valuable","value","van","vanilla","vapour","variable","various","vast","vegemite","vegetable","vehicle","venture","verb","verify","verifying","version","vertex","vertical","very","vet","via","vibrant","vibrate","vicious","victory","video","view","vigorous","village","villages","villain","vine","violent","violin","virtual","visible","vision","visit","visited","visiting","visitor","visual","visualise","vital","vitamin","vivid","vocabulary","voice","voices","volcano","volcanoes","volleyball","voltage","volume","volunteer","volunteering","vowel","vulnerable","vulture","wait","waited","waiting","wake","walk","walked","walking","wallaby","walrus","want","ward","warm","warn","warning","was","wash","washed","washing","wasn't","wasp","wasteful","watch","watching","water","watercolour","waterfall","watermelon","wave","waved","waves","waving","way","we","weakness","wealth","weapon","weasel","weather","weave","website","we'd","Wednesday","week","weekend","weekly","weeks","weight","welcome","welcoming","we'll","well","went","we're","were","weren't","west","wet","wetland","we've","whale","whales","wharf","what","whatever","what's","when","whenever","where","whereas","where's","wherever","which","whichever","while","whisper","whispered","whispering","white","who","whoever","whole","whom","who's","whose","why","wicked","widespread","width","wield","wiggle","wiggled","wild","wilderness","wildlife","will","willing","wind","windmill","window","winds","winner","winter","winters","wireless","wisdom","wise","wish","wished","with","within","without","witness","witty","wobbly","wolf","wolves","wombat","wonder","wondered","wonderful","wondering","won't","wood","woodpecker","words","work","worker","world","worlds","worldwide","worm","worms","worried","worthless","worthy","would","wouldn't","wretched","wrist","write","writer","writing","written","yak","yakka","year","years","yell","yelled","yelling","yellow","yes","yesterday","yet","yoghurt","you","you'd","you'll","your","you're","yourself","you've","zealous","zebra","zebras","zero","zone","zoom","age","ago","almost","alone","already","art","bad","bike","born","chance","cozy","easy","end","enough","ever","face","favourite","fell","few","fine","flag","food","front","fun","goodbye","goose","hat","hello","hen","life","mess","mom","more","music","need","other","pet","ready","same","secret","sorry","sound","crawly","creepily","happily","grumpily","hungrily","angrily","heavily","busily","lazily","noisily","messily","nastily","uglily","tidily","luckily","easily","sleepily","wiggly","giggly","jiggly","squiggly","bubbly","cuddly","crinkly","sprinkly","twinkly","sparkly","crumbly","grumbly","stumply","prickly","tickly","wrinkly","crinkly","freckly","speckly","brainy","rainy","clayey","grainy","wavy","savvy","groovy","kooky","gooey","chewy","dewy","lewy","snowy","showy","blowy","flowery","showery","powdery","thundery","wintry","summery","springy","autumny","bloody","windy","sunny","foggy","misty","musty","crusty","gusty","busty","lusty","lumpy","dumpy","frumpy","stumpy","clumpy","bony","spotty","dotty","knotty","nutty","putty","tatty","ratty","batty","catty","patty","fatty","natty","matty","fuzzy","fizzy","jazzy","snazzy","whizzy","tizzy","billy","filly","hilly","willy","tilly","milly","timely","homely","likely","unlikely","kingly","queenly","princely","ghostly","beastly","earthly","hourly","nightly","yearly","slowly","quickly","kindly","boldly","coldly","madly","gladly","sadly","oddly","widely","finely","nicely","safely","lately","barely","should","might","dare","ought","used","each","most","such","quite","himself","herself","themselves","anybody","carefully","quietly","loudly","probably","definitely","certainly","really","nearly","quite","rather","photo","photos","phrase","phrases","phonics","physics","thought","laughter","freight","centre","practise","licence","defence","knight","kneel","knot","known","knob","wrong","wrap","wren","wreck","sign","assign","wheel","tough","cough","bought","brought","thought","sought","spread","piece","chief","receive","promise","education","pleasure","official","usually","totally","wall","walls","hall","halls","mall","malls","stall","stalls","cells","smells","spell","spells","swell","yells","dwell","fills","gill","kill","kills","mill","mills","pill","pills","sill","skills","spill","spills","drill","bull","bulls","fully","pulls","null","dolls","toll","tolls","rolls","poll","polls","stroll","sat","set","bet","bit","hit","lot","pot","dot","fit","lit","pit","wit","jet","net","fed","led","wed","bid","hid","rid","jug","mug","rug","tug","pug","fan","pan","tan","bin","din","fin","gin","kin","pin","sin","tin","win","bob","cob","fob","gob","job","lob","mob","rob","sob","cop","mop","pop","bop","cub","dub","hub","pub","rub","sub","tub","bog","cog","fog","hog","jog","log","cap","gap","lap","nap","rap","sap","tap","zap","cab","dab","gab","jab","lab","nab","tab","cod","nod","pod","rod","fig","jig","wig","rig","arc","ark","ash","bud","bun","dam","den","dew","dip","elf","elm","eve","ewe","fad","fee","fib","foe","fur","gap","gut","hay","hue","hut","ink","ivy","jay","joy","key","kid","lag","lay","lea","lid","mad","mob","nit","nun","oak","oar","ore","paw","pay","pea","peg","pie","rat","ray","rib","rim","rip","row","rut","rye","sap","sew","ski","sob","sod","spy","sue","sup","tan","tar","tea","tie","ton","tow","urn","vat","vow","wax","web","wit","woe","yam","yew","war","wars","wards","wary","wed","wee","weed","weeds","weep","mat","meal","still"];
const WORD_SET = new Set(WORD_LIST.map(w => w.toLowerCase()));

// Levenshtein distance for spell correction
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (m === 0) return n; if (n === 0) return m;
  const dp = Array.from({length: m+1}, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i-1] === b[j-1] ? dp[i-1][j-1]
        : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
    }
  }
  return dp[m][n];
}

function spellSuggestions(word) {
  const w = word.toLowerCase().replace(/[^a-z\']/g, '');
  if (!w || w.length < 2) return null;
  if (WORD_SET.has(w)) return []; // correctly spelled

  const d1 = [], d2 = [];
  // Length window: candidates must be within 2 chars of the typed word
  const maxLen = w.length + 2, minLen = Math.max(1, w.length - 2);

  for (const cand of WORD_LIST) {
    const cl = cand.toLowerCase();
    if (cl.length < minLen || cl.length > maxLen) continue;
    if (isBlocked(cl)) continue;

    // First letter must match always.
    // Second letter filter only for longer words (5+ chars) to avoid blocking
    // valid short-word corrections like "tis"→"this" where the error IS at position 1.
    if (cl[0] !== w[0]) continue;
    if (w.length >= 5 && cl.length >= 2 && cl[1] !== w[1]) continue;

    const dist = levenshtein(w, cl);
    if (dist === 1) d1.push({ word: cand, len: cl.length });
    else if (dist === 2) d2.push({ word: cand, len: cl.length });
    // No early break — scan full list so we don\'t miss words alphabetically far from prefix
  }

  // Sort each distance bucket: prefer words closest in length to the typed word
  // (so "spoke" beats "spoken" for "spok" since it\'s only 1 char longer vs 2)
  const byLenProximity = (a, b) => Math.abs(a.len - w.length) - Math.abs(b.len - w.length);
  d1.sort(byLenProximity);
  d2.sort(byLenProximity);

  const results = [...d1, ...d2].slice(0, 7).map(r => r.word);
  return results.length ? results : null;
}

// ── Editor ──
const editor = document.getElementById('editor');
const dropdown = document.getElementById('dropdown');
// Prevent focus loss when interacting with dropdown
dropdown.addEventListener('pointerdown', e => { e.preventDefault(); });
let activeIdx = -1, curSugg = [], curPrefix = '', fetchTimer = null;
let spellDDActive = false;
let greeted = false;
let greetingActive = false; // true while spell/alternatives DD is showing or loading
let prevText = '', wordTypedChars = 0;
let dropMode = 'suggest'; // 'suggest' or 'spell'

function getCaretRect() {
  const sel = getSelection(); if (!sel.rangeCount) return null;
  const r = sel.getRangeAt(0).cloneRange(); r.collapse(true);
  return r.getBoundingClientRect();
}
function getBeforeCaret() {
  const sel = getSelection(); if (!sel.rangeCount) return '';
  const r = sel.getRangeAt(0).cloneRange(); r.setStart(editor, 0);
  return r.toString();
}
function lastWord(text) { const m = text.match(/[\w'']+$/); return m ? m[0] : ''; }

// ── Completions (local word list) ──
// Kids-frequency boost: words in the top portion of the list get a boost
// Explicit high-frequency primary school word set — Dolch, Fry, and common curriculum words.
// These get a large score boost so they always surface above less common words with the same prefix.
const HIGH_FREQ_WORDS = new Set(["a","about","above","act","add","after","again","against","all","along","also","always","am","an","and","animal","another","answer","any","appear","apple","are","area","around","as","ask","at","ate","away","baby","back","ball","be","bear","because","bed","been","before","begin","bell","best","better","between","big","bird","birthday","black","blue","boat","body","book","both","box","boy","bread","bring","brother","brown","build","but","buy","by","cake","call","came","can","car","care","carry","cat","center","chair","change","chicken","chief","children","city","class","clean","close","coat","cold","come","complete","corn","could","country","cover","cow","cross","cut","dark","day","did","direct","do","does","dog","doll","don't","done","door","down","draw","drink","drive","duck","during","each","early","earth","ease","eat","egg","eight","end","enough","even","ever","every","example","exercise","eye","fall","family","far","farm","farmer","fast","father","feel","feet","few","find","fine","fire","first","fish","five","floor","flower","fly","follow","food","for","form","fought","found","four","free","from","full","funny","game","garden","gave","get","girl","give","given","go","goes","going","good","got","govern","grass","great","green","ground","group","grow","guide","had","half","hand","happen","hard","has","have","he","head","heard","help","her","here","high","hill","him","his","hold","home","horse","hot","hour","house","how","human","hundred","hurt","i","if","important","in","interest","into","is","it","its","jump","just","keep","kind","king","knew","know","land","large","last","late","laugh","lay","learn","leave","left","leg","less","let","letter","life","light","like","line","list","listen","little","live","long","look","love","low","made","make","man","many","map","mark","may","me","mean","measure","men","might","mile","milk","money","more","morning","most","mother","much","music","must","my","myself","name","near","need","nest","never","new","next","night","nine","no","north","not","notice","now","number","numeral","of","off","often","oil","old","on","once","one","only","open","or","order","other","our","out","over","own","page","paper","part","party","pass","path","pattern","people","person","pick","picture","piece","pig","place","plain","plant","play","please","point","port","pose","power","press","pretty","problem","product","pull","put","question","rabbit","rain","ran","reach","read","ready","real","red","remember","ride","right","ring","river","road","robin","rock","round","rule","run","said","same","saw","say","school","sea","second","see","seed","seem","self","sentence","serve","set","seven","several","shall","she","sheep","ship","shoe","short","should","show","simple","since","sing","sister","sit","six","sleep","slow","small","snow","so","some","song","soon","sound","south","space","spell","squirrel","stand","start","step","stick","still","stop","story","street","study","such","sun","table","take","talk","tell","ten","than","thank","that","the","their","them","then","there","these","they","thing","think","this","those","though","thought","three","through","time","to","today","together","told","too","top","toward","town","toy","travel","tree","true","try","two","under","until","up","upon","us","use","usual","verb","very","voice","vowel","walk","wall","want","war","warm","was","wash","watch","water","way","we","well","went","were","west","what","when","where","which","while","white","who","whole","why","wife","will","wind","window","wish","with","wood","word","work","world","would","write","year","yellow","yes","you","young","your","dad","thanks","star","wednesday","ok","friend","happy","moon","sunday","thursday","friday","teacher","mum","bag","room","afternoon","daddy","nice","yesterday","tomorrow","mummy","sad","saturday","okay","monday","purple","evening","hello","pink","sorry","goodbye","bad","orange","tuesday","walls","hall","halls","mall","malls","stall","stalls","bells","cell","cells","fell","shell","shells","smell","smells","spells","swell","yell","yells","dwell","fill","fills","gill","hills","kill","kills","mill","mills","pill","pills","sill","till","skill","skills","spill","spills","drill","bull","bulls","fully","pulls","null","dolls","toll","tolls","roll","rolls","poll","polls","stroll","sat","bet","bit","hit","lot","pot","rot","dot","fit","lit","pit","wit","jet","net","pet","wet","vet","fed","led","wed","bid","hid","rid","dug","hug","jug","mug","rug","tug","pug","ban","fan","pan","tan","van","bin","din","fin","gin","kin","pin","sin","tin","win","bob","cob","fob","gob","job","lob","mob","rob","sob","cop","hop","mop","pop","bop","cub","dub","hub","pub","rub","sub","tub","bog","cog","fog","hog","jog","log","cap","gap","lap","nap","rap","sap","tap","zap","cab","dab","gab","jab","lab","nab","tab","cod","nod","pod","rod","fig","jig","wig","dig","rig","ago","aim","arc","ark","ash","bay","bee","bud","bun","dam","den","dew","dip","ear","elf","elm","eve","ewe","fad","fee","fib","foe","fur","gap","gas","gem","gut","hay","hue","hut","ink","ivy","jam","jar","jaw","jay","joy","key","kid","lag","lea","lid","lip","mad","mob","mud","nit","nun","oak","oar","odd","ore","owl","paw","pay","pea","peg","pie","rat","raw","ray","rib","rim","rip","row","rut","rye","sap","sew","ski","sky","sob","sod","spy","sue","sum","sup","tan","tar","tea","tie","toe","ton","tow","urn","van","vat","via","vow","wax","web","wit","woe","yam","yew","wars","ward","wards","wary","wed","wee","weed","weeds","week","weeks","weep","mat","mate","meal","meat","meet"]);;

function localSugg(prefix) {
  const pl = prefix.toLowerCase();
  return WORD_LIST
    .filter(w => w.toLowerCase().startsWith(pl) && w.toLowerCase() !== pl && !isBlocked(w))
    .map(w => ({ word: w, score: (HIGH_FREQ_WORDS.has(w.toLowerCase()) ? 200000 : 5000) - (w.length - prefix.length) * 3000 }))
    .sort((a,b) => b.score - a.score)
    .slice(0, 5)
    .map(d => d.word);
}

function fetchSugg(prefix) {
  clearTimeout(fetchTimer);
  if (!prefix || prefix.length < 1 || !assistOn()) { hideDD('fetchSugg-empty'); return; }
  // Don't show typing suggestions while spell/alternatives DD is loading or showing
  if (dropMode === 'spell') return;
  fetchTimer = setTimeout(() => {
    const words = localSugg(prefix);
    if (words.length) showDD(words, prefix, 'suggest');
    else hideDD('fetchSugg-no-results');
  }, 80);
}

// ── Get word under mouse click ──
function getWordAtPoint(x, y) {
  // Cancel any pending spell pass — it could re-wrap words in spans
  // and fragment text nodes between now and caretRangeFromPoint.
  clearTimeout(spellTimer);

  // If the click landed directly on a misspelled span, the whole span
  // IS the word — use its full text content directly. This avoids the
  // strip-then-detect race entirely for the common misspelled-word case.
  const target = document.elementFromPoint(x, y);
  if (target && target.classList && target.classList.contains('misspelled')) {
    const word = target.textContent;
    const beforeRange = document.createRange();
    beforeRange.setStart(editor, 0);
    beforeRange.setEnd(target, 0);
    const textStart = beforeRange.toString().length;
    const textEnd = textStart + word.length;
    const wordRange = document.createRange();
    wordRange.selectNode(target);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(wordRange);
    return { word, textStart, textEnd };
  }

  // For non-span words: strip spans and normalize so the target word
  // lives in a single unbroken text node.
  editor.querySelectorAll('.misspelled').forEach(span => {
    span.replaceWith(document.createTextNode(span.textContent));
  });
  editor.normalize();

  let caretRange;
  if (document.caretRangeFromPoint) {
    caretRange = document.caretRangeFromPoint(x, y);
  } else if (document.caretPositionFromPoint) {
    const pos = document.caretPositionFromPoint(x, y);
    if (!pos) return null;
    caretRange = document.createRange();
    caretRange.setStart(pos.offsetNode, pos.offset);
    caretRange.collapse(true);
  }
  if (!caretRange || caretRange.startContainer.nodeType !== Node.TEXT_NODE) return null;

  const node = caretRange.startContainer;
  const text = node.textContent;
  let start = caretRange.startOffset;
  let end   = caretRange.startOffset;
  const isWordChar = ch => /[\w'\u2019]/.test(ch);
  while (start > 0 && isWordChar(text[start - 1])) start--;
  while (end < text.length && isWordChar(text[end])) end++;
  if (start === end) return null;

  const word = text.slice(start, end);

  // Calculate plain-text offset using the same toString() method that
  // textContent uses — consistent between capture and replacement.
  const beforeRange = document.createRange();
  beforeRange.setStart(editor, 0);
  beforeRange.setEnd(node, start);
  const textStart = beforeRange.toString().length;
  const textEnd = textStart + word.length;

  // Highlight the word so user sees what will be replaced
  const wordRange = document.createRange();
  wordRange.setStart(node, start);
  wordRange.setEnd(node, end);
  window.getSelection().removeAllRanges();
  window.getSelection().addRange(wordRange);

  debugLog('detect "' + word + '" ts=' + textStart + ' te=' + textEnd + ' nodeText="' + text.slice(0,30) + '"');
  return { word, textStart, textEnd };
}

// ── Phonetic variant generator ──
// Generates plausible real spellings from a phonetically-spelled word.
// Rules are ordered longest-match first to avoid partial matches corrupting longer ones.
// e.g. "sed"→"said", "fone"→"phone", "nite"→"night", "wen"→"when"
function phonemeVariants(w) {
  // variant → how many sound changes it took to get there. Callers only
  // check the first so many variants, so they're returned fewest-changes
  // first: one-change guesses are never crowded out by long chains.
  const variants = new Map([[w, 0]]);

  // Word endings children often write for "-ly": "-le", "-lee", "-li"
  // (nale → naly → nearly, sloli → slowly, sadlee → sadly). Endings only, and
  // added first so they're never crowded out by the substitutions below.
  const lyEnding = w.match(/^(.{2,})(lee|li|le)$/);
  if (lyEnding) variants.set(lyEnding[1] + 'ly', 1);

  // Ordered longest-first so multi-char patterns match before their sub-patterns
  const subs = [
    // ════════════════════════════════════════════════════════
    // Phonetic substitution table
    // CRITICAL consonant rules run FIRST to avoid hitting MAX_VARIANTS
    // ════════════════════════════════════════════════════════

    // ── Critical consonant mappings (run first, before vowel explosion) ──
    ['ph', ['f']],                         // phone→fone (reverse lookup)
    ['f',  ['ph']],                        // fone→phone ✓
    ['wr', ['r']],                         // write→rite (reverse)
    ['r',  ['wr']],                        // rite→write ✓
    ['kn', ['n']],                         // knife→nife (reverse)
    ['n',  ['kn']],                        // nife→knife ✓
    ['wh', ['w']],                         // when→wen (reverse)
    ['w',  ['wh']],                        // wen→when ✓
    ['mb', ['m']],                         // lamb→lam (reverse)
    ['m',  ['mb']],                        // thum→thumb ✓
    ['gn', ['n']],                         // gnaw→naw
    ['gh', ['f','g','']],                  // rough→ruf
    ['ck', ['k','c']],                     // back→bak
    ['k',  ['c','ck']],                    // bak→back
    ['qu', ['kw','k']],                    // queen→kween
    ['kw', ['qu']],                        // kween→queen, kwikli→quickly
    ['th', ['t','d','f']],                 // that→dat, with→wif
    ['sh', ['ch','s']],
    ['ch', ['k','sh','tch']],

    // ── 5+ char patterns ──
    ['ight',  ['it','ite','yt']],          // nite→night, lite→light
    ['ought', ['ot','awt','ort']],         // bawt→bought, thot→thought
    ['aught', ['ort','awt','ot']],         // taut/taught
    ['ough',  ['oo','ow','uf','off','o']], // enuf→enough, coff→cough
    ['shun',  ['tion','sion','cion']],     // nayshun→nation
    ['zhun',  ['sion','tion']],            // tenshun→tension
    ['eigh',  ['ay','ai','a']],            // weigh, eight

    // ── "one"/"once": a w sound with no w in the spelling ──
    ['wuns',  ['once']],                   // wuns→once
    ['wun',   ['one','won']],              // wun→one, sumwun→someone, evrywun→everyone
    ['um',    ['ome']],                    // sum→some, cum→come (with the above: sumwun→someone)

    // ── 4-char patterns ──
    ['tion',  ['shun','sion']],
    ['sion',  ['shun','tion','zhun']],
    ['ould',  ['ud','od','ood']],          // could→cud reverse
    ['ious',  ['us','eus']],
    ['ness',  ['nis','nas']],              // hapines→happiness
    ['able',  ['abel','abul','ibal']],     // possibal→possible
    ['ible',  ['ibel','ibul','abel']],     // terribel→terrible
    ['tion',  ['shon','shun']],
    ['ally',  ['alee','ali']],             // really→reely
    ['ully',  ['ulee','uli']],
    ['elly',  ['elee','eli']],
    ['illy',  ['ilee','ili']],

    // ── 3-char patterns ──
    ['air', ['are','ear','ere']],          // their, there, wear
    ['are', ['air','ear']],
    ['igh', ['i','ie','y']],               // high, sigh
    ['ore', ['or','aw','au']],             // more, store
    ['or',  ['aw','au','ore']],            // crorl→crawl ✓
    ['aw',  ['or','ore','au']],            // tawk→talk
    ['ure', ['oor','yer','ur']],           // sure, cure
    ['ear', ['eer','ere','air','er']],     // bear, fear, wear
    ['eer', ['ear','ere']],
    ['oor', ['or','aw','ur']],             // floor, poor
    ['ite', ['ight','it']],                // nite→night ✓
    ['ate', ['ait','ight']],               // weight, wait
    ['ane', ['ain','eign']],               // plain, reign
    ['ile', ['ial','yal']],                // trial
    ['ive', ['iv','yv']],
    ['alk', ['ork','awk','ak']],           // talk→tawk, walk→wak
    ['alk', ['alk']],
    ['all', ['awl','ol','al']],            // fall, ball
    ['ell', ['el','ul']],                  // bell→bel
    ['ill', ['il','yl']],                  // hill→hil
    ['ull', ['ul','ool']],                 // full→ful
    ['oll', ['ol','owl']],                 // roll→rol
    ['err', ['ur','ir','er']],             // blur, stir
    ['irr', ['er','ur']],                  // mirror
    ['urr', ['er','ir']],                  // blur
    ['arr', ['ar','er']],
    ['nit', ['knit']],
    ['rit', ['writ']],
    ['ild', ['ld','id']],                  // child→chid (dropping l)
    ['old', ['od','ld']],                  // cold→cod
    ['ild', ['ild']],
    ['ble', ['bul','bel','bal']],          // possible→possibal
    ['ple', ['pul','pel','pal']],          // people→peopul
    ['kle', ['kul','kel']],               // tickle→tikul
    ['tle', ['tul','tel','tal']],          // little→litul
    ['dle', ['dul','del']],               // middle→midul
    ['gle', ['gul','gel']],               // single→singul
    ['nle', ['nul','nel']],
    ['str', ['st','str']],                 // street→stret (cluster drop)
    ['spl', ['sp','spl']],                 // splash→spash
    ['spr', ['sp','spr']],                 // spring→spring
    ['scr', ['sc','sk','scr']],            // scratch→scach
    ['thr', ['th','thr']],                 // three→free (via f/th)
    ['nd',  ['n','nd']],                   // friend→frien (dropping d)
    ['ld',  ['l','ld']],                   // cold→col, old→ol
    ['st',  ['s','st']],                   // first→firs
    ['ft',  ['f','ft']],                   // left→lef
    ['er',  ['ur','ir','a']],              // girl→gerl, bird→berd ✓
    ['ir',  ['er','ur','ea']],             // bird→berd ✓
    ['ur',  ['er','ir']],                  // hurt→hert ✓
    ['ar',  ['er','a','ear']],             // sugar→suger, hart→heart
    ['al',  ['eal']],                      // the "ear" sound with no r: naly→nealy→nearly

    // ── 2-char patterns ──
    ['ee', ['ea','ie','ey','ei','e']],
    ['ea', ['ee','e','ie']],
    ['oa', ['oe','ow','o']],
    ['oe', ['oa','ow']],
    ['ow', ['ou','oa','o']],
    ['ou', ['ow','oo','oul','ould']],      // shoud→should ✓
    ['oo', ['ew','ue','ou','ui','u']],     // buk→book ✓ (u→oo)
    ['ew', ['oo','ue','ou']],
    ['ue', ['oo','ew','ou']],
    ['oi', ['oy']],
    ['oy', ['oi']],
    ['au', ['aw','or','o']],
    ['aw', ['au','or','o']],
    ['ay', ['ai','ey','a']],
    ['ai', ['ay','a','ei']],
    ['ei', ['ai','ay','ee']],
    ['ey', ['ay','ee','y']],
    ['ie', ['igh','y','i','ee']],
    ['ng', ['n','nk']],                    // ring→rin
    ['dg', ['j','g']],                     // judge→juje
    ['j',  ['dge','ge']],                   // frij→fridge, brij→bridge
    ['g',  ['dge']],                         // frige→fridge, brige→bridge
    ['ss', ['s']],                         // miss→mis
    ['s',  ['ss']],                         // mis→miss, clas→class, les→less
    ['ll', ['l']],                         // full→ful, bell→bel
    ['l',  ['ll']],                         // bel→bell, ful→full, smal→small
    ['tt', ['t']],                         // butter→buter
    ['t',  ['tt']],                         // buter→butter, spageti→spaghetti
    ['nn', ['n']],                         // funny→funy
    ['mm', ['m']],                         // hammer→hamer
    ['rr', ['r']],                         // arrow→arow
    ['pp', ['p']],                         // happy→hapy
    ['bb', ['b']],                         // rabbit→rabit
    ['dd', ['d']],                         // middle→midle
    ['ff', ['f']],                         // off→of, stuff→stuf
    ['gg', ['g']],                         // bigger→biger
    ['cc', ['k','c']],                     // account→acount
    ['zz', ['z']],                         // jazz→jaz
    ['uld', ['ould']],                     // shuld→should ✓
    ['ood', ['ould']],                     // shood→should ✓
    ['oud', ['ould']],                     // shoud→should ✓
    ['ud',  ['ould']],                     // shud→should ✓
    ['od',  ['ould','ood']],               // shod→should ✓
    ['ak', ['ake','eak']],                 // brak→brake/break ✓
    ['uf', ['ough','off']],                // enuf→enough ✓

    // ── Single char ──
    ['e', ['ai','ay','ea','a','ee']],      // sed→said ✓, brek→break
    ['i', ['igh','ie','y','ee']],          // lite→light
    ['o', ['oa','ow','oe','oul','ould']],  // shod→should ✓
    ['u', ['oo','ew','ue','oul','ould']],  // buk→book, shud→should ✓
    ['a', ['ai','ay','a']],
    ['y', ['ie','igh','i']],               // my→mi reverse
    ['f', ['ph','gh']],                    // fone→phone ✓
    ['k', ['c','ck','ch']],
    ['s', ['c','ce','se','ss']],
    ['z', ['s','se','ze']],
    ['j', ['g','ge','dge']],
    ['r', ['wr','rh']],                    // rite→write ✓
    ['w', ['wh']],                         // wen→when ✓
    ['n', ['kn','gn']],                    // nife→knife ✓
    ['m', ['mb','mn']],                    // thum→thumb ✓
    ['c', ['k','ck','s','ch']],
    ['b', ['bb']],                         // raber→rubber (double)
    ['t', ['tt','ed']],                    // buter→butter
    ['p', ['pp']],                         // hapy→happy
    ['g', ['gg','j']],                     // biger→bigger
  ];

  const MAX_VARIANTS = 400;
  for (const [from, tos] of subs) {
    const current = [...variants];
    if (variants.size >= MAX_VARIANTS) break;
    for (const [variant, depth] of current) {
      let idx = variant.indexOf(from);
      while (idx !== -1 && variants.size < MAX_VARIANTS) {
        for (const to of tos) {
          const v = variant.slice(0, idx) + to + variant.slice(idx + from.length);
          if (!variants.has(v)) variants.set(v, depth + 1);
        }
        idx = variant.indexOf(from, idx + from.length);
      }
    }
  }
  // Fewest changes first (sort is stable, so table order breaks ties).
  return [...variants.entries()].sort((a, b) => a[1] - b[1]).map(e => e[0]);
}

// Single letters that kids commonly type as shorthand for a whole word
// that sounds like the letter's name ("r" for "are", "u" for "you", "c"
// for "see", etc). The edit-distance/Datamuse pipeline below is built for
// real words of length >= 2 and doesn't run for single letters at all, so
// without this a single letter never gets a useful suggestion — these are
// handled directly instead, as the top (and only) suggestion(s).
const LETTER_HOMOPHONES = {
  r: ['are'], y: ['why'], b: ['be', 'bee'], c: ['see'], i: ['eye'],
  o: ['oh'], p: ['pee', 'pea'], s: ['is'], t: ['tea'], u: ['you'],
};

// exclude (optional): lower-case words already shown, for "None of these".
function getSpellSuggestionsAsync(word, callback, exclude) {
  exclude = exclude || new Set();
  const w = word.toLowerCase().replace(/[^a-z']/g, '');
  if (!w) { callback(null); return; }

  if (w.length === 1) {
    const homophones = LETTER_HOMOPHONES[w];
    const left = homophones ? homophones.filter(hw => !exclude.has(hw)) : [];
    callback(left.length ? left.map(hw => ({ word: hw, def: null })) : null);
    return;
  }

  // For correctly spelled words we still want alternatives —
  // only exclude the word itself from suggestions, don't bail out early.
  const isCorrect = WORD_SET.has(w);

  // Local Levenshtein candidates up to distance 3
  // Also explicitly check silent-e completions (hav→have, liv→live, etc.)
  // and common vowel-drop patterns since Levenshtein can miss these in ranking
  const localCands = [];
  const maxLen = w.length + 3, minLen = Math.max(1, w.length - 3);
  const silentEBonus = new Set();
  const phoneticBonus = new Set(); // words found via phonetic variant matching
  const phoneticExact = new Set(); // ...that a sound rule spelled exactly (wun→one)

  // Generate phonetic variants of the typed word, then search WORD_LIST for
  // close matches to each variant. This handles multi-substitution cases:
  // 'crorl' → variant 'crawl' (or→aw) → exact match in WORD_LIST → suggest 'crawl'
  // 'crorlee' → variant 'crawly' (or→aw, ee→y) → found → suggest 'crawly'
  const allVariants = phonemeVariants(w);

  // Prune variants: keep only those close in length to the typed word,
  // and pre-filter WORD_LIST by first letter of each variant.
  // This reduces O(400 × 3700) to O(30 × ~150) — ~30× faster.
  const prunedVariants = [...allVariants].filter(v =>
    v !== w && Math.abs(v.length - w.length) <= 2 && v.length >= 2
  ).slice(0, 40); // cap at 40 variants (fewest sound changes first)

  // Build a first-letter index and case-lookup map (built once, cached)
  if (!getSpellSuggestionsAsync._wordIndex) {
    const idx = {};
    const caseMap = {}; // lowercase→original case
    for (const cand of WORD_LIST) {
      const cl = cand.toLowerCase();
      const fl = cl[0];
      if (!idx[fl]) idx[fl] = [];
      idx[fl].push(cl);
      caseMap[cl] = cand;
    }
    getSpellSuggestionsAsync._wordIndex = idx;
    getSpellSuggestionsAsync._caseMap = caseMap;
  }
  const wordIndex = getSpellSuggestionsAsync._wordIndex;
  const caseMap = getSpellSuggestionsAsync._caseMap;

  for (const variant of prunedVariants) {
    const vlen = variant.length;
    const fl = variant[0];
    // Only check words starting with the same letter as this variant
    const bucket = wordIndex[fl] || [];
    for (const cl of bucket) {
      if (phoneticBonus.has(cl)) continue;
      if (isBlocked(cl)) continue;
      if (cl.length < vlen - 1 || cl.length > vlen + 1) continue;
      // A variant that changed the first letter (nale → knale) must keep that
      // new spelling in the real word (knife, not koala).
      if (cl[0] !== w[0] && cl.slice(0, 2) !== variant.slice(0, 2)) continue;
      const d = levenshtein(variant, cl);
      if (d <= 1) phoneticBonus.add(cl);
      if (d === 0) phoneticExact.add(cl);
    }
  }

  // Use first-letter index for local scan too — only check same-letter words
  // plus phonetic matches (which may start with a different letter)
  const firstLetterBucket = wordIndex[w[0]] || [];
  const phonetics = [...phoneticBonus]; // already found, add directly

  // Add phonetic matches directly to localCands (they bypass first-letter filter)
  for (const cl of phonetics) {
    if (isBlocked(cl)) continue;
    const dist = levenshtein(w, cl);
    const isSilentEnd = (cl === w + 'e' || cl === w + 'y' || cl === w + 'ed'
                         || cl === w + 'er' || cl === w + 'ing');
    if (isSilentEnd) silentEBonus.add(cl);
    // phonetic = effective dist 1; spelled exactly by a sound rule = dist 0
    localCands.push({ word: caseMap[cl] || cl, dist: phoneticExact.has(cl) ? 0 : 1 });
  }

  // Scan only same-first-letter words for Levenshtein
  for (const cl of firstLetterBucket) {
    if (phoneticBonus.has(cl)) continue; // already added above
    if (cl.length < minLen || cl.length > maxLen) continue;
    if (isBlocked(cl)) continue;
    const dist = levenshtein(w, cl);
    if (dist <= 3) {
      const isSilentEnd = (cl === w + 'e' || cl === w + 'y' || cl === w + 'ed'
                           || cl === w + 'er' || cl === w + 'ing');
      if (isSilentEnd) silentEBonus.add(cl);
      localCands.push({ word: caseMap[cl] || cl, dist });
    }
  }

  // Datamuse phonetic query
  // Ask for more when earlier suggestions are being left out.
  lookupFetch('https://api.datamuse.com/words?sp=' + encodeURIComponent(w) + '&max=' + Math.min(50, 15 + exclude.size * 2) + '&md=f')
    .then(r => r.json())
    .then(data => {
      const seen = new Set();
      const results = [];
      // First-letter bonus: rewards same first letter OR phonetic first-letter
      // equivalents (f/ph, k/c, n/kn, r/wr, w/wh etc)
      const firstLetter = w[0];
      const phoneticFirstMap = {f:['p'],p:['f'],k:['c','q'],c:['k'],n:['k'],r:['w'],w:['w']};
      const firstLetterBonus = (cand) => {
        if (cand[0] === firstLetter) return 800;
        if (phoneticBonus.has(cand)) return 600; // phonetic match, slightly less
        return 0;
      };
      // Real-world usage frequency (uses per million), from the md=f tag —
      // see MIN_VALID_FREQ comment for why we need this alongside `score`.
      function freqOf(entry) {
        if (!entry || !entry.tags) return 0;
        const tag = entry.tags.find(t => t.startsWith('f:'));
        return tag ? (parseFloat(tag.slice(2)) || 0) : 0;
      }
      // A one-character length difference is completely normal for a real
      // correction (silent letters, doubled consonants, vowel-team spellings
      // like "sed"→"said" or "hoping"→"hopping") — it shouldn't cost a
      // candidate anything. Only penalize once the gap grows past that, so a
      // handful of coincidentally same-length-but-less-likely words (e.g.
      // "sad"/"say"/"saw" for "sed") can't crowd out the actual best answer
      // ("said") purely on a length tie-break.
      function lenPenalty(a, b) {
        return Math.max(0, Math.abs(a.length - b.length) - 1) * 30;
      }

      localCands.forEach(c => {
        const cl = c.word.toLowerCase();
        seen.add(cl);
        // Phonetic matches get same first-letter bonus as true first-letter matches
        const localFirstBonus = (cl[0] === w[0]) ? 800 : (phoneticBonus.has(cl) ? 600 : 0);
        // Distance-1 local matches get an extra boost to ensure they always
        // beat high-frequency Datamuse words that are further away (fex→fix over fex→free)
        // Sound-alike matches qualify too, even when the sound rule changed the
        // first letter (wun→one, fone→phone, nife→knife).
        const dist1Boost = (c.dist <= 1 && (cl[0] === w[0] || phoneticBonus.has(cl))) ? 1500 : 0;
        results.push({ word: c.word, def: null,
          score: 2000                               // local list base bonus
            + localFirstBonus
            + dist1Boost
            + (HIGH_FREQ_WORDS.has(cl) ? 1500 : 0) // strong boost for common words
            + (WORD_SET.has(cl) ? 500 : 0)         // any local list word
            + (silentEBonus.has(cl) ? 600 : 0)
            + (phoneticBonus.has(cl) ? 1800 : 0)   // strong boost for phonetic match
            + (phoneticExact.has(cl) ? 700 : 0)    // a sound rule spelled it exactly
            - c.dist * 200
            - lenPenalty(cl, w) });
      });
      data.forEach(d => {
        const dl = d.word.toLowerCase();
        if (isBlocked(dl)) return;
        const freq = freqOf(d);
        // Reject only if BOTH the phonetic-closeness score is weak AND the
        // word isn't a genuinely common one — a low `score` alone isn't
        // enough to discard a word real kids actually use (see MIN_VALID_FREQ).
        if ((d.score || 0) < MIN_VALID_SCORE && freq < MIN_VALID_FREQ) return;
        if (seen.has(dl)) {
          const ex = results.find(r => r.word.toLowerCase() === dl);
          if (ex) ex.score += 300;
          return;
        }
        seen.add(dl);
        const dist = levenshtein(w, dl);
        const defs = d.defs && d.defs.length ? d.defs : null;
        results.push({ word: d.word, def: defs,
          score: (WORD_SET.has(dl) ? 800 : 0)
            + firstLetterBonus(dl)
            + (HIGH_FREQ_WORDS.has(dl) ? 1500 : 0)
            + (phoneticBonus.has(dl) ? 1800 : 0)
            + Math.min(freq, 50) * 20   // reward genuinely common real words
            - dist * 200
            - lenPenalty(dl, w) });
      });
      results.sort((a, b) => b.score - a.score);
      const final = results.filter(r => r.word.toLowerCase() !== w && !exclude.has(r.word.toLowerCase())).slice(0, 7).map(r => ({ word: r.word, def: r.def }));
      callback(final.length ? final : null);
    })
    .catch(() => {
      // Datamuse unavailable — local only. Same reasoning as lenPenalty()
      // above: a 1-character length difference is normal for a genuine
      // correction and shouldn't out-rank it against same-length words that
      // just happen to also be nearby edits (see "sed"→"said" vs "sad"/"say"/etc).
      const lenGap = (word) => Math.max(0, Math.abs(word.length - w.length) - 1);
      localCands.sort((a, b) => a.dist - b.dist || lenGap(a.word) - lenGap(b.word));
      const final = localCands.filter(c => c.word.toLowerCase() !== w && !exclude.has(c.word.toLowerCase())).slice(0, 7).map(c => ({ word: c.word, def: null }));
      callback(final.length ? final : null);
    });
}

// ── Definitions via Free Dictionary API (api.dictionaryapi.dev) ──
// Much cleaner than Datamuse — pulls from Wiktionary, no cultural junk.
// Falls back to just speaking the word if unavailable.

// Local definitions for very common words where APIs return poor results
const LOCAL_DEFS = {
  "abandon":"To leave something or someone behind and not come back",
  "abide":"To put up with something, or to follow a rule",
  "abilities":"The things a person is able to do",
  "ability":"Being able to do something, or being good at it",
  "able":"Having the skill or power to do something",
  "abnormal":"Deviating from the norm",
  "abolish":"To get rid of a law or rule completely",
  "about":"A on the subject of (a book about birds)",
  "above":"higher than something else",
  "absence":"Being away from a place, like school",
  "absorb":"Incorporate as part of itself or oneself",
  "absorbing":"Incorporate as part of itself or oneself",
  "abstract":"A of or existing in thought or theory rather than matter or practice",
  "abundant":"More than enough of something; plenty",
  "abuse":"Use improperly, misuse",
  "academic":"Scholarly, of learning",
  "accelerate":"Move or cause to move or happen more quickly",
  "accent":"The way people from a place say their words",
  "accept":"To take something that is offered, or to agree to it",
  "accepting":"Taking what is offered, or agreeing to it",
  "access":"Way of approach or entry (shop with rear access)",
  "accessing":"Way of approach or entry (shop with rear access)",
  "accident":"Something bad that happens by mistake, when no one meant it",
  "accidents":"Bad things that happen by mistake, when no one meant them",
  "accommodate":"Provide lodging or room for (flat accommodates two)",
  "accomplish":"Succeed in doing",
  "accomplishment":"Something you have finished or done well",
  "account":"Narration, description (an account of his trip)",
  "accumulate":"Acquire an increasing number or quantity of",
  "accurate":"Careful, precise",
  "ache":"Continuous dull pain",
  "achieve":"To reach a goal by working hard",
  "achievement":"Something achieved",
  "achieving":"Reaching a goal by working hard",
  "aching":"Continuous dull pain",
  "acid":"A sour liquid; strong acids can burn things",
  "acknowledge":"To say that something is true, or that you have noticed it",
  "across":"To or on the other side of (across the river)",
  "act":"Something done",
  "acted":"Something done",
  "acting":"Art or occupation of an actor",
  "action":"Process of doing or acting (demanded action)",
  "actions":"Process of doing or acting (demanded action)",
  "activate":"To switch something on or make it start working",
  "active":"Marked by action",
  "activity":"Being active",
  "actor":"A person who plays a part in a play, film or show",
  "actress":"Female actor",
  "actually":"As a fact, really (not actually very rich)",
  "acute":"(acuter, acutest) 1 serious, severe (acute hardship)",
  "adapt":"To change to suit a new place or situation",
  "add":"Join (one thing to another) as an increase or supplement",
  "added":"Join (one thing to another) as an increase or supplement",
  "adding":"Join (one thing to another) as an increase or supplement",
  "addition":"Adding numbers together, or something that has been added",
  "additional":"Added, extra, supplementary",
  "address":"A place where a person lives or an organization is situated",
  "addresses":"A place where a person lives or an organization is situated",
  "adequate":"Sufficient, satisfactory",
  "adjust":"Order or position",
  "admire":"Regard with approval, respect, or satisfaction",
  "adopt":"To take a child or pet into your family as your own",
  "adorable":"Deserving adoration",
  "adore":"Love intensely",
  "adult":"Mature, grown-up",
  "advance":"Move or put forward",
  "advanced":"Move or put forward",
  "advantage":"Beneficial feature",
  "adventure":"Unusual and exciting experience",
  "adventures":"Unusual and exciting experience",
  "adventurous":"Venturesome, enterprising",
  "advertise":"Promote (goods or services) publicly to increase sales",
  "advertisement":"A notice or short video that tries to get people to buy something",
  "advice":"Recommendation on how to act",
  "advise":"To tell someone what you think they should do",
  "affect":"A produce an effect on",
  "afraid":"feeling scared or worried",
  "after":"Following in time",
  "afternoon":"Time from noon or lunch-time to evening",
  "afternoons":"Time from noon or lunch-time to evening",
  "again":"Another time",
  "against":"In opposition to (fight against crime)",
  "age":"how old something or someone is",
  "aggressive":"Given to aggression",
  "ago":"before now in the past",
  "agree":"(-ees, -eed, -eeing) 1 hold the same opinion (i agree with you)",
  "agreement":"Act or state of agreeing",
  "ahead":"Further forward in space or time",
  "aim":"Intend or try",
  "air":"Mixture mainly of oxygen and nitrogen surrounding the earth",
  "airfield":"Area with runway(s) for aircraft",
  "airport":"Airfield with facilities for passengers and goods",
  "alarm":"A loud sound that warns of danger, or a sudden feeling of fear",
  "album":"A book for photos or stamps, or a collection of songs",
  "alert":"Watchful, vigilant",
  "alerting":"Watchful, vigilant",
  "algebra":"A kind of maths that uses letters to stand for numbers",
  "algorithm":"A set of steps to follow to solve a problem",
  "alike":"similar or the same",
  "alive":"living and breathing",
  "all":"Every one, or the whole amount",
  "alliance":"When people or countries agree to work together",
  "alligator":"Large reptile of the crocodile family with a head broader and shorter than a",
  "allow":"To let someone do something",
  "allowance":"Money given to someone regularly, or an amount that is allowed",
  "allowed":"Let someone do something; it is okay to do",
  "allowing":"Letting someone do something",
  "almighty":"Having complete power",
  "almost":"very nearly but not quite",
  "alone":"without other people",
  "along":"Beside or through (part of) the length of",
  "alphabet":"Set of letters used in writing a language",
  "already":"before now or sooner than expected",
  "also":"In addition, besides",
  "alter":"Make or become different",
  "although":"Even though; used before something surprising",
  "altogether":"Totally, completely",
  "always":"At all times",
  "am":"A form of the word be, used with I, as in I am happy",
  "amazed":"Surprise greatly, fill with wonder",
  "amazing":"Surprise greatly, fill with wonder",
  "ambitious":"Full of ambition or high aims",
  "ambulance":"Vehicle equipped for conveying patients to hospital",
  "among":"surrounded by or in a group",
  "amongst":"surrounded by or in a group",
  "amount":"How much there is of something",
  "amusing":"Cause to laugh or smile",
  "an":"A word used instead of a before a vowel sound, as in an apple",
  "analyse":"(us analyze) (-sing or -zing) 1 examine in detail",
  "ancestor":"Person, animal, or plant from which another has descended or evolved",
  "anchor":"Heavy metal weight used to moor a ship or a balloon",
  "ancient":"Very, very old; from a long time ago",
  "and":"A connecting words, clauses, or sentences, to be taken jointly (you and i)",
  "angle":"space between two lines that meet",
  "angry":"Feeling, showing, or suggesting anger (angry sky)",
  "animal":"A living thing that can move and eat, like a dog or a bird",
  "animals":"Living things that can move and eat, like dogs and birds",
  "anniversary":"Date of an event in a previous year",
  "announce":"Make publicly known",
  "announcement":"Make publicly known",
  "answer":"Something said or done in reaction to a question, statement, or circumstance",
  "answered":"Something said or done in reaction to a question, statement, or circumstance",
  "answering":"Something said or done in reaction to a question, statement, or circumstance",
  "answers":"Something said or done in reaction to a question, statement, or circumstance",
  "ant":"A tiny insect that lives in big groups called colonies",
  "anxiety":"Being anxious",
  "anxious":"Mentally troubled",
  "any":"A one, no matter which, of several (cannot find any answer)",
  "anyone":"Any person at all",
  "anything":"Any thing at all, it does not matter which",
  "anyway":"In any way or manner",
  "anywhere":"In or to any place",
  "apart":"Separately, not together (keep your feet apart)",
  "apostrophe":"A punctuation mark that shows missing letters or that something belongs to someone",
  "apparently":"Readily visible",
  "appeal":"Request earnestly or formally",
  "appealing":"Request earnestly or formally",
  "appear":"Become or be visible",
  "apple":"Roundish firm fruit with crisp flesh",
  "apples":"Roundish firm fruit with crisp flesh",
  "apply":"To ask for something in writing, or to put something on, like cream",
  "applying":"Asking for something in writing, or putting something on",
  "appointment":"Appointing or being appointed",
  "appreciate":"A esteem highly",
  "approach":"Come near or nearer (to) in space or time",
  "appropriate":"Suitable, proper",
  "approval":"Saying that something is good or allowed",
  "approve":"To say yes to something, or to think it is good",
  "approximate":"Fairly correct, near to the actual (approximate price)",
  "approximately":"Fairly correct, near to the actual (approximate price)",
  "archipelago":"Group of islands",
  "architect":"A person who designs buildings",
  "are":"form of the word be",
  "area":"Extent or measure of a surface (over a large area)",
  "argue":"To disagree with someone and say why, often crossly",
  "arm":"part of your body from shoulder to hand",
  "around":"On every side",
  "arrange":"Put into order",
  "arrangement":"Arranging or being arranged",
  "arranging":"Put into order",
  "arrive":"To get to a place",
  "arrived":"Got to a place",
  "arriving":"Getting to a place",
  "arrowroot":"Nutritious starch",
  "art":"creative work like paintings and sculptures",
  "article":"Item or thing",
  "artificial":"Not natural (artificial lake)",
  "artist":"A person who makes art, like paintings or music",
  "artists":"People who make art, like paintings or music",
  "as":"at the same time or in the same way",
  "ashamed":"feeling embarrassed about something wrong",
  "aside":"To or on one side",
  "ask":"To say a question, or to say you would like something",
  "asked":"Said a question, or said you would like something",
  "asking":"Saying a question, or saying you would like something",
  "assemble":"Gather together",
  "assist":"To help someone",
  "assume":"To think something is true without checking",
  "astronaut":"Crew member of a spacecraft",
  "at":"A word that tells where or when, as in at school or at three o'clock",
  "ate":"Past of *eat",
  "athlete":"A person who is good at sport and trains hard",
  "athletes":"People who are good at sport and train hard",
  "atmosphere":"The air around the Earth, or the feeling a place has",
  "atoll":"Ring-shaped coral reef enclosing a lagoon",
  "atom":"A smallest particle of a chemical element that can take part in a chemical",
  "attach":"Fasten, affix, join",
  "attack":"Try to hurt or defeat using force",
  "attempt":"To try to do something",
  "attempts":"Tries to do something",
  "attend":"A be present (at) (attended the meeting)",
  "attending":"A be present (at) (attended the meeting)",
  "attention":"Act or faculty of applying one's mind",
  "attitude":"Opinion or way of thinking",
  "attract":"To pull something closer, or to make someone interested",
  "attractive":"Nice to look at, or interesting",
  "audience":"The people who watch or listen to a show",
  "aunt":"Sister of one's father or mother",
  "author":"person who writes books or stories",
  "automatic":"Working by itself, without direct human intervention",
  "autumn":"The season between summer and winter, when leaves fall",
  "available":"At one's disposal, obtainable",
  "average":"Usual amount, extent, or rate",
  "avocado":"(in full avocado pear) dark green edible pear-shaped fruit with",
  "avoid":"Keep away or refrain from",
  "avoiding":"Keep away or refrain from",
  "award":"Give or order to be given as a payment or prize",
  "away":"Not here; at a distance, or going from a place",
  "awesome":"Inspiring awe",
  "awful":"very bad or unpleasant",
  "awkward":"Difficult to use or deal with",
  "axe":"A tool with a sharp metal blade on a handle, for chopping wood",
  "axis":"A imaginary line about which a body rotates",
  "babies":"Very young child",
  "baby":"very young child",
  "back":"A rear surface of the human body from shoulder to hip",
  "background":"Part of a scene or picture furthest from the observer",
  "backyard":"The garden or yard at the back of a house",
  "bacon":"Cured meat from the back or sides of a pig",
  "bad":"not good, of poor quality",
  "badly":"(worse, worst) 1 in a bad manner",
  "badminton":"Game with rackets and a shuttlecock",
  "bag":"Soft open-topped receptacle",
  "bake":"To cook food like bread or cake in an oven",
  "baked":"Cooked in an oven",
  "baker":"A person who bakes bread and cakes to sell",
  "baking":"Cooking food like bread or cake in an oven",
  "balance":"A even distribution of weight or amount",
  "balanced":"A even distribution of weight or amount",
  "balancing":"A even distribution of weight or amount",
  "ballet":"Dramatic or representational style of dancing to music",
  "balloon":"Small inflatable rubber toy or decoration",
  "balloons":"Small inflatable rubber toy or decoration",
  "ballpark":"Us 1 baseball ground",
  "ban":"To say that something is not allowed",
  "banana":"Long curved soft fruit with a yellow skin",
  "bananas":"Long curved soft fruit with a yellow skin",
  "band":"A group of people who play music, or a thin strip of material",
  "bang":"Loud short sound",
  "banged":"Loud short sound",
  "banging":"Loud short sound",
  "bare":"Unclothed or uncovered",
  "bargain":"Something bought for less than it is usually worth",
  "barn":"A big farm building for animals, hay or machines",
  "barricade":"Something put across a road or door to block the way",
  "barrier":"Something that stops people or things getting through",
  "basement":"Floor of a building below ground level",
  "basic":"Serving as a base",
  "basin":"Round open vessel for holding liquids or preparing food in",
  "basis":"Foundation or support",
  "basketball":"Game in which goals are scored by putting the ball through high nets",
  "bath":"A large tub you fill with water to wash in",
  "bathe":"To wash yourself, or to swim",
  "bathed":"Washed yourself, or swam",
  "bathing":"Washing yourself, or swimming",
  "bathroom":"A room with a bath or shower, and often a toilet",
  "battle":"Prolonged fight between armed forces",
  "beautiful":"very pleasing to look at",
  "become":"to start being something different",
  "before":"earlier in time than something",
  "behind":"at the back of something",
  "belong":"to be owned by someone",
  "better":"of higher quality than before",
  "between":"in the space separating two things",
  "beyond":"At or to the further side of",
  "bicycle":"Pedal-driven two-wheeled vehicle",
  "big":"large in size",
  "bike":"two-wheeled vehicle you ride by pedalling",
  "bill":"Slang = *old bill",
  "billabong":"(in australia) backwater of a river",
  "biography":"The true story of a person's life, written by someone else",
  "bird":"animal with feathers, wings and a beak",
  "birds":"Animals with feathers, wings and a beak",
  "birthday":"Day on which one was born",
  "biscuit":"A small, flat, crunchy baked snack",
  "biscuits":"Small, flat, crunchy baked snacks",
  "bite":"To cut into something with your teeth",
  "bitter":"Having a sharp pungent taste",
  "black":"darkest colour, like the night sky",
  "blade":"The flat, sharp part of a knife or tool",
  "blame":"Assign fault or responsibility to",
  "blank":"A (of paper) not written or printed on",
  "blanket":"A large, warm cover for a bed",
  "blankets":"Large, warm covers for a bed",
  "blast":"Strong gust of air",
  "blend":"Mix together as required",
  "blending":"Mix together as required",
  "bless":"To wish good things for someone, or to make holy",
  "blessing":"Something good that you are thankful for",
  "blew":"Past of *blow1",
  "blink":"Shut and open the eyes quickly",
  "block":"A solid piece of something, or to stop something getting past",
  "blocking":"Stopping something from getting past",
  "bloom":"A flower, or when a flower opens",
  "blossom":"The flowers on a tree or bush",
  "blossoms":"Flowers on a tree or bush",
  "blue":"colour of a clear sky",
  "blueprint":"Photographic print of plans in white on a blue background",
  "boast":"To talk proudly about yourself to show off",
  "boat":"Small vessel propelled on water by an engine, oars, or sails",
  "boats":"Small vessel propelled on water by an engine, oars, or sails",
  "body":"Whole physical structure, including the bones, flesh, and organs, of a person",
  "boiling":"So hot that bubbles form, like water in a kettle",
  "bold":"Confidently assertive",
  "bone":"Any piece of hard tissue making up the skeleton in vertebrates",
  "bones":"Any piece of hard tissue making up the skeleton in vertebrates",
  "book":"A written or printed work with pages bound along one side",
  "bookcase":"Cabinet of shelves for books",
  "bookmark":"Thing used to mark a reader's place",
  "books":"A written or printed work with pages bound along one side",
  "boomerang":"A curved throwing stick that can come back to the thrower",
  "border":"Edge or boundary, or the part near it",
  "born":"to have come into life",
  "borrowing":"A acquire temporarily, promising or intending to return",
  "both":"two things together",
  "bother":"To annoy someone, or to take the trouble to do something",
  "bottle":"A container for liquids with a narrow neck",
  "bottles":"Containers for liquids with a narrow neck",
  "bottom":"The lowest part of something",
  "boulders":"Large smooth rock",
  "bounce":"(cause to) rebound",
  "bounced":"(cause to) rebound",
  "bouncing":"(cause to) rebound",
  "boundary":"A line that marks the edge of an area",
  "bouquet":"A bunch of flowers",
  "boy":"Male child, son",
  "boys":"Male child, son",
  "brain":"Organ of soft nervous tissue in the skull of vertebrates, the centre of",
  "branch":"Limb of a tree or bough",
  "branches":"Limb of a tree or bough",
  "brave":"Able or ready to face and endure danger, disgrace, or pain",
  "bread":"A food made from flour and water, baked in an oven",
  "break":"To make something split into pieces or stop working, or a short rest",
  "breakfast":"First meal of the day",
  "breaking":"Making something split into pieces or stop working",
  "breath":"A air drawn into or expelled from the lungs",
  "breathe":"Draw air into and expel it from the lungs",
  "breathless":"Panting, out of breath",
  "brew":"To make tea, coffee or a drink by mixing and heating",
  "brewery":"A place where drinks like beer are made",
  "bricks":"Hard blocks of baked clay used for building walls",
  "brief":"Of short duration",
  "briefing":"Of short duration",
  "briefly":"Of short duration",
  "bright":"giving out a lot of light",
  "brightness":"Emitting or reflecting much light",
  "brilliant":"Very bright, or very clever and good",
  "bring":"To carry or take something with you",
  "broad":"Large in extent from one side to the other",
  "broccoli":"Brassica with greenish flower-heads",
  "broken":"Damaged, or not working any more",
  "brolly":"An Australian word for an umbrella",
  "brother":"Man or boy in relation to his siblings",
  "brotherhood":"Relationship between brothers",
  "brown":"colour of chocolate or earth",
  "browsing":"Read desultorily or look over goods for sale",
  "bruise":"A dark mark on your skin where you have been hit",
  "brush":"A tool with bristles for cleaning, painting or doing your hair",
  "bubble":"A ball of air inside a liquid or thin soapy film",
  "bubbles":"Balls of air inside a liquid or thin soapy film",
  "bug":"A any of various insects with mouthparts modified for piercing and sucking",
  "bugs":"A any of various insects with mouthparts modified for piercing and sucking",
  "build":"To make something by putting parts together",
  "builder":"A person whose job is building houses and other things",
  "building":"A structure with walls and a roof, like a house or school",
  "built":"Made by putting parts together",
  "bunch":"Things gathered together",
  "bundle":"Things tied or fastened together",
  "bunny":"Child's name for a rabbit",
  "burden":"A heavy load, or something hard to deal with",
  "burning":"Ardent, intense",
  "bus":"A large vehicle that carries lots of passengers",
  "buses":"Large vehicles that carry lots of passengers",
  "bushfire":"Forest or scrub fire often spreading widely",
  "busy":"Having a lot to do, or full of people",
  "but":"however, except for that",
  "butter":"Solidified churned cream, used as a spread and in cooking",
  "butterflies":"Insects with large, colourful wings",
  "butterfly":"An insect with large, colourful wings",
  "button":"A small round thing that does up clothes, or that you press to make something work",
  "buttons":"Small round things that do up clothes, or that you press to make something work",
  "buy":"To get something by paying money for it",
  "buzzing":"Making a humming sound, like a bee",
  "by":"beside or done by someone",
  "cabinet":"A cupboard or case for storing or displaying things",
  "cable":"A thick wire or rope",
  "cactus":"A desert plant with a thick stem and spikes",
  "cage":"A box or room with bars to keep an animal in",
  "cages":"Boxes or rooms with bars to keep animals in",
  "cake":"A sweet baked food made with flour, eggs and sugar",
  "cakes":"Sweet baked foods made with flour, eggs and sugar",
  "calculate":"To work out an answer using maths",
  "calculating":"Scheming, mercenary",
  "calendar":"System fixing the year's beginning, length, and subdivision",
  "call":"To shout to someone, or to phone them",
  "called":"Shouted to someone, phoned them, or had a name",
  "calling":"Profession or occupation",
  "calm":"Tranquil, quiet, windless",
  "came":"Past of *come",
  "camel":"Long-legged ruminant with one hump (arabian camel) or two humps (bactrian camel)",
  "camera":"Apparatus for taking photographs or moving film",
  "campaign":"A plan of actions to reach a goal, like winning an election",
  "camper":"Person who camps",
  "campus":"Grounds of a university or college",
  "can":"to be able to do something",
  "canal":"Artificial inland waterway",
  "candle":"Cylinder or block of wax or tallow with a central wick which gives light when",
  "candles":"Cylinder or block of wax or tallow with a central wick which gives light when",
  "candy":"(in full sugar-candy) sugar crystallized by repeated boiling and slow",
  "canteen":"A place at school or work where you buy food",
  "canvas":"Strong cloth used for tents and for painting on",
  "canyon":"A deep valley with steep rocky sides",
  "capable":"Competent, able, gifted",
  "capacity":"How much something can hold",
  "capital":"Chief town or city of a country or region",
  "captain":"A chief, leader",
  "caption":"Words under a picture that tell what it shows",
  "capture":"A take prisoner",
  "car":"(in full motor car) motor vehicle for a driver and small number of passengers",
  "caravan":"A home on wheels that a car can tow",
  "carbon":"Non-metallic element occurring naturally as diamond, graphite, and charcoal,",
  "care":"to look after someone or feel concern",
  "career":"The job someone does for a long part of their life",
  "careful":"Painstaking, thorough",
  "careless":"Lacking care or attention",
  "carelessness":"Lacking care or attention",
  "caretaker":"A person who looks after a building or a place",
  "cargo":"Goods carried on a ship or aircraft",
  "carried":"Held something and took it somewhere",
  "carrot":"A plant with a tapering orange-coloured root",
  "carry":"to hold and take something somewhere",
  "carrying":"Holding something and taking it somewhere",
  "cars":"(in full motor car) motor vehicle for a driver and small number of passengers",
  "cart":"A small vehicle with wheels for carrying things",
  "carton":"A cardboard box or container, like a milk carton",
  "cartoon":"A funny drawing, or an animated film",
  "castle":"Large fortified building with towers and battlements",
  "cat":"Small soft-furred four-legged domesticated animal",
  "catch":"to grab something moving through the air",
  "catching":"Taking hold of something that is moving",
  "caterpillar":"Larva of a butterfly or moth",
  "caught":"Took hold of something that was moving",
  "cause":"reason something happens",
  "caused":"A thing that produces an effect",
  "causing":"A thing that produces an effect",
  "cautious":"Having or showing caution",
  "cave":"A big hole in the side of a hill or under the ground",
  "caves":"Big holes in the side of a hill or under the ground",
  "cease":"To stop doing something",
  "ceiling":"Upper interior surface of a room or other compartment",
  "celebrate":"Mark with or engage in festivities",
  "celebrated":"Mark with or engage in festivities",
  "celebrating":"Mark with or engage in festivities",
  "celebration":"Mark with or engage in festivities",
  "cell":"The tiniest living part of a plant or animal, or a small room",
  "census":"A count of all the people living in a country",
  "centimetre":"(us centimeter) 0",
  "century":"One hundred years",
  "cereal":"A grain used for food",
  "certain":"A confident, convinced",
  "chair":"A seat with a back, for one person",
  "chairs":"Seats with a back, each for one person",
  "challenge":"Something hard to do that tests you",
  "challenging":"Hard to do, in a way that tests you",
  "champion":"The winner of a competition",
  "chance":"possibility something might happen",
  "change":"to become or make something different",
  "changed":"A making or becoming different",
  "changing":"A making or becoming different",
  "channel":"A TV station, or a narrow stretch of water",
  "chapel":"A place for private christian worship in a cathedral or large church, with its",
  "chapter":"Main division of a book",
  "character":"Collective qualities or characteristics that distinguish a person or thing",
  "characters":"Collective qualities or characteristics that distinguish a person or thing",
  "charge":"A ask (an amount) as a price",
  "charitable":"Generous in giving to those in need",
  "chart":"A table, graph or map that shows information",
  "chat":"(-tt-) talk in a light familiar way",
  "check":"A examine the accuracy or quality of",
  "checked":"Having a check pattern",
  "checking":"A examine the accuracy or quality of",
  "cheek":"A side of the face below the eye",
  "cheer":"Shout of encouragement or applause",
  "cheerful":"In good spirits, noticeably happy",
  "cheerfulness":"In good spirits, noticeably happy",
  "cheese":"A food made from curds of milk",
  "cheetah":"Swift-running spotted leopard-like feline",
  "chemical":"Of, made by, or employing chemistry or chemicals",
  "chest":"Large strong box",
  "chew":"To crush food with your teeth",
  "chewed":"Crushed food with your teeth",
  "chewing":"Crushing food with your teeth",
  "chicken":"A domestic fowl",
  "child":"A young human being below the age of puberty",
  "childhood":"State or period of being a child",
  "chilly":"Somewhat cold",
  "chimney":"A pipe that takes smoke from a fire up out of the roof",
  "chimpanzee":"Small african manlike ape",
  "chin":"Front of the lower jaw",
  "chips":"Thin pieces of fried potato",
  "chlorophyll":"Green pigment found in most plants",
  "chocolate":"A food preparation in the form of a paste or solid block made from ground cacao",
  "choice":"A act of choosing",
  "choose":"To pick one thing from a few",
  "choosing":"Picking one thing from a few",
  "chorus":"Group of singers",
  "chose":"Past of *choose",
  "chubby":"(-ier, -iest) plump and rounded",
  "circle":"Round plane figure whose circumference is everywhere equidistant from its centre",
  "circumference":"The distance all the way around a circle",
  "circus":"A travelling show with acrobats and clowns",
  "citizen":"Member of a state, either native or naturalized",
  "city":"Large town, strictly one created by charter and containing a cathedral",
  "civilian":"Person not in the armed services or police force",
  "claim":"State, declare, assert",
  "claimant":"A person who asks for something they say they are owed",
  "clarify":"(-ies, -ied) 1 make or become clearer",
  "clash":"A loud jarring sound as of metal objects struck together",
  "class":"Any set of persons or things grouped together, or graded or differentiated from",
  "classify":"(-ies, -ied) 1 a arrange in classes or categories",
  "classifying":"(-ies, -ied) 1 a arrange in classes or categories",
  "classroom":"Room where a class of students is taught",
  "clay":"Soft, sticky earth that goes hard when it is baked",
  "clean":"not dirty or messy",
  "cleaned":"Free from dirt or impurities, unsoiled",
  "cleaning":"Free from dirt or impurities, unsoiled",
  "clearing":"Open area in a forest",
  "clever":"quick to learn and understand",
  "cleverness":"(-er, -est) 1 skilful, talented",
  "click":"Slight sharp sound",
  "cliff":"A steep, high wall of rock, often by the sea",
  "climate":"Prevailing weather conditions of an area",
  "climb":"To go up something using your hands and feet",
  "climbed":"Went up something using hands and feet",
  "climbing":"Going up something using your hands and feet",
  "closet":"A cupboard for clothes",
  "cloud":"Visible mass of condensed watery vapour floating high above the ground",
  "clouds":"Visible mass of condensed watery vapour floating high above the ground",
  "cloudy":"(of the sky, weather) covered with clouds, overcast",
  "club":"A group of people who meet to share an interest",
  "clubhouse":"A building where members of a club meet",
  "clue":"Fact or idea that serves as a guide, or suggests a line of inquiry, in a",
  "clueless":"Having no idea about something",
  "clumsy":"Awkward in movement or shape",
  "coach":"A person who trains a sports team, or a large bus",
  "coast":"Border of land near the sea",
  "coat":"A warm piece of clothing worn over other clothes",
  "cobra":"Venomous hooded snake of africa and asia",
  "cockroach":"A brown insect that likes dark, dirty places",
  "coconut":"Large brown seed of the coco, with a hard shell and edible white lining",
  "code":"A set of secret signs, or instructions for a computer",
  "coincide":"Occur at the same time",
  "cold":"having a low temperature",
  "collaborate":"To work together with others",
  "collaborating":"Working together with others",
  "collage":"Form or work of art in which various materials are fixed to a backing",
  "collapse":"Falling down or in of a structure",
  "collection":"Collecting or being collected",
  "collide":"To crash into something",
  "colour":"Red, blue and yellow are colours; how something looks in the light",
  "coloured":"Having a colour, or filled in with colour",
  "colourful":"(us color-) 1 full of colour",
  "colours":"Red, blue and yellow are colours",
  "column":"A tall post, or a line of things going down a page",
  "combative":"Ready and keen to fight or argue",
  "combine":"Join together",
  "combining":"Join together",
  "come":"to move toward a place",
  "comfort":"A state of physical well-being",
  "comfortable":"Feeling relaxed, with no pain or worry",
  "comma":"A punctuation mark that shows a short pause in a sentence",
  "command":"An order telling someone what to do",
  "commanding":"Exalted, impressive",
  "comment":"Brief critical or explanatory remark or note",
  "commission":"Money paid for selling something, or a group given a job to do",
  "committee":"A small group of people chosen to make decisions",
  "commodity":"Something that people buy and sell, like wheat or gold",
  "communicate":"To share ideas or information with others",
  "community":"Body of people living in one place, district, or country",
  "compare":"To look at how things are the same and different",
  "comparing":"Looking at how things are the same and different",
  "compass":"Instrument showing the direction of magnetic north and bearings from it",
  "compassionate":"Showing compassion, sympathetic",
  "compete":"To try to win against others",
  "competing":"Trying to win against others",
  "compile":"To collect things together into one place, like a list",
  "complaint":"Saying that you are unhappy about something",
  "complete":"Having all its parts",
  "completing":"Having all its parts",
  "complex":"Having many parts; not simple",
  "compose":"Create in music or writing",
  "compost":"Mixture of decayed organic matter",
  "comprehensive":"Including all or nearly all, inclusive",
  "compress":"Squeeze together",
  "computer":"Electronic device for storing and processing data, making calculations, or",
  "computers":"Electronic device for storing and processing data, making calculations, or",
  "concentrate":"To think hard about one thing",
  "concentrating":"Thinking hard about one thing",
  "concern":"A be relevant or important to",
  "concerned":"Involved, interested",
  "conclusion":"The end of something, or what you decide after thinking",
  "condense":"Make denser or more concentrated",
  "condition":"The state something is in, or a rule that must be met",
  "cone":"Solid figure with a circular (or other curved) plane base, tapering to a point",
  "confidence":"Feeling sure of yourself and what you can do",
  "confident":"Feeling or showing confidence",
  "confirm":"Provide support for the truth or correctness of",
  "confirming":"Provide support for the truth or correctness of",
  "conflict":"A state of opposition",
  "confuse":"Perplex, bewilder",
  "confused":"Perplex, bewilder",
  "confusing":"Perplex, bewilder",
  "connect":"To join things together",
  "consider":"To think carefully about something",
  "considering":"Thinking carefully about something",
  "consonant":"Speech sound in which the breath is at least partly obstructed, and which forms",
  "constant":"Continuous (constant attention)",
  "construct":"Make by fitting parts together",
  "constructing":"Make by fitting parts together",
  "consult":"Seek information or advice from",
  "contain":"Hold or be capable of holding within itself",
  "contest":"A competition to see who is best",
  "continue":"To keep going",
  "contraction":"Contracting or being contracted",
  "contrast":"A juxtaposition or comparison showing differences",
  "contribute":"To give or add something to help",
  "contribution":"Act of contributing",
  "control":"Power of directing",
  "conventional":"Depending on or according with convention",
  "conversation":"Informal spoken communication",
  "convince":"Firmly persuade",
  "convincing":"Firmly persuade",
  "cook":"Prepare (food) by heating it",
  "cookbook":"Us cookery book",
  "cooked":"Prepare (food) by heating it",
  "cookie":"Us 1 sweet biscuit",
  "cooking":"Prepare (food) by heating it",
  "cool":"slightly cold or very impressive",
  "cooperate":"To work together nicely",
  "cooperating":"Working together nicely",
  "coordinate":"To organise people or things to work together",
  "copy":"Thing made to imitate another",
  "core":"Horny central part of certain fruits, containing the seeds",
  "corner":"Place where converging sides or edges meet",
  "correct":"right and without mistakes",
  "costume":"Special clothes worn to dress up or act in a play",
  "cottage":"A small house, often in the country",
  "could":"was able to do something",
  "council":"A advisory, deliberative, or administrative body",
  "counsel":"Advice, or to give someone advice",
  "countless":"Too many to be counted",
  "countries":"Territory of a nation",
  "country":"nation with its own government",
  "countryside":"Land outside towns, with farms and nature",
  "courage":"Ability to disregard fear",
  "cousin":"Child of one's uncle or aunt",
  "cover":"To put something over something else",
  "covered":"Had something put over it",
  "cowardly":"Of or like a coward",
  "cozy":"warm, comfortable and pleasant",
  "craft":"Special skill or technique",
  "crane":"Machine with a long projecting arm for moving heavy objects",
  "crawl":"To move on your hands and knees",
  "crawled":"Moved on hands and knees",
  "crawling":"Moving on hands and knees",
  "crazy":"Very silly or strange",
  "cream":"Fatty part of milk",
  "create":"Bring into existence",
  "created":"Bring into existence",
  "creating":"Bring into existence",
  "creation":"Creating or being created",
  "creative":"Inventive, imaginative",
  "creature":"Any living animal",
  "creatures":"Living animals",
  "creepy":"Strange and a bit scary",
  "crest":"The top of a hill or wave, or feathers on a bird's head",
  "cried":"Had tears fall, or shouted out",
  "crime":"A offence punishable by law",
  "crisis":"Time of danger or great difficulty",
  "crispy":"(-ier, -iest) crisp",
  "critical":"A fault-finding, censorious",
  "criticism":"A fault-finding",
  "crocodile":"A large tropical amphibious reptile with thick scaly skin, a long tail, and",
  "cross":"Upright post with a transverse bar, as used in antiquity for crucifixion",
  "crowd":"Large gathering of people",
  "crowded":"Large gathering of people",
  "crown":"Monarch's jewelled headdress",
  "crucial":"Decisive, critical",
  "crumble":"Break or fall into small fragments",
  "cry":"to let tears fall from your eyes",
  "crying":"Having tears fall because you are sad or hurt",
  "crystal":"A clear, shiny mineral, like a small piece of glass",
  "cube":"Solid contained by six equal squares",
  "cucumber":"Long green fleshy fruit, used in salads",
  "cultural":"Of or relating to intellectual or artistic matters, or to a specific culture",
  "culture":"A intellectual and artistic achievement or expression (city lacking in culture)",
  "cunning":"(-er, -est) 1 deceitful, clever, or crafty",
  "cup":"Small bowl-shaped container for drinking from",
  "cupboard":"A piece of furniture with doors and shelves for storing things",
  "cups":"Small bowl-shaped container for drinking from",
  "curious":"Eager to learn",
  "current":"Belonging to the present",
  "curriculum":"Subjects included in a course of study",
  "curtain":"A piece of cloth that hangs over a window",
  "curved":"Line or surface of which no part is straight or flat",
  "cushion":"A soft pillow for a chair or couch",
  "cut":"to divide with something sharp",
  "cute":"Sweet and nice to look at",
  "cycle":"To ride a bike, or something that happens over and over in order",
  "cyclone":"Winds rotating inwards to an area of low barometric pressure",
  "cylinder":"Uniform solid or hollow body with straight sides and a circular section",
  "dad":"A name for your father",
  "daily":"Done, produced, or occurring every day or every weekday",
  "damage":"Harm or injury",
  "damaging":"Harm or injury",
  "damp":"Slightly wet",
  "dance":"To move your body to music",
  "danced":"Moved your body to music",
  "dances":"Moves to music, or more than one dance",
  "dancing":"Moving your body to music",
  "dangerous":"Involving or causing danger",
  "daring":"Adventurous courage",
  "dark":"without much light",
  "darkness":"With little or no light",
  "daughter":"Girl or woman in relation to her parent(s)",
  "dawn":"The time early in the morning when the sun comes up",
  "day":"Time between sunrise and sunset",
  "daylight":"Light of day",
  "days":"Time between sunrise and sunset",
  "daytime":"Part of the day when there is natural light",
  "dazzle":"Blind or confuse temporarily with a sudden bright light",
  "dazzling":"Blind or confuse temporarily with a sudden bright light",
  "deadline":"The time by which something must be finished",
  "dear":"A beloved or much esteemed",
  "debate":"A discussion where people give reasons for different sides",
  "debating":"Discussing with reasons for different sides",
  "decade":"Period of ten years",
  "decay":"(cause to) rot or decompose",
  "decent":"A conforming with standards of decency",
  "decide":"To make up your mind",
  "decided":"Made up your mind",
  "deciding":"Making up your mind",
  "decimal":"A number with a dot in it to show parts of a whole, like 2.5",
  "decision":"Act or process of deciding",
  "decisions":"Act or process of deciding",
  "decorating":"Beautify, adorn",
  "decoration":"Something added to make a thing look nice",
  "decoy":"Person or thing used as a lure",
  "decrease":"Make or become smaller or fewer",
  "dedicate":"To give your time or effort to something",
  "dedicating":"Giving your time or effort to something",
  "deep":"going far down from the surface",
  "deeply":"Very much, or a long way down",
  "deer":"A wild animal with long legs; males often have antlers",
  "defeat":"To beat someone in a game or a fight",
  "defend":"To protect someone or something from attack",
  "define":"To say what a word means",
  "defining":"Saying what a word means",
  "definition":"What a word means",
  "degree":"Stage in a scale, series, or process",
  "delay":"To make something happen later, or a wait",
  "delaying":"Making something happen later",
  "delete":"To remove or wipe out, like words on a screen",
  "delicate":"Easy to break or damage",
  "delicious":"Tastes really good",
  "delight":"Great happiness",
  "delighted":"Very happy and pleased",
  "deliver":"To take something to a person or place",
  "delta":"Flat land at the mouth of a river, where it splits up",
  "demand":"Insistent and peremptory request",
  "demanding":"Insistent and peremptory request",
  "democracy":"A way of running a country where the people vote",
  "demonstrate":"To show how something works",
  "demonstrating":"Showing how something works",
  "denominator":"Number below the line in a vulgar fraction",
  "dense":"Closely compacted",
  "dentist":"A person whose job is looking after teeth",
  "depend":"To need someone or something; to rely on",
  "depict":"To show something in a picture or story",
  "depth":"How deep something is",
  "describe":"To tell what something is like",
  "described":"Told what something is like",
  "describing":"Telling what something is like",
  "design":"A preliminary plan or sketch for making something",
  "designing":"Crafty, scheming",
  "desire":"A unsatisfied longing or wish",
  "desperate":"Reckless from despair",
  "despite":"Even though something else is true",
  "destination":"Place a person or thing is bound for",
  "destroy":"Pull or break down",
  "detail":"Small particular",
  "detailed":"Small particular",
  "detective":"A person whose job is solving crimes",
  "determine":"Find out or establish precisely",
  "determined":"Showing determination",
  "determining":"Find out or establish precisely",
  "develop":"To grow or change, or to make something new",
  "developing":"Growing or changing, or making something new",
  "development":"Developing or being developed",
  "device":"Thing made or adapted for a special purpose",
  "devote":"To give a lot of time or love to something",
  "devour":"Eat voraciously",
  "devout":"Earnestly religious or sincere",
  "diagonal":"Crossing a straight-sided figure from corner to corner",
  "diagram":"Outline drawing, plan, or graphic representation of a machine, structure,",
  "dialogue":"(us dialog) 1 a conversation",
  "diamond":"Very hard transparent precious stone of pure crystallized carbon",
  "dictionary":"A book or website that lists words and what they mean",
  "did":"Past of *do1",
  "differ":"To be not the same",
  "difference":"Being different or unlike",
  "different":"not the same as something else",
  "differing":"Being not the same",
  "difficult":"hard to do or understand",
  "digest":"Assimilate (food) in the stomach and bowels",
  "digit":"Any numeral from 0 to 9",
  "digital":"Using computers, or showing numbers instead of hands",
  "dimension":"A measurement such as length, width or height",
  "dingo":"Wild australian dog",
  "dinner":"Main meal of the day, either at midday or in the evening",
  "dinners":"Main meal of the day, either at midday or in the evening",
  "dinosaur":"Extinct, often enormous, reptile of the mesozoic era",
  "dinosaurs":"Extinct, often enormous, reptile of the mesozoic era",
  "direct":"Extending or moving in a straight line or by the shortest route",
  "direction":"The way something is going or facing",
  "dirt":"Unclean matter that soils",
  "dirty":"not clean, covered in marks",
  "disagree":"To have a different idea from someone",
  "disappear":"Cease to be visible",
  "disappointed":"Fail to fulfil the desire or expectation of",
  "discard":"Reject as unwanted",
  "discover":"A find out or become aware of, by intention or chance",
  "discovered":"A find out or become aware of, by intention or chance",
  "discovering":"A find out or become aware of, by intention or chance",
  "discovery":"Discovering or being discovered",
  "discuss":"Talk about (discussed their holidays)",
  "disguise":"Conceal the identity of",
  "disgusted":"Strong aversion",
  "dishonest":"Fraudulent or insincere",
  "dislike":"Have an aversion to",
  "dismiss":"To send someone away, or to decide something is not important",
  "disorder":"Lack of order",
  "displace":"Move from its place",
  "display":"To show things so people can see them",
  "displaying":"Showing things so people can see them",
  "dispute":"Debate, argue",
  "dissolve":"To mix into a liquid and disappear, like sugar in tea",
  "distance":"Being far off",
  "distress":"Feeling very upset or worried",
  "distribute":"Give shares of",
  "distributing":"Give shares of",
  "district":"An area of a town or country",
  "distrust":"Lack of trust",
  "diverse":"Made up of many different kinds",
  "divide":"To split into parts or groups",
  "division":"Dividing or being divided",
  "dizzy":"Feeling like everything is spinning",
  "does":"A form of do, as in she does her homework",
  "dog":"Four-legged flesh-eating animal akin to the fox and wolf, and of many breeds",
  "dogs":"Four-legged flesh-eating animal akin to the fox and wolf, and of many breeds",
  "doll":"A toy that looks like a person",
  "dolphin":"Large porpoise-like sea mammal with a slender pointed snout",
  "dolphins":"Large porpoise-like sea mammal with a slender pointed snout",
  "dominant":"Dominating, prevailing",
  "dominate":"Command, control",
  "dominating":"Command, control",
  "done":"Finished, or made",
  "doorbell":"Bell on a door rung by visitors to signal arrival",
  "doorstep":"The step in front of a door",
  "doorway":"Opening filled by a door",
  "double":"Consisting of two parts or things",
  "doubling":"Consisting of two parts or things",
  "doubt":"A feeling of not being sure",
  "dough":"A soft mix of flour and water for making bread",
  "down":"toward a lower place",
  "downfall":"Fall from prosperity or power",
  "downstairs":"Down the stairs",
  "drag":"(-gg-) 1 pull along with effort",
  "dragon":"A make-believe monster that breathes fire",
  "dragonfly":"Large insect with a long body and two pairs of transparent wings",
  "dragons":"Make-believe monsters that breathe fire",
  "drama":"Play for stage or broadcasting",
  "dramatic":"Exciting and full of action or feeling",
  "draw":"To make a picture with a pencil or pen",
  "drawer":"A box that slides in and out of a desk or cupboard",
  "drawing":"A picture made with a pencil or pen",
  "drawings":"Pictures made with a pencil or pen",
  "drawn":"Looking strained and tense",
  "dread":"A strong feeling of worry about something that might happen",
  "dream":"Series of scenes or feelings in the mind of a sleeping person",
  "dreamed":"Series of scenes or feelings in the mind of a sleeping person",
  "dreamer":"Series of scenes or feelings in the mind of a sleeping person",
  "dreaming":"Series of scenes or feelings in the mind of a sleeping person",
  "dreams":"Series of scenes or feelings in the mind of a sleeping person",
  "drench":"Wet thoroughly",
  "dress":"A piece of clothing like a top and skirt joined together, or to put clothes on",
  "dressed":"Wearing clothes, or put clothes on",
  "dressing":"Putting one's clothes on",
  "dribble":"Allow saliva to flow from the mouth",
  "dried":"Made dry; the water has gone",
  "drink":"To swallow a liquid, or a liquid you can swallow",
  "drive":"To control a car or other vehicle",
  "driver":"Person who drives a vehicle",
  "driveway":"A path from the road to a house, for a car",
  "drop":"A globule of liquid that hangs, falls, or adheres to a surface",
  "drum":"A musical instrument you hit to make a beat",
  "drums":"Musical instruments you hit to make a beat",
  "dry":"Not wet; with no water in it",
  "drying":"Making something dry",
  "dull":"Boring, or not bright",
  "duplicate":"An exact copy",
  "durable":"Strong and lasts a long time",
  "during":"throughout the time of something",
  "dusk":"Darker stage of twilight",
  "dusty":"Full of or covered with dust",
  "duty":"A moral or legal obligation",
  "dynamic":"Full of energy and ideas",
  "each":"every single one of a group",
  "eager":"Really keen to do something",
  "eagle":"A large bird of prey with keen vision and powerful flight",
  "eagles":"A large bird of prey with keen vision and powerful flight",
  "early":"before the usual time",
  "earn":"Bring in as income or interest",
  "earnest":"Intensely serious",
  "earth":"the planet we live on",
  "earthquake":"Convulsion of the earth's surface as a result of faults in strata or volcanic",
  "earthworm":"Common worm living in the ground",
  "east":"A point of the horizon where the sun rises at the equinoxes",
  "easy":"not difficult to do",
  "eat":"To put food in your mouth and swallow it",
  "eclipse":"Obscuring of light from one heavenly body by another",
  "ecosystem":"Biological community of interacting organisms and their physical environment",
  "editorial":"Of editing or editors",
  "effect":"A change that happens because of something",
  "effective":"Producing the intended result",
  "efficient":"Productive with minimum waste or effort",
  "effort":"Use of physical or mental energy",
  "egg":"oval object laid by birds containing a baby",
  "either":"One or the other of two things",
  "elaborate":"Minutely worked out",
  "elbow":"A joint between the forearm and the upper arm",
  "election":"Electing or being elected",
  "electricity":"Energy that makes lights and machines work",
  "elegant":"Tasteful, refined, graceful",
  "element":"A part of something, or a basic substance like gold",
  "elephant":"Largest living land animal, with a trunk and ivory tusks",
  "elephants":"Largest living land animal, with a trunk and ivory tusks",
  "eliminate":"Remove, get rid of",
  "eliminating":"Remove, get rid of",
  "else":"other or instead",
  "elsewhere":"In or to some other place",
  "email":"= *electronic mail",
  "embarrassed":"Make (a person) feel awkward or ashamed",
  "embryo":"A unborn or unhatched offspring",
  "emerald":"Bright-green gem",
  "emergency":"A dangerous situation where help is needed fast",
  "emotion":"Strong instinctive feeling such as love or fear",
  "emotional":"Of or expressing emotions",
  "emphasising":"Importance or prominence attached to a thing (emphasis on economy)",
  "employ":"Use the services of (a person) in return for payment",
  "empty":"having nothing inside",
  "enable":"To make it possible for someone to do something",
  "enabling":"Making it possible for someone to do something",
  "encourage":"Give courage or confidence to",
  "encouraging":"Give courage or confidence to",
  "end":"final part of something",
  "ending":"The last part of something",
  "endless":"Seeming to go on forever",
  "endure":"To put up with something hard for a long time",
  "enemy":"Person actively hostile to another",
  "energetic":"Full of energy, vigorous",
  "energy":"Capacity for activity, force, vigour",
  "enforce":"To make sure a rule is followed",
  "engine":"A machine that makes something move, like a car",
  "engineer":"Person skilled in a branch of engineering",
  "engines":"Machines that make things move, like cars",
  "enhance":"To make something better",
  "enjoy":"Take pleasure in",
  "enjoyed":"Take pleasure in",
  "enjoying":"Take pleasure in",
  "enormous":"Extremely large",
  "enough":"as much as is needed",
  "entire":"Whole, complete",
  "environment":"The world around us: the land, water, air, plants and animals",
  "equal":"The same in size, amount or value",
  "equation":"Equating or making equal",
  "equator":"Imaginary line round the earth or other body, equidistant from the poles",
  "equipment":"The tools and things you need for a job or activity",
  "error":"A mistake, something done wrong",
  "escape":"To get away from something",
  "essay":"Short piece of writing on a given subject",
  "essential":"Really needed; very important",
  "establish":"To start or set something up",
  "establishing":"Starting or setting something up",
  "estimate":"A careful guess about an amount",
  "estuary":"Wide tidal river mouth",
  "ethical":"Right and fair, the way people ought to act",
  "eucalyptus":"An Australian tree, also called a gum tree, with oily leaves",
  "evaluate":"Assess, appraise",
  "evaluating":"Assess, appraise",
  "evaporate":"Turn from solid or liquid into vapour",
  "even":"flat and level, or also",
  "evening":"The time between afternoon and night",
  "event":"Thing that happens",
  "events":"Thing that happens",
  "eventual":"Occurring in due course, ultimate",
  "eventually":"Occurring in due course, ultimate",
  "ever":"at any time at all",
  "every":"each one without leaving any out",
  "everybody":"every person",
  "everyone":"every person",
  "everything":"All things; every single thing",
  "everywhere":"in or to every place",
  "evidence":"Facts or signs that show something is true",
  "evident":"Plain or obvious",
  "evil":"Very bad or wicked",
  "evoke":"To bring a feeling or memory into your mind",
  "evolution":"Gradual development",
  "evolve":"Develop gradually and naturally",
  "exact":"Exactly right; not more or less",
  "examine":"To look at something very carefully",
  "examining":"Looking at something very carefully",
  "example":"Thing characteristic of its kind or illustrating a general rule",
  "examples":"Thing characteristic of its kind or illustrating a general rule",
  "excellent":"Extremely good",
  "except":"not including something",
  "exception":"Excepting or being excepted",
  "exceptional":"Forming an exception",
  "exchange":"Giving of one thing and receiving of another in its place",
  "excited":"A rouse the emotions of (a person)",
  "exciting":"Arousing great interest or enthusiasm",
  "exclamation":"A word or sentence said with strong feeling, like Wow",
  "exclude":"To leave someone or something out",
  "excluding":"Leaving someone or something out",
  "exclusive":"Excluding other things",
  "excuse":"Try to lessen the blame attaching to (a person, act, or fault)",
  "execute":"To carry out a plan or instructions",
  "executing":"Carrying out a plan or instructions",
  "executive":"Person or body with managerial or administrative responsibility",
  "exercise":"Activity requiring physical effort, done to sustain or improve health",
  "exhaust":"Consume or use up the whole of",
  "exhausted":"Consume or use up the whole of",
  "exhibit":"Something shown in a museum, or to show something",
  "exhibition":"A show of art or objects for people to look at",
  "exist":"Have a place in objective reality",
  "exit":"The way out of a place",
  "expand":"Increase in size or importance",
  "expect":"A regard as likely",
  "expedition":"A long trip to explore a place",
  "experience":"Observation of or practical acquaintance with facts or events",
  "experiencing":"Observation of or practical acquaintance with facts or events",
  "experiment":"A test you do to find something out",
  "experimenting":"Doing tests to find something out",
  "explain":"To make something clear so others understand",
  "explanation":"Words that make something clear",
  "explicit":"Expressly stated, not merely implied",
  "explode":"A expand suddenly with a loud noise owing to a release of internal energy",
  "explore":"To travel around a place to find out about it",
  "explored":"Travelled around a place to find out about it",
  "exploring":"Travelling around a place to find out about it",
  "express":"To show what you think or feel, using words or actions",
  "expressing":"Showing what you think or feel",
  "expression":"Expressing or being expressed",
  "extend":"Lengthen or make larger in space or time",
  "extended":"Lengthen or make larger in space or time",
  "external":"On the outside",
  "extra":"More than usual",
  "extreme":"Of a high, or the highest, degree (extreme danger)",
  "eye":"Organ of sight",
  "eyes":"Organ of sight",
  "fable":"A short story, often with animals, that teaches a lesson",
  "face":"front part of your head",
  "faces":"Front of the head from forehead to chin",
  "fact":"something that is definitely true",
  "factor":"One of the things that causes something, or a number that divides evenly into another",
  "factory":"Building(s) in which goods are manufactured",
  "fail":"Not succeed (failed to qualify)",
  "failing":"Fault, weakness",
  "failure":"Lack of success",
  "faint":"Indistinct, pale, dim",
  "fairground":"Outdoor area where a fair is held",
  "faithful":"Showing faith",
  "falcon":"Small hawk sometimes trained to hunt",
  "fall":"to drop down from a higher place",
  "falling":"Dropping down towards the ground",
  "falter":"To become weaker, or to stop for a moment",
  "fame":"Being known by lots of people",
  "familiar":"Known to you; you have seen it before",
  "families":"Groups of parents, children and relatives",
  "family":"A group of people who are related, like parents and children",
  "famous":"Known by lots of people",
  "fancy":"Very decorated, or not plain",
  "fantastic":"Really great",
  "fantasy":"Something imagined, not real",
  "far":"a long distance away",
  "farm":"Land and its buildings under one management for growing crops, rearing animals,",
  "farmer":"Owner or manager of a farm",
  "farmers":"Owner or manager of a farm",
  "farmyard":"Yard attached to a farmhouse",
  "father":"A male parent",
  "fault":"A mistake or a weakness, or being to blame",
  "favourite":"liked more than all others",
  "fearless":"Not afraid of anything",
  "feather":"One of the structures forming a bird's plumage, with a horny stem and fine",
  "feature":"Distinctive or characteristic part of a thing",
  "featuring":"Distinctive or characteristic part of a thing",
  "feedback":"Comments about how well you did something",
  "feel":"to sense something through touch or emotion",
  "feeling":"A capacity to feel",
  "feelings":"A capacity to feel",
  "feet":"The parts at the ends of your legs that you stand on",
  "fell":"dropped down suddenly",
  "fern":"A green plant with feathery leaves and no flowers",
  "ferry":"A boat that carries people across water",
  "festival":"Day or period of celebration",
  "few":"small number of things",
  "fiction":"Stories that are made up, not true",
  "field":"An open area of grass, often for sport or farming",
  "fields":"Open areas of grass, often for sport or farming",
  "fierce":"(fiercer, fiercest) 1 violently aggressive or frightening",
  "fight":"To use force against someone, or to argue",
  "fighter":"Person or animal that fights",
  "figurative":"Metaphorical, not literal",
  "figure":"External form or bodily shape",
  "fill":"To make something full",
  "filled":"Made full right to the top",
  "filling":"Making something full, or what goes inside a sandwich or pie",
  "filter":"Something that lets liquid or air through but catches dirt",
  "filthy":"Extremely or disgustingly dirty",
  "final":"last in a series",
  "finally":"Situated at the end, coming last",
  "find":"To discover something you were looking for",
  "fine":"in good health or good quality",
  "finger":"One of the five long parts at the end of your hand",
  "fingers":"The five long parts at the end of your hand",
  "finish":"To come to the end of something",
  "fire":"A combustion of substances with oxygen, giving out light and heat",
  "firefighter":"= *fireman 1",
  "fires":"(in full fir-tree) evergreen coniferous tree with needles growing singly on the",
  "firework":"Device that burns or explodes spectacularly when lit",
  "first":"coming before all others",
  "fix":"Make firm or stable",
  "fixed":"Make firm or stable",
  "flag":"piece of cloth with a special pattern",
  "flame":"A ignited gas",
  "flames":"A ignited gas",
  "flamingo":"Tall long-necked wading bird with mainly pink plumage",
  "flashlight":"Light giving an intense flash, used for night or indoor photography",
  "flavour":"The taste of food or drink",
  "flee":"To run away from danger",
  "flexible":"Capable of bending without breaking",
  "float":"A (cause to) rest or move on the surface of a liquid",
  "floated":"A (cause to) rest or move on the surface of a liquid",
  "flood":"When lots of water covers land that is usually dry",
  "floor":"flat surface you walk on inside",
  "flour":"A powder made from wheat, used for baking",
  "flourish":"A grow vigorously",
  "flow":"Glide along as a stream",
  "flower":"Part of a plant from which the fruit or seed is developed",
  "flowers":"Part of a plant from which the fruit or seed is developed",
  "fluster":"Make or become nervous or confused (he flusters easily)",
  "flute":"A high-pitched woodwind instrument held sideways",
  "flying":"Fluttering, waving, or hanging loose",
  "focus":"A point at which rays or waves meet after reflection or refraction",
  "focusing":"A point at which rays or waves meet after reflection or refraction",
  "folder":"Folding cover or holder for loose papers",
  "follow":"to go after or come next",
  "followed":"Went after someone or something, or did what was said",
  "following":"After in time",
  "food":"what you eat to give your body energy",
  "foolish":"Lacking good sense or judgement",
  "foot":"A part of the leg below the ankle",
  "football":"Large inflated ball of leather or plastic",
  "footpath":"Path for pedestrians",
  "footprint":"Impression left by a foot or shoe",
  "for":"with the purpose of",
  "forbid":"To say that someone must not do something",
  "forehead":"The part of the face above the eyebrows",
  "foreign":"Of, from, in, or characteristic of, a country or language other than one's own",
  "forest":"A large area full of trees",
  "forests":"Large areas full of trees",
  "forever":"for all time without ending",
  "forget":"To not remember",
  "forgive":"To stop being angry with someone who did something wrong",
  "forgotten":"Not remembered",
  "formal":"Following proper rules; not casual",
  "formula":"-lae) 1 chemical symbols showing the constituents of a substance",
  "formulate":"Express in a formula",
  "formulating":"Express in a formula",
  "forward":"Towards the front",
  "fossil":"The remains of a plant or animal from long ago, turned into rock",
  "fought":"Used force against someone, or argued",
  "foundation":"A solid ground or base beneath a building",
  "fox":"A wild canine animal with a bushy tail and red or grey fur",
  "fraction":"A part of a whole, like one half",
  "fragile":"Easily broken",
  "frail":"Fragile, delicate",
  "frame":"A border around a picture, or the skeleton of a structure",
  "free":"Costing nothing, or able to do what you want",
  "freedom":"Condition of being free or unrestricted",
  "freeze":"To turn into ice because it is so cold",
  "frenzy":"Wild or delirious excitement, agitation, or fury",
  "frequent":"Occurring often or in close succession",
  "fresh":"Newly made or obtained",
  "friction":"Rubbing of one object against another",
  "fridge":"A cold cupboard that keeps food fresh",
  "friend":"A person you like who likes you too",
  "friendly":"Outgoing, well-disposed, kindly",
  "friends":"People you like who like you too",
  "friendship":"Friendly relationship or feeling",
  "frightened":"Scared or afraid",
  "frightening":"Making you feel scared",
  "from":"starting at a place or time",
  "front":"part that faces forward",
  "frost":"A frozen dew or vapour",
  "frosty":"Cold with frost",
  "frown":"To pull your eyebrows together when you are cross or worried",
  "frozen":"Turned into ice, or very cold",
  "frugal":"Careful not to waste money or food",
  "fruit":"A seed-bearing part of a plant or tree",
  "fruits":"A seed-bearing part of a plant or tree",
  "frustrated":"Make (efforts) ineffective",
  "full":"with no space left inside",
  "fun":"enjoyable and entertaining",
  "function":"A proper or necessary role, activity, or purpose",
  "fundamental":"Of or being a base or foundation",
  "fungus":"Mushroom, toadstool, or allied plant, including moulds, feeding on organic",
  "funny":"making you laugh",
  "furious":"Very, very angry",
  "furniture":"Things like chairs, tables and beds",
  "furthermore":"In addition, besides",
  "fury":"A wild and passionate anger",
  "future":"About to happen, be, or become",
  "galaxy":"A huge group of stars in space",
  "gallery":"Room or building for showing works of art",
  "garage":"Building for housing a vehicle",
  "garden":"Piece of ground for growing flowers, fruit, or vegetables, and as a place of",
  "gardens":"Piece of ground for growing flowers, fruit, or vegetables, and as a place of",
  "garlic":"Plant of the onion family with a pungent bulb used in cookery",
  "gas":"Something like air that has no shape, or fuel for a car",
  "gateway":"Opening which can be closed with a gate",
  "gather":"Bring or come together",
  "gathering":"A group of people who have come together",
  "gave":"Past of *give",
  "gecko":"Tropical house-lizard",
  "gem":"A precious stone, like a diamond",
  "general":"Including or affecting all or most parts or cases of things",
  "generate":"Bring into existence",
  "generating":"Bring into existence",
  "generation":"All the people born at about the same time",
  "generous":"Giving or given freely",
  "genius":"A exceptional intellectual or creative power or other natural ability or",
  "gentle":"(gentler, gentlest) 1 not rough or severe",
  "genuine":"Real, not fake",
  "geometry":"Science of the properties and relations of lines, surfaces, and solids",
  "germinate":"Sprout, bud, or develop",
  "gesture":"Significant movement of a limb or the body",
  "get":"to receive or fetch something",
  "gift":"A present you give someone",
  "gifts":"Presents you give someone",
  "gigantic":"Huge, giant-like",
  "giggle":"Laugh in half-suppressed spasms",
  "giggled":"Laugh in half-suppressed spasms",
  "giggling":"Laugh in half-suppressed spasms",
  "giraffe":"Large four-legged african animal with a long neck and forelegs",
  "girl":"Female child, daughter",
  "girls":"Female child, daughter",
  "give":"to hand something to someone",
  "giving":"Handing something to someone",
  "glacier":"Mass of land ice formed by the accumulation of snow on high ground",
  "glad":"feeling pleased and happy",
  "gleam":"Faint or brief light or show",
  "glitch":"A small problem that stops something working properly",
  "global":"Worldwide (global conflict)",
  "gloom":"Darkness, or a sad feeling",
  "gloomy":"Dark, or sad",
  "glorious":"Possessing or conferring glory",
  "glory":"Renown, fame",
  "glossary":"List or dictionary of technical or special words",
  "glossy":"Smooth and shiny (glossy paper)",
  "glove":"A covering for your hand, with a part for each finger",
  "glow":"A emit light and heat without flame",
  "glue":"Adhesive substance",
  "gnaw":"To keep biting on something, like a dog with a bone",
  "go":"to move away or toward somewhere",
  "goal":"Object of ambition or effort",
  "goals":"Object of ambition or effort",
  "goat":"Hardy domesticated mammal, with horns and (in the male) a beard",
  "going":"Act or process of going",
  "gold":"Precious yellow metallic element",
  "goldfish":"Small reddish-golden chinese carp",
  "golf":"Game in which a small hard ball is driven with clubs into a series of 18 or 9",
  "good":"of high quality or morally right",
  "goodbye":"what you say when leaving someone",
  "goodness":"Being kind and good",
  "goose":"large water bird related to a duck",
  "gorge":"Narrow opening between hills",
  "gorgeous":"Richly coloured, sumptuous",
  "gorilla":"Largest anthropoid ape, native to africa",
  "got":"received or obtained",
  "govern":"Rule or control with authority",
  "governing":"Rule or control with authority",
  "government":"Act or manner of governing",
  "grab":"(-bb-) 1 seize suddenly",
  "graceful":"Having or showing grace or elegance",
  "gradual":"Progressing by degrees",
  "grammar":"The study or rules of a language's inflections or other means of showing the",
  "grandchild":"Child of one's son or daughter",
  "grandeur":"Majesty, splendour",
  "grandfather":"Male grandparent",
  "grandma":"Your mum's or dad's mother",
  "grandmother":"Female grandparent",
  "grandpa":"Your mum's or dad's father",
  "grant":"To give or allow something, or money given for a purpose",
  "grape":"A small, round, juicy fruit that grows in bunches",
  "grapes":"Small, round, juicy fruits that grow in bunches",
  "graph":"A picture that shows numbers or information",
  "graphic":"A picture or design, or showing things very clearly",
  "grass":"A any of a group of wild plants with green blades that are eaten by ruminants",
  "grasses":"A any of a group of wild plants with green blades that are eaten by ruminants",
  "grassland":"A large area of land covered in grass",
  "grateful":"Thankful for something",
  "gravity":"The force that pulls things towards the ground",
  "great":"very large or very good",
  "greedy":"Having or showing greed",
  "green":"colour of grass and leaves",
  "grey":"colour between black and white",
  "grief":"Intense sorrow",
  "grin":"(-nn-) 1 a smile broadly, showing the teeth",
  "group":"Number of persons or things located close together, or considered or classed",
  "grow":"to get bigger over time",
  "growing":"Getting bigger",
  "growl":"A low, angry sound made by an animal like a dog",
  "grown":"Got bigger, or fully grown up",
  "growth":"Act or process of growing",
  "grumpy":"(-ier, -iest) morosely irritable",
  "guard":"To protect something, or a person who protects",
  "guardian":"Protector, keeper",
  "guess":"to think of an answer without being sure",
  "guessed":"Gave an answer without being sure",
  "guessing":"Giving an answer without being sure",
  "guide":"Person who leads or shows the way",
  "guilt":"Fact of having committed a specified or implied offence",
  "gulf":"Stretch of sea consisting of a deep inlet with a narrow mouth",
  "gymnasium":"Room or building equipped for gymnastics",
  "habit":"Something you do often, without thinking",
  "habitat":"Natural home of an animal or plant",
  "had":"Owned or held; the past of have",
  "hair":"The thin threads that grow on your head and body",
  "half":"One of two equal parts",
  "hammer":"A tool with a heavy metal head at right angles to its handle, used for driving",
  "hamster":"Mouselike rodent with a short tail and large cheek-pouches for storing food",
  "hand":"A end part of the human arm beyond the wrist",
  "handbag":"A small bag for carrying things like money and keys",
  "handball":"Game with a ball thrown by hand among players or against a wall",
  "handle":"Part by which a thing is held, carried, or controlled",
  "hands":"A end part of the human arm beyond the wrist",
  "handshake":"Holding someone's hand and shaking it to say hello",
  "hang":"To hold something up from the top so it swings",
  "happen":"Occur (by chance or otherwise)",
  "happened":"Occur (by chance or otherwise)",
  "happening":"Occur (by chance or otherwise)",
  "happy":"feeling or showing pleasure and joy",
  "harbour":"A sheltered area of water where boats stay",
  "hard":"firm and solid, or difficult",
  "hardship":"Severe suffering or privation",
  "harm":"Hurt, damage",
  "harmful":"Causing or likely to cause harm",
  "harmless":"Not able or likely to cause harm",
  "harmony":"Combination of simultaneously sounded musical notes to produce chords and",
  "harsh":"Rough or unkind",
  "harvest":"Gathering crops when they are ready",
  "has":"Owns or holds, as in she has a dog",
  "hat":"covering worn on your head",
  "haunted":"(of a ghost) visit (a place) regularly",
  "have":"to own or possess something",
  "he":"male person being talked about",
  "head":"Upper part of the human body, or foremost or upper part of an animal's body,",
  "headline":"The title of a newspaper story, in large letters",
  "headquarters":"The main office of a company or group",
  "healthy":"Having, showing, or promoting good health",
  "hear":"to notice sounds with your ears",
  "hearing":"Faculty of perceiving sounds",
  "heart":"Hollow muscular organ maintaining the circulation of blood by rhythmic",
  "hearts":"Hollow muscular organ maintaining the circulation of blood by rhythmic",
  "heavy":"Of great or unusually high weight",
  "hedgehog":"Small insect-eating mammal with a piglike snout and a coat of spines, rolling",
  "height":"Measurement from base to top or head to foot",
  "helicopter":"Wingless aircraft obtaining lift and propulsion from horizontally revolving",
  "hello":"friendly greeting when meeting someone",
  "helmet":"A hard hat that protects your head",
  "help":"to make things easier for someone",
  "helper":"A person who helps",
  "helpful":"Useful, or keen to help",
  "helpless":"Lacking help or protection",
  "hemisphere":"Half a sphere",
  "hen":"female chicken",
  "her":"belonging to a female person",
  "here":"in this place",
  "heritage":"What is or may be inherited",
  "hero":"A brave person who does good things",
  "hers":"Objective case of *she (i like her)",
  "hexagon":"Plane figure with six sides and angles",
  "hidden":"Put where it cannot be seen",
  "hiding":"Past of *hide1",
  "high":"A of great vertical extent (high building)",
  "highlight":"Moment or detail of vivid interest",
  "highlighting":"Moment or detail of vivid interest",
  "highway":"A public road",
  "hilarious":"Exceedingly funny",
  "hill":"Naturally raised area of land, lower than a mountain",
  "hills":"Naturally raised area of land, lower than a mountain",
  "him":"male person being referred to",
  "hippopotamus":"Large african mammal with short legs and thick skin, living by rivers, lakes,",
  "his":"belonging to a male person",
  "hockey":"Team game with hooked sticks and a small hard ball",
  "hold":"to keep something in your hands",
  "hole":"A empty space in a solid body",
  "hollow":"A having a cavity",
  "home":"place where you live",
  "homeless":"Lacking a home",
  "homes":"A place where one lives",
  "homework":"School work that you do at home",
  "homophone":"A word that sounds the same as another but has a different meaning, like there and their",
  "honest":"Fair and just",
  "honey":"Sweet sticky yellowish fluid made by bees from nectar",
  "honour":"Great respect, or being honest and fair",
  "hopeful":"Feeling hope",
  "hopeless":"Feeling no hope",
  "horizon":"Line at which the earth and sky appear to meet",
  "horizontal":"Parallel to the plane of the horizon, at right angles to the vertical",
  "horrible":"Causing or likely to cause horror",
  "horrified":"(-ies, -ied) arouse horror in",
  "horror":"Painful feeling of loathing and fear",
  "horse":"A large four-legged mammal with flowing mane and tail, used for riding and to",
  "horseback":" on horseback mounted on a horse",
  "horses":"A large four-legged mammal with flowing mane and tail, used for riding and to",
  "hot":"having a high temperature",
  "hour":"Twenty-fourth part of a day and night, 60 minutes",
  "household":"Occupants of a house as a unit",
  "how":"In what way; by what means",
  "however":"but, despite that",
  "hug":"To hold someone close in your arms",
  "huge":"Extremely large",
  "humble":"Having or showing low self-esteem",
  "humorous":"Showing humour or a sense of humour",
  "hungry":"Feeling or showing hunger",
  "hunt":"To chase and catch animals, or to search for something",
  "hunted":"Chased animals, or searched for something",
  "hunter":"A person or animal that hunts",
  "hunting":"Chasing animals, or searching for something",
  "hurdle":"A each of a series of light frames to be cleared by athletes in a race",
  "hurricane":"A huge storm with very strong winds",
  "hurried":"Great or eager haste",
  "hurry":"Great or eager haste",
  "hurrying":"Great or eager haste",
  "hurt":"to cause pain",
  "hypothesis":"Proposition or supposition made as the basis for reasoning or investigation",
  "ice":"A frozen water",
  "icy":"Very cold, or covered in ice",
  "idea":"A thought or plan",
  "ideal":"Answering to one's highest conception",
  "ideas":"Thoughts or plans",
  "identical":"Exactly the same",
  "identify":"(-ies, -ied) 1 establish the identity of",
  "identity":"A condition of being a specified person or thing",
  "idiom":"A saying that means something different from its words, like raining cats and dogs",
  "if":"on the condition that",
  "ignore":"Refuse to take notice of",
  "illustrate":"To draw pictures for a book, or to explain using examples",
  "illustrating":"Drawing pictures for a book, or explaining using examples",
  "imagination":"Mental faculty of forming images or concepts of objects or situations not",
  "imagine":"A form a mental image or concept of",
  "imagined":"A form a mental image or concept of",
  "imagining":"A form a mental image or concept of",
  "immediate":"Occurring or done at once (immediate reply)",
  "immediately":"Without pause or delay",
  "immense":"Extremely large",
  "impact":"When one thing hits another, or a big effect",
  "implement":"Tool, instrument, utensil",
  "implementing":"Tool, instrument, utensil",
  "impolite":"(impolitest) ill-mannered, uncivil, rude",
  "important":"Mattering a lot",
  "impossible":"Not possible",
  "impress":"To make someone think you are good",
  "impression":"A feeling or idea about someone or something",
  "improve":"A make or become better",
  "improvement":"A make or become better",
  "improving":"A make or become better",
  "in":"inside or within something",
  "inch":"An old unit for measuring length, about two and a half centimetres",
  "include":"Comprise or reckon in as part of a whole",
  "incorrect":"Not correct or true",
  "increase":"Make or become greater or more numerous",
  "incredible":"That cannot be believed",
  "indeed":"Really, or certainly",
  "independent":"Not needing help from others",
  "index":"A list at the back of a book showing where to find things",
  "indicate":"To point to or show something",
  "indicating":"Pointing to or showing something",
  "individual":"One single person or thing",
  "indoor":"Of, done, or for use in a building or under cover",
  "inference":"Act of inferring",
  "inferior":"Not as good as something else",
  "inform":"Tell (informed them of their rights)",
  "informal":"Without formality",
  "information":"A something told",
  "ingredient":"Component part in a mixture",
  "inherit":"To get something from someone after they die, or from your parents",
  "initial":"Of or at the beginning",
  "injury":"Physical harm or damage",
  "innocent":"Free from moral wrong",
  "insect":"Small invertebrate of a class characteristically having a head, thorax,",
  "insects":"Small invertebrate of a class characteristically having a head, thorax,",
  "inside":"in the inner part of something",
  "inspect":"Look closely at",
  "inspire":"To give someone the wish or ideas to do something",
  "inspiring":"Giving you the wish or ideas to do something",
  "install":"To put something in place so it works, like an app",
  "instead":"in place of something else",
  "instinct":"Something animals and people do naturally, without learning",
  "instruct":"To teach or tell someone what to do",
  "instructing":"Teaching or telling someone what to do",
  "instruction":"A step that tells you what to do",
  "instrument":"Something used to make music, or a tool",
  "insulate":"To cover something to keep heat in or out",
  "integer":"Whole number",
  "intellectual":"Of or appealing to the intellect",
  "intelligent":"Clever; quick to learn",
  "intend":"To plan to do something",
  "intense":"(intenser, intensest) 1 existing in a high degree",
  "interactive":"Reciprocally active",
  "interest":"Wanting to know more about something",
  "interesting":"Causing curiosity",
  "internal":"On the inside",
  "interpret":"To explain the meaning of something, or to translate",
  "interpreting":"Explaining the meaning of something, or translating",
  "interview":"Oral examination of an applicant",
  "into":"moving to the inside of something",
  "introduce":"To tell people each other's names when they first meet",
  "introduction":"Introducing or being introduced",
  "invention":"Inventing or being invented",
  "investigate":"Inquire into",
  "investigating":"Inquire into",
  "investigation":"Inquire into",
  "invisible":"Not visible to the eye",
  "invitation":"Inviting or being invited",
  "invite":"To ask someone to come to something",
  "invited":"Asked to come to something",
  "involve":"To include someone or something",
  "is":"A form of be, as in it is hot",
  "island":"Piece of land surrounded by water",
  "islands":"Piece of land surrounded by water",
  "isolate":"A place apart or alone",
  "issue":"A problem or topic people talk about",
  "it":"thing or animal being talked about",
  "itchy":"(-ier, -iest) having or causing an itch",
  "item":"Any of a number of enumerated things",
  "its":"belonging to something",
  "itself":"that thing and nothing else",
  "jacket":"A short coat with sleeves",
  "jagged":"Unevenly cut or torn",
  "jaguar":"Large american flesh-eating spotted animal of the cat family",
  "jaw":"A upper or lower bony structure in vertebrates containing the teeth",
  "jawbone":"Lower jaw in most mammals",
  "jealous":"Resentful of rivalry in love",
  "jetty":"A small wooden walkway out over the water, for boats",
  "joint":"Place at which two or more things or parts of a structure are joined",
  "journal":"Newspaper or periodical",
  "journey":"A trip from one place to another",
  "journeys":"Trips from one place to another",
  "judge":"Public official appointed to hear and try legal cases",
  "juice":"Liquid part of vegetables or fruits",
  "juicy":"Full of juice",
  "jump":"To push off the ground into the air",
  "jumped":"Pushed off the ground into the air",
  "jumping":"Pushing off the ground into the air",
  "jumpy":"Nervous and easily scared",
  "jungle":"A thick, hot, wet forest",
  "jungles":"Thick, hot, wet forests",
  "just":"only or exactly right",
  "justify":"To give good reasons for something",
  "justifying":"Giving good reasons for something",
  "kangaroo":"Australian marsupial with strong hind legs for jumping",
  "kayak":"Eskimo one-man canoe of wood and sealskins",
  "keep":"to continue having something",
  "keeper":"Person who looks after or is in charge of animals, people, or a thing",
  "keyboard":"The set of keys you type on, or a musical instrument with keys",
  "kick":"Strike, strike out, or propel forcibly, with the foot or hoof",
  "kicked":"Strike, strike out, or propel forcibly, with the foot or hoof",
  "kicking":"Strike, strike out, or propel forcibly, with the foot or hoof",
  "kilogram":"Si unit of mass, approx",
  "kilometre":"One thousand metres",
  "kind":"caring and gentle toward others",
  "kindness":"Being friendly and caring to others",
  "king":"A man who rules a country",
  "kingdom":"Territory or state ruled by a king or queen",
  "kings":"Men who rule countries",
  "kiss":"To touch someone with your lips to show love",
  "kissed":"Touched someone with your lips to show love",
  "kitchen":"Place where food is prepared and cooked",
  "kitten":"A baby cat; a young cat",
  "kittens":"Baby cats; young cats",
  "knee":"The joint in the middle of your leg",
  "knock":"A strike with an audible sharp blow",
  "knocked":"A strike with an audible sharp blow",
  "knocking":"A strike with an audible sharp blow",
  "know":"To have something in your mind; to be sure about it",
  "knowledge":"What you know and have learned",
  "koala":"(in full koala bear) small australian bearlike marsupial with thick grey fur",
  "kookaburra":"Australian kingfisher with a strange laughing cry",
  "label":"A small piece of paper or card that tells what something is",
  "lacrosse":"Game like hockey, but with the ball carried in a crosse",
  "ladder":"Set of horizontal bars fixed between two uprights and used for climbing up or",
  "ladders":"Set of horizontal bars fixed between two uprights and used for climbing up or",
  "lagoon":"A shallow lake of sea water, cut off by sand or a reef",
  "lair":"Wild animal's resting-place",
  "lamp":"A light, often on a table",
  "lamps":"Lights, often on a table",
  "land":"Solid part of the earth's surface",
  "landed":"Came down to the ground",
  "landing":"Platform at the top of or part way up a flight of stairs",
  "lands":"Solid part of the earth's surface",
  "landscape":"Scenery as seen in a broad view",
  "lane":"A narrow road, or a strip for one swimmer or runner",
  "language":"Use of words in an agreed way as a method of human communication",
  "large":"big in size or amount",
  "last":"coming at the end",
  "latitude":"A angular distance on a meridian north or south of the equator",
  "laugh":"To make the happy sound you make when something is funny",
  "laughed":"Made the happy sound you make when something is funny",
  "laughing":"Making the happy sound you make when something is funny",
  "lava":"Matter flowing from a volcano and solidifying as it cools",
  "layer":"One level of something lying on top of another",
  "lazy":"Disinclined to work, doing little work",
  "leader":"A person or thing that leads",
  "leaf":"One of the flat green parts of a plant",
  "leap":"A big jump, or to jump high",
  "learn":"To find out about something or how to do it",
  "learned":"Having much knowledge acquired by study",
  "learning":"Knowledge acquired by study",
  "leaves":"The flat green parts of a plant, or goes away",
  "left":"opposite side to right",
  "leg":"Each of the limbs on which a person or animal walks and stands",
  "legend":"A traditional story",
  "lemon":"A yellow oval citrus fruit with acidic juice",
  "length":"Measurement or extent from end to end",
  "leopard":"Large african or asian animal of the cat family with a black-spotted yellowish",
  "let":"to allow something to happen",
  "letter":"Character representing one or more of the sounds used in speech",
  "letters":"Character representing one or more of the sounds used in speech",
  "lettuce":"Plant with crisp leaves used in salads",
  "librarian":"Person in charge of or assisting in a library",
  "libraries":"Collection of books",
  "library":"Collection of books",
  "life":"being alive, or the time you are alive",
  "lifelong":"Lasting a lifetime",
  "lifestyle":"Way of life of a person or group",
  "lift":"To raise something up",
  "lifted":"Raised something up",
  "lifting":"Raising something up",
  "lighthouse":"A tall tower with a bright light that warns ships",
  "lightning":"Flash of bright light produced by an electric discharge between clouds or",
  "like":"to enjoy or to be similar to",
  "likelihood":"How likely something is to happen",
  "likewise":"Also, moreover",
  "limitation":"Limiting or being limited",
  "limited":"Confined within limits",
  "link":"A connection, or a word you click to go to a web page",
  "lip":"Either of the two fleshy parts forming the edges of the mouth-opening",
  "liquid":"Having a consistency like that of water or oil, flowing freely but of constant",
  "listen":"A make an effort to hear something",
  "listened":"A make an effort to hear something",
  "listening":"A make an effort to hear something",
  "literacy":"Ability to read and write",
  "literature":"Books, poems and plays, especially good ones",
  "litre":"A unit for measuring liquid; a big bottle of milk holds two litres",
  "little":"small in size or amount",
  "live":"to be alive or to have your home somewhere",
  "livelihood":"Means of living",
  "lively":"Full of life",
  "lizard":"A reptile with four legs, a long tail and scaly skin",
  "lizards":"Reptiles with four legs, long tails and scaly skin",
  "load":"A what is carried or to be carried",
  "lobster":"Marine crustacean with two pincer-like claws",
  "locate":"Discover the exact place of",
  "location":"Particular place",
  "logical":"Of or according to logic (the logical conclusion)",
  "lonely":"Without companions (lonely existence)",
  "long":"measuring a great distance",
  "longitude":"Angular distance east or west from a standard meridian such as greenwich to the",
  "look":"to direct your eyes at something",
  "loosen":"Make or become loose or looser",
  "lose":"to not be able to find something",
  "loss":"Losing or being lost",
  "lost":"Not able to find something, or not knowing where you are",
  "loud":"making a lot of noise",
  "love":"Deep affection or fondness",
  "loved":"Deep affection or fondness",
  "lovely":"Very nice or beautiful",
  "loving":"Feeling or showing love",
  "low":"not far from the ground",
  "loyal":"Always on someone's side",
  "luck":"Good or bad fortune",
  "lucky":"Having or resulting from good luck",
  "lunch":"The meal you eat in the middle of the day",
  "machinery":"Machines, or the parts of a machine",
  "mad":"very angry or not thinking clearly",
  "made":"Built or created",
  "magazine":"A thin book with stories and pictures that comes out often",
  "magic":"A supposed art of influencing or controlling events supernaturally",
  "magical":"Like magic; wonderful",
  "magnet":"A piece of metal that pulls iron things towards it",
  "magnetic":"A having the properties of a magnet",
  "magnificent":"Splendid, stately",
  "magpie":"A kind of crow with a long tail and black and white plumage",
  "mailbox":"Us letter-box",
  "main":"Chief, principal",
  "mainstream":"What most people think or do",
  "maintain":"Cause to continue",
  "maintaining":"Cause to continue",
  "major":"Relatively great in size, intensity, scope, or importance",
  "make":"to create or produce something",
  "maker":"Person who makes",
  "mammal":"Warm-blooded vertebrate of the class secreting milk to feed its young",
  "man":"Adult human male",
  "manage":"To be in charge of something, or to be able to do something hard",
  "managing":"Being in charge of something, or coping with something hard",
  "manatee":"Large aquatic plant-eating mammal",
  "mango":"Tropical fruit with yellowish flesh",
  "manipulate":"To move or control something with your hands, or to trick someone",
  "manipulating":"Moving or controlling something, or tricking someone",
  "manner":"Way a thing is done or happens",
  "manual":"Of or done with the hands (manual labour)",
  "many":"a large number of things",
  "map":"A flat representation of the earth's surface, or part of it",
  "marathon":"A very long running race, about forty-two kilometres",
  "march":"Third month of the year",
  "marched":"Third month of the year",
  "marching":"Third month of the year",
  "market":"A place where people buy and sell things",
  "marsh":"Soft, wet, muddy land",
  "martial":"To do with fighting; martial arts are sports like karate",
  "marvel":"Wonderful thing",
  "massive":"Large and heavy or solid",
  "material":"Matter from which a thing is made",
  "matter":"Physical substance having mass and occupying space, as distinct from mind and",
  "mature":"(maturer, maturest) 1 a fully developed, adult",
  "may":"Fifth month of the year",
  "me":"yourself, the speaker",
  "meadow":"A field of grass and wildflowers",
  "mean":"unkind or to signify something",
  "meaning":"What is meant",
  "meanwhile":"In the intervening period of time",
  "measure":"Size or quantity found by measuring",
  "meat":"Animal flesh as food",
  "median":"Situated in the middle",
  "medicine":"Something you take to help you get better when sick",
  "meet":"to come together with someone",
  "meeting":"Coming together",
  "melancholy":"Pensive sadness",
  "melody":"Single notes arranged to make a distinctive recognizable pattern",
  "melon":"Sweet fleshy fruit of various climbing plants of the gourd family",
  "melt":"Become liquefied or change to liquid by the action of heat",
  "melted":"Become liquefied or change to liquid by the action of heat",
  "melting":"Become liquefied or change to liquid by the action of heat",
  "membership":"Being a member",
  "memory":"Faculty by which things are recalled to or kept in the mind",
  "men":"More than one man",
  "mental":"Of, in, or done by the mind",
  "mention":"Refer to briefly or by name",
  "merit":"Quality of deserving well",
  "mess":"untidy or dirty state",
  "message":"Communication sent by one person to another",
  "messy":"Untidy or dirty",
  "metaphor":"Application of a name or description to something to which it is not literally",
  "meteor":"Small solid body from outer space that becomes incandescent when entering the",
  "method":"Way of doing something",
  "mice":"More than one mouse",
  "microphone":"Instrument for converting sound waves into electrical energy for reconversion",
  "microscope":"Instrument with lenses for magnifying objects or details invisible to the naked",
  "midnight":"Middle of the night",
  "mighty":"Powerful, strong",
  "milk":"Opaque white fluid secreted by female mammals for the nourishment of their young",
  "millimetre":"A tiny unit of length; ten millimetres make a centimetre",
  "mind":"A seat of consciousness, thought, volition, and feeling",
  "mine":"belonging to me",
  "mineral":"A natural substance from the ground, like salt or iron",
  "miniature":"Much smaller than normal",
  "minimal":"Very minute or slight",
  "minus":"With the subtraction of (7 minus 4 equals 3)",
  "miracle":"Extraordinary, supposedly supernatural, event",
  "mirror":"Glass that shows a picture of what is in front of it",
  "miserable":"Wretchedly unhappy or uncomfortable",
  "mislead":"To give someone the wrong idea",
  "misplace":"Put in the wrong place",
  "misread":"To read something wrongly",
  "miss":"to not hit something or feel sad about absence",
  "mission":"A task or goal assigned to a person or group",
  "mist":"A water vapour near the ground in minute droplets limiting visibility",
  "mistake":"Incorrect idea or opinion",
  "misuse":"To use something in the wrong way",
  "mix":"Combine or put together (two or more substances or things) so that the",
  "mixture":"Process or result of mixing",
  "mobile":"Able to move, or a mobile phone",
  "mode":"Way in which a thing is done",
  "model":"Representation in three dimensions of an existing person or thing or of a",
  "moderate":"Avoiding extremes",
  "modify":"(-ies, -ied) 1 make less severe or extreme",
  "moisture":"Water or other liquid diffused in a small quantity as vapour, or within a",
  "molecule":"A tiny group of atoms joined together",
  "mom":"An American word for mum",
  "moment":"Very brief portion of time",
  "money":"Coins and banknotes as a medium of exchange",
  "monitor":"Person or device for checking or warning",
  "monitoring":"Person or device for checking or warning",
  "monkey":"A clever animal with a long tail that climbs trees",
  "monkeys":"Clever animals with long tails that climb trees",
  "month":"(in full calendar month) a each of twelve periods into which a year is divided",
  "monthly":"Done, produced, or occurring once every month",
  "monument":"A statue or building that helps people remember someone or something",
  "moon":"A natural satellite of the earth, orbiting it monthly, illuminated by the sun",
  "moonlight":"Light of the moon",
  "moons":"A natural satellite of the earth, orbiting it monthly, illuminated by the sun",
  "moral":"A concerned with goodness or badness of human character or behaviour, or with",
  "more":"greater amount or number",
  "moreover":"Besides, in addition to what has been said",
  "morning":"The early part of the day, before lunch",
  "mosaic":"A picture or pattern produced by arranging small variously coloured pieces of",
  "moss":"Small flowerless plant growing in dense clusters in bogs, on the ground, trees,",
  "most":"greatest amount or number",
  "mostly":"Mainly; most of the time",
  "moth":"Nocturnal insect like a butterfly but without clubbed antennae",
  "mother":"Female parent",
  "mothers":"Female parent",
  "motif":"Theme that is repeated and developed in an artistic work",
  "motion":"Movement from one place to another",
  "motivate":"Supply a motive to",
  "motivating":"Supply a motive to",
  "motive":"What induces a person to act in a particular way",
  "motorway":"Road for fast travel, with separate carriageways and limited access",
  "mountain":"Large abrupt natural elevation of the ground",
  "mountains":"Large abrupt natural elevation of the ground",
  "mouse":"A small furry animal with a long tail, or a computer pointer you move by hand",
  "move":"to change position",
  "moved":"(cause to) change position or posture",
  "moving":"Emotionally affecting",
  "mozzarella":"A soft white cheese, often used on pizza",
  "much":"a large amount",
  "mud":"Soft wet earth",
  "muddy":"Covered in mud",
  "multiple":"Having several parts, elements, or components",
  "multiply":"To add a number to itself a certain number of times, as in three times four",
  "mural":"Painting executed directly on a wall",
  "muscle":"Fibrous tissue producing movement in or maintaining the position of an animal",
  "museum":"Building used for storing and exhibiting objects of historical, scientific, or",
  "mushroom":"Edible fungus with a stem and domed cap",
  "music":"sounds arranged in a pleasing pattern",
  "musical":"To do with music, or a play with songs",
  "musician":"A person who plays or writes music",
  "must":"need to do something",
  "mutual":"Shared by two or more people",
  "my":"belonging to me",
  "myself":"me and no one else",
  "mysteries":"Secret, hidden, or inexplicable matter",
  "mysterious":"Full of or wrapped in mystery",
  "mystery":"Secret, hidden, or inexplicable matter",
  "myth":"An old story about gods or heroes, or something untrue that people believe",
  "nail":"Small metal spike hammered in to join things together or as a peg or decoration",
  "name":"Word by which an individual person, family, animal, place, or thing is spoken",
  "names":"Word by which an individual person, family, animal, place, or thing is spoken",
  "narrative":"Ordered account of connected events",
  "narrow":"(-er, -est) 1 a of small width",
  "nasty":"Highly unpleasant",
  "nation":"A country and its people",
  "national":"Of a, or the, nation",
  "natural":"A existing in or caused by nature (natural landscape)",
  "nature":"Thing's or person's innate or essential qualities or character",
  "naughty":"Behaving badly",
  "navigate":"Manage or direct the course of (a ship or aircraft) using maps and instruments",
  "navigating":"Manage or direct the course of (a ship or aircraft) using maps and instruments",
  "near":"Close by; not far away",
  "nearby":"Near in position",
  "neat":"Tidy and methodical",
  "necessary":"Requiring to be done",
  "neck":"A part of the body connecting the head to the shoulders",
  "need":"to require something",
  "negative":"Expressing or implying denial, prohibition, or refusal (negative answer)",
  "negotiate":"To talk with others to reach an agreement",
  "negotiating":"Talking with others to reach an agreement",
  "neighbour":"A person who lives next door or nearby",
  "neighbourhood":"(us neighborhood) 1 district",
  "nervous":"Easily upset, timid, highly strung",
  "nest":"Structure or place where a bird lays eggs and shelters its young",
  "nests":"Structure or place where a bird lays eggs and shelters its young",
  "netball":"Team game in which goals are scored by throwing a ball through a high",
  "network":"Arrangement of intersecting horizontal and vertical lines",
  "neutral":"Not supporting either of two opposing sides, impartial",
  "never":"at no time at all",
  "nevertheless":"In spite of that",
  "new":"recently made or not used before",
  "next":"coming immediately after",
  "nice":"pleasant and enjoyable",
  "night":"time when it is dark outside",
  "nightmare":"Frightening dream",
  "nights":"Period of darkness between one day and the next",
  "no":"not any or refusal",
  "noble":"(nobler, noblest) 1 belonging to the aristocracy",
  "nobody":"No person at all",
  "noisy":"Making much noise",
  "normal":"Conforming to a standard",
  "north":"A point of the horizon 90° anticlockwise from east",
  "nose":"Organ above the mouth of a human or animal, used for smelling and breathing",
  "not":"used to say something is untrue",
  "note":"A short written message, or a single sound in music",
  "notebook":"Small book for making notes in",
  "nothing":"Not anything (nothing has been done)",
  "notice":"Attention, observation (escaped my notice)",
  "notify":"To tell someone officially",
  "notifying":"Telling someone officially",
  "notion":"A concept or idea",
  "now":"at this moment in time",
  "nowhere":"In or to no place",
  "number":"A arithmetical value representing a particular quantity",
  "numbers":"A arithmetical value representing a particular quantity",
  "numerator":"Number above the line in a vulgar fraction showing how many of the parts",
  "nurse":"Person trained to care for the sick or infirm and assist doctors or dentists",
  "nut":"A fruit consisting of a hard or tough shell around an edible kernel",
  "nutrition":"Food, nourishment",
  "nutritious":"Efficient as food",
  "oat":"A hardy cereal plant grown as food",
  "object":"Material thing that can be seen or touched",
  "objective":"External to the mind",
  "observation":"Observing or being observed",
  "observe":"Perceive, become aware of",
  "observing":"Perceive, become aware of",
  "obstacle":"Thing that obstructs progress",
  "obtain":"Acquire, secure",
  "obtuse":"An obtuse angle is bigger than a right angle",
  "obvious":"Easily seen, recognized, or understood",
  "occur":"(-rr-) 1 come into being as an event or process",
  "ocean":"A huge area of salt water",
  "oceans":"Huge areas of salt water",
  "octagon":"Plane figure with eight sides and angles",
  "octopus":"Sea mollusc with eight suckered tentacles",
  "odd":"Strange, remarkable, eccentric",
  "of":"belonging to something",
  "off":"away from or not working",
  "offer":"Present for acceptance, refusal, or consideration",
  "offline":"Not connected to the internet",
  "often":"many times, frequently",
  "old":"having lived a long time",
  "olive":"Small oval hard-stoned fruit, green when unripe and bluish-black when ripe",
  "on":"touching the surface of something",
  "once":"one time only",
  "one":"Single and integral in number",
  "onion":"Vegetable with an edible bulb of a pungent smell and flavour",
  "online":"Connected to the internet",
  "only":"just one and no more",
  "onomatopoeia":"A word that sounds like the noise it describes, like buzz or bang",
  "onto":"To a place on top of something",
  "open":"not closed or shut",
  "operate":"Work, control",
  "opinion":"Unproven belief",
  "opportunity":"Favourable chance or opening offered by circumstances",
  "oppose":"Set oneself against",
  "opposite":"As different as possible, like hot and cold, or across from",
  "optional":"Not obligatory",
  "or":"word showing a choice between things",
  "orange":"A roundish reddish-yellow juicy citrus fruit",
  "oranges":"A roundish reddish-yellow juicy citrus fruit",
  "orbit":"The path something takes as it goes around a planet or star",
  "orchestra":"Large group of instrumentalists combining strings, woodwinds, brass, and",
  "ordinary":"Normal, usual",
  "organic":"Of or affecting a bodily organ or organs",
  "organism":"Individual plant or animal",
  "origin":"Starting-point",
  "original":"Existing from the beginning",
  "ostrich":"Large african swift-running flightless bird",
  "other":"different from this one",
  "otherwise":"If not; or else",
  "otter":"Aquatic fish-eating mammal with webbed feet and thick brown fur",
  "our":"belonging to us",
  "ourselves":"Us and no one else",
  "out":"away from the inside",
  "outback":"Remote inland areas of australia",
  "outcome":"What happens in the end",
  "outline":"A line around the edge of a shape, or the main points of a plan",
  "outrage":"A strong feeling of anger at something unfair",
  "outside":"area beyond the walls",
  "outstanding":"Conspicuous because of excellence",
  "oval":"Egg-shaped, ellipsoidal",
  "over":"above something or finished",
  "overcome":"To beat a problem or difficulty",
  "overcoming":"Beating a problem or difficulty",
  "overlook":"Fail to notice",
  "overnight":"During the night",
  "overview":"General survey",
  "overwhelmed":"Overpower with emotion or a burden",
  "overwhelming":"Too great to resist or overcome (an overwhelming desire to laugh)",
  "owl":"Nocturnal bird of prey with large eyes and a hooked beak",
  "owls":"Nocturnal bird of prey with large eyes and a hooked beak",
  "own":"belonging to yourself",
  "oxygen":"Tasteless odourless gaseous element essential to plant and animal life",
  "painful":"Causing bodily or mental pain",
  "paint":"A coloured liquid used to make pictures or cover walls",
  "painted":"Covered with paint, or made a picture with paint",
  "painter":"A person who paints pictures or walls",
  "painting":"Process or art of using paint",
  "paintings":"Process or art of using paint",
  "palace":"Official residence of a sovereign, president, archbishop, or bishop",
  "palette":"Artist's thin board or slab for laying and mixing colours on",
  "panda":"Large bearlike black and white mammal native to china and",
  "paper":"Thin material for writing, drawing or wrapping",
  "paperback":"A book with a soft paper cover",
  "parable":"Story used to illustrate a moral or spiritual lesson",
  "paragraph":"Distinct section of a piece of writing, beginning on a new often indented line",
  "parallel":"A (of lines or planes) continuously side by side and equidistant",
  "parent":"Person who has or adopts a child",
  "park":"Large public garden in a town, for recreation",
  "parks":"Large public garden in a town, for recreation",
  "parrot":"Mainly tropical bird with a short hooked bill, often vivid plumage, and the",
  "participate":"To take part in something",
  "participating":"Taking part in something",
  "particle":"Minute portion of matter",
  "particular":"Relating to or considered as one thing or person as distinct from others",
  "partnership":"State of being a partner or partners",
  "party":"A fun get-together, or a group of people with the same ideas",
  "pass":"To go past, to hand something over, or to succeed in a test",
  "passport":"Official document certifying the holder's identity and citizenship, and",
  "password":"A secret word that lets you into something",
  "past":"The time before now",
  "pasta":"Food made from flour and water, like spaghetti",
  "path":"Way or track made for or by walking",
  "paths":"Way or track made for or by walking",
  "patience":"Being able to wait calmly",
  "pattern":"A design that repeats, or something that happens in a regular way",
  "pavement":"Paved path for pedestrians beside a road",
  "pavlova":"Meringue cake with cream and fruit",
  "paws":"Foot of an animal having claws or nails",
  "peaceful":"Characterized by peace",
  "peacock":"Male peafowl, with brilliant plumage and an erectile fanlike tail with eyelike",
  "pear":"Yellowish or greenish fleshy fruit, tapering towards the stalk",
  "peculiar":"Strange or unusual",
  "peel":"The skin of a fruit, or to take the skin off",
  "peeled":"Had its skin taken off",
  "peer":"Physical education",
  "pelican":"Large water-bird with a large bill and a pouch in its throat for storing fish",
  "penalty":"Punishment for breaking a law, rule, or contract",
  "pencil":"A writing tool with a grey lead inside wood",
  "pencils":"Writing tools with grey lead inside wood",
  "penguin":"Flightless black and white sea bird of the southern hemisphere, with wings",
  "peninsula":"Land with water on three sides",
  "penniless":"Having no money",
  "pentagon":"Plane figure with five sides and angles",
  "pepper":"Hot aromatic condiment from the dried berries of certain plants",
  "per":"for each one",
  "percentage":"Rate or proportion per cent",
  "perfect":"With nothing wrong; the best it can be",
  "perform":"To act, sing or dance in front of people",
  "performing":"Acting, singing or dancing in front of people",
  "perhaps":"Maybe; it might happen",
  "perimeter":"A circumference or outline of a closed figure",
  "permanent":"Lasting, or intended to last or function, indefinitely",
  "permission":"Being allowed to do something",
  "permit":"(-tt-) 1 give permission or consent to",
  "persist":"To keep trying even when it is hard",
  "personal":"Belonging to one person, or private",
  "personality":"A person's distinctive character or qualities (has a strong personality)",
  "perspective":"A art of drawing solid objects on a two-dimensional surface so as to give the",
  "persuade":"To get someone to agree with you",
  "persuading":"Getting someone to agree with you",
  "persuasion":"Getting someone to agree with you, or to do something",
  "pet":"animal kept in your home",
  "petal":"Each of the parts of the corolla of a flower",
  "phase":"Stage in a process of change or development",
  "photograph":"Picture formed by means of the chemical action of light or other radiation on",
  "photosynthesis":"How plants use sunlight, water and air to make their food",
  "physical":"Of the body (physical exercise)",
  "pick":"to choose or to pull off",
  "picture":"A painting, drawing or photo",
  "pictures":"Paintings, drawings or photos",
  "pier":"A long platform built out into the sea",
  "pierce":"To make a hole through something",
  "pig":"A farm animal with a flat nose and a curly tail",
  "pigs":"Farm animals with flat noses and curly tails",
  "pillow":"A soft cushion for your head in bed",
  "pilot":"Person who operates the controls of an aircraft",
  "pink":"light red colour",
  "pixel":"Any of the minute areas of uniform illumination of which an image on a display",
  "pizza":"A flat bread base with toppings like tomato and cheese, baked",
  "place":"particular area or location",
  "plain":"Clear, evident",
  "plan":"Method or procedure for doing something",
  "planet":"Celestial body orbiting round a star",
  "planets":"Celestial body orbiting round a star",
  "plant":"A living thing that grows in soil, like a tree or flower",
  "planted":"Put seeds or plants in the ground to grow",
  "planting":"Putting seeds or plants in the ground to grow",
  "plants":"Living things that grow in soil, like trees and flowers",
  "plateau":"Area of fairly level high ground",
  "platform":"A raised flat area, like where you wait for a train",
  "platypus":"Australian aquatic egg-laying mammal, with a ducklike bill and flat tail",
  "play":"to take part in a game for fun",
  "player":"Participant in a game",
  "playful":"Fond of or inclined to play",
  "playground":"Outdoor area for children to play in",
  "playing":"Having fun with a game or toy, or making music",
  "please":"word used to make a polite request",
  "pledge":"Solemn promise",
  "plot":"What happens in a story",
  "plum":"A small sweet oval fleshy fruit with a flattish pointed stone",
  "plunge":"To dive or fall quickly into something",
  "plus":"With the addition of (symbol +)",
  "pocket":"Small bag sewn into or on clothing, for carrying small articles",
  "poem":"Writing with lines that often have rhythm or rhyme",
  "pointed":"Sharpened or tapering to a point",
  "pointless":"Lacking purpose or meaning",
  "police":"The people whose job is to keep everyone safe and make sure laws are followed",
  "polish":"To rub something until it shines",
  "polished":"Rubbed until it shines",
  "polite":"(politer, politest) 1 having good manners",
  "political":"A of or concerning the state or its government, or public affairs generally",
  "pollen":"Fine dustlike grains discharged from the male part of a flower, each containing",
  "pollinate":"To carry pollen from one flower to another so seeds can grow",
  "pollution":"Contaminate (the environment)",
  "polygon":"A flat shape with straight sides, like a triangle or square",
  "pond":"Small body of still water",
  "ponds":"Small body of still water",
  "poor":"having very little money",
  "popular":"Liked by many people",
  "population":"The number of people who live in a place",
  "porcupine":"Rodent with a body and tail covered with erectile spines",
  "portrait":"A picture of a person",
  "position":"Place occupied by a person or thing",
  "positive":"Good or hopeful, or sure about something",
  "possess":"Hold as property",
  "possible":"Able to happen or be done",
  "potato":"Starchy plant tuber used for food",
  "potential":"Capable of coming into being or action",
  "pottery":"Pots and dishes made from baked clay",
  "powerful":"Having much power or influence",
  "powerless":"Without power",
  "practical":"Of or concerned with practice rather than theory (practical difficulties)",
  "practice":"Habitual action or performance",
  "practised":"(us practice) (-sing or us -cing) 1 perform habitually",
  "practising":"(us practice) (-sing or us -cing) 1 perform habitually",
  "praying":"Talking to God or a god",
  "precious":"Of great value or worth",
  "precise":"A accurately expressed",
  "predator":"Predatory animal",
  "predict":"To say what you think will happen",
  "predicting":"Saying what you think will happen",
  "prefix":"Letters added to the start of a word to change its meaning, like un in unhappy",
  "prehistoric":"Of the period before written records",
  "prepare":"To get ready",
  "prepay":"To pay for something before you get it",
  "preschool":"Of the time before a child is old enough to go to school",
  "presentation":"A presenting or being presented",
  "preserve":"To keep something safe so it lasts",
  "pressure":"A exertion of continuous force on or against a body by another in contact with",
  "pretty":"attractive and pleasing to look at",
  "prevent":"To stop something from happening",
  "preventing":"Stopping something from happening",
  "preview":"A look at something before everyone else sees it",
  "prey":"Animal that is hunted or killed by another for food",
  "price":"Amount of money for which a thing is bought or sold",
  "pride":"Feeling happy about something you or others did well",
  "primary":"A of the first importance",
  "primitive":"At an early stage of civilization (primitive man)",
  "prince":"The son of a king or queen",
  "princess":"The daughter of a king or queen",
  "print":"To put words or pictures onto paper with a machine",
  "priority":"Thing that is regarded as more important than others",
  "prism":"Solid figure whose two ends are equal parallel rectilinear figures, and whose",
  "prison":"A building where people who break the law are kept",
  "privilege":"Right, advantage, or immunity, belonging to a person, class, or office",
  "probability":"Being probable",
  "problem":"Doubtful or difficult matter requiring a solution",
  "procedure":"The steps to follow to do something",
  "produce":"To make something, or fruit and vegetables that are grown",
  "producing":"Making something",
  "product":"Something made to be sold, or the answer when you multiply",
  "productive":"Of or engaged in the production of goods",
  "profession":"A job that needs special training, like a doctor",
  "professional":"Of, belonging to, or connected with a profession",
  "profound":"Very deep or serious",
  "progress":"Forward or onward movement towards a destination",
  "progressive":"Moving forward",
  "promote":"To help something become known, or to move someone to a higher job",
  "promoting":"Helping something become known",
  "pronoun":"A word that stands for a noun, like he, she, it or they",
  "proof":"Facts that show something is true",
  "propaganda":"Organized propagation of a doctrine by use of publicity, selected information,",
  "proper":"A accurate, correct (gave him the proper amount)",
  "property":"Thing(s) owned",
  "proportion":"A comparative part or share (large proportion of the profits)",
  "proposal":"A act of proposing something",
  "propose":"To suggest a plan or idea",
  "protect":"To keep safe from harm",
  "protein":"Any of a group of organic compounds composed of one or more chains of amino",
  "protest":"Statement or act of dissent or disapproval",
  "proud":"Feeling greatly honoured or pleased (proud to know him)",
  "prove":"To show that something is true",
  "provide":"To give something that is needed",
  "providing":"Giving something that is needed",
  "province":"A part of a country with its own government",
  "psychological":"Of or arising in the mind",
  "publication":"A book, magazine or newspaper that is printed",
  "publish":"To print and sell a book or magazine, or put writing online",
  "puddle":"A small pool of water on the ground",
  "pull":"to draw something toward you",
  "pulling":"Moving something towards you",
  "pumpkin":"Large rounded yellow or orange fruit cooked as a vegetable",
  "punctuation":"System of marks used to punctuate a written passage",
  "punishment":"Punishing or being punished",
  "puppy":"A young dog; a baby dog",
  "purple":"colour between red and blue",
  "purpose":"Object to be attained",
  "pursue":"(-sues, -sued, -suing) 1 follow with intent to overtake, capture, or do harm to",
  "pursuing":"(-sues, -sued, -suing) 1 follow with intent to overtake, capture, or do harm to",
  "push":"to press something away from you",
  "pushed":"Exert a force on (a thing) to move it or cause it to move away",
  "put":"to move something to a place",
  "puzzle":"Difficult or confusing problem",
  "puzzled":"Difficult or confusing problem",
  "puzzles":"Difficult or confusing problem",
  "pyramid":"A shape with a flat base and triangle sides that meet at a point",
  "python":"Large tropical constricting snake",
  "qualification":"Accomplishment fitting a person for a position or purpose",
  "quality":"Degree of excellence",
  "quarter":"Each of four equal parts into which a thing is divided",
  "queen":"A woman who rules a country, or the wife of a king",
  "queens":"Women who rule countries, or the wives of kings",
  "question":"Sentence worded or expressed so as to seek information or an answer",
  "questioning":"Sentence worded or expressed so as to seek information or an answer",
  "quick":"Taking only a short time (quick worker)",
  "quickness":"Taking only a short time (quick worker)",
  "quiet":"With little or no sound or motion",
  "quotation":"Passage or remark quoted",
  "rabbit":"A burrowing plant-eating mammal of the hare family",
  "rabbits":"A burrowing plant-eating mammal of the hare family",
  "radical":"Fundamental (a radical error)",
  "radius":"A straight line from the centre to the circumference of a circle or sphere",
  "rage":"Fierce or violent anger",
  "railway":"Track or set of tracks of steel rails upon which trains run",
  "rain":"A condensed atmospheric moisture falling in drops",
  "rainbow":"Arch of colours formed in the sky by reflection, refraction, and dispersion of",
  "rainbows":"Arch of colours formed in the sky by reflection, refraction, and dispersion of",
  "raincoat":"Waterproof or water-resistant coat",
  "rainforest":"Luxuriant tropical forest with heavy rainfall",
  "raise":"Put or take into a higher position",
  "ran":"Past of *run",
  "range":"A group of things that are different, or a line of mountains",
  "rapid":"(-er, -est) 1 quick, swift",
  "ratio":"Quantitative relation between two similar magnitudes expressed as the number of",
  "rational":"Of or based on reason",
  "raven":"Large glossy blue-black crow with a hoarse cry",
  "raw":"Not cooked, or still sore",
  "reach":"To stretch out to touch something, or to get to a place",
  "reached":"Got to a place, or stretched out to touch something",
  "reaching":"Stretching out to touch something, or getting to a place",
  "react":"To do something because of what has happened",
  "reacting":"Doing something because of what has happened",
  "reaction":"Reacting, response",
  "read":"To look at words and understand them",
  "reader":"Person who reads",
  "reading":"A act of reading (reading of the will)",
  "ready":"fully prepared to do something",
  "realistic":"Regarding things as they are",
  "reality":"What is real or existent or underlies appearances",
  "really":"very much or actually true",
  "reason":"Motive, cause, or justification",
  "reasonable":"Having sound judgement",
  "rebel":"Person who fights against, resists, or refuses allegiance to, the established",
  "rebuild":"To build something again",
  "recent":"Not long past",
  "reckon":"To think or guess",
  "recommend":"Suggest as fit for some purpose or use",
  "recommending":"Suggest as fit for some purpose or use",
  "record":"To write down or save sound or video, or the best ever result",
  "recount":"To tell what happened, in order",
  "recover":"Regain possession, use, or control of",
  "recovering":"Regain possession, use, or control of",
  "rectangle":"A shape with four straight sides and four right angles",
  "recycle":"Convert (waste) to reusable material",
  "red":"colour of blood and fire",
  "reduce":"Make or become smaller or less",
  "reducing":"Make or become smaller or less",
  "refer":"To mention something, or to look at it for information",
  "reference":"Referring of a matter for decision or settlement or consideration to some",
  "reflect":"To bounce back light, or to think carefully",
  "reflecting":"Bouncing back light, or thinking carefully",
  "reflection":"1 reflecting or being reflected",
  "reflex":"(of an action) independent of the will, as an automatic response to the",
  "reform":"Make or become better by the removal of faults and errors",
  "region":"Geographical area or division, having definable boundaries or characteristics",
  "regular":"Acting, done, or recurring uniformly or calculably in time or manner",
  "regulate":"Control by rule",
  "regulation":"Regulating or being regulated",
  "rehearse":"To practise for a show",
  "reign":"Be king or queen",
  "reindeer":"Subarctic deer with large antlers",
  "reinforce":"To make something stronger",
  "relate":"Narrate or recount",
  "relationship":"State or instance of being related",
  "relaxation":"Relaxing or being relaxed",
  "relaxed":"Make or become less stiff, rigid, or tense",
  "relay":"A race where team members take turns, or to pass on a message",
  "release":"To let something go",
  "relevant":"Connected to what you are talking about",
  "reliable":"Of consistently good character or quality",
  "relief":"The good feeling when worry or pain stops",
  "relieved":"Bring or give relief to",
  "religion":"A set of beliefs about God or gods",
  "rely":"To trust or depend on someone or something",
  "remainder":"What is left over, like after dividing a number",
  "remains":"Be left over after others or other parts have been removed, used, or dealt with",
  "remarkable":"Worth notice",
  "remedy":"Something that cures or fixes a problem",
  "remember":"To keep something in your mind, or to bring it back to mind",
  "remembered":"Kept or brought something back to mind",
  "remembering":"Keeping or bringing something back to mind",
  "reminder":"Something that helps you remember",
  "remote":"(remoter, remotest) 1 far away, far apart, distant",
  "remove":"Take off or away from the place occupied",
  "renew":"To make something new again, or to continue it",
  "replace":"Put back in place",
  "report":"A bring back or give an account of",
  "reporting":"A bring back or give an account of",
  "reproduce":"Produce a copy or representation of",
  "reptile":"Cold-blooded scaly animal of a class including snakes, lizards, crocodiles,",
  "reputation":"What is generally said or believed about a person's or thing's character",
  "request":"Act of asking for something (came at his request)",
  "requesting":"Act of asking for something (came at his request)",
  "require":"To need something",
  "reread":"To read something again",
  "rescue":"To save someone from danger",
  "research":"Careful study to find out facts",
  "resist":"Withstand the action or effect of",
  "resistance":"Fighting against something, or a force that slows things down",
  "resolution":"Resolute temper or character",
  "resolve":"Make up one's mind",
  "resolving":"Make up one's mind",
  "resource":"Expedient or device",
  "respire":"To breathe in and out",
  "respond":"Answer, reply",
  "responding":"Answer, reply",
  "responsibility":"A job or duty that you are trusted to do",
  "responsible":"Trusted to do the right thing, or the cause of something",
  "restless":"Without rest or sleep",
  "restore":"To fix something so it is like new again",
  "result":"Consequence, issue, or outcome of something",
  "rethink":"To think about something again and maybe change your mind",
  "retrieve":"A regain possession of",
  "return":"Come or go back",
  "reuse":"To use something again",
  "reveal":"Display or show",
  "revenue":"Money that comes in, like money earned by a business",
  "reverse":"Turn the other way round or up or inside out",
  "review":"General survey or assessment of a subject or thing",
  "reviewing":"General survey or assessment of a subject or thing",
  "revise":"To go over something again to learn it or make it better",
  "revolt":"Rise in rebellion",
  "reward":"A return or recompense for service or merit",
  "rewrite":"To write something again in a different or better way",
  "rhinoceros":"A large animal with thick grey skin and one or two horns on its nose",
  "rhyme":"Words that end with the same sound, like cat and hat",
  "rhythm":"A regular beat in music or poetry",
  "rice":"Small white or brown grains that are cooked and eaten",
  "rich":"Having much wealth",
  "ridden":"Sat on and controlled a bike or horse",
  "ride":"To sit on and control a bike or horse, or a trip",
  "ridge":"A long, narrow top of a hill or mountain",
  "riding":"Sitting on and controlling a bike or horse",
  "right":"correct or opposite to left",
  "rigid":"Not flexible",
  "rise":"To go up or get up",
  "rising":"Advancing to maturity or high standing (rising young lawyer)",
  "risk":"A chance that something bad could happen",
  "rival":"Someone you compete against",
  "river":"A large stream of water that flows to the sea",
  "rivers":"Large streams of water that flow to the sea",
  "road":"A hard path for cars and other vehicles",
  "roads":"Hard paths for cars and other vehicles",
  "robin":"Small brown red-breasted bird",
  "robot":"Machine resembling or functioning like a human",
  "robots":"Machine resembling or functioning like a human",
  "robust":"Strong and hard to break",
  "rocket":"A vehicle that shoots up into space",
  "role":"The part someone plays, or their job",
  "roll":"To turn over and over, or a small round piece of bread",
  "rolled":"Turned over and over",
  "rolling":"Turning over and over",
  "roof":"A upper covering of a building",
  "room":"Space for, or occupied by, something",
  "rooms":"Space for, or occupied by, something",
  "rooster":"Domestic cock",
  "rot":"(-tt-) 1 (of animal or vegetable matter) lose its original form by the chemical",
  "rotate":"Move round an axis or centre, revolve",
  "rough":"not smooth or harsh",
  "round":"circular in shape",
  "route":"The way you go to get somewhere",
  "routine":"Regular course or procedure, unvarying performance of certain acts",
  "rubbish":"Waste material",
  "rugby":"(in full rugby football) team game played with an oval ball that may be kicked",
  "rule":"Compulsory principle governing action",
  "ruler":"Person exercising government or dominion",
  "rulers":"Person exercising government or dominion",
  "run":"to move quickly on your legs",
  "runner":"A person who runs",
  "running":"Moving quickly on your feet",
  "runway":"Specially prepared surface for aircraft taking off and landing",
  "rural":"In, of, or suggesting the country (rural seclusion)",
  "rusty":"Rusted or affected by rust",
  "sacred":"Holy, or very special",
  "sacrifice":"A voluntary relinquishing of something valued",
  "sad":"(sadder, saddest) 1 unhappy",
  "sadness":"(sadder, saddest) 1 unhappy",
  "safe":"free from danger or harm",
  "said":"Spoke words; the past of say",
  "salad":"A cold dish of mixed vegetables, like lettuce and tomato",
  "salamander":"Tailed newtlike amphibian once thought able to endure fire",
  "salmon":"Large expensive edible fish with orange-pink flesh",
  "same":"exactly like something else",
  "sand":"Tiny grains of rock found on beaches and in deserts",
  "sandcastle":"Model castle made of sand at the seashore",
  "sandstorm":"Storm with clouds of sand raised by the wind",
  "satellite":"Celestial or artificial body orbiting the earth or another planet",
  "satisfaction":"Satisfying or being satisfied (derived great satisfaction)",
  "sauce":"Liquid or viscous accompaniment to a dish",
  "saving":"Keeping money to use later, or rescuing someone",
  "say":"to speak words",
  "scared":"Afraid or frightened",
  "scary":"Making you feel afraid",
  "scatter":"A throw about",
  "scenery":"What you can see around you, like hills and trees",
  "schedule":"A plan that shows when things will happen",
  "scientific":"A following the systematic methods of science",
  "scientist":"Student or expert in science",
  "score":"The number of points in a game or test",
  "scorpion":"Arachnid with pincers and a jointed stinging tail",
  "scout":"A person sent ahead to find out information",
  "screen":"Fixed or movable upright partition for separating, concealing, or protecting",
  "scruffy":"Messy and untidy",
  "sculpture":"Art of making three-dimensional or relief forms, by chiselling, carving,",
  "seafood":"Fish and other sea animals, like prawns, that people eat",
  "search":"To look carefully for something",
  "searched":"Looked carefully for something",
  "searching":"Looking carefully for something",
  "seashore":"Land next to the sea",
  "seaside":"The land next to the sea, like the beach",
  "season":"Each of the climatic divisions of the year (spring, summer, autumn, winter)",
  "seasons":"Each of the climatic divisions of the year (spring, summer, autumn, winter)",
  "seaweed":"Plant growing in the sea or on rocks on a shore",
  "secondary":"Coming after or next below what is primary",
  "secret":"information known to only a few",
  "section":"Each of the parts of a thing or out of which a thing can be fitted together",
  "secure":"Untroubled by danger or fear",
  "see":"to notice with your eyes",
  "seed":"A part of a plant capable of developing into another such plant",
  "seeds":"A part of a plant capable of developing into another such plant",
  "seem":"to appear to be something",
  "select":"To choose or pick out",
  "selecting":"Choosing or picking out",
  "selection":"Selecting or being selected",
  "selfish":"Concerned chiefly with one's own interests or pleasure",
  "send":"To make something go somewhere, like a letter or message",
  "sensation":"Feeling in one's body (sensation of warmth)",
  "sense":"A any of the five bodily faculties transmitting sensation",
  "sensitive":"Quick to feel things or get upset, or private",
  "sent":"Made something go somewhere, like a letter or message",
  "sentence":"Statement, question, exclamation, or command containing or implying a subject",
  "separate":"Forming a unit by itself, existing apart",
  "separating":"Forming a unit by itself, existing apart",
  "sequence":"Things in a set order, one after another",
  "serious":"Thoughtful, earnest",
  "serve":"To give someone food or help, or to hit the ball to start a game",
  "server":"A person who serves",
  "servo":"Powered mechanism producing motion at a higher level of energy than the input",
  "setting":"Position or manner in which a thing is set",
  "severe":"Rigorous and harsh (severe critic)",
  "shake":"To move quickly up and down or side to side",
  "shaking":"Moving quickly up and down or side to side",
  "shape":"Effect produced by a thing's outline",
  "sharp":"Having an edge or point able to cut or pierce",
  "she":"female person being talked about",
  "sheep":"A farm animal with a thick woolly coat",
  "sheila":"An old Australian slang word for a woman",
  "shelf":"A flat board on a wall or in a cupboard for putting things on",
  "shell":"The hard outside of an egg, nut or sea creature",
  "shells":"The hard outsides of eggs, nuts or sea creatures",
  "shelter":"A place that keeps you safe from weather or danger",
  "shift":"(cause to) change or move from one position to another",
  "shine":"To give out light, or to look bright",
  "shining":"Front of the leg below the knee",
  "shiny":"Having a shine",
  "ship":"Large seagoing vessel",
  "shoe":"A covering you wear on your foot",
  "shoes":"Coverings you wear on your feet",
  "shone":"Gave out light, or looked bright",
  "short":"small in height or length",
  "shortage":"Not having enough of something",
  "should":"used to say what is right to do",
  "shoulder":"Part of the body at which the arm, foreleg, or wing is attached",
  "shout":"Speak or cry loudly",
  "shouted":"Speak or cry loudly",
  "shouting":"Speak or cry loudly",
  "show":"To let someone see something, or a performance",
  "showing":"Display, performance",
  "shown":"Let someone see something",
  "sickness":"Being unwell",
  "side":"A each of the surfaces bounding an object",
  "significant":"Having a meaning",
  "silence":"Absence of sound",
  "silent":"making no sound at all",
  "silly":"Foolish, imprudent",
  "silver":"Greyish-white lustrous precious metallic element",
  "similar":"Nearly the same",
  "simple":"(simpler, simplest) 1 understood or done easily and without difficulty",
  "simplicity":"Fact or condition of being simple",
  "since":"from a time in the past until now",
  "sing":"To make music with your voice",
  "singer":"A person who sings",
  "singular":"Just one; not plural",
  "sink":"A basin with taps for washing, or to go down under water",
  "sister":"Woman or girl in relation to her siblings",
  "sisterhood":"Relationship between or as between sisters",
  "sisters":"Woman or girl in relation to her siblings",
  "situation":"Place and its surroundings",
  "skateboard":"Short narrow board on two pairs of trucks, for riding on while standing",
  "sketch":"Rough or unfinished drawing or painting",
  "skies":"The air above the Earth that you see when you look up",
  "skill":"Something you have learned to do well",
  "skin":"Flexible covering of a body",
  "skinny":"(-ier, -iest) thin or emaciated",
  "sky":"The air above the Earth that you see when you look up",
  "sleep":"Natural recurring condition of suspended consciousness, with the eyes closed",
  "sleeping":"Natural recurring condition of suspended consciousness, with the eyes closed",
  "sleepy":"Tired and wanting to sleep",
  "slept":"Was asleep for a while",
  "slide":"To move smoothly across a surface, or playground equipment you slide down",
  "sliding":"Moving smoothly across a surface",
  "slight":"Small, or not very much",
  "slippery":"Smooth or wet and hard to hold or stand on",
  "sloth":"Laziness, indolence",
  "slow":"not moving quickly",
  "small":"little in size",
  "smell":"Faculty of perceiving odours",
  "smelly":"(-ier, -iest) having a strong or unpleasant smell",
  "smile":"Have or assume a happy, kind, or amused expression, with the corners of the",
  "smiled":"Have or assume a happy, kind, or amused expression, with the corners of the",
  "smiles":"Have or assume a happy, kind, or amused expression, with the corners of the",
  "smiling":"Have or assume a happy, kind, or amused expression, with the corners of the",
  "smooth":"Having an even surface",
  "snack":"Light, casual, or hurried meal",
  "snail":"Slow-moving gastropod mollusc with a spiral shell",
  "snake":"Long limbless reptile",
  "snakes":"Long limbless reptile",
  "snow":"Frozen atmospheric vapour falling to earth in light white flakes",
  "snowball":"Ball of compressed snow for throwing in play",
  "snowflake":"Each of the flakes in which snow falls",
  "snowstorm":"A storm with lots of snow and wind",
  "so":"therefore or very much",
  "soar":"Fly or rise high",
  "soccer":"Association football",
  "social":"To do with people and spending time together",
  "society":"Organized and interdependent community",
  "soft":"gentle to touch, not hard",
  "softball":"Form of baseball using a softer and larger ball",
  "softness":"Being soft and gentle to touch",
  "software":"Programs for a computer",
  "soggy":"(-ier, -iest) sodden, saturated",
  "solar":"Of or reckoned by the sun",
  "soldier":"Member of an army",
  "solid":"(-der, -dest) 1 firm and stable in shape",
  "soluble":"Able to dissolve in a liquid, like sugar in water",
  "solution":"Solving or means of solving a problem",
  "solve":"Answer, remove, or effectively deal with (a problem)",
  "solved":"Answer, remove, or effectively deal with (a problem)",
  "solving":"Answer, remove, or effectively deal with (a problem)",
  "some":"an amount of something",
  "somebody":"A person, but not sure who",
  "somehow":"For some reason or other (somehow i don't trust him)",
  "someone":"A person, but not sure who",
  "something":"A thing, but not sure which one",
  "sometimes":"Occasionally",
  "somewhere":"In or to some place",
  "song":"Words set to music or meant to be sung",
  "songs":"Words set to music or meant to be sung",
  "soon":"in a short time from now",
  "sorry":"feeling regret about something",
  "sort":"To put things into groups, or a kind of thing",
  "sorted":"Put into groups, or fixed up",
  "sorting":"Putting things into groups",
  "soul":"Spiritual or immaterial part of a person, often regarded as immortal",
  "sound":"something you can hear",
  "soup":"Liquid food made by boiling meat, fish, or vegetables",
  "source":"Place from which a river or stream issues",
  "south":"Point of the horizon 90° clockwise from east",
  "space":"A continuous expanse in which things exist and move",
  "sparkling":"A emit or seem to emit sparks",
  "speak":"To say words out loud",
  "speaker":"A person who is talking, or a machine that plays sound",
  "speaking":"Saying words out loud",
  "spear":"A long pole with a sharp point",
  "special":"A exceptional",
  "species":"Class of things having some common characteristics",
  "specific":"Clearly defined (a specific purpose)",
  "spectacular":"Striking, impressive, lavish",
  "speech":"Faculty, act, or manner of speaking",
  "speechless":"So surprised you cannot speak",
  "spelling":"Way a word is spelt",
  "sphere":"Solid figure with every point on its surface equidistant from its centre",
  "spider":"A small animal with eight legs that spins webs",
  "spiders":"Small animals with eight legs that spin webs",
  "spiky":"Like a spike",
  "spinach":"Green vegetable with edible leaves",
  "spiral":"Coiled in a plane or as round a cylinder or cone",
  "spirit":"Person's essence or intelligence",
  "splash":"Scatter or cause (liquid) to scatter in drops",
  "splashed":"Scatter or cause (liquid) to scatter in drops",
  "splashing":"Scatter or cause (liquid) to scatter in drops",
  "spoken":"Said out loud",
  "spooky":"Strange and a little bit scary",
  "spring":"The season after winter when plants start to grow, or a coil of metal that bounces back",
  "sprint":"Run a short distance at full speed",
  "square":"Rectangle with four equal sides",
  "squirrel":"A small furry animal with a bushy tail that lives in trees",
  "stable":"(-bler, -blest) 1 firmly fixed or established",
  "stadium":"Athletic or sports ground with tiered seats for spectators",
  "stage":"Point or period in a process or development",
  "stand":"To be on your feet",
  "standard":"Object, quality, or measure serving as a basis, example, or principle to which",
  "standing":"Being on your feet",
  "star":"Celestial body appearing as a luminous point in the night sky",
  "starfish":"Echinoderm with five or more radiating arms",
  "starlight":"Light of the stars",
  "stars":"Celestial body appearing as a luminous point in the night sky",
  "start":"Strategic arms reduction treaty (or talks)",
  "state":"Existing condition or position of a person or thing",
  "statement":"Stating or being stated",
  "station":"A regular stopping-place on a railway line",
  "stations":"A regular stopping-place on a railway line",
  "statistic":"Statistical fact or item",
  "statue":"A model of a person or animal made from stone or metal",
  "steady":"Firmly fixed or supported",
  "steak":"A thick slice of meat",
  "stencil":"(in full stencil-plate) thin sheet in which a pattern is cut, placed on a",
  "sticky":"Tending or intended to stick or adhere",
  "still":"not moving or continuing to happen",
  "stingray":"Broad flat-fish with a poisonous spine at the base of its tail",
  "stomach":"A internal organ in which digestion occurs",
  "stone":"A solid non-metallic mineral matter",
  "stones":"A solid non-metallic mineral matter",
  "stood":"Was on your feet",
  "stop":"(-pp-) 1 a put an end to the progress, motion, or operation of",
  "storeroom":"Storage room",
  "stories":"Account of imaginary or past events",
  "stork":"A tall bird with long legs and a long beak",
  "storm":"Very bad weather with strong wind and rain",
  "storms":"Times of very bad weather with strong wind and rain",
  "stormy":"Of or affected by storms",
  "story":"Account of imaginary or past events",
  "straight":"Extending uniformly in the same direction",
  "strait":"A narrow stretch of sea between two pieces of land",
  "strange":"Unusual, peculiar, surprising, eccentric",
  "strategy":"Long-term plan or policy (economic strategy)",
  "strawberry":"Pulpy red fruit with a seed-studded surface",
  "stream":"A small river",
  "street":"A public road in a city, town, or village",
  "streets":"A public road in a city, town, or village",
  "strength":"Being strong",
  "stretch":"Draw, be drawn, or be able to be drawn out in length or size",
  "stretched":"Draw, be drawn, or be able to be drawn out in length or size",
  "stretching":"Draw, be drawn, or be able to be drawn out in length or size",
  "strict":"Precisely limited or defined",
  "stride":"A long step when walking",
  "stroke":"Act of striking",
  "strong":"having great power or force",
  "structure":"Something that has been built, or how the parts fit together",
  "struggle":"Violently try to get free of restraint",
  "stubborn":"Obstinate, inflexible",
  "stuck":"Not able to move",
  "student":"A person who is learning at a school or university",
  "study":"To spend time learning about something",
  "stun":"(-nn-) 1 knock senseless",
  "stupid":"(stupider, stupidest) 1 unintelligent, foolish (a stupid fellow)",
  "style":"The way something is done or made",
  "subject":"What something is about, or something you learn at school like maths",
  "submarine":"A ship that can travel under water",
  "substance":"Particular kind of material having uniform properties",
  "substantial":"A of real importance or value",
  "subtle":"(subtler, subtlest) 1 elusive, mysterious",
  "subtract":"To take one number away from another",
  "suburb":"Outlying district of a city",
  "success":"Accomplishment of an aim",
  "successful":"Having success",
  "such":"of that kind or so great",
  "suddenly":"Done or occurring unexpectedly or abruptly",
  "suffix":"Letter(s) added at the end of a word to form a derivative",
  "sugar":"A sweet food that comes from plants",
  "suggest":"To give an idea for someone to think about",
  "sum":"Total resulting from addition",
  "summer":"The hottest season of the year",
  "summers":"The hottest seasons of the year",
  "summit":"Highest point, top",
  "sun":"A the star round which the earth orbits and from which it receives light and",
  "sunflower":"Tall plant with large golden-rayed flowers",
  "sunlight":"Light from the sun",
  "sunrise":"Sun's rising",
  "suns":"A the star round which the earth orbits and from which it receives light and",
  "sunset":"Sun's setting",
  "sunshine":"A light of the sun",
  "super":"Really great",
  "superior":"In a higher position",
  "supermarket":"A big shop that sells food and things for the home",
  "supervise":"Superintend, oversee",
  "support":"Carry all or part of the weight of",
  "supporting":"Carry all or part of the weight of",
  "sure":"feeling completely certain",
  "surf":"Foam of the sea breaking on the shore or reefs",
  "surface":"A the outside of a thing",
  "surfboard":"Long narrow board used in surfing",
  "surprise":"Unexpected or astonishing thing",
  "surprised":"Unexpected or astonishing thing",
  "surprises":"Unexpected or astonishing thing",
  "survival":"Staying alive",
  "survive":"Continue to live or exist",
  "surviving":"Continue to live or exist",
  "suspicious":"Prone to or feeling suspicion",
  "sustain":"To keep something going",
  "swamp":"(area of) waterlogged ground",
  "swamps":"(area of) waterlogged ground",
  "swan":"A large white or black bird with a long neck that swims",
  "sweet":"having a sugary pleasant taste",
  "swift":"Quick, rapid",
  "sword":"Weapon with a long blade and hilt with a handguard",
  "swum":"Moved through water using arms and legs",
  "syllable":"A part of a word with one vowel sound; happy has two syllables",
  "symbol":"A sign or picture that stands for something",
  "symmetry":"A correct proportion of parts",
  "synonym":"A word that means the same as another word, like big and large",
  "system":"Complex whole",
  "systematic":"Done carefully, step by step",
  "table":"A piece of furniture with a flat top and legs, or a chart of information",
  "tables":"Furniture with flat tops and legs, or charts of information",
  "tablet":"A small pill, or a flat computer with a touch screen",
  "tackle":"Equipment for a task or sport",
  "take":"to carry or grab something",
  "talk":"To speak with someone",
  "talked":"Spoke with someone",
  "talking":"That talks, or is able to talk (talking parrot)",
  "tall":"of great height",
  "tame":"(of an animal) domesticated",
  "target":"Something you aim at",
  "task":"Piece of work to be done",
  "taste":"A sensation caused in the mouth by contact with a soluble substance",
  "tasted":"A sensation caused in the mouth by contact with a soluble substance",
  "tasting":"Gathering at which food or drink is tasted and evaluated",
  "taught":"Helped someone learn",
  "taxi":"A car you pay to take you somewhere",
  "teach":"To help someone learn",
  "teacher":"A person who helps people learn",
  "teachers":"People who help others learn",
  "teaching":"Profession of a teacher",
  "team":"Set of players forming one side in a game",
  "teamwork":"Combined action",
  "technical":"Of the mechanical arts and applied sciences (technical college)",
  "technique":"Mechanical skill in art",
  "technology":"Machines and tools made using science, like computers",
  "tell":"To say something to someone",
  "temperature":"How hot or cold something is",
  "tennis":"Game in which two or four players strike a ball with rackets over a net",
  "tension":"Stretching or being stretched",
  "terminal":"A (of a condition or disease) fatal",
  "terrific":"Really great",
  "territory":"An area of land that belongs to someone or something",
  "terror":"Extreme fear",
  "textbook":"A book used to study a subject",
  "texture":"Feel or appearance of a surface or substance",
  "than":"word used when comparing things",
  "thank":"Express gratitude to (thanked him for the present)",
  "thankful":"Grateful, pleased",
  "that":"a specific thing or person",
  "the":"(called the definite article) 1 denoting person(s) or thing(s) already",
  "theatre":"(us theater) 1 building or outdoor area for dramatic performances",
  "their":"belonging to them",
  "them":"those people or things",
  "theme":"The main idea of a story or event",
  "then":"At that time",
  "theory":"An idea that tries to explain something",
  "there":"in that place",
  "therefore":"For that reason",
  "thesaurus":"Book that lists words in groups of synonyms and related concepts",
  "these":"the people or things nearby",
  "they":"those people or things",
  "thick":"Of great or specified extent between opposite surfaces",
  "thickness":"How thick something is",
  "thin":"not thick or not fat",
  "thing":"An object, or an idea",
  "things":"Objects, or ideas",
  "think":"To use your mind to have ideas",
  "thinker":"A person who thinks deeply",
  "this":"thing that is here or nearby",
  "thong":"Narrow strip of hide or leather",
  "thorough":"Complete and unqualified",
  "those":"people or things over there",
  "though":"But, or even if",
  "thoughtful":"Engaged in or given to meditation",
  "thoughtfulness":"Engaged in or given to meditation",
  "thoughtless":"Careless of consequences or of others' feelings",
  "thrilled":"Wave or nervous tremor of emotion or sensation (a thrill of joy)",
  "thriving":"Growing strong and healthy",
  "through":"from one side to the other",
  "throughout":"Right through",
  "throw":"To send something through the air with your hand",
  "throwing":"Sending something through the air with your hand",
  "thrown":"Past part of *throw",
  "thumb":"Short thick finger on the human hand, set apart from the other four",
  "thunder":"Loud noise caused by lightning and due to the expansion of rapidly heated air",
  "thunderstorm":"A storm with thunder and lightning",
  "tide":"A periodic rise and fall of the sea due to the attraction of the moon and sun",
  "tidy":"Neat, orderly",
  "tiger":"Large asian animal of the cat family, with a yellow-brown coat with black",
  "tigers":"Large asian animal of the cat family, with a yellow-brown coat with black",
  "tight":"Fitting very closely, or hard to move",
  "timber":"Wood used for building",
  "time":"What we measure in seconds, minutes and hours",
  "timetable":"A list that shows when things happen",
  "timid":"(timider, timidest) easily frightened",
  "timing":"Way an action or process is timed",
  "tiny":"very small indeed",
  "tired":"International road transport",
  "tissue":"Any of the coherent collections of specialized cells of which animals or plants",
  "title":"The name of a book, film or song",
  "toast":"Sliced bread browned on both sides by radiant heat",
  "today":"this present day",
  "toe":"Any of the five terminal projections of the foot",
  "together":"with each other",
  "tolerance":"Willingness or ability to tolerate",
  "tomato":"Glossy red or yellow pulpy edible fruit",
  "tomorrow":"On the day after today",
  "tone":"The sound of a voice or instrument, or a shade of colour",
  "tongue":"Fleshy muscular organ in the mouth used in tasting, licking, and swallowing,",
  "tonight":"On the present or approaching evening or night",
  "too":"also or more than enough",
  "tooth":"Each of a set of hard bony enamel-coated structures in the jaws of most",
  "toothbrush":"Brush for cleaning the teeth",
  "toothpaste":"Paste for cleaning the teeth",
  "topic":"Subject of a discourse, conversation, or argument",
  "torment":"Severe physical or mental suffering",
  "tornado":"Violent storm of small extent with whirling winds",
  "tortoise":"Slow-moving reptile with a horny domed shell",
  "total":"Complete, comprising the whole (total number of votes)",
  "toucan":"Tropical american fruit-eating bird with an immense beak",
  "touch":"To feel something with your hand",
  "touched":"Felt something with your hand",
  "touching":"Feeling something with your hand",
  "tournament":"Large contest of many rounds (chess tournament)",
  "toward":"moving in the direction of",
  "towards":"moving in the direction of",
  "town":"A densely populated built-up defined area, between a city and a village in size",
  "towns":"A densely populated built-up defined area, between a city and a village in size",
  "toy":"Something children play with",
  "toys":"Things children play with",
  "track":"A path, or marks left by something that went past",
  "trade":"A buying and selling",
  "tradition":"A custom, opinion, or belief handed down to posterity",
  "traditional":"Of, based on, or obtained by tradition",
  "traffic":"Vehicles moving on a public highway or in the air or at sea",
  "tragedy":"A very sad event",
  "trail":"A path through the bush",
  "train":"A line of carriages that runs on rails, or to practise",
  "trains":"Lines of carriages that run on rails, or practises",
  "tram":"Electrically-powered passenger road vehicle running on rails",
  "transform":"To change completely",
  "transforming":"Changing completely",
  "translate":"To change words into another language",
  "translating":"Changing words into another language",
  "transparent":"Allowing light to pass through so that bodies can be distinctly seen",
  "transport":"Ways of moving people and things, like cars and trains",
  "travelled":"Went from one place to another",
  "treasure":"A precious metals or gems",
  "treatment":"Process or manner of behaving towards or dealing with a person or thing",
  "treaty":"Formal agreement between states",
  "tree":"tall plant with a wooden trunk and branches",
  "trees":"Tall plants with a woody trunk and branches",
  "tremendous":"Very big, or very good",
  "trial":"Judicial examination and determination of issues between parties by a judge",
  "triangle":"Plane figure with three sides and angles",
  "tribe":"A group of families who share a way of life",
  "tributary":"River or stream flowing into a larger river or lake",
  "tricky":"Requiring care and adroitness (tricky job)",
  "tried":"Had a go at something",
  "trim":"To cut a little bit off",
  "triumph":"A state of victory or success (returned in triumph)",
  "trouble":"Difficulty or distress",
  "trunk":"Main stem of a tree",
  "trust":"To believe that someone is good and honest",
  "truthful":"Habitually speaking the truth",
  "try":"to make an effort to do something",
  "trying":"Annoying, vexatious",
  "tucker":"An Australian word for food",
  "tumble":"(cause to) fall suddenly, clumsily, or headlong",
  "tuna":"Large edible marine fish",
  "tundra":"Vast level treeless arctic region with underlying permafrost",
  "tunnel":"A passage under the ground",
  "tunnels":"Passages under the ground",
  "turkey":"A large bird, often cooked for a special meal",
  "turn":"Move around a point or axis",
  "turned":"Move around a point or axis",
  "turning":"A road that branches off another",
  "turtle":"Aquatic reptile with flippers and a horny shell",
  "turtles":"Aquatic reptile with flippers and a horny shell",
  "twist":"A change the form of by rotating one end and not the other or the two ends in",
  "typical":"Serving as a characteristic example",
  "ugly":"Not nice to look at",
  "ultimate":"Last or last possible, final",
  "umbrella":"A cover you hold over your head to keep off the rain",
  "umbrellas":"Covers you hold over your head to keep off the rain",
  "uncle":"A brother of one's father or mother",
  "unclear":"Not clear or easy to understand",
  "uncomfortable":"Not comfortable",
  "under":"below or beneath something",
  "underground":"Beneath the ground",
  "underneath":"At or to a lower place than, below",
  "understand":"To know what something means",
  "understanding":"Ability to understand or think",
  "underwater":"Situated or done under water",
  "undo":"To open something tied, or to reverse what you did",
  "unfair":"Not fair, just, or impartial",
  "unfriendly":"(-ier, -iest) not friendly",
  "unhappy":"Sad; not happy",
  "uniform":"Unvarying (uniform appearance)",
  "unique":"Being the only one of its kind",
  "unite":"Join together",
  "united":"Joined together as one",
  "universal":"For everyone, or everywhere",
  "universe":"All existing things",
  "unless":"Except if; only if not",
  "unlike":"Different from",
  "until":"up to a particular time",
  "unusual":"Not normal or common",
  "up":"toward a higher place",
  "update":"Bring up to date",
  "updating":"Bring up to date",
  "upstairs":"To or on an upper floor",
  "urgent":"Requiring immediate action or attention",
  "us":"me and other people together",
  "use":"to do something with an object",
  "useful":"That can be used to advantage",
  "useless":"Serving no purpose",
  "usual":"Customary, habitual (the usual time)",
  "vacation":"A holiday away from school or work",
  "valid":"True or acceptable",
  "validate":"To check that something is true or correct",
  "validating":"Checking that something is true or correct",
  "valley":"Low land between hills or mountains",
  "valleys":"Low land between hills or mountains",
  "valuable":"Of great value, price, or worth",
  "value":"Worth, desirability, or utility, or the qualities on which these depend",
  "vanilla":"A tropical fragrant climbing orchid",
  "vapour":"Tiny drops of liquid floating in the air, like steam",
  "variable":"Changeable, adaptable",
  "various":"Different, diverse (from various backgrounds)",
  "vast":"Immense, huge",
  "vegetable":"A plant we eat, like a carrot or a pea",
  "vehicle":"Conveyance used on land or in space",
  "venture":"Risky undertaking",
  "verb":"A doing word, like run, jump or think",
  "verify":"(-ies, -ied) 1 establish the truth, correctness, or validity of by examination",
  "verifying":"(-ies, -ied) 1 establish the truth, correctness, or validity of by examination",
  "version":"Account of a matter from a particular point of view",
  "vertex":"Highest point",
  "vertical":"At right angles to a horizontal plane",
  "very":"extremely or to a great degree",
  "via":"By way of, or through",
  "vibrant":"Bright and full of life",
  "vibrate":"Move rapidly to and fro",
  "vicious":"Bad-tempered, spiteful (vicious dog, remark)",
  "victory":"Defeat of an enemy or opponent",
  "video":"Of the recording (or reproduction) of moving pictures on magnetic tape",
  "view":"Range of vision (came into view)",
  "village":"Country settlement, larger than a hamlet and smaller than a town",
  "villages":"Country settlement, larger than a hamlet and smaller than a town",
  "villain":"Wicked person",
  "vine":"A plant with long stems that climbs or creeps along",
  "violent":"Using force to hurt someone",
  "violin":"High-pitched stringed instrument played with a bow",
  "virtual":"On a computer, not in real life",
  "visible":"Able to be seen, perceived, or ascertained",
  "vision":"Act or faculty of seeing, sight",
  "visit":"To go and see a person or place",
  "visited":"Went to see a person or place",
  "visiting":"Going to see a person or place",
  "visitor":"Person who visits",
  "visual":"Of or used in seeing",
  "vital":"Of or essential to organic life (vital functions)",
  "vitamin":"Any of various substances present in many foods and essential to health and",
  "vivid":"(of light or colour) strong, intense",
  "vocabulary":"Words used by a particular language, book, branch of science, or author",
  "voice":"The sound you make when you speak",
  "voices":"The sounds people make when they speak",
  "volcano":"A mountain that can shoot out hot melted rock called lava",
  "volcanoes":"Mountains that can shoot out hot melted rock called lava",
  "volleyball":"Game for two teams of six hitting a large ball by hand over a high net",
  "voltage":"Electromotive force expressed in volts",
  "volume":"Single book forming part or all of a work",
  "volunteer":"A person who offers to help without being paid",
  "volunteering":"Helping without being paid",
  "vowel":"Speech-sound made with vibration of the vocal cords but without audible friction",
  "vulnerable":"Easily wounded or harmed",
  "vulture":"Large carrion-eating bird of prey, reputed to gather with others in",
  "wait":"A defer action or departure for a specified time or until some event occurs",
  "waited":"A defer action or departure for a specified time or until some event occurs",
  "waiting":"A defer action or departure for a specified time or until some event occurs",
  "walk":"A progress by lifting and setting down each foot in turn, never having both",
  "walked":"A progress by lifting and setting down each foot in turn, never having both",
  "walking":"A progress by lifting and setting down each foot in turn, never having both",
  "wallaby":"Marsupial similar to but smaller than a kangaroo",
  "walrus":"Large amphibious long-tusked arctic mammal",
  "want":"to wish to have something",
  "ward":"Separate part of a hospital or room for a particular group of patients",
  "warm":"having gentle heat",
  "warn":"To tell someone about a danger",
  "warning":"In senses of *warn",
  "was":"past form of is",
  "wash":"To clean with water",
  "washed":"Cleaned with water",
  "washing":"Cleaning with water, or clothes that need cleaning",
  "wasp":"Stinging insect with black and yellow stripes",
  "wasteful":"Using more than you need",
  "watch":"Keep the eyes fixed on",
  "watching":"Keep the eyes fixed on",
  "water":"clear liquid we drink and that fills rivers and oceans",
  "waterfall":"Stream flowing over a precipice or down a steep hillside",
  "wave":"To move your hand to say hello or goodbye, or a moving ridge of water",
  "waved":"Moved your hand to say hello or goodbye",
  "waves":"Moving ridges of water in the sea, or moves a hand to say hello",
  "waving":"Moving your hand to say hello or goodbye",
  "way":"How something is done, or a path or direction",
  "we":"I and other people together",
  "weakness":"Not being strong",
  "wealth":"A lot of money or things",
  "weapon":"Thing designed, used, or usable for inflicting bodily harm",
  "weasel":"Small flesh-eating mammal related to the stoat and ferret",
  "weather":"State of the atmosphere at a place and time as regards heat, cloudiness,",
  "week":"Seven days in a row",
  "weekend":"Sunday and saturday or part of saturday",
  "weekly":"Done, produced, or occurring once a week",
  "weeks":"Lots of seven-day periods",
  "weight":"Force experienced by a body as a result of the earth's gravitation",
  "welcome":"Act of greeting or receiving gladly",
  "welcoming":"Act of greeting or receiving gladly",
  "well":"in a good way or in good health",
  "went":"Past of *go1",
  "were":"past form of are",
  "west":"A point of the horizon where the sun sets at the equinoxes",
  "wet":"(wetter, wettest) 1 soaked or covered with water or other liquid",
  "wetland":"Land that is wet and swampy, home to many birds",
  "whale":"Very large marine mammal with a streamlined body and horizontal tail",
  "whales":"Very large marine mammal with a streamlined body and horizontal tail",
  "wharf":"Quayside area to which a ship may be moored to load and unload",
  "what":"asking about something unknown",
  "whatever":"Anything at all",
  "when":"at what time",
  "where":"in what place",
  "whereas":"In contrast or comparison with the fact that",
  "wherever":"In or to whatever place",
  "which":"asking about a specific one",
  "whichever":"Any one of a group",
  "while":"during the time that",
  "whisper":"A speak very softly without vibration of the vocal cords",
  "whispered":"A speak very softly without vibration of the vocal cords",
  "whispering":"A speak very softly without vibration of the vocal cords",
  "white":"lightest colour, like snow",
  "who":"asking about a person",
  "whole":"all of something, complete",
  "whom":"Objective case of *who",
  "whose":"A question word asking who something belongs to",
  "why":"for what reason",
  "wicked":"(-er, -est) 1 sinful, iniquitous, immoral",
  "widespread":"Widely distributed",
  "width":"Measurement from side to side",
  "wield":"Hold and use",
  "wiggle":"To move from side to side in small, quick movements",
  "wiggled":"Moved from side to side in small, quick movements",
  "wild":"In its original natural state",
  "wilderness":"Wild land where no one lives",
  "wildlife":"Wild animals collectively",
  "will":"going to do something in future",
  "willing":"Ready to consent or undertake",
  "windmill":"Mill worked by the wind acting on its sails",
  "window":"An opening in a wall with glass to let in light",
  "winner":"The person who wins",
  "winter":"Coldest and last season of the year",
  "winters":"Coldest and last season of the year",
  "wisdom":"Experience and knowledge together with the power of applying them",
  "wish":"to want something very much",
  "wished":"Wanted something to happen",
  "with":"together or using something",
  "within":"Inside something; not beyond it",
  "without":"not having something",
  "witness":"= *eyewitness",
  "witty":"Clever and funny",
  "wobbly":"Tending to wobble",
  "wolf":"A wild animal like a big dog that lives and hunts in a pack",
  "wolves":"Wild animals like big dogs that live and hunt in packs",
  "wombat":"Burrowing plant-eating australian marsupial",
  "wonder":"To think about something you want to know, or something amazing",
  "wondered":"Thought about something you wanted to know",
  "wonderful":"Very remarkable or admirable",
  "wondering":"Thinking about something you want to know",
  "wood":"A hard fibrous substance of the trunk or branches of a tree or shrub",
  "woodpecker":"Bird that taps tree-trunks in search of insects",
  "words":"Groups of letters that mean something",
  "work":"Application of mental or physical effort to a purpose",
  "worker":"A person who works",
  "world":"A the earth, or a planetary body like it",
  "worlds":"A the earth, or a planetary body like it",
  "worldwide":"Occurring in or known in all parts of the world",
  "worm":"Any of various types of creeping invertebrate animals with long slender bodies",
  "worms":"Any of various types of creeping invertebrate animals with long slender bodies",
  "worried":"(-ies, -ied) 1 give way to anxiety",
  "worthless":"Without value or merit",
  "worthy":"Deserving respect, estimable (lived a worthy life)",
  "wretched":"(wretcheder, wretchedest) 1 unhappy, miserable",
  "wrist":"Joint connecting the hand with the arm",
  "write":"To put words on paper or a screen",
  "writer":"Person who writes or has written something",
  "writing":"Putting words on paper or a screen, or words that have been written",
  "written":"Put on paper or a screen in words",
  "yak":"Long-haired tibetan ox",
  "year":"Time occupied by the earth in one revolution round the sun, approx",
  "years":"Time occupied by the earth in one revolution round the sun, approx",
  "yell":"Loud sharp cry",
  "yelled":"Loud sharp cry",
  "yelling":"Loud sharp cry",
  "yellow":"The colour of a lemon or the sun",
  "yes":"A word that means you agree",
  "yesterday":"On the day before today",
  "yet":"up to now or however",
  "yoghurt":"Semi-solid sourish food made from milk fermented by added bacteria",
  "you":"the person being spoken to",
  "your":"belonging to you",
  "yourself":"You and no one else",
  "zealous":"Full of zeal",
  "zebra":"Black-and-white striped african animal of the family including the ass and horse",
  "zebras":"Black-and-white striped african animal of the family including the ass and horse",
  "zero":"The number 0; nothing",
  "zone":"An area set apart for something",
  "zoom":"To move very fast, or to make a picture look bigger"
};

// A built-in definition that was cut short when the list was made: more "("
// than ")", ending on a dictionary abbreviation ("part", "usu", "foll"…), or
// too short to be a real definition once tidied.
const DEF_ABBR_END = /\b(part|usu|foll|esp|etc|colloq|abbr|orig|freq|incl|attrib|var|pl|sing|absol)\.?$/i;
function isCutDef(def) {
  const t = String(def || '').replace(/\s+/g, ' ').trim().replace(/[\s,;:.]+$/, '');
  const opens = (t.match(/\(/g) || []).length, closes = (t.match(/\)/g) || []).length;
  return opens > closes || DEF_ABBR_END.test(t) || t.length < 12;
}

// Best-effort tidy of a cut definition, used only when the online lookup
// fails: drop an unfinished "(…" tail and trailing commas, capitalise.
// Returns null if what's left still isn't a usable sentence.
function tidyCutDef(def) {
  let t = String(def || '').replace(/\s+/g, ' ').trim();
  const open = t.lastIndexOf('(');
  if (open >= 0 && t.indexOf(')', open) < 0) t = t.slice(0, open);
  t = t.replace(/[\s,;:.\-\u2014]+$/, '').trim();
  if (!t) return null;
  if (DEF_ABBR_END.test(t) || /\b(and|or|of)$/i.test(t)) return null;
  if (/[*=&\u2014]/.test(t)) return null; // dictionary cross-reference marks, not words
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function fetchFreeDictDef(word, callback) {
  // Built-in definitions first. A cut-short one is only used if the online
  // lookup can't do better (see isCutDef/tidyCutDef).
  const local = LOCAL_DEFS[word.toLowerCase()];
  if (local && !isCutDef(local)) { callback(local); return; }
  const fallback = local ? tidyCutDef(local) : null;
  const done = text => callback(text || fallback || null);

  lookupFetch('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(word))
    .then(r => (r.ok ? r.json() : null))
    .then(data => {
      if (!data || !data.length) { done(null); return; }

      // Filter out specialised/technical definitions but preserve API order.
      // The Free Dictionary API lists definitions most-common-first within
      // each part of speech, so we trust that ordering and just skip the
      // ones that are clearly domain-specific or jargon-heavy.
      const techTerms = /\b(computing|programming|software|algorithm|data structure|topology|linguistics|heraldry|archaic|obsolete|nautical|military|legal|pathology|saddlery|carpentry|falconry|anatomy|surgery)\b/i;
      const preferredPos = ['noun', 'verb', 'adjective', 'adverb'];

      // Two passes: first try preferred parts of speech, then fall back to any
      for (const posGroup of [preferredPos, null]) {
        for (const entry of data) {
          for (const meaning of (entry.meanings || [])) {
            const pos = (meaning.partOfSpeech || '').toLowerCase();
            if (posGroup && !posGroup.includes(pos)) continue;
            // Use only the FIRST definition of each meaning — most common usage
            const def = (meaning.definitions || [])[0];
            if (!def) continue;
            const text = (def.definition || '').trim();
            if (!text || text.length > 150 || text.startsWith('(')) continue;
            if (techTerms.test(text)) continue;
            done(text);
            return;
          }
        }
      }
      done(null);
    })
    .catch(() => done(null));
}

// iPad Safari only lets speech start as a direct response to a tap. A
// definition is often spoken after a network lookup, by which time the tap
// no longer counts and Safari silently blocks it. Speaking one silent
// utterance during the tap "unlocks" speech for the rest of the visit.
let speechUnlocked = false;
function unlockSpeech() {
  if (speechUnlocked || !window.speechSynthesis) return;
  speechUnlocked = true;
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
  } catch (e) { /* speech not available */ }
}

function speakDefinition(word, def, btn) {
  // Called straight from the ? tap handler: unlock speech before any waiting.
  unlockSpeech();
  // def here is from Datamuse (legacy) — ignore it and always use Free Dictionary
  // for consistency and quality
  const orig = btn.textContent;
  btn.textContent = '…';
  fetchFreeDictDef(word, text => {
    btn.textContent = orig;
    if (text) {
      speak(word + '. ' + text, btn);
    } else {
      speak(word, btn); // no definition found — just say the word
    }
  });
}


function showSpellDD(wordInfo) {
  const { word } = wordInfo;
  // Note the word's position in the text now, so a correction can still find
  // it even if the underline <span> is replaced before the student taps.
  if (wordInfo.span && wordInfo.span.parentNode && wordInfo.textStart === undefined) {
    const r = document.createRange();
    r.setStart(editor, 0); r.setEnd(wordInfo.span, 0);
    wordInfo.textStart = r.toString().length;
    wordInfo.textEnd = wordInfo.textStart + wordInfo.span.textContent.length;
  }
  dropMode = 'spell'; // set immediately so fetchSugg won't override
  spellDDActive = true;
  activeIdx = -1;

  const inWordSet = WORD_SET.has(word.toLowerCase().replace(/[^a-z']/g, ''));

  // Helper to build a suggestion item
  function makeSuggItem(suggObj) {
    // suggObj is either a string (legacy) or {word, def}
    const sugg = typeof suggObj === 'string' ? suggObj : suggObj.word;
    const def  = typeof suggObj === 'string' ? null     : suggObj.def;

    const item = document.createElement('div');
    item.className = 'drop-item';

    // Left: speaker button
    const sb = document.createElement('span');
    sb.className = 'speak-dot'; sb.textContent = '🔊';
    sb.addEventListener('pointerup', e => { e.stopPropagation(); speak(sugg, sb); recordListen(sugg); });

    // Middle: word label (flex-grow so it fills space between buttons)
    const lbl = document.createElement('span');
    lbl.textContent = sugg;
    lbl.style.flex = '1';
    if (WORD_SET.has(sugg.toLowerCase())) lbl.style.fontWeight = '600';

    // Right: definition button
    const db = document.createElement('span');
    db.className = 'def-dot';
    db.setAttribute('aria-label', 'Hear definition of ' + sugg);
    db.textContent = '?';
    db.addEventListener('pointerup', e => { e.stopPropagation(); speakDefinition(sugg, def, db); recordDefinition(sugg); });

    item.appendChild(sb); item.appendChild(lbl); item.appendChild(db);

    // Use both mousedown (desktop) and touchend (mobile).
    // mousedown fires on desktop and prevents focus loss.
    // touchend fires on mobile where mousedown may not fire.
    // click fires as a fallback for both.
    function doReplace(e) {
      e.stopPropagation();
      spellDDActive = true;
      // Small delay to let any in-flight speech cancel settle
      // before manipulating the DOM (prevents rare focus glitch)
      setTimeout(() => replaceWord(wordInfo, sugg), 20);
    }
    item.addEventListener('pointerup', doReplace);
    // Also handle pointerdown to mark intent — so even if pointerup
    // is lost due to speech cancel, we have a fallback
    item._pendingReplace = false;
    item.addEventListener('pointerdown', e => {
      if (e.target === sb || sb.contains(e.target)) return;
      if (e.target === db || db.contains(e.target)) return;
      item._pendingReplace = true;
      setTimeout(() => { item._pendingReplace = false; }, 500);
    });
    item.addEventListener('pointercancel', e => {
      if (item._pendingReplace) {
        item._pendingReplace = false;
        spellDDActive = true;
        setTimeout(() => replaceWord(wordInfo, sugg), 20);
      }
    });
    return item;
  }

  function showLoading(msg) {
    dropdown.innerHTML = '';
    const d = document.createElement('div');
    d.className = 'drop-unknown';
    d.textContent = msg;
    dropdown.appendChild(d);
    applyModeToDD(); posDD(null); dropdown.style.display = 'block';
  }

  // Every word shown so far for this word, so "None of these" never repeats one.
  const shownSoFar = new Set();

  function showResults(suggestions, headerText, unknownText) {
    curSugg = suggestions || [];
    dropdown.innerHTML = '';
    const hdr = document.createElement('div');
    if (!suggestions || suggestions.length === 0) {
      hdr.className = 'drop-unknown';
      hdr.textContent = unknownText;
      dropdown.appendChild(hdr);
    } else {
      hdr.className = 'drop-header';
      hdr.textContent = headerText;
      dropdown.appendChild(hdr);
      suggestions.forEach(s => {
        shownSoFar.add((typeof s === 'string' ? s : s.word).toLowerCase());
        dropdown.appendChild(makeSuggItem(s));
      });
      dropdown.appendChild(makeNoneItem());
    }
    applyModeToDD(); posDD(null); dropdown.style.display = 'block';
  }

  // "None of these": another (up to) 7 ideas, leaving out every word shown so far.
  function makeNoneItem() {
    const more = document.createElement('div');
    more.className = 'drop-item drop-more';
    more.setAttribute('role', 'button');
    more.textContent = '\uD83D\uDD04 None of these';
    more.addEventListener('pointerup', e => {
      e.stopPropagation();
      debugLog('none of these: "' + word + '" (' + shownSoFar.size + ' shown so far)');
      showLoading('\u23f3 Finding more ideas for \u201c' + word + '\u201d\u2026');
      getSpellSuggestionsAsync(word, next => {
        if (dropMode !== 'spell') return; // closed while looking
        showResults(next, 'More ideas for \u201c' + word + '\u201d',
          '\u2753 No more ideas for \u201c' + word + '\u201d. Try sounding it out again, or ask your teacher!');
      }, new Set(shownSoFar));
    });
    return more;
  }

  if (inWordSet || (!wordInfo.span)) {
    // Correctly spelled word (or verified by Datamuse, or no span) —
    // show alternatives so student can swap a correctly spelled but wrong word
    showLoading('\u23f3 Finding alternatives for \u201c' + word + '\u201d\u2026');
    getSpellSuggestionsAsync(word, suggestions => {
      debugLog('suggestions for "'+word+'":'+(suggestions?suggestions.map(s=>s.word||s).join(','):'null'));
      showResults(
        suggestions,
        '\uD83D\uDD0A Alternatives for \u201c' + word + '\u201d',
        '\u2713 \u201c' + word + '\u201d \u2014 no alternatives found'
      );
    });
  } else {
    // Has a misspelled span — show corrections
    showLoading('\u23f3 Checking \u201c' + word + '\u201d\u2026');
    getSpellSuggestionsAsync(word, suggestions => {
      showResults(
        suggestions,
        'Did you mean\u2026',
        suggestions === null
          ? '\u2753 \u201c' + word + '\u201d \u2014 not sure. Ask your teacher!'
          : '\u2713 \u201c' + word + '\u201d looks correct!'
      );
    });
  }
}

function replaceWord(wordInfo, replacement) {
  debugLog('replaceWord: word="' + wordInfo.word + '" span=' + !!(wordInfo.span && wordInfo.span.parentNode) + ' textStart=' + wordInfo.textStart + ' replacement="' + replacement + '"');
  editor.focus();

  if (wordInfo.span && wordInfo.span.parentNode) {
    // Misspelled span path — calculate textContent offsets from the span
    // then fall through to the textContent replacement path
    const span = wordInfo.span;
    const beforeRange = document.createRange();
    beforeRange.setStart(editor, 0);
    beforeRange.setEnd(span, 0);
    wordInfo.textStart = beforeRange.toString().length;
    wordInfo.textEnd = wordInfo.textStart + span.textContent.length;
    wordInfo.word = span.textContent; // ensure word matches span text
  }

  if (wordInfo.textStart !== undefined) {
    // Strip spans and normalize so innerText is clean plain text
    editor.querySelectorAll('.misspelled').forEach(span => {
      span.replaceWith(document.createTextNode(span.textContent));
    });
    editor.normalize();

    // Use textContent — same method used when capturing the offsets,
    // so positions are consistent. innerText differs due to <br> handling.
    const fullText = editor.textContent;
    const ts = wordInfo.textStart;
    const te = wordInfo.textEnd;

    // Verify the offsets still point to the expected word
    const currentWord = fullText.slice(ts, te);
    debugLog('replace "' + wordInfo.word + '" ts=' + ts + ' te=' + te + ' found="' + currentWord + '" textLen=' + fullText.length);
    if (currentWord.toLowerCase() !== wordInfo.word.toLowerCase()) {
      // Text changed since click — find the word by searching near the click area
      const searchFrom = Math.max(0, ts - 20);
      const searchIn = fullText.slice(searchFrom, te + 20).toLowerCase();
      const idx = searchIn.indexOf(wordInfo.word.toLowerCase());
      if (idx < 0) { debugLog('replaceWord: word not found, closing menu'); hideDD('replace-failed'); return; }
      wordInfo.textStart = searchFrom + idx;
      wordInfo.textEnd = wordInfo.textStart + wordInfo.word.length;
    }

    // Use textContent (same as toString() used when capturing offsets),
    // not innerText which can differ due to <br> and block element handling.
    const fullTC = editor.textContent;
    const ts2 = wordInfo.textStart;
    const te2 = wordInfo.textEnd;
    const before = fullTC.slice(0, ts2);
    const after  = fullTC.slice(te2);
    // Never add or remove spaces — keep exactly what was there.
    // The only exception: if the word is at the end of the text with
    // nothing after it, add a trailing space so the cursor is in the right place.
    const needSpace = after.length === 0;
    const newText = before + replacement + (needSpace ? ' ' : '') + after;
    const caretPos = before.length + replacement.length;

    // Write back via textContent and restore caret
    editor.textContent = newText;
    editor.normalize();
    restoreCaretOffset(editor, caretPos);

  } else {
    debugLog('replaceWord: no position for word, closing menu');
    hideDD('replace-failed');
    return;
  }
  logWord(replacement, 'corrected', wordInfo.word || null);
  recordCorrection();
  recordActivity();
  hideDD('replaceWord'); speak(replacement);
  if (assistOn()) scheduleSpellPass();
}

// ── Dropdown display ──
function applyModeToDD() {
  const m = MODES[currentMode];
  if (!m) return;
  const isDark = m.dropBg === '#000000' || m.dropBg.startsWith('#0') || m.dropBg.startsWith('#07');
  dropdown.style.background = m.dropBg; dropdown.style.borderColor = isDark ? '#444' : '#d0d0d0';
  dropdown.style.color = m.dropColor;
  dropdown.querySelectorAll('.drop-item').forEach(el => { el.style.color = m.dropColor; });
  dropdown.querySelectorAll('.remain-part').forEach(el => { el.style.color = isDark ? 'rgba(255,255,255,0.5)' : '#999'; });
}

function showDD(words, prefix, mode) {
  curSugg = words; curPrefix = prefix; activeIdx = -1; dropMode = mode || 'suggest';
  const frag = document.createDocumentFragment();
  words.forEach(word => {
    const item = document.createElement('div');
    item.className = 'drop-item'; item.setAttribute('role', 'option');
    const sb = document.createElement('span');
    sb.className = 'speak-dot'; sb.setAttribute('aria-label', 'Hear ' + word); sb.textContent = '🔊';
    sb.addEventListener('pointerup', e => { e.stopPropagation(); speak(word, sb); recordListen(word); });
    const lbl = document.createElement('span');
    lbl.style.flex = '1';
    lbl.innerHTML = '<span class="typed-part">' + escHtml(word.slice(0, prefix.length)) + '</span>'
                  + '<span class="remain-part">' + escHtml(word.slice(prefix.length)) + '</span>';
    const db = document.createElement('span');
    db.className = 'def-dot'; db.textContent = '?';
    db.setAttribute('aria-label', 'Hear definition of ' + word);
    db.addEventListener('pointerup', e => { e.stopPropagation(); speakDefinition(word, null, db); recordDefinition(word); });
    item.appendChild(sb); item.appendChild(lbl); item.appendChild(db);
    // Use pointerup (fires uniformly for mouse, touch, and pen) rather than
    // mousedown — iOS Safari suppresses the synthetic mousedown/click that
    // would otherwise follow a touch tap here, because the dropdown container
    // already calls preventDefault() on pointerdown (above) to stop the
    // editor losing focus. pointerup is unaffected by that suppression, and
    // matches the pattern already used for the spell-check dropdown items.
    item.addEventListener('pointerup', e => {
      if (e.target === item || e.target === lbl || e.target.parentElement === lbl) {
        insertWord(word, 'suggestion');
      }
    });
    frag.appendChild(item);
  });
  dropdown.innerHTML = ''; dropdown.appendChild(frag);
  applyModeToDD();
  posDD(null);
  dropdown.style.display = 'block';
}

function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function posDD(clickEvent) {
  let top, left;
  if (clickEvent) {
    top = clickEvent.clientY + 8; left = clickEvent.clientX;
  } else {
    const cr = getCaretRect();
    if (!cr || (cr.width === 0 && cr.height === 0)) { hideDD('posDD-no-caret'); return; }
    top = cr.bottom + 4; left = cr.left;
  }
  dropdown.style.top = top + 'px'; dropdown.style.left = left + 'px';
  dropdown.style.display = 'block';
  requestAnimationFrame(() => {
    const dr = dropdown.getBoundingClientRect(); const vw = window.innerWidth;
    if (dr.right > vw - 8) dropdown.style.left = Math.max(8, left - (dr.right - vw) - 8) + 'px';
    if (dr.bottom > window.innerHeight - 8) dropdown.style.top = Math.max(8, top - dr.height - 12) + 'px';
  });
}

function placeCaretAtEnd() {
  editor.focus();
  const range = document.createRange();
  range.selectNodeContents(editor);
  range.collapse(false); // collapse to end
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

function hideDD(reason) {
  dropdown.style.display = 'none';
  activeIdx = -1;
  dropMode = 'suggest';
  spellDDActive = false;
  // When dismissing the dropdown, place cursor at end so student can keep typing
  if (reason === 'doc-mousedown' || reason === 'editor-click-dismiss' ||
      reason === 'escape' || reason === 'editor-click-space') {
    placeCaretAtEnd();
  }
  // Clear any word highlight left by getWordAtPoint
  const sel = window.getSelection();
  if (sel && !sel.isCollapsed && reason !== 'doc-mousedown' &&
      reason !== 'editor-click-dismiss' && reason !== 'escape' &&
      reason !== 'editor-click-space') sel.removeAllRanges();
  // Cancel speech only when user explicitly dismisses (clicks away or selects)
  // not for internal/programmatic closes during spell pass etc.
  const cancelReasons = ['doc-mousedown', 'insertWord', 'escape', 'editor-click-space', 'editor-click-dismiss'];
  if (cancelReasons.includes(reason)) speechSynthesis.cancel();
  // getWordAtPoint() strips every misspelled-word underline from the whole
  // editor whenever the click lands on a correctly-spelled word (it needs
  // plain, un-fragmented text nodes to detect word boundaries) — and
  // nothing else restores them. Without this, the red squiggly underlines
  // would just stay gone until some unrelated edit happened to trigger the
  // next spell pass. runSpellPass() already no-ops safely if there's
  // nothing to do (assist off, no text, mid-highlight, etc.), so it's safe
  // to schedule here unconditionally every time the dropdown closes.
  scheduleSpellPass();
}
function setActive(i) { dropdown.querySelectorAll('.drop-item').forEach((el,j) => el.classList.toggle('active', j===i)); activeIdx = i; }

function insertWord(word, how) {
  editor.focus();
  const sel = getSelection(); if (!sel.rangeCount) { hideDD('insert-failed'); return; }
  // A spell re-check may have redrawn the writing, leaving the caret between
  // elements rather than inside the text; put it back inside the text first.
  if (sel.getRangeAt(0).startContainer.nodeType !== Node.TEXT_NODE) {
    const r = sel.getRangeAt(0).cloneRange(); r.setStart(editor, 0);
    restoreCaretOffset(editor, r.toString().length);
  }
  const range = sel.getRangeAt(0);
  const before = getBeforeCaret();
  const m = before.match(/[\w'']+$/); if (!m) { hideDD('insert-failed'); return; }
  const node = range.startContainer, off = range.startOffset;
  if (node.nodeType !== Node.TEXT_NODE) { hideDD('insert-failed'); return; }
  {
    const start = Math.max(0, off - m[0].length);
    const nr = document.createRange(); nr.setStart(node, start); nr.setEnd(node, off); nr.deleteContents();
    const tn = document.createTextNode(word + ' '); nr.insertNode(tn);
    const cur = document.createRange(); cur.setStartAfter(tn); cur.collapse(true);
    sel.removeAllRanges(); sel.addRange(cur);
  }
  const prefix = curPrefix || '';
  logWord(word, how, prefix || null); wordTypedChars = 0; prevText = getBeforeCaret();
  if (how === 'suggestion') recordSuggestion();
  hideDD('insertWord'); speak(word); recordActivity();
  if (assistOn()) scheduleSpellPass();
}

// ── Greeting on first editor focus ──
editor.addEventListener('focus', () => {
  // Don't interfere if the spell dropdown is showing
  if (dropdown.style.display === 'block') return;
  if (greeted) return;
  const name = document.getElementById('sname').value.trim();
  if (name) {
    greeted = true;
    speak('Hello, ' + name + '!');
  }
});

// ── Click handler ──
editor.addEventListener('click', e => {
  if (!assistOn()) return;
  // If dropdown is open, close it — browser already placed cursor, so just hide
  if (dropdown.style.display === 'block') {
    spellDDActive = false;
    hideDD('editor-click-dismiss');
    return;
  }

  clearTimeout(fetchTimer);

  // Misspelled span — show corrections
  const target = e.target;
  if (target.classList && target.classList.contains('misspelled')) {
    spellDDActive = true;
    showSpellDD({ word: target.textContent, span: target });
    return;
  }

  // Check if click landed on a word character — peek without touching the DOM
  const cr = document.caretRangeFromPoint
    ? document.caretRangeFromPoint(e.clientX, e.clientY)
    : null;
  const charAt   = cr && cr.startContainer.nodeType === Node.TEXT_NODE
                   ? cr.startContainer.textContent[cr.startOffset] : '';
  const charBefore = cr && cr.startContainer.nodeType === Node.TEXT_NODE
                   ? cr.startContainer.textContent[cr.startOffset - 1] : '';
  const onWord = /[a-zA-Z'\u2019]/.test(charAt) || /[a-zA-Z'\u2019]/.test(charBefore);

  if (onWord) {
    // Show word alternatives — getWordAtPoint will set its own selection.
    // Single-character words (e.g. "r", "u") are a valid case too — they
    // can have their own correction/alternatives (like the letter
    // homophones "are", "you"), so don't require length >= 2 here. This
    // matters because a single misspelled letter renders as a very narrow
    // <span class="misspelled"> — an imprecise click can easily miss that
    // span's tiny hit area and land on the editor itself instead, which
    // routes through here rather than the direct-span-click branch above.
    spellDDActive = true;
    const info = getWordAtPoint(e.clientX, e.clientY);
    if (info && info.word.length >= 1) {
      showSpellDD(info);
      return;
    }
    spellDDActive = false;
  }

  // Clicked on whitespace, punctuation, or end of text —
  // browser already placed the cursor correctly, just show typing suggestions
  spellDDActive = false;
  const w = lastWord(getBeforeCaret());
  if (w) fetchSugg(w);
  else hideDD('editor-click-space');
});


// Track paste events so pasted words are logged differently
let pasteActive = false;
let sessionPaused = false;
let pauseStart = null;
let totalPausedMs = 0;
editor.addEventListener('paste', e => {
  // Read clipboard data synchronously — it's unavailable after event returns
  const pasted = (e.clipboardData || window.clipboardData).getData('text');
  if (!pasted.trim()) return;
  pasteActive = true;
  const pastedWords = pasted.trim().split(/\s+/).filter(w => w.length > 0);
  pastedWords.forEach(w => {
    const clean = w.replace(/[^a-zA-Z'\u2019-]/g, '');
    if (clean.length > 0) logWord(clean, 'pasted');
  });
  // Use setTimeout only for post-paste cleanup (DOM has updated by then)
  setTimeout(() => {
    pasteActive = false;
    if (assistOn()) scheduleSpellPass();
  }, 0);
});

editor.addEventListener('input', () => {
  if (pasteActive) return; // paste handler deals with it
  // Typing means the student has moved on from an open corrections menu.
  // Close it, so spell checking (paused while it's open) carries on.
  if (dropMode === 'spell' && dropdown.style.display === 'block') hideDD('typing');
  resumeIfPaused(); // typing auto-resumes a paused session
  recordActivity();
  const text = getBeforeCaret();
  if (prevText && (text.endsWith(' ') || text.endsWith('\n'))) {
    const w = lastWord(prevText);
    if (w) { const last = sess.log[sess.log.length-1]; if (!last || last.word !== w) { logWord(w, 'typed'); wordTypedChars = 0; } }
  } else { wordTypedChars = lastWord(text).length; }
  prevText = text;
  fetchSugg(lastWord(text));
  if (assistOn()) scheduleSpellPass();
});

editor.addEventListener('keydown', e => {
  const items = dropdown.querySelectorAll('.drop-item');
  const vis = dropdown.style.display === 'block';
  if (vis && items.length) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(Math.min(activeIdx+1, items.length-1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(Math.max(activeIdx-1, 0)); }
    else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault();
      if (dropMode === 'spell') { /* handled by mousedown */ }
      else insertWord(curSugg[activeIdx], 'suggestion');
    }
    else if (e.key === 'Tab') { e.preventDefault(); if (curSugg.length && dropMode === 'suggest') insertWord(curSugg[0], 'suggestion'); }
    else if (e.key === 'Escape') hideDD('escape');
  } else if (e.key === 'Tab') e.preventDefault();
});

document.addEventListener('mousedown', e => {
  const inDD = dropdown.contains(e.target);
  const inDebug = document.getElementById('debug-wrap') && document.getElementById('debug-wrap').contains(e.target);
  if (!inDD && !inDebug && e.target !== editor) hideDD('doc-mousedown');
});
window.addEventListener('scroll', () => { if (dropdown.style.display === 'block') posDD(null); }, true);
window.addEventListener('resize', () => hideDD('resize'));

// ── Controls ──
function togglePause() {
  sessionPaused = !sessionPaused;
  const btn = document.getElementById('pause-btn');
  if (sessionPaused) {
    pauseStart = Date.now();
    btn.innerHTML = '&#9654; Resume';
    btn.classList.add('btn-paused');
    // Pause the writing timer
    if (sess.activeStart) {
      sess.writingSecs += (Date.now() - sess.activeStart) / 1000;
      sess.activeStart = null;
    }
    clearTimeout(sess.idleTimer);
  } else {
    if (pauseStart) totalPausedMs += Date.now() - pauseStart;
    pauseStart = null;
    btn.innerHTML = '&#9646;&#9646; Pause';
    btn.classList.remove('btn-paused');
  }
  refreshStats();
}

function resumeIfPaused() {
  if (!sessionPaused) return;
  sessionPaused = false;
  if (pauseStart) totalPausedMs += Date.now() - pauseStart;
  pauseStart = null;
  const btn = document.getElementById('pause-btn');
  if (btn) { btn.innerHTML = '&#9646;&#9646; Pause'; btn.classList.remove('btn-paused'); }
}

function speakAll() {
  const t = editor.textContent.trim();
  if (!t) return;

  speechSynthesis.cancel();
  clearWordHighlight();

  const u = new SpeechSynthesisUtterance(t);
  if (currentVoice) u.voice = currentVoice;
  u.rate = 0.88; u.pitch = 1.0;

  // Build word position list. This drives the timer-based fallback, and
  // also acts as the authoritative reference list for detecting words the
  // browser's own onboundary events silently skip (see below). Digits are
  // included — some engines (notably Chrome's network voices) never fire a
  // 'word' boundary event for a bare numeral, since it gets expanded to a
  // spoken word like "three" internally before being read out. Previously
  // this regex excluded digits, so numerals were invisible to both the
  // fallback timer and the skip-detection, which is why they never got
  // highlighted and the highlight appeared to stall/mistime around them.
  const wordPositions = [];
  const wordRe = /[a-zA-Z0-9'\u2019]+/g;
  let m;
  while ((m = wordRe.exec(t)) !== null) {
    wordPositions.push({ start: m.index, len: m[0].length, word: m[0] });
  }

  let boundaryFired = false;
  let timerHandle = null;
  let wordIdx = 0;
  // Index into wordPositions of the last word actually confirmed by a real
  // boundary event, so we can spot gaps (skipped words) in later events.
  let lastRealIdx = -1;

  // Estimate ms per character at rate 0.88 (~130 wpm average, ~5 chars/word)
  // ~130 words/min = ~2.17 words/sec → ~460ms/word → ~92ms/char
  // Google TTS speaks faster than local voices — use a lower ms/char
  // Google online voices average ~180-200wpm; local ~130wpm
  const isOnlineVoice = currentVoice && !currentVoice.localService;
  const msPerChar = (isOnlineVoice ? 55 : 85) / u.rate;

  function startTimerFallback() {
    if (boundaryFired) return; // onboundary worked — don't need timer
    wordIdx = 0;
    function stepWord() {
      if (wordIdx >= wordPositions.length) return;
      const wp = wordPositions[wordIdx++];
      highlightWordAtOffset(wp.start, wp.len);
      const nextStart = wordIdx < wordPositions.length ? wordPositions[wordIdx].start : t.length;
      const charsUntilNext = nextStart - wp.start;
      timerHandle = setTimeout(stepWord, charsUntilNext * msPerChar);
    }
    stepWord();
  }

  // Find the index in our own word list whose range starts at/after a
  // given character offset — used to line the browser's boundary events up
  // with our list so we can spot ones it skipped entirely.
  function wordIndexAt(charIdx) {
    for (let i = 0; i < wordPositions.length; i++) {
      if (wordPositions[i].start >= charIdx) return i;
    }
    return wordPositions.length - 1;
  }

  u.onboundary = (e) => {
    if (e.name !== 'word') return;
    boundaryFired = true;
    clearTimeout(timerHandle);
    const charIdx = e.charIndex;
    const idx = wordIndexAt(charIdx);
    const wordLen = e.charLength || guessWordLength(t, charIdx);

    function showCurrent() {
      debugLog('boundary: charIdx=' + charIdx + ' len=' + wordLen + ' word="' + t.slice(charIdx, charIdx+wordLen) + '"');
      highlightWordAtOffset(charIdx, wordLen);
      lastRealIdx = idx;
    }

    const skipped = [];
    for (let s = lastRealIdx + 1; s < idx; s++) if (wordPositions[s]) skipped.push(wordPositions[s]);

    if (!skipped.length) {
      showCurrent();
    } else {
      // The engine jumped ahead of our list — one or more words (typically
      // numerals) never got their own boundary event. Reveal them briefly,
      // in order, before landing on the word the browser says it's on now,
      // so nothing silently disappears and the sequence stays intact.
      debugLog('boundary: skipped ' + skipped.length + ' word(s) — ' + skipped.map(w => w.word).join(', '));
      let i = 0;
      const stepSkip = () => {
        if (i >= skipped.length) { showCurrent(); return; }
        const wp = skipped[i++];
        highlightWordAtOffset(wp.start, wp.len);
        timerHandle = setTimeout(stepSkip, Math.max(120, wp.len * msPerChar));
      };
      stepSkip();
    }
  };

  u.onstart = () => {
    // Give onboundary 300ms — if it fires, great. If not, use timer.
    // 300ms is safer than 150ms for online voices with network latency.
    timerHandle = setTimeout(startTimerFallback, 300);
  };

  u.onend = () => { clearTimeout(timerHandle); clearWordHighlight(); };
  u.onerror = () => { clearTimeout(timerHandle); clearWordHighlight(); };

  speechSynthesis.speak(u);
}

function guessWordLength(text, start) {
  // Fallback when charLength isn't provided (Safari)
  let end = start;
  while (end < text.length && /[\w'\u2019]/.test(text[end])) end++;
  return end - start;
}

function highlightWordAtOffset(charIdx, wordLen) {
  // Use CSS custom highlight or Selection to mark the word.
  // We avoid DOM insertion (surroundContents) because misspelled spans
  // cause it to throw. Instead we use the Selection API to select the
  // word — visually clear and works across span boundaries.
  clearWordHighlight();

  // Find start and end nodes/offsets by walking text nodes
  let pos = 0, startNode = null, startOff = 0, endNode = null, endOff = 0;
  const endIdx = charIdx + wordLen;
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const len = node.textContent.length;
    if (!startNode && pos + len > charIdx) {
      startNode = node;
      startOff = charIdx - pos;
    }
    if (!endNode && pos + len >= endIdx) {
      endNode = node;
      endOff = Math.min(endIdx - pos, len);
      break;
    }
    pos += len;
  }
  if (!startNode) return;
  if (!endNode) { endNode = startNode; endOff = Math.min(startOff + wordLen, startNode.textContent.length); }

  // Apply selection (visible highlight in browser)
  const range = document.createRange();
  range.setStart(startNode, startOff);
  range.setEnd(endNode, endOff);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
  window._readAloudHighlightActive = true;
}

function clearWordHighlight() {
  if (window._readAloudHighlightActive) {
    window.getSelection().removeAllRanges();
    window._readAloudHighlightActive = false;
  }
}

function clearAll() {
  if (!confirm('Start a new session? This will clear the writing and reset all stats.')) return;
  if (typeof dictating !== 'undefined' && dictating) abortDictation();
  editor.innerHTML = '';
  sendClassKey = ''; // the next student chooses their own class
  if (typeof renderTeacher === 'function') renderTeacher();
  sess.log = []; sess.spellCount = 0; sess.events = [];
  verifiedWords.clear(); rejectedWords.clear(); pendingWords.clear();
  sess.start = null; clearInterval(sess.timer); sess.timer = null;
  sess.writingSecs = 0; sess.activeStart = null; sess.lastActivity = null;
  clearTimeout(sess.idleTimer); sess.idleTimer = null;
  prevText = ''; wordTypedChars = 0;
  document.getElementById('log-body').innerHTML = '<tr><td colspan="4" style="color:#bbb;padding:10px">Words will appear here as you type…</td></tr>';
  greeted = false; greetingActive = false;
  document.getElementById('sname').value = ''; onNameInput(); refreshStats(); hideDD('clearAll');
  document.getElementById('sname').focus();
}

function calcInsightStats() {
  const txt = editor.innerText.trim();
  const allWords = txt ? txt.toLowerCase().split(/\s+/).filter(w => /[a-z]/.test(w)) : [];
  const uniqueWords = new Set(allWords);
  const ttr = allWords.length >= 5 ? (uniqueWords.size / allWords.length).toFixed(2) : null;
  const wSecs = getWritingSecs();
  const wpm = (wSecs > 0 && allWords.length > 0) ? Math.round(allWords.length / (wSecs / 60)) : null;
  const CONNECTIVES = new Set(['and','but','or','so','yet','for','nor','because','although','though',
    'even','while','whereas','unless','until','since','after','before','when','if','that','which',
    'however','therefore','furthermore','meanwhile','nevertheless','consequently','additionally',
    'moreover','otherwise','instead','finally','firstly','secondly','also','then','next','suddenly',
    'eventually','later','earlier','besides','despite','except']);
  const connCount = allWords.filter(w => CONNECTIVES.has(w)).length;
  return { ttr, wpm, connCount };
}

function buildReportText() {
  const name = document.getElementById('sname').value.trim() || 'Unknown';

  const txt = editor.innerText.trim();
  const wc = txt ? txt.split(/\s+/).filter(Boolean).length : 0;
  const sugg = sess.log.filter(e => e.how === 'suggestion').length;
  const spell = sess.log.filter(e => e.how === 'corrected').length;
  const typed = sess.log.filter(e => e.how === 'typed').length;
  const voice = sess.log.filter(e => e.how === 'dictated').length;
  const rateN = entryCounts().assistanceRate;
  const rate = rateN !== null ? rateN + '%' : '—';
  const date = new Date().toLocaleDateString('en-AU', {day:'2-digit',month:'short',year:'numeric'});
  let out = '=== WORD HELPER SESSION REPORT ===\n';
  out += 'Student: ' + name + '   |   Date: ' + date + '\n';
  out += '\n--- WRITING ---\n\n'; out += txt + '\n';
  out += '\n--- SESSION STATS ---\n\n';
  const wSecs = getWritingSecs();
  const tSecs = getTotalSecs();
  const wm = Math.floor(wSecs/60), ws = wSecs%60;
  const tm = Math.floor(tSecs/60), ts2 = tSecs%60;
  const pct2 = tSecs > 0 ? Math.round(wSecs/tSecs*100) : 0;
  out += 'Total time:         ' + tm + 'm ' + String(ts2).padStart(2,'0') + 's\n';
  out += 'Time writing:       ' + wm + 'm ' + String(ws).padStart(2,'0') + 's  (' + pct2 + '% of total)\n';
  out += 'Total words:        ' + wc + '\n';
  out += 'From suggestions:   ' + sugg + '\n';
  out += 'From spell corrections: ' + spell + '\n';
  out += 'From voice dictation: ' + voice + '\n';
  out += 'Typed manually:     ' + typed + '\n';
  out += 'Assistance rate:    ' + rate + '\n';
  const ins = calcInsightStats();
  out += 'Vocab variety (TTR):    ' + (ins.ttr !== null ? ins.ttr : '—') + '\n';
  out += 'Words per minute:       ' + (ins.wpm !== null ? ins.wpm : '—') + '\n';
  out += 'Connectives used:       ' + ins.connCount + '\n';
  const listenedR = [...new Set(sess.events.filter(e=>e.type==='listen' && e.word).map(e=>e.word))];
  const definedR  = [...new Set(sess.events.filter(e=>e.type==='definition' && e.word).map(e=>e.word))];
  if (listenedR.length) out += 'Words listened to:     ' + listenedR.join(', ') + '\n';
  if (definedR.length)  out += 'Definitions heard:     ' + definedR.join(', ') + '\n';
  out += '\n--- WORD LOG ---\n\n';
  out += '#    Typed               Final word          How entered      Time (s)\n';
  out += '---  ------------------  ------------------  ---------------  ---------\n';
  sess.log.forEach((e, i) => {
    const typed = (e.from && e.from !== e.word) ? e.from : (e.how === 'typed' ? e.word : '—');
    out += String(i+1).padEnd(4) + ' ' + typed.padEnd(20) + ' ' + e.word.padEnd(20) + ' ' + e.how.padEnd(16) + ' ' + e.t + 's\n';
  });
  return out;
}

function doCopy(text, msg) {
  navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => {
    const ta = document.createElement('textarea'); ta.value = text;
    ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta);
    ta.focus(); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
    showToast(msg);
  });
}
function copyText() { const t = editor.innerText.trim(); if (!t) { showToast('Nothing to copy yet!'); return; } doCopy(t, '\u2705 Writing copied — paste with Ctrl+V / Cmd+V'); }

function copyTextAndReport() {
  const t = editor.innerText.trim();
  if (!t) { showToast('Nothing to copy yet!'); return; }
  const reportText = buildReportText();
  const plainMsg = '\u2705 Text + report copied — paste with Ctrl+V / Cmd+V';

  const canvas = document.getElementById('session-canvas');
  const canCopyRich = canvas && window.ClipboardItem && navigator.clipboard && navigator.clipboard.write;
  if (!canCopyRich) { doCopy(reportText, plainMsg); return; }

  drawGraph(); // ensure the canvas reflects the latest session data before we grab it

  let dataUrl = null;
  try { dataUrl = canvas.toDataURL('image/png'); } catch (err) { debugLog('copy+report: canvas.toDataURL failed — ' + err); }

  // Rich (HTML) representation embeds the graph inline with the text, so
  // pasting into Docs/Word/Gmail/etc. shows both together in one paste.
  // We also offer a plain image/png representation for targets that only
  // accept a raw image, and plain text for anything text-only — the paste
  // target picks whichever representation it understands.
  const html = '<pre style="font-family:monospace;white-space:pre-wrap">' + escHtml(reportText) + '</pre>'
    + (dataUrl ? '<img src="' + dataUrl + '" alt="Session timeline graph" style="max-width:100%">' : '');

  const items = {
    'text/plain': new Blob([reportText], { type: 'text/plain' }),
    'text/html': new Blob([html], { type: 'text/html' }),
  };
  if (dataUrl) {
    // ClipboardItem accepts a Promise for a representation — lets us hand
    // off the async toBlob() while still constructing/writing the
    // ClipboardItem synchronously within the click handler, which some
    // browsers (Safari in particular) require for clipboard writes.
    items['image/png'] = new Promise(resolve => canvas.toBlob(blob => resolve(blob), 'image/png'));
  }

  navigator.clipboard.write([new ClipboardItem(items)])
    .then(() => showToast(dataUrl ? '\u2705 Text + report + graph copied — paste with Ctrl+V / Cmd+V' : plainMsg))
    .catch((err) => { debugLog('copy+report: clipboard.write failed — ' + err + ' — falling back to text only'); doCopy(reportText, plainMsg); });
}

function showToast(msg) {
  const t = document.getElementById('toast'); t.textContent = msg; t.style.display = 'block';
  clearTimeout(t._timer); t._timer = setTimeout(() => { t.style.display = 'none'; }, 3500);
}

// ── Session timeline graph ──
// Colour palette
const GCOL = {
  writing:    '#2ECC71',  // green  — active writing
  idle:       '#ECF0F1',  // light grey — idle
  listen:     '#F39C12',  // amber  — listening to a word spoken
  suggestion: '#3498DB',  // blue   — suggestion selected
  correction: '#E74C3C',  // red    — spell correction selected
  bg:         '#FFFFFF',
  text:       '#2C3E50',
  subtext:    '#7F8C8D',
  border:     '#BDC3C7',
};

function drawGraph() {
  const canvas = document.getElementById('session-canvas');
  if (!canvas) return;

  // Determine canvas pixel dimensions
  const W = canvas.offsetWidth || 640;
  const SCALE = window.devicePixelRatio || 1;
  const HEADER_H = 90;   // student name + date + legend
  const BAR_H    = 40;   // main timeline bar height
  const STATS_H  = 54;   // key stats row below bar
  const PAD      = 18;
  const H        = HEADER_H + BAR_H + STATS_H + PAD * 2;

  canvas.width  = W * SCALE;
  canvas.height = H * SCALE;
  canvas.style.height = H + 'px';

  const ctx = canvas.getContext('2d');
  ctx.scale(SCALE, SCALE);

  // Background
  ctx.fillStyle = GCOL.bg;
  ctx.fillRect(0, 0, W, H);

  const tTotal = getTotalSecs();
  const name = document.getElementById('sname').value.trim() || 'Student';
  const date = new Date().toLocaleDateString('en-AU', {day:'2-digit',month:'short',year:'numeric'});

  // ── Header ──
  ctx.fillStyle = GCOL.text;
  ctx.font = `bold ${14 * SCALE / SCALE}px Arial`;
  ctx.fillText('Word Helper — Session Report', PAD, PAD + 14);
  ctx.fillStyle = GCOL.subtext;
  ctx.font = `${12 * SCALE / SCALE}px Arial`;
  ctx.fillText(name + '   |   ' + date, PAD, PAD + 32);

  // Legend
  const legendItems = [
    { col: GCOL.writing,    label: 'Writing' },
    { col: GCOL.idle,       label: 'Idle',      border: GCOL.border },
    { col: GCOL.listen,     label: 'Listening' },
    { col: GCOL.suggestion, label: 'Suggestion' },
    { col: GCOL.correction, label: 'Correction' },
  ];
  let lx = PAD;
  const ly = PAD + 52;
  legendItems.forEach(item => {
    ctx.fillStyle = item.col;
    ctx.fillRect(lx, ly - 9, 12, 12);
    if (item.border) { ctx.strokeStyle = item.border; ctx.lineWidth = 1; ctx.strokeRect(lx, ly - 9, 12, 12); }
    ctx.fillStyle = GCOL.subtext;
    ctx.font = '11px Arial';
    ctx.fillText(item.label, lx + 16, ly);
    lx += ctx.measureText(item.label).width + 36;
  });

  // ── Timeline bar ──
  const barX = PAD;
  const barY = HEADER_H;
  const barW = W - PAD * 2;

  // Background (idle)
  ctx.fillStyle = GCOL.idle;
  ctx.strokeStyle = GCOL.border;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, BAR_H, 6);
  ctx.fill();
  ctx.stroke();

  if (tTotal > 0) {
    // Draw writing periods from events
    let currentWriteStart = null;
    const events = [...sess.events];
    // If currently writing, add a synthetic write_end at now
    if (sess.activeStart) events.push({ type: 'write_end', t: tSec() });

    events.forEach(ev => {
      const x = barX + (ev.t / tTotal) * barW;
      if (ev.type === 'write_start') {
        currentWriteStart = x;
      } else if (ev.type === 'write_end' && currentWriteStart !== null) {
        const segW = Math.max(2, x - currentWriteStart);
        ctx.fillStyle = GCOL.writing;
        ctx.beginPath();
        ctx.roundRect(currentWriteStart, barY, segW, BAR_H, 3);
        ctx.fill();
        currentWriteStart = null;
      }
    });

    // Draw event markers on top of bar
    events.forEach(ev => {
      if (ev.type === 'listen' || ev.type === 'suggestion' || ev.type === 'correction') {
        const x = barX + (ev.t / tTotal) * barW;
        const col = ev.type === 'listen' ? GCOL.listen
                  : ev.type === 'suggestion' ? GCOL.suggestion
                  : GCOL.correction;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(x, barY + BAR_H / 2, 5, 0, Math.PI * 2);
        ctx.fill();
        // White ring
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    });

    // Time labels on bar
    ctx.fillStyle = GCOL.subtext;
    ctx.font = '10px Arial';
    ctx.textAlign = 'left';
    ctx.fillText('0:00', barX, barY + BAR_H + 12);
    const endLabel = Math.floor(tTotal/60) + ':' + String(tTotal%60).padStart(2,'0');
    ctx.textAlign = 'right';
    ctx.fillText(endLabel, barX + barW, barY + BAR_H + 12);
    ctx.textAlign = 'left';
  }

  // ── Key stats row ──
  const rawText = editor.innerText.trim();
  const allWords = rawText ? rawText.toLowerCase().split(/\s+/).filter(w => /[a-z]/.test(w)) : [];
  const uniqueW = new Set(allWords);
  const ttr = allWords.length >= 5 ? (uniqueW.size / allWords.length).toFixed(2) : '—';
  const wSecs = getWritingSecs();
  const wpm = (wSecs > 0 && allWords.length > 0) ? Math.round(allWords.length / (wSecs / 60)) : '—';
  const wPct = tTotal > 0 ? Math.round(getWritingSecs() / tTotal * 100) + '%' : '—';

  const statsY = HEADER_H + BAR_H + PAD + 16;
  const colW = barW / 3;
  const statItems = [
    { label: 'Vocab variety (TTR)', val: String(ttr) },
    { label: 'Words per minute',    val: String(wpm) },
    { label: 'Writing %',           val: wPct },
  ];
  statItems.forEach((item, i) => {
    const sx = PAD + i * colW + colW / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = GCOL.text;
    ctx.font = 'bold 16px Arial';
    ctx.fillText(item.val, sx, statsY);
    ctx.fillStyle = GCOL.subtext;
    ctx.font = '10px Arial';
    ctx.fillText(item.label, sx, statsY + 16);
  });
  ctx.textAlign = 'left';

  // Border around whole canvas
  ctx.strokeStyle = GCOL.border;
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, W - 1, H - 1);
}

function downloadGraph() {
  const canvas = document.getElementById('session-canvas');
  if (!canvas) return;
  drawGraph(); // ensure fresh render at full res
  const name = document.getElementById('sname').value.trim() || 'student';
  const date = new Date().toLocaleDateString('en-AU', {day:'2-digit',month:'short',year:'numeric'}).replace(/\s/g,'-');
  canvas.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name.replace(/\s+/g,'-') + '-session-graph-' + date + '.png';
    a.click();
    URL.revokeObjectURL(url);
  }, 'image/png');
}

// One CSV cell. Text starting with = + - @ (or a tab / return) gets a leading
// apostrophe so Excel or Google Sheets shows it as text instead of running it
// as a formula (a student could type =HYPERLINK(…)). Commas, quotes and line
// breaks are quoted so they can't shift the columns.
const csvCell = v => {
  if (v == null) return '';
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};
const csvRow = cells => cells.map(csvCell).join(',') + '\n';

function downloadCSV() {
  const name = document.getElementById('sname').value.trim() || 'Unknown';

  const txt = editor.innerText.trim();
  const wc = txt ? txt.split(/\s+/).filter(Boolean).length : 0;
  const c = entryCounts();
  const date = new Date().toLocaleDateString('en-AU', {day:'2-digit',month:'short',year:'numeric'});
  const wSecsC = getWritingSecs();
  const tSecsC = getTotalSecs();
  const pctC = tSecsC > 0 ? Math.round(wSecsC/tSecsC*100) : 0;
  const mmss = secs => Math.floor(secs/60) + 'm ' + String(Math.round(secs%60)).padStart(2,'0') + 's';
  const insC = calcInsightStats();
  const listenedWords = [...new Set(sess.events.filter(e=>e.type==='listen' && e.word).map(e=>e.word))];
  const definedWords  = [...new Set(sess.events.filter(e=>e.type==='definition' && e.word).map(e=>e.word))];

  let csv = csvRow(['WORD HELPER — SESSION REPORT']) + '\n';
  csv += csvRow(['Student', name]);
  csv += csvRow(['Date', date]);
  csv += '\n' + csvRow(['FINAL WRITING']);
  csv += csvRow([txt]);
  csv += '\n' + csvRow(['SESSION STATS']);
  csv += csvRow(['Total session time', mmss(tSecsC)]);
  csv += csvRow(['Time writing', mmss(wSecsC)]);
  csv += csvRow(['Writing percentage', pctC + '%']);
  csv += csvRow(['Total words written', wc]);
  csv += csvRow(['Words from suggestions', c.suggestion]);
  csv += csvRow(['From spell corrections', c.corrected]);
  csv += csvRow(['From voice dictation', c.dictated]);
  csv += csvRow(['Words typed manually', c.typed]);
  csv += csvRow(['Assistance rate', c.assistanceRate !== null ? c.assistanceRate + '%' : '']);
  csv += csvRow(['Vocab variety (TTR)', insC.ttr !== null ? insC.ttr : '']);
  csv += csvRow(['Words per minute', insC.wpm !== null ? insC.wpm : '']);
  csv += csvRow(['Connectives used', insC.connCount]);
  csv += csvRow(['Words listened to', listenedWords.join(' ')]);
  csv += csvRow(['Definitions heard', definedWords.join(' ')]);
  csv += '\n' + csvRow(['WORD-BY-WORD LOG']);
  csv += csvRow(['#', 'Typed', 'Final word', 'How entered', 'Time into session (sec)']);
  sess.log.forEach((e,i) => {
    const typed = (e.from && e.from !== e.word) ? e.from : (e.how === 'typed' ? e.word : '');
    csv += csvRow([i+1, typed, e.word, e.how, e.t]);
  });
  // Byte-order mark so Excel opens the dashes and accents correctly.
  const blob = new Blob(['\uFEFF' + csv], {type:'text/csv;charset=utf-8'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url;
  a.download = (name.replace(/[^\w\-]+/g,'-').replace(/^-+|-+$/g,'')||'student') + '-word-helper-' + date.replace(/\s/g,'-') + '.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ── Speech-to-text (dictation) ──
// Uses the browser's built-in Web Speech API (SpeechRecognition). Chrome/Edge
// and Safari support it (Chrome/Edge still require the webkit-prefixed
// constructor); Firefox does not ship it, so the button hides itself when
// unsupported. Requires a secure context (https:, or file:/localhost) and
// mic permission, which the browser prompts for on first use.
//
// UX: press-and-hold. While held, recognized speech accumulates in a fixed-size
// scrolling caption box next to the button — it is NOT written into the editor
// yet, so nothing in the document resizes or shifts while the student is still
// talking. On release, the whole accumulated sentence is inserted at once.
const SpeechRecognitionCtor = window.SpeechRecognition || window.webkitSpeechRecognition;
const micBtn = document.getElementById('mic-btn');
const dictationStatusText = document.getElementById('dictation-status-text');
let recognition = null;
let dictating = false;
let dictationFinal = '';   // accumulated finalized transcript for the current hold
let dictationInterim = ''; // latest not-yet-final chunk (still being recognized)

function speechToTextSupported() { return !!SpeechRecognitionCtor; }

function initRecognition() {
  if (!SpeechRecognitionCtor || recognition) return recognition;
  recognition = new SpeechRecognitionCtor();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-AU';

  recognition.onresult = (e) => {
    let interimChunk = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) dictationFinal += (dictationFinal ? ' ' : '') + r[0].transcript.trim();
      else interimChunk += r[0].transcript;
    }
    dictationInterim = interimChunk.trim();
    updateDictationPreview();
    recordActivity(); // keep the writing-time timer alive while talking
  };

  recognition.onerror = (e) => {
    debugLog('speech recognition error: ' + e.error);
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      showToast('Microphone access was blocked — allow it in your browser to use dictation.');
      dictating = false;
      if (micBtn) { micBtn.classList.remove('listening'); micBtn.setAttribute('aria-pressed', 'false'); }
    } else if (e.error === 'no-speech' || e.error === 'aborted') {
      // benign — no-speech happens on silence, aborted happens on our own stop()
    } else {
      showToast('Dictation error: ' + e.error);
    }
  };

  recognition.onend = () => {
    if (dictating) {
      // Browser auto-stopped (e.g. long silence) but the button is still
      // held — keep the session going transparently, buffer stays intact.
      try { recognition.start(); } catch (err) { /* already starting */ }
    } else {
      commitDictation();
    }
  };

  return recognition;
}

function updateDictationPreview() {
  if (!dictationStatusText) return;
  const full = (dictationFinal + ' ' + dictationInterim).trim();
  dictationStatusText.textContent = full;
  // Auto-scroll so the most recently spoken words stay in view without the
  // box itself ever growing.
  dictationStatusText.scrollLeft = dictationStatusText.scrollWidth;
}

function startDictation() {
  if (!speechToTextSupported() || dictating || !micBtn) return;
  if (editor.contentEditable !== 'true') { showToast('Please type your name before dictating.'); return; }
  resumeIfPaused();
  const rec = initRecognition();
  if (!rec) return;
  dictating = true;
  dictationFinal = '';
  dictationInterim = '';
  updateDictationPreview();
  micBtn.classList.add('listening');
  micBtn.setAttribute('aria-pressed', 'true');
  debugLog('dictation: start');
  try { rec.start(); } catch (err) { /* already started */ }
  recordActivity();
}

function stopDictation() {
  if (!dictating) return;
  dictating = false;
  debugLog('dictation: stop');
  if (micBtn) { micBtn.classList.remove('listening'); micBtn.setAttribute('aria-pressed', 'false'); }
  // The actual commit happens in onend (fires once the engine flushes the
  // tail of what it just heard). Fall back to an immediate commit if the
  // engine was never actually running.
  if (recognition) { try { recognition.stop(); } catch (err) { commitDictation(); } }
  else commitDictation();
}

function abortDictation() {
  // Used when the session itself is being reset (e.g. "New session") —
  // discard whatever was mid-recognition rather than committing it into
  // the editor we're about to clear.
  dictating = false;
  dictationFinal = '';
  dictationInterim = '';
  updateDictationPreview();
  if (micBtn) { micBtn.classList.remove('listening'); micBtn.setAttribute('aria-pressed', 'false'); }
  if (recognition) { try { recognition.abort(); } catch (err) {} }
}

function commitDictation() {
  const text = (dictationFinal + ' ' + dictationInterim).trim();
  dictationFinal = '';
  dictationInterim = '';
  updateDictationPreview();
  if (text) insertDictatedText(text);
}

function insertDictatedText(rawText) {
  const text = rawText.trim();
  if (!text) return;
  editor.focus();
  const sel = window.getSelection();
  if (!sel.rangeCount) placeCaretAtEnd();
  const sel2 = window.getSelection();
  const range = sel2.getRangeAt(0);

  const before = getBeforeCaret();
  const needsLeadingSpace = before.length > 0 && !/\s$/.test(before);
  const insertText = (needsLeadingSpace ? ' ' : '') + text + ' ';

  range.deleteContents();
  const tn = document.createTextNode(insertText);
  range.insertNode(tn);
  const cur = document.createRange();
  cur.setStartAfter(tn); cur.collapse(true);
  sel2.removeAllRanges(); sel2.addRange(cur);

  // Log each recognized word for stats, same as a typed/pasted phrase
  const words = text.split(/\s+/).filter(Boolean);
  words.forEach(w => {
    const clean = w.replace(/[^a-zA-Z'’-]/g, '');
    if (clean.length > 0) logWord(clean, 'dictated');
  });
  prevText = getBeforeCaret();
  wordTypedChars = 0;
  recordActivity();
  if (assistOn()) scheduleSpellPass();
}

if (micBtn) {
  if (!speechToTextSupported()) {
    micBtn.classList.add('unsupported');
    micBtn.title = 'Speech-to-text isn’t supported in this browser';
  } else {
    // The release is listened for on the whole page (the finger may slide off
    // the button), so only act on it while the mic button is actually held.
    // Cancelling every touchend on the page used to swallow ordinary taps on
    // phones and iPads: fields wouldn't focus and buttons wouldn't respond.
    let micHeld = false;
    const start = (e) => { e.preventDefault(); micHeld = true; startDictation(); };
    const stop = (e) => {
      if (!micHeld) return;
      micHeld = false;
      if (e && e.cancelable) e.preventDefault();
      stopDictation();
    };
    micBtn.addEventListener('mousedown', start);
    micBtn.addEventListener('touchstart', start, { passive: false });
    document.addEventListener('mouseup', stop);
    document.addEventListener('touchend', stop);
    document.addEventListener('touchcancel', stop);
    micBtn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); startDictation(); }
    });
    micBtn.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stopDictation(); }
    });
    micBtn.addEventListener('blur', () => { if (dictating) stopDictation(); });
  }
}
// ════════════════════════════════════════════════════════════════════════
// ── SEND TO TEACHER (shared with PagePal) ──
// Sends the writing and session stats to the teacher's Classroom Inbox: a
// Google Apps Script web app in the teacher's own Google Drive
// (https://github.com/evandevon/classroom_inbox, apps-script/Classroom-Inbox.gs,
// version 5+). It files tool: 'word-helper' work in its own "Word Helper
// submissions" spreadsheet, in Drive › Classroom Inbox › Word Helper
// submissions, with any PDFs in › Class. Same class QR code as PagePal.
// Teachers set it up and make class QR codes at
// https://evandevon.github.io/classroom_inbox/.
//
// Keep in step with PagePal:
//   js/send.js   postJson, joinInbox, postToInbox, INBOX_ERRORS
//   js/links.js  b64urlDecode, isInboxUrl, decodeTeacher, parseLink (teacher part)
//   js/qr-scan.js  makeDetector, scanQr
//
// The connection is stored where PagePal keeps it, localStorage
// ['pagepal.settings']: memberships = the class codes this device joined
// with, each with its current list of classes (see the classes.js section
// below), and lastClass = the class used last. Both apps are on
// https://evandevon.github.io, so in the same browser (Safari tabs) they
// share it: connect in either app and both can send. Apps added to the Home
// Screen each have their own storage, so there it must be done in each.
//
// The secret is never in the QR code (only a short-lived join code is), and
// it is never shown or logged.
// ════════════════════════════════════════════════════════════════════════

const PAGEPAL_SETTINGS_KEY = 'pagepal.settings';
const JSQR_URL = '../PagePal/lib/jsQR.js'; // PagePal's bundled copy (same website, so the security policy's 'self' covers it)

// ── links.js ──
function b64urlDecode(str) {
  const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)));
}

function isInboxUrl(u) {
  return /^https:\/\/script\.google(usercontent)?\.com\/.+/.test(String(u || ''));
}

/** A class QR code's ?teacher= value → {name, url, join, expires} or {name, url, secret} (older codes), or null. */
function decodeTeacher(code) {
  try {
    const o = JSON.parse(b64urlDecode(String(code)));
    if (!o || !isInboxUrl(o.u)) return null;
    const name = String(o.n || 'my teacher').slice(0, 80);
    if (o.j) return { name, url: o.u, join: String(o.j), expires: Number(o.x) || 0 };
    if (o.k) return { name, url: o.u, secret: String(o.k) };
    return null;
  } catch (e) {
    return null;
  }
}

/** Text from a QR code or a paste → teacher code, or null. Reads ?teacher= whatever the path. */
function teacherFromLinkText(text) {
  let url;
  try { url = new URL(String(text || '').trim()); } catch (e) { return null; }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
  const code = url.searchParams.get('teacher');
  return code ? decodeTeacher(code) : null;
}

// ── Shared connection (PagePal's settings object) ──
function readPagePalSettings() {
  try {
    const o = JSON.parse(localStorage.getItem(PAGEPAL_SETTINGS_KEY));
    return o && typeof o === 'object' ? o : {};
  } catch (e) {
    return {};
  }
}

// ── classes.js (same logic as PagePal's and Classroom Inbox's js/classes.js) ──
// An iPad joins with class codes. Each one it joined with is a "membership":
// {url, secret, scope, label, classes: [{id, name}], checked, stale?}. scope
// says what the code covers ('all', 'group:<name>' or 'class:<id>'); classes
// is the list the inbox gave last time, asked for again before sending, so
// classes the teacher adds or removes in their sheet appear or go.
const FRESH_FOR = 60 * 1000;
const isScope = s => /^(all|group:.{0,60}|class:c[0-9a-f]{8})$/.test(String(s || ''));
const isClassItem = c => !!(c && /^c[0-9a-f]{8}$/.test(String(c.id)) && typeof c.name === 'string' && c.name);
const membershipKey = m => (m ? m.url + '\n' + m.scope : '');
const classKey = c => (c ? c.url + '\n' + c.id : '');

function tidyMembership(m) {
  if (!m || !isInboxUrl(m.url) || typeof m.secret !== 'string' || !m.secret || !isScope(m.scope)) return null;
  const t = {
    url: m.url, secret: m.secret, scope: m.scope,
    label: String(m.label || 'My class').slice(0, 90),
    classes: (Array.isArray(m.classes) ? m.classes : []).filter(isClassItem).slice(0, 200)
      .map(c => ({ id: String(c.id), name: String(c.name).slice(0, 100) })),
    checked: Number(m.checked) || 0,
  };
  if (m.stale) t.stale = true;
  return t;
}

function membershipsIn(settings) {
  const list = Array.isArray(settings && settings.memberships) ? settings.memberships : [];
  const out = [];
  list.forEach(m => {
    const t = tidyMembership(m);
    if (t && !out.some(x => membershipKey(x) === membershipKey(t))) out.push(t);
  });
  return out;
}

function classesIn(settings) {
  const out = [];
  membershipsIn(settings).forEach(m => {
    if (m.stale) return;
    m.classes.forEach(c => {
      const cls = { url: m.url, secret: m.secret, id: c.id, name: c.name };
      if (!out.some(x => classKey(x) === classKey(cls))) out.push(cls);
    });
  });
  return out;
}

function addingMembership(settings, m) {
  const t = tidyMembership(Object.assign({}, m, { checked: Date.now(), stale: false }));
  const list = membershipsIn(settings).map(x => (x.url === t.url ? tidyMembership(Object.assign({}, x, { secret: t.secret, stale: false })) : x));
  const i = list.findIndex(x => membershipKey(x) === membershipKey(t));
  if (i >= 0) list[i] = t; else list.push(t);
  const only = t.classes.length === 1 ? classKey({ url: t.url, id: t.classes[0].id }) : settings && settings.lastClass;
  return { memberships: list, lastClass: only || '', classes: [], teacher: null };
}

function removingMembership(settings, key) {
  return { memberships: membershipsIn(settings).filter(m => membershipKey(m) !== key) };
}

function describeMembership(m) {
  if (m.stale) return m.label + ' · disconnected: scan a new class code';
  if (m.scope.indexOf('class:') === 0) return m.classes[0] ? m.classes[0].name : m.label + ' · removed by your teacher';
  const n = m.classes.length;
  return m.label + ' · ' + (n === 0 ? 'no classes yet' : n === 1 ? '1 class' : n + ' classes');
}

/** Every class this device can send to. */
function getClasses() {
  return classesIn(readPagePalSettings());
}

/** Save changes to the shared settings, keeping all of PagePal's other settings. */
function saveClassChanges(changes) {
  const s = readPagePalSettings();
  Object.assign(s, changes);
  try {
    localStorage.setItem(PAGEPAL_SETTINGS_KEY, JSON.stringify(s));
    return true;
  } catch (e) {
    return false;
  }
}

/** Ask each inbox for its classes again (at most once a minute unless forced). */
let refreshingClasses = null;
function refreshClassLists(force) {
  if (refreshingClasses) return refreshingClasses;
  refreshingClasses = (async () => {
    try {
      const now = Date.now();
      const due = membershipsIn(readPagePalSettings()).filter(m => !m.stale && (force || now - m.checked > FRESH_FOR));
      if (!due.length) return;
      const replies = await Promise.all(due.map(m => postJson(m.url, { action: 'classes', secret: m.secret, scope: m.scope })));
      let changed = false;
      const list = membershipsIn(readPagePalSettings()).map(m => {
        const i = due.findIndex(d => membershipKey(d) === membershipKey(m));
        if (i < 0) return m;
        const r = replies[i];
        if (r && r.ok && Array.isArray(r.classes)) { changed = true; return tidyMembership(Object.assign({}, m, { classes: r.classes, label: r.label || m.label, checked: now, stale: false })); }
        if (r && r.error === 'wrong-code') { changed = true; return Object.assign({}, m, { stale: true }); }
        return m;
      });
      if (changed) { saveClassChanges({ memberships: list }); renderTeacher(); }
    } catch (e) {
      console.warn('Could not check the class list', e);
    } finally {
      refreshingClasses = null;
    }
  })();
  return refreshingClasses;
}

// This browser's random ID (same as PagePal's js/classes.js deviceId). The
// inbox counts sends per iPad per day with it, a fair-use limit. It says
// nothing about the student and the inbox keeps it only as today's count.
function deviceId() {
  const s = readPagePalSettings();
  if (typeof s.deviceId === 'string' && /^[\w-]{8,64}$/.test(s.deviceId)) return s.deviceId;
  const id = 'ipad-' + (window.crypto && crypto.randomUUID ? crypto.randomUUID()
    : Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 10)).join('-'));
  saveClassChanges({ deviceId: id });
  return id;
}

// The class chosen for this session's sends ('' = not chosen yet). With
// several classes the student must choose; it's never guessed.
let sendClassKey = '';
function chooseSendClass(key) {
  sendClassKey = key;
  renderTeacher();
}
function sendClass() {
  const classes = getClasses();
  if (classes.length === 1) return classes[0];
  return classes.find(c => classKey(c) === sendClassKey) || null;
}

// ── send.js ──
// Plain-text body (no Content-Type header) makes this a "simple" request,
// so the browser skips the CORS pre-flight that Apps Script can't answer.
async function postJson(url, body) {
  let res;
  try {
    res = await fetch(url, { method: 'POST', body: JSON.stringify(body), credentials: 'omit', referrerPolicy: 'no-referrer' });
  } catch (e) {
    return { ok: false, error: 'network' };
  }
  try {
    const data = await res.json();
    return data && typeof data === 'object' ? data : { ok: false, error: 'bad-reply' };
  } catch (e) {
    return { ok: false, error: 'bad-reply' };
  }
}

function joinInbox(url, join) {
  return postJson(url, { action: 'join', join });
}

// tool: 'word-helper' makes the inbox script (PagePal Inbox v4+, Classroom
// Inbox v5+) file this in its "Word Helper submissions" spreadsheet, not
// PagePal's.
function postToInbox(teacher, payload) {
  return postJson(teacher.url, { action: 'submit', tool: 'word-helper', secret: teacher.secret, ...payload });
}

// Older inbox scripts would put Word Helper work in the PagePal sheet, so check
// first. Classroom Inbox still answers GET with app: 'PagePal Inbox' and lists
// 'word-helper' in tools. Resolves 'ok', 'old' (script needs updating) or 'network'.
const inboxChecked = {};
async function inboxTakesWordHelper(url) {
  if (inboxChecked[url] === 'ok') return 'ok';
  try {
    const res = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' });
    const info = await res.json();
    const ok = info && info.app === 'PagePal Inbox' && Array.isArray(info.tools) && info.tools.includes('word-helper');
    if (ok) inboxChecked[url] = 'ok';
    return ok ? 'ok' : 'old';
  } catch (e) {
    return 'network';
  }
}

const INBOX_ERRORS = {
  'wrong-code': 'This device has been disconnected from your teacher’s inbox. Scan a new class QR code (Settings › Add a class).',
  'no-class': 'That class isn’t in your teacher’s inbox any more. Choose another class, or ask your teacher.',
  'expired-join': 'That class QR code has expired. Ask your teacher for a new one.',
  busy: 'Your teacher’s inbox is very busy right now. Wait a minute and try again.',
  'too-big': 'This writing is too big to send.',
  network: 'Couldn’t reach your teacher’s inbox. Check the wifi and try again.',
  'bad-reply': 'Your teacher’s inbox didn’t answer properly. Tell your teacher.',
  'bad-request': 'Your teacher’s inbox didn’t understand the message. Tell your teacher.',
  'old-inbox': 'Your teacher needs to update their Classroom Inbox script before Word Helper can send work. Tell your teacher.',
  server: 'Your teacher’s inbox had a problem. Tell your teacher.',
  paused: 'Your teacher’s inbox is turned off right now. Tell your teacher.',
  'code-full': 'That class QR code has been used by as many iPads as it allows. Ask your teacher for a new one.',
  limit: 'Your teacher’s inbox has reached today’s limit. Try again tomorrow, or tell your teacher.',
};
const inboxError = code => INBOX_ERRORS[code] || 'Couldn’t send. Tell your teacher.';

// ── Showing the connection ──
function renderTeacher() {
  const classes = getClasses();
  const memberships = membershipsIn(readPagePalSettings());
  const status = document.getElementById('teacher-status');
  const list = document.getElementById('class-list');
  const connectBtn = document.getElementById('connect-teacher-btn');
  const sendBtn = document.getElementById('send-teacher-btn');
  const picker = document.getElementById('send-class');

  // Settings: each class code joined, with its classes and Remove
  status.hidden = memberships.length > 0;
  list.innerHTML = '';
  memberships.forEach(m => {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.className = 'class-name';
    const what = describeMembership(m);
    name.textContent = what;
    if (m.scope.indexOf('class:') !== 0 && m.classes.length && !m.stale) {
      const names = document.createElement('small');
      names.className = 'class-names';
      names.textContent = m.classes.map(c => c.name).join(', ');
      name.append(document.createElement('br'), names);
    }
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'btn btn-red';
    del.textContent = 'Remove';
    del.setAttribute('aria-label', 'Remove ' + what);
    del.onclick = () => removeClass(m, what);
    li.append(name, del);
    list.append(li);
  });
  connectBtn.innerHTML = memberships.length ? '&#128247; Add another class' : '&#128247; Add a class';

  // Sending: one class → "Send to …"; several → choose first
  if (!classes.some(c => classKey(c) === sendClassKey)) sendClassKey = '';
  sendBtn.hidden = !classes.length;
  picker.hidden = classes.length < 2;
  if (classes.length >= 2) {
    picker.innerHTML = '';
    const blank = document.createElement('option');
    blank.value = '';
    blank.textContent = 'Choose your class…';
    picker.append(blank);
    classes.forEach(c => {
      const o = document.createElement('option');
      o.value = classKey(c);
      o.textContent = c.name;
      picker.append(o);
    });
    picker.value = sendClassKey;
  }
  const cls = sendClass();
  sendBtn.textContent = '📤 Send to ' + (cls ? cls.name : 'teacher');
}
// PagePal or the Classroom Inbox join page changing the classes in another tab updates this one.
window.addEventListener('storage', e => { if (e.key === PAGEPAL_SETTINGS_KEY || e.key === null) renderTeacher(); });

// ── Connecting ──
let teacherBusy = false;

async function connectTeacher(code) {
  // Older links carry a key instead of a join code: inboxes from version 8 don't take those.
  if (!code.join || (code.expires && Date.now() > code.expires)) {
    showToast('That class QR code has expired. Ask your teacher for a new one.');
    return false;
  }
  const have = getClasses();
  const ask = 'Connect this device to ' + code.name + '?\n\n' +
    (have.length ? 'It keeps ' + have.map(c => c.name).join(', ') + ' too. ' : '') +
    'Only say yes to a QR code or link your teacher gave you.';
  if (!confirm(ask)) return false;
  teacherBusy = true;
  showToast('Connecting to your teacher…');
  const result = await joinInbox(code.url, code.join);
  teacherBusy = false;
  if (!result.ok || !result.key || !result.scope) {
    showToast(result.ok ? INBOX_ERRORS['bad-reply'] : inboxError(result.error));
    return false;
  }
  const classes = Array.isArray(result.classes) ? result.classes : [];
  const saved = { url: code.url, secret: String(result.key), scope: String(result.scope), label: String(result.label || code.name), classes };
  if (!tidyMembership(saved) || !saveClassChanges(addingMembership(readPagePalSettings(), saved))) { showToast('Couldn’t save the class on this device.'); return false; }
  renderTeacher();
  const count = getClasses().length;
  showToast(!classes.length ? 'Connected. Your teacher hasn’t added any classes to this code yet.'
    : count > 1 ? 'Connected. When you send work, choose your class.'
      : 'Connected. Your work will go to ' + classes[0].name + '.');
  return true;
}

/** QR text or a pasted link. */
function handleTeacherLinkText(text) {
  const code = teacherFromLinkText(text);
  if (!code) {
    showToast('That isn’t a class QR code. Ask your teacher for the class QR code.');
    return Promise.resolve(false);
  }
  return connectTeacher(code);
}

function removeClass(m, what) {
  if (!confirm('Remove ' + what + ' from this device?\n\nWork can’t be sent to these classes from here (or from PagePal in this browser) until their class QR code or link is added again.')) return;
  saveClassChanges(removingMembership(readPagePalSettings(), membershipKey(m)));
  renderTeacher();
}

// ── qr-scan.js ──
let jsQRPromise = null;
function loadJsQR() {
  if (window.jsQR) return Promise.resolve(window.jsQR);
  if (!jsQRPromise) {
    jsQRPromise = new Promise((resolve, reject) => {
      const sc = document.createElement('script');
      sc.src = JSQR_URL;
      sc.onload = () => (window.jsQR ? resolve(window.jsQR) : reject(new Error('QR reader missing')));
      sc.onerror = () => { jsQRPromise = null; reject(new Error('Could not load the QR reader')); };
      document.head.appendChild(sc);
    });
  }
  return jsQRPromise;
}

async function makeQrDetector() {
  if ('BarcodeDetector' in window) {
    try {
      const formats = await window.BarcodeDetector.getSupportedFormats();
      if (formats.includes('qr_code')) {
        const bd = new window.BarcodeDetector({ formats: ['qr_code'] });
        return async source => {
          const codes = await bd.detect(source);
          return codes.length ? codes[0].rawValue : null;
        };
      }
    } catch (e) { /* fall back to jsQR */ }
  }
  const jsQR = await loadJsQR();
  return async canvas => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(data, width, height, { inversionAttempts: 'attemptBoth' });
    return code ? code.data : null;
  };
}

function imageFileToCanvas(file, maxSide) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read the photo')); };
    img.src = url;
  });
}

/** Camera scanner (with photo and paste fallbacks). Resolves with the text found, or null if cancelled. */
function scanQr() {
  return new Promise(resolve => {
    const screen = document.getElementById('scanner');
    const video = document.getElementById('scanner-video');
    const msg = document.getElementById('scanner-msg');
    const cancelBtn = document.getElementById('scanner-cancel');
    const photo = document.getElementById('scanner-photo');
    const pasteForm = document.getElementById('scanner-paste');
    const linkInput = document.getElementById('scanner-link');
    const work = document.createElement('canvas');
    let stream = null, running = true, timer = null;

    const stop = result => {
      if (!running) return;
      running = false;
      clearTimeout(timer);
      if (stream) stream.getTracks().forEach(t => t.stop());
      video.srcObject = null;
      screen.hidden = true;
      cancelBtn.removeEventListener('click', onCancel);
      photo.removeEventListener('change', onPhoto);
      pasteForm.removeEventListener('submit', onPaste);
      document.removeEventListener('keydown', onKey);
      resolve(result);
    };
    const onCancel = () => stop(null);
    const onKey = e => { if (e.key === 'Escape') stop(null); };
    const onPaste = e => {
      e.preventDefault();
      const text = linkInput.value.trim();
      if (text) stop(text);
    };
    const onPhoto = async e => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      msg.textContent = 'Reading the photo…';
      let text = null;
      try {
        const detect = await makeQrDetector();
        text = await detect(await imageFileToCanvas(file, 1600));
      } catch (err) { text = null; }
      if (text) stop(text);
      else msg.textContent = 'No QR code found in that photo. Try again, closer and in focus.';
    };

    cancelBtn.addEventListener('click', onCancel);
    photo.addEventListener('change', onPhoto);
    pasteForm.addEventListener('submit', onPaste);
    document.addEventListener('keydown', onKey);
    linkInput.value = '';
    msg.textContent = 'Point the camera at your class QR code.';
    screen.hidden = false;

    (async () => {
      let detect;
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no camera');
        detect = await makeQrDetector();
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch (err) {
        if (!running) return;
        msg.textContent = err && err.name === 'NotAllowedError'
          ? 'The camera is blocked. Allow it in Settings › Safari › Camera, or use “Choose a photo” or paste the link.'
          : 'The camera isn’t available. Use “Choose a photo” of the QR code, or paste the class link.';
        return;
      }
      if (!running) { stream.getTracks().forEach(t => t.stop()); return; }
      video.srcObject = stream;
      video.setAttribute('playsinline', '');
      await video.play().catch(() => {});

      const tick = async () => {
        if (!running) return;
        if (video.readyState >= 2 && video.videoWidth) {
          // Look at the middle of the picture, scaled down: faster, and it's where the frame is.
          const side = Math.min(video.videoWidth, video.videoHeight);
          const size = Math.min(720, side);
          work.width = work.height = size;
          work.getContext('2d', { willReadFrequently: true }).drawImage(
            video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, size, size);
          const text = await detect(work).catch(() => null);
          if (text && running) {
            if (navigator.vibrate) navigator.vibrate(60);
            stop(text);
            return;
          }
        }
        timer = setTimeout(tick, 120);
      };
      tick();
    })();
  });
}

async function openTeacherScanner() {
  if (teacherBusy) return;
  const text = await scanQr();
  if (text) await handleTeacherLinkText(text);
}

// ── Sending ──
function teacherStats(answer) {
  const c = entryCounts();
  const listens = sess.events.filter(e => e.type === 'listen');
  const totalSecs = Math.round(getTotalSecs());
  return {
    totalSecs,
    workingSecs: Math.min(Math.round(getWritingSecs()), totalSecs), // rounding can't make it exceed the total
    wordsWritten: answer ? answer.split(/\s+/).filter(Boolean).length : 0,
    typed: c.typed,
    dictated: c.dictated,
    suggestion: c.suggestion,
    corrected: c.corrected,
    assistanceRate: c.assistanceRate,
    listens: listens.length,
    wordsListened: [...new Set(listens.filter(e => e.word).map(e => String(e.word).toLowerCase()))],
    wordsDefined: [...new Set(sess.events.filter(e => e.type === 'definition' && e.word).map(e => String(e.word).toLowerCase()))],
  };
}

async function sendToTeacher() {
  if (!getClasses().length) { renderTeacher(); showToast('Add your class first: Settings › Add a class.'); return false; }
  const teacher = sendClass();
  if (!teacher) { showToast('Choose your class first.'); document.getElementById('send-class').focus(); return false; }
  if (teacherBusy) return false;
  const nameEl = document.getElementById('sname');
  const student = nameEl.value.trim().slice(0, 80);
  if (!student) { showToast('Type your name first, so your teacher knows it’s yours.'); nameEl.focus(); return false; }
  const answer = editor.innerText.trim();
  if (!answer) { showToast('Nothing to send yet!'); return false; }
  if (answer.length > 40000) { showToast(INBOX_ERRORS['too-big']); return false; }

  const btn = document.getElementById('send-teacher-btn');
  const label = btn.textContent;
  teacherBusy = true; btn.disabled = true; btn.textContent = '⏳ Sending…';
  const check = await inboxTakesWordHelper(teacher.url);
  if (check !== 'ok') {
    teacherBusy = false; btn.disabled = false; btn.textContent = label;
    showToast(inboxError(check === 'old' ? 'old-inbox' : 'network'));
    return false;
  }
  const result = await postToInbox(teacher, {
    student,
    classId: teacher.id,
    className: teacher.name,
    sentAt: new Date().toISOString(),
    answer,
    stats: teacherStats(answer),
    device: deviceId(), // for the inbox's 'sends per iPad per day' limit
  });
  teacherBusy = false; btn.disabled = false; btn.textContent = label;
  if (result.ok) {
    sendClassKey = classKey(teacher);                 // keep it for this session
    saveClassChanges({ lastClass: classKey(teacher) }); // the class used last
    renderTeacher();
    showToast('Sent to ' + teacher.name + ' ✓');
    return true;
  }
  if (result.error === 'no-class' || result.error === 'wrong-code') refreshClassLists(true);
  showToast(inboxError(result.error));
  return false;
}

// Show the saved connection, then handle a class link opened straight in
// Word Helper (…/Word_Helper/?teacher=CODE), taking it out of the address.
renderTeacher();
refreshClassLists();
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshClassLists(); });
document.getElementById('send-class').addEventListener('focus', () => refreshClassLists());
document.getElementById('online-lookups').checked = onlineLookups;
(function connectFromAddress() {
  const params = new URLSearchParams(location.search);
  if (!params.has('teacher')) return;
  const href = location.href;
  params.delete('teacher');
  const qs = params.toString();
  try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) { /* ignore */ }
  setTimeout(() => handleTeacherLinkText(href), 300);
})();
// ── END SEND TO TEACHER ──

// ── Buttons and fields ─────────────────────────────────
// The page's buttons name the function they run (data-onclick="speakAll"),
// so no code sits in the page itself and the Content Security Policy can
// allow only this file to run.
document.querySelectorAll('[data-onclick],[data-onchange],[data-oninput],[data-onblur]').forEach(el => {
  ['click', 'change', 'input', 'blur'].forEach(ev => {
    const name = el.dataset['on' + ev];
    if (!name) return;
    const arg = el.dataset['arg' + ev[0].toUpperCase() + ev.slice(1)]; // data-arg-change="value" → el.value
    el.addEventListener(ev, () => {
      const fn = window[name];
      if (typeof fn === 'function') fn(arg ? el[arg] : undefined);
    });
  });
});
