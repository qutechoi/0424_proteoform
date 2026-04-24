/* ============================================================
   Molecular Journey · Interactive Scripts
   ============================================================ */

/* -------------------------------------------------------------
   0. Shared data
   ------------------------------------------------------------- */

// Standard genetic code: mRNA codon → amino acid (3-letter) + 1-letter + name
const CODON_TABLE = {
  UUU: ["Phe", "F", "페닐알라닌"], UUC: ["Phe", "F", "페닐알라닌"],
  UUA: ["Leu", "L", "류신"],     UUG: ["Leu", "L", "류신"],
  CUU: ["Leu", "L", "류신"],     CUC: ["Leu", "L", "류신"],
  CUA: ["Leu", "L", "류신"],     CUG: ["Leu", "L", "류신"],
  AUU: ["Ile", "I", "이소류신"],  AUC: ["Ile", "I", "이소류신"],
  AUA: ["Ile", "I", "이소류신"],  AUG: ["Met", "M", "메티오닌 (시작)"],
  GUU: ["Val", "V", "발린"],     GUC: ["Val", "V", "발린"],
  GUA: ["Val", "V", "발린"],     GUG: ["Val", "V", "발린"],
  UCU: ["Ser", "S", "세린"],     UCC: ["Ser", "S", "세린"],
  UCA: ["Ser", "S", "세린"],     UCG: ["Ser", "S", "세린"],
  CCU: ["Pro", "P", "프롤린"],   CCC: ["Pro", "P", "프롤린"],
  CCA: ["Pro", "P", "프롤린"],   CCG: ["Pro", "P", "프롤린"],
  ACU: ["Thr", "T", "트레오닌"], ACC: ["Thr", "T", "트레오닌"],
  ACA: ["Thr", "T", "트레오닌"], ACG: ["Thr", "T", "트레오닌"],
  GCU: ["Ala", "A", "알라닌"],   GCC: ["Ala", "A", "알라닌"],
  GCA: ["Ala", "A", "알라닌"],   GCG: ["Ala", "A", "알라닌"],
  UAU: ["Tyr", "Y", "티로신"],   UAC: ["Tyr", "Y", "티로신"],
  UAA: ["STOP", "*", "종결 코돈"], UAG: ["STOP", "*", "종결 코돈"],
  CAU: ["His", "H", "히스티딘"], CAC: ["His", "H", "히스티딘"],
  CAA: ["Gln", "Q", "글루타민"], CAG: ["Gln", "Q", "글루타민"],
  AAU: ["Asn", "N", "아스파라긴"], AAC: ["Asn", "N", "아스파라긴"],
  AAA: ["Lys", "K", "라이신"],   AAG: ["Lys", "K", "라이신"],
  GAU: ["Asp", "D", "아스파르트산"], GAC: ["Asp", "D", "아스파르트산"],
  GAA: ["Glu", "E", "글루탐산"], GAG: ["Glu", "E", "글루탐산"],
  UGU: ["Cys", "C", "시스테인"], UGC: ["Cys", "C", "시스테인"],
  UGA: ["STOP", "*", "종결 코돈"], UGG: ["Trp", "W", "트립토판"],
  CGU: ["Arg", "R", "아르기닌"], CGC: ["Arg", "R", "아르기닌"],
  CGA: ["Arg", "R", "아르기닌"], CGG: ["Arg", "R", "아르기닌"],
  AGU: ["Ser", "S", "세린"],     AGC: ["Ser", "S", "세린"],
  AGA: ["Arg", "R", "아르기닌"], AGG: ["Arg", "R", "아르기닌"],
  GGU: ["Gly", "G", "글리신"],   GGC: ["Gly", "G", "글리신"],
  GGA: ["Gly", "G", "글리신"],   GGG: ["Gly", "G", "글리신"],
};

const BASE_COLORS = {
  A: "#ff4e8a", T: "#5bc9ff", G: "#ffd166", C: "#3ee0b5", U: "#ff8fb3",
};

const DEFAULT_DNA = "ATGGCCTCAGAATTCGGCCTGAAA";

// complement map for DNA→DNA
const COMP_DNA = { A: "T", T: "A", G: "C", C: "G" };
// DNA→RNA: A→U, T→A, G→C, C→G  (reading the template strand 3'→5' gives mRNA 5'→3')
const DNA_TO_RNA = { A: "U", T: "A", G: "C", C: "G" };

const BASE_MW = { A: 313.21, T: 304.2, G: 329.21, C: 289.18, U: 306.17 };

/* -------------------------------------------------------------
   1. Hero background (particle DNA swirl)
   ------------------------------------------------------------- */
(function heroBg() {
  const canvas = document.getElementById("heroCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let particles = [];
  let w = 0, h = 0, dpr = Math.max(1, window.devicePixelRatio || 1);

  function resize() {
    w = canvas.clientWidth = canvas.parentElement.clientWidth;
    h = canvas.clientHeight = canvas.parentElement.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function init() {
    resize();
    particles = [];
    const count = Math.min(90, Math.floor((w * h) / 18000));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 2 + 0.5,
        hue: Math.random() * 360,
      });
    }
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    // connect nearby
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;

      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x, dy = p.y - q.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 140) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.strokeStyle = `rgba(140, 180, 255, ${0.12 * (1 - d / 140)})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${(p.hue + performance.now() / 80) % 360}, 80%, 72%, 0.85)`;
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", init);
  init();
  tick();
})();

/* -------------------------------------------------------------
   2. DNA canvas (triple view: helix / ladder / pairs)
   ------------------------------------------------------------- */
const DNA = (function () {
  const canvas = document.getElementById("dnaCanvas");
  const ctx = canvas.getContext("2d");

  let w = 0, h = 0, dpr = Math.max(1, window.devicePixelRatio || 1);
  let sequence = DEFAULT_DNA;
  let view = "helix";
  let t0 = performance.now();

  function resize() {
    w = canvas.clientWidth = canvas.parentElement.clientWidth;
    h = canvas.clientHeight = canvas.parentElement.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function setSequence(s) { sequence = s || DEFAULT_DNA; }
  function setView(v) { view = v; }

  function drawHelix() {
    const N = Math.max(sequence.length, 14);
    const amp = Math.min(w, 420) * 0.18;
    const cx = w / 2;
    const top = 40, bottom = h - 40;
    const step = (bottom - top) / (N - 1);
    const twist = (performance.now() - t0) * 0.0012;

    // rungs first (back)
    for (let i = 0; i < N; i++) {
      const y = top + i * step;
      const a = i * 0.48 + twist;
      const x1 = cx + Math.sin(a) * amp;
      const x2 = cx - Math.sin(a) * amp;
      const depth = (Math.cos(a) + 1) / 2; // 0..1
      ctx.strokeStyle = `rgba(255,255,255,${0.04 + depth * 0.12})`;
      ctx.lineWidth = 1 + depth * 1.5;
      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.stroke();
    }

    // backbones
    ctx.lineWidth = 2.5;
    for (let side = 0; side < 2; side++) {
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const y = top + (i / N) * (bottom - top);
        const a = i * 0.48 + twist + (side ? Math.PI : 0);
        const x = cx + Math.sin(a) * amp;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      const grad = ctx.createLinearGradient(0, top, 0, bottom);
      grad.addColorStop(0, side ? "#b07bff" : "#5bc9ff");
      grad.addColorStop(1, side ? "#ff4e8a" : "#3ee0b5");
      ctx.strokeStyle = grad;
      ctx.stroke();
    }

    // bases
    for (let i = 0; i < N; i++) {
      const y = top + i * step;
      const a = i * 0.48 + twist;
      const x1 = cx + Math.sin(a) * amp;
      const x2 = cx - Math.sin(a) * amp;
      const depthL = (Math.cos(a) + 1) / 2;
      const base = sequence[i % sequence.length] || "A";
      const comp = COMP_DNA[base];
      drawBase(x1, y, base, depthL);
      drawBase(x2, y, comp, 1 - depthL);
    }
  }

  function drawBase(x, y, letter, depth) {
    const r = 8 + depth * 4;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = BASE_COLORS[letter] || "#fff";
    ctx.globalAlpha = 0.45 + depth * 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.font = `${10 + depth * 3}px JetBrains Mono, monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter, x, y);
  }

  function drawLadder() {
    const N = Math.max(sequence.length, 14);
    const margin = 60;
    const top = 40, bottom = h - 40;
    const step = (bottom - top) / (N - 1);
    const x1 = margin, x2 = w - margin;

    // backbones
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#5bc9ff";
    ctx.beginPath(); ctx.moveTo(x1, top); ctx.lineTo(x1, bottom); ctx.stroke();
    ctx.strokeStyle = "#ff4e8a";
    ctx.beginPath(); ctx.moveTo(x2, top); ctx.lineTo(x2, bottom); ctx.stroke();

    for (let i = 0; i < N; i++) {
      const y = top + i * step;
      const base = sequence[i % sequence.length] || "A";
      const comp = COMP_DNA[base];
      const bonds = (base === "G" || base === "C") ? 3 : 2;

      // rung
      ctx.strokeStyle = "rgba(255,255,255,0.18)";
      ctx.lineWidth = 1;
      for (let b = 0; b < bonds; b++) {
        const off = (b - (bonds - 1) / 2) * 4;
        ctx.beginPath();
        ctx.moveTo(x1 + 12, y + off);
        ctx.lineTo(x2 - 12, y + off);
        ctx.stroke();
      }

      drawBase(x1, y, base, 1);
      drawBase(x2, y, comp, 1);
    }
  }

  function drawPairs() {
    const N = 4;
    const pairs = [["A", "T"], ["T", "A"], ["G", "C"], ["C", "G"]];
    const yStep = h / (N + 1);
    for (let i = 0; i < N; i++) {
      const [a, b] = pairs[i];
      const y = yStep * (i + 1);
      const bonds = (a === "G" || a === "C") ? 3 : 2;

      // bonds
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.lineWidth = 1.5;
      for (let k = 0; k < bonds; k++) {
        const off = (k - (bonds - 1) / 2) * 5;
        ctx.beginPath();
        ctx.moveTo(w / 2 - 60, y + off);
        ctx.lineTo(w / 2 + 60, y + off);
        ctx.stroke();
      }

      drawLargeBase(w / 2 - 90, y, a);
      drawLargeBase(w / 2 + 90, y, b);

      ctx.fillStyle = "rgba(230,236,255,0.65)";
      ctx.font = "12px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${bonds} H-bonds`, w / 2, y + 28);
    }
  }

  function drawLargeBase(x, y, letter) {
    ctx.beginPath();
    ctx.arc(x, y, 24, 0, Math.PI * 2);
    ctx.fillStyle = BASE_COLORS[letter];
    ctx.fill();
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.font = "bold 22px JetBrains Mono, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(letter, x, y);
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    if (view === "helix") drawHelix();
    else if (view === "ladder") drawLadder();
    else drawPairs();
    requestAnimationFrame(tick);
  }

  function init() {
    resize();
    tick();
  }

  window.addEventListener("resize", () => { resize(); });

  return { init, setSequence, setView };
})();

DNA.init();

/* -------------------------------------------------------------
   3. DNA input / complementary strand / stats
   ------------------------------------------------------------- */
const dnaInput = document.getElementById("dnaInput");
const dnaPairs = document.getElementById("dnaPairs");
const dnaLen = document.getElementById("dnaLen");
const dnaGC = document.getElementById("dnaGC");
const dnaTm = document.getElementById("dnaTm");

function renderPairs(seq) {
  if (!seq) {
    dnaPairs.innerHTML = `<span class="muted">위에 서열을 입력하면 여기에 상보 가닥이 표시됩니다.</span>`;
    return;
  }
  const comp = seq.split("").map((b) => COMP_DNA[b] || "?").join("");
  const reverseComp = comp.split("").reverse().join("");
  const topRow = seq.split("").map((b) => `<span class="base base--${b}">${b}</span>`).join("");
  const bondsRow = seq.split("").map((b) => ((b === "G" || b === "C") ? "≡" : "=")).join("");
  const bottomRow = comp.split("").map((b) => `<span class="base base--${b}">${b}</span>`).join("");

  dnaPairs.innerHTML = `
    <div class="dna-pairs__row"><span class="dna-pairs__tag">5'→3'</span>${topRow}</div>
    <div class="dna-pairs__row"><span class="dna-pairs__tag">pair</span><span style="letter-spacing:0.35em; color: var(--ink-mute);">${bondsRow}</span></div>
    <div class="dna-pairs__row"><span class="dna-pairs__tag">3'→5'</span>${bottomRow}</div>
  `;
}

function updateStats(seq) {
  const len = seq.length;
  dnaLen.textContent = `${len} nt`;
  if (!len) { dnaGC.textContent = "0 %"; dnaTm.textContent = "— ℃"; return; }
  const gc = (seq.match(/[GC]/g) || []).length;
  const at = len - gc;
  const gcPct = (gc / len) * 100;
  dnaGC.textContent = `${gcPct.toFixed(1)} %`;
  // Wallace rule for short oligos: Tm = 2(A+T) + 4(G+C)
  const tm = 2 * at + 4 * gc;
  dnaTm.textContent = len < 14 ? `${tm} ℃ (Wallace)` : `${(64.9 + 41 * (gc - 16.4) / len).toFixed(1)} ℃`;
}

function handleDnaInput() {
  let v = dnaInput.value.toUpperCase().replace(/[^ATGC]/g, "");
  if (v !== dnaInput.value.toUpperCase()) dnaInput.value = v;
  renderPairs(v);
  updateStats(v);
  DNA.setSequence(v || DEFAULT_DNA);
  // also refresh transcription source
  setTranscriptionSource(v || DEFAULT_DNA);
}

dnaInput.addEventListener("input", handleDnaInput);
dnaInput.value = DEFAULT_DNA;
handleDnaInput();

// DNA view chips
document.querySelectorAll("[data-dna-view]").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("[data-dna-view]").forEach((c) => c.classList.remove("chip--active"));
    chip.classList.add("chip--active");
    DNA.setView(chip.dataset.dnaView);
  });
});

// Dogma step buttons smooth scroll
document.querySelectorAll(".dogma__step").forEach((btn) => {
  btn.addEventListener("click", () => {
    const id = btn.dataset.step;
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

/* -------------------------------------------------------------
   4. Transcription animation (DNA → mRNA)
   ------------------------------------------------------------- */
const tplStrand = document.getElementById("tplStrand");
const senseStrand = document.getElementById("senseStrand");
const mrnaStrand = document.getElementById("mrnaStrand");
const polymerase = document.getElementById("polymerase");
const btnTranscribeStart = document.getElementById("btnTranscribeStart");
const btnTranscribeReset = document.getElementById("btnTranscribeReset");
const transcribeSpeed = document.getElementById("transcribeSpeed");

let transcribeSource = DEFAULT_DNA;
let transcribeTimer = null;
let transcribeRunning = false;

function setTranscriptionSource(seq) {
  transcribeSource = seq.slice(0, 24); // keep short for visualization
  resetTranscription();
}

function renderStrand(el, seq) {
  el.innerHTML = seq
    .split("")
    .map((b, i) => `<span class="base base--${b}" data-i="${i}">${b}</span>`)
    .join("");
}

function resetTranscription() {
  if (transcribeTimer) { clearTimeout(transcribeTimer); transcribeTimer = null; }
  transcribeRunning = false;
  const sense = transcribeSource;
  const template = sense.split("").map((b) => COMP_DNA[b]).join("");
  renderStrand(senseStrand, sense);
  renderStrand(tplStrand, template);
  mrnaStrand.innerHTML = "";
  polymerase.classList.remove("active");
  polymerase.style.transform = "translateX(0)";
  btnTranscribeStart.textContent = "▶ 전사 시작";
}

function startTranscription() {
  if (transcribeRunning) return;
  transcribeRunning = true;
  btnTranscribeStart.textContent = "▸ 진행 중…";

  const sense = transcribeSource;
  const template = sense.split("").map((b) => COMP_DNA[b]).join("");
  // mRNA = sense strand with T→U
  const mrna = sense.split("").map((b) => (b === "T" ? "U" : b)).join("");

  polymerase.classList.add("active");

  let i = 0;
  function stepOnce() {
    if (!transcribeRunning || i >= sense.length) {
      transcribeRunning = false;
      btnTranscribeStart.textContent = "✓ 완료 · 다시";
      return;
    }
    const b = mrna[i];
    const span = document.createElement("span");
    span.className = `base base--${b} pulse`;
    span.textContent = b;
    mrnaStrand.appendChild(span);

    // highlight template base being read
    tplStrand.querySelectorAll(".base").forEach((el) => el.classList.remove("pulse"));
    const cur = tplStrand.querySelector(`[data-i="${i}"]`);
    if (cur) cur.classList.add("pulse");

    // move polymerase
    const rect = tplStrand.getBoundingClientRect();
    if (cur) {
      const curRect = cur.getBoundingClientRect();
      const x = curRect.left - rect.left;
      polymerase.style.transform = `translateX(${x}px)`;
    }

    setTimeout(() => span.classList.remove("pulse"), 250);

    i++;
    const delay = 900 - transcribeSpeed.value * 80; // 1..10 → 820..100 ms
    transcribeTimer = setTimeout(stepOnce, delay);
  }
  stepOnce();
}

btnTranscribeStart.addEventListener("click", () => {
  if (btnTranscribeStart.textContent.includes("완료")) {
    resetTranscription();
    startTranscription();
  } else if (!transcribeRunning) {
    startTranscription();
  }
});
btnTranscribeReset.addEventListener("click", resetTranscription);

setTranscriptionSource(DEFAULT_DNA);

/* -------------------------------------------------------------
   5. Translation animation (mRNA → Protein)
   ------------------------------------------------------------- */
const translateMrna = document.getElementById("translateMrna");
const aaChain = document.getElementById("aaChain");
const btnTranslateStart = document.getElementById("btnTranslateStart");
const btnTranslateReset = document.getElementById("btnTranslateReset");
const translateSpeed = document.getElementById("translateSpeed");
const ribosome = document.getElementById("ribosome");

// build an mRNA for translation demo. Start with AUG then some codons then stop.
const DEMO_MRNA = "AUGGCUUCGAAUCUGGCAAGUGAUUAA";

let translateTimer = null;
let translateRunning = false;

function renderMrnaCodons(mrna) {
  translateMrna.innerHTML = "";
  const codons = mrna.match(/.{1,3}/g) || [];
  codons.forEach((codon, idx) => {
    const c = document.createElement("div");
    c.className = "codon";
    c.dataset.idx = idx;
    c.innerHTML = codon.split("").map((b) => `<span class="base base--${b}">${b}</span>`).join("");
    translateMrna.appendChild(c);
  });
}

function resetTranslation() {
  if (translateTimer) { clearTimeout(translateTimer); translateTimer = null; }
  translateRunning = false;
  renderMrnaCodons(DEMO_MRNA);
  aaChain.innerHTML = "";
  ribosome.style.transform = "translateX(-50%)";
  btnTranslateStart.textContent = "▶ 번역 시작";
}

function startTranslation() {
  if (translateRunning) return;
  translateRunning = true;
  btnTranslateStart.textContent = "▸ 진행 중…";

  const codons = DEMO_MRNA.match(/.{1,3}/g) || [];
  let i = 0;

  function readOne() {
    if (!translateRunning || i >= codons.length) {
      translateRunning = false;
      btnTranslateStart.textContent = "✓ 완료 · 다시";
      return;
    }
    // mark previous as read, current as current
    translateMrna.querySelectorAll(".codon").forEach((c) => {
      c.classList.remove("current");
      if (+c.dataset.idx < i) c.classList.add("read");
    });
    const cur = translateMrna.querySelector(`[data-idx="${i}"]`);
    if (cur) cur.classList.add("current");

    // move ribosome above the current codon
    if (cur) {
      const mRect = translateMrna.getBoundingClientRect();
      const cRect = cur.getBoundingClientRect();
      const x = cRect.left - mRect.left + cRect.width / 2;
      const container = translateMrna.parentElement;
      const containerRect = container.getBoundingClientRect();
      const offset = (mRect.left - containerRect.left) + x;
      ribosome.style.transform = `translateX(calc(${offset}px - 45px))`;
    }

    const codon = codons[i];
    const info = CODON_TABLE[codon];
    if (info) {
      const [three, one, ko] = info;
      const bead = document.createElement("div");
      bead.className = "aa";
      bead.textContent = three;
      bead.title = `${codon} → ${three} (${one}) · ${ko}`;
      if (three === "STOP") bead.dataset.type = "stop";
      else if (i === 0 && three === "Met") bead.dataset.type = "start";
      aaChain.appendChild(bead);
      if (three === "STOP") {
        translateRunning = false;
        btnTranslateStart.textContent = "✓ 종결 · 다시";
        return;
      }
    }

    i++;
    const delay = 1000 - translateSpeed.value * 90; // ~100..910ms
    translateTimer = setTimeout(readOne, delay);
  }

  readOne();
}

btnTranslateStart.addEventListener("click", () => {
  if (btnTranslateStart.textContent.includes("완료") || btnTranslateStart.textContent.includes("종결")) {
    resetTranslation();
    startTranslation();
  } else if (!translateRunning) {
    startTranslation();
  }
});
btnTranslateReset.addEventListener("click", resetTranslation);

resetTranslation();

/* -------------------------------------------------------------
   6. Codon explorer
   ------------------------------------------------------------- */
const codonA = document.getElementById("codonA");
const codonB = document.getElementById("codonB");
const codonC = document.getElementById("codonC");
const codonResult = document.getElementById("codonResult");

function updateCodonExplorer() {
  const codon = codonA.value + codonB.value + codonC.value;
  const info = CODON_TABLE[codon];
  if (!info) { codonResult.textContent = "—"; return; }
  const [three, one, ko] = info;
  codonResult.innerHTML = `<code>${codon}</code> → <strong>${three}</strong> (${one}) · ${ko}`;
}
[codonA, codonB, codonC].forEach((sel) => sel.addEventListener("change", updateCodonExplorer));
// init with AUG
codonA.value = "A"; codonB.value = "U"; codonC.value = "G";
updateCodonExplorer();

/* -------------------------------------------------------------
   7. Proteoform lab
   ------------------------------------------------------------- */
const ptmChain = document.getElementById("ptmChain");
const proteoformId = document.getElementById("proteoformId");
const proteoformMass = document.getElementById("proteoformMass");
const proteoformState = document.getElementById("proteoformState");

const BASE_CHAIN_LEN = 24;
const BASE_MASS_KDA = 12.4;

function renderChain() {
  ptmChain.innerHTML = "";
  const spliced = document.querySelector('[data-ptm="splice"]').checked;
  const cleaved = document.querySelector('[data-ptm="cleave"]').checked;
  const phos = document.querySelector('[data-ptm="phos"]').checked;
  const glyco = document.querySelector('[data-ptm="glyco"]').checked;
  const ubiq = document.querySelector('[data-ptm="ubiq"]').checked;

  let length = BASE_CHAIN_LEN;
  if (cleaved) length = Math.floor(length * 0.6);
  if (spliced) length = Math.floor(length * 0.85);

  for (let i = 0; i < length; i++) {
    const bead = document.createElement("div");
    bead.className = "aa-bead";
    bead.textContent = String.fromCharCode(65 + (i % 20));
    if (phos && (i % 7 === 3)) bead.classList.add("phos");
    if (glyco && (i % 9 === 5)) bead.classList.add("glyco");
    if (ubiq && i === length - 2) bead.classList.add("ubiq");
    if (spliced && (i % 4 === 0)) bead.classList.add("spliced");
    ptmChain.appendChild(bead);
  }

  updateProteoformMeta({ length, phos, glyco, ubiq, spliced, cleaved });
}

function updateProteoformMeta({ length, phos, glyco, ubiq, spliced, cleaved }) {
  // fake but plausible ID
  const flags = [phos ? "1" : "0", glyco ? "1" : "0", ubiq ? "1" : "0", spliced ? "1" : "0", cleaved ? "1" : "0"].join("");
  const seed = parseInt(flags, 2).toString(16).toUpperCase().padStart(2, "0");
  proteoformId.textContent = `P-${seed}${length.toString(16).toUpperCase().padStart(4, "0")}`;

  // mass calc
  let mass = length * 0.11 + BASE_MASS_KDA - BASE_CHAIN_LEN * 0.11;
  if (phos) mass += 0.08;
  if (glyco) mass += 2.1;
  if (ubiq) mass += 8.5;
  proteoformMass.textContent = `${mass.toFixed(2)} kDa`;

  // state narrative
  let state = "기본형 (Canonical)";
  if (ubiq) state = "분해 예정 · 프로테아좀行";
  else if (cleaved && !ubiq) state = "절단 활성형 (Activated)";
  else if (phos && !ubiq) state = phos && glyco ? "활성·분비형" : "활성 스위치 ON";
  else if (spliced) state = "스플라이스 변이체";
  else if (glyco) state = "당화 성숙형";
  proteoformState.textContent = state;
}

document.querySelectorAll('[data-ptm]').forEach((el) => {
  el.addEventListener("change", renderChain);
});
renderChain();

/* -------------------------------------------------------------
   8. Quiz
   ------------------------------------------------------------- */
const quizRoot = document.getElementById("quiz");

const QUIZ = [
  {
    q: "DNA에서 T(티민)는 mRNA에서 어떤 염기로 바뀌나요?",
    options: ["A (아데닌)", "U (우라실)", "G (구아닌)", "C (사이토신)"],
    answer: 1,
    explain: "RNA에서는 T 대신 U(우라실)가 사용됩니다. 이는 RNA의 대표적인 특징입니다.",
  },
  {
    q: "단백질 합성이 시작되는 '시작 코돈(start codon)'은?",
    options: ["UAA", "AUG", "UGA", "CCC"],
    answer: 1,
    explain: "AUG는 메티오닌(Met)을 지정하며, 모든 단백질 합성의 출발점이 됩니다.",
  },
  {
    q: "다음 중 G-C 염기쌍의 특징으로 올바른 것은?",
    options: ["수소결합 2개", "수소결합 3개", "이온결합 3개", "공유결합 1개"],
    answer: 1,
    explain: "G-C는 수소결합 3개로 A-T (수소결합 2개)보다 더 안정적입니다. GC 함량이 높을수록 DNA의 녹는점이 높아집니다.",
  },
  {
    q: "'Proteoform'이란 무엇인가요?",
    options: [
      "DNA 복제에 쓰이는 효소",
      "mRNA의 3' 꼬리 구조",
      "하나의 유전자에서 유래한 서로 다른 단백질 변이체들",
      "세균의 세포벽 구성 성분",
    ],
    answer: 2,
    explain: "Proteoform은 같은 유전자에서 나왔지만 서열·수정·접힘 등이 다른 여러 단백질 형태를 가리킵니다.",
  },
  {
    q: "다음 중 번역 후 수정(PTM)의 예가 아닌 것은?",
    options: ["인산화 (Phosphorylation)", "당화 (Glycosylation)", "전사 (Transcription)", "유비퀴틴화 (Ubiquitination)"],
    answer: 2,
    explain: "전사는 DNA → mRNA 과정으로, 단백질이 만들어지기 '전' 단계입니다. PTM은 단백질이 만들어진 '후' 일어납니다.",
  },
];

function renderQuiz() {
  quizRoot.innerHTML = "";
  const answered = new Array(QUIZ.length).fill(null);

  QUIZ.forEach((item, i) => {
    const wrap = document.createElement("div");
    wrap.className = "quiz__q";
    wrap.innerHTML = `
      <h3><span class="quiz__num">Q${i + 1}</span>${item.q}</h3>
      <div class="quiz__options"></div>
      <div class="quiz__feedback"></div>
    `;
    const optionsEl = wrap.querySelector(".quiz__options");
    const feedbackEl = wrap.querySelector(".quiz__feedback");

    item.options.forEach((opt, k) => {
      const btn = document.createElement("button");
      btn.className = "quiz__option";
      btn.textContent = opt;
      btn.addEventListener("click", () => {
        if (answered[i] !== null) return;
        answered[i] = k === item.answer;
        if (k === item.answer) {
          btn.classList.add("correct");
          feedbackEl.textContent = "정답! " + item.explain;
          feedbackEl.style.color = "#3ee0b5";
        } else {
          btn.classList.add("wrong");
          const correctBtn = optionsEl.children[item.answer];
          correctBtn.classList.add("correct");
          feedbackEl.textContent = "오답. " + item.explain;
          feedbackEl.style.color = "#ff8fb3";
        }
        maybeShowScore();
      });
      optionsEl.appendChild(btn);
    });
    quizRoot.appendChild(wrap);
  });

  const scoreBox = document.createElement("div");
  scoreBox.className = "quiz__score";
  scoreBox.style.display = "none";
  scoreBox.id = "quizScore";
  quizRoot.appendChild(scoreBox);

  function maybeShowScore() {
    if (answered.every((a) => a !== null)) {
      const correct = answered.filter((a) => a).length;
      const total = QUIZ.length;
      let msg;
      if (correct === total) msg = "완벽합니다! 생물학 선생님이 자랑스러워하시겠어요 🌟";
      else if (correct >= 4) msg = "훌륭해요! 핵심 개념을 잘 이해하고 있어요 👏";
      else if (correct >= 2) msg = "좋은 시작이에요. 위 섹션을 한 번 더 둘러보세요 📚";
      else msg = "괜찮아요, 개념만 잡히면 됩니다. 위에서 다시 천천히 보세요 🌱";
      scoreBox.innerHTML = `<div style="font-size:28px; margin-bottom:8px;">점수: ${correct} / ${total}</div>${msg}`;
      scoreBox.style.display = "block";
      scoreBox.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
}
renderQuiz();
