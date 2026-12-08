const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const piano = document.getElementById("piano");

const PRIMEIRA_NOTA = 21; // A0
const ULTIMA_NOTA = 108;  // C8
const teclas = [];
const teclasBrancas = [];
const teclasPretas = [];
const notasPretas = new Set([1, 3, 6, 8, 10]);
const teclasPorMidi = new Map();
const notasAtivas = new Map();

// Mapa limpo do teclado → semitom relativo (0 = C da oitava base)
// Linha Z cobre ~1,5 oitavas; linha A continua; linha Q sobe mais.
// Setas ↑↓ mudam a oitava base (padrão = 3 → começa em C3).
const MAPA = {
  // Linha inferior (Z…)
  "z": 0,  "s": 1,  "x": 2,  "d": 3,  "c": 4,
  "v": 5,  "g": 6,  "b": 7,  "h": 8,  "n": 9,
  "j": 10, "m": 11, ",": 12, "l": 13, ".": 14,
  ";": 15, "/": 16,

  // Linha do meio (A…)
  "a": 12, "w": 13, "f": 17, "t": 18, "y": 20,
  "u": 22, "k": 24, "o": 25, "p": 27, "[": 29,
  "'": 30, "]": 31,

  // Linha superior (Q…)
  "q": 24, "2": 25, "e": 28, "r": 29, "5": 30,
  "6": 32, "7": 34, "i": 36, "9": 37, "0": 39,
  "-": 41, "=": 42,

  // Extras para preencher
  "1": 11, "3": 15, "4": 16, "8": 34
};

let oitavaDoTeclado = 3; // C3 = MIDI 48

function frequenciaMIDI(numero) {
  return 440 * Math.pow(2, (numero - 69) / 12);
}

function nomeNota(numero) {
  const nomes = ["Dó", "Dó♯", "Ré", "Ré♯", "Mi", "Fá", "Fá♯", "Sol", "Sol♯", "Lá", "Lá♯", "Si"];
  return `${nomes[numero % 12]} ${Math.floor(numero / 12) - 1}`;
}

function rotuloCurto(numero) {
  if (numero % 12 !== 0) return "";
  return `C${Math.floor(numero / 12) - 1}`;
}

function criarTeclas() {
  let indiceBranca = 0;
  const totalBrancas = 52;

  for (let midi = PRIMEIRA_NOTA; midi <= ULTIMA_NOTA; midi++) {
    const semitom = midi % 12;
    const preta = notasPretas.has(semitom);
    const tecla = document.createElement("button");
    tecla.type = "button";
    tecla.className = `tecla ${preta ? "preta" : "branca"}`;
    tecla.dataset.midi = midi;
    tecla.setAttribute("aria-label", nomeNota(midi));
    tecla.title = nomeNota(midi);

    const rotulo = document.createElement("span");
    rotulo.className = "rotulo";
    rotulo.textContent = rotuloCurto(midi);
    tecla.appendChild(rotulo);

    if (preta) {
      // Centraliza a preta entre as brancas adjacentes
      const offsetPct = ((indiceBranca - 0.5) / totalBrancas) * 100;
      tecla.style.left = `calc(${offsetPct}% - (var(--white-w) * 0.29))`;
      teclasPretas.push(tecla);
    } else {
      teclasBrancas.push(tecla);
      indiceBranca++;
    }

    tecla.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      iniciarNota(midi, tecla);
    });
    tecla.addEventListener("pointerup", () => soltarNota(midi, tecla));
    tecla.addEventListener("pointerleave", (e) => {
      if (e.buttons) soltarNota(midi, tecla);
    });
    tecla.addEventListener("pointercancel", () => soltarNota(midi, tecla));

    teclas.push(tecla);
    teclasPorMidi.set(midi, tecla);
  }

  teclasBrancas.forEach(t => piano.appendChild(t));
  teclasPretas.forEach(t => piano.appendChild(t));
}

// ========== Síntese mais fiel a piano upright ==========
function criarEnvelope(gainNode, agora, intensidade, midi) {
  const fatorGrave = Math.max(0.5, 1 - (midi - 21) / 130);
  const ataque = 0.0035 + (midi < 42 ? 0.004 : 0);
  const dec1 = 0.08 + fatorGrave * 0.07;
  const dec2 = 0.5 + fatorGrave * 1.0;
  const release = 2.6 + fatorGrave * 2.8;

  gainNode.gain.setValueAtTime(0.0001, agora);
  gainNode.gain.exponentialRampToValueAtTime(intensidade, agora + ataque);
  gainNode.gain.exponentialRampToValueAtTime(intensidade * 0.52, agora + dec1);
  gainNode.gain.exponentialRampToValueAtTime(intensidade * 0.2, agora + dec2);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, agora + release);
}

function iniciarNota(midi, elemento) {
  if (audioCtx.state === "suspended") audioCtx.resume();
  if (notasAtivas.has(midi)) return;

  const agora = audioCtx.currentTime;
  const frequencia = frequenciaMIDI(midi);

  const volume =
    midi < 36 ? 0.21 :
    midi < 50 ? 0.17 :
    midi < 72 ? 0.14 :
    midi < 96 ? 0.105 : 0.08;

  const saida = audioCtx.createGain();
  saida.gain.value = 0.0001;

  const filtro = audioCtx.createBiquadFilter();
  filtro.type = "lowpass";
  const corte = Math.min(13000, frequencia * 11 + 1600);
  filtro.frequency.setValueAtTime(corte * 0.5, agora);
  filtro.frequency.exponentialRampToValueAtTime(corte, agora + 0.035);
  filtro.frequency.exponentialRampToValueAtTime(corte * 0.4, agora + 1.6);
  filtro.Q.value = 0.65;

  saida.connect(filtro);
  filtro.connect(audioCtx.destination);

  criarEnvelope(saida, agora, volume, midi);

  const osciladores = [];
  // Inarmonicidade das cordas de piano
  const inharm = 0.00011 + (midi > 78 ? 0.00022 : 0);

  const parciais = [
    { n: 1,    nivel: 1.00, tipo: "triangle", dur: 4.4 },
    { n: 2,    nivel: 0.46, tipo: "sine",     dur: 2.7 },
    { n: 3,    nivel: 0.21, tipo: "sine",     dur: 1.75 },
    { n: 4.03, nivel: 0.105,tipo: "sine",     dur: 1.1 },
    { n: 5.12, nivel: 0.055,tipo: "sine",     dur: 0.72 },
    { n: 6.25, nivel: 0.028,tipo: "sine",     dur: 0.48 },
    { n: 7.4,  nivel: 0.014,tipo: "sine",     dur: 0.32 }
  ];

  parciais.forEach(p => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    const freqP = frequencia * p.n * (1 + inharm * p.n * p.n);

    osc.type = p.tipo;
    osc.frequency.setValueAtTime(freqP, agora);
    osc.detune.setValueAtTime((Math.random() - 0.5) * 4.2, agora);

    const nivel = p.nivel * (midi > 92 ? 0.65 : 1);
    g.gain.setValueAtTime(nivel, agora);
    g.gain.exponentialRampToValueAtTime(0.0001, agora + p.dur * (0.88 + Math.random() * 0.18));

    osc.connect(g);
    g.connect(saida);
    osc.start(agora);
    osc.stop(agora + p.dur + 0.06);
    osciladores.push(osc);
  });

  // Ruído de impacto do martelo
  const durRuido = 0.026;
  const tamanho = Math.floor(audioCtx.sampleRate * durRuido);
  const buffer = audioCtx.createBuffer(1, tamanho, audioCtx.sampleRate);
  const dados = buffer.getChannelData(0);
  for (let i = 0; i < tamanho; i++) {
    const env = 1 - i / tamanho;
    dados[i] = (Math.random() * 2 - 1) * env * env;
  }
  const ruido = audioCtx.createBufferSource();
  const fRuido = audioCtx.createBiquadFilter();
  const gRuido = audioCtx.createGain();
  ruido.buffer = buffer;
  fRuido.type = "bandpass";
  fRuido.frequency.value = Math.min(4800, frequencia * 5.2);
  fRuido.Q.value = 1.1;
  const nivRuido = midi < 48 ? 0.032 : midi > 88 ? 0.011 : 0.025;
  gRuido.gain.setValueAtTime(nivRuido, agora);
  gRuido.gain.exponentialRampToValueAtTime(0.0001, agora + durRuido);

  ruido.connect(fRuido);
  fRuido.connect(gRuido);
  gRuido.connect(saida);
  ruido.start(agora);

  elemento.classList.add("ativa");
  notasAtivas.set(midi, { saida, osciladores, elemento, filtro });

  // Segurança: libera se o evento de soltar se perder
  window.setTimeout(() => {
    if (notasAtivas.has(midi)) soltarNota(midi, elemento);
  }, 14000);
}

function soltarNota(midi, elemento) {
  const nota = notasAtivas.get(midi);
  if (!nota) {
    elemento?.classList.remove("ativa");
    return;
  }

  const agora = audioCtx.currentTime;
  nota.saida.gain.cancelScheduledValues(agora);
  nota.saida.gain.setTargetAtTime(0.0001, agora, 0.085);

  if (nota.filtro) {
    nota.filtro.frequency.cancelScheduledValues(agora);
    nota.filtro.frequency.setTargetAtTime(380, agora, 0.11);
  }

  elemento.classList.remove("ativa");
  notasAtivas.delete(midi);
}

function midiDoTeclado(tecla) {
  const indice = MAPA[tecla];
  if (indice === undefined) return null;
  // oitavaDoTeclado = 3 → índice 0 = C3 (MIDI 48)
  return (oitavaDoTeclado + 1) * 12 + indice;
}

function atualizarStatusOitava() {
  const el = document.querySelector(".status");
  if (!el) return;
  const baseMidi = (oitavaDoTeclado + 1) * 12;
  const nome = nomeNota(baseMidi);
  el.innerHTML = `<span class="indicador"></span> Base: ${nome} &nbsp;·&nbsp; ↑↓ muda oitava`;
}

window.addEventListener("keydown", (evento) => {
  if (evento.repeat || ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;

  if (evento.key === "ArrowDown" || evento.key === "PageDown") {
    oitavaDoTeclado = Math.max(0, oitavaDoTeclado - 1);
    atualizarStatusOitava();
    evento.preventDefault();
    return;
  }
  if (evento.key === "ArrowUp" || evento.key === "PageUp") {
    oitavaDoTeclado = Math.min(6, oitavaDoTeclado + 1);
    atualizarStatusOitava();
    evento.preventDefault();
    return;
  }

  const tecla = evento.key.toLowerCase();
  const midi = midiDoTeclado(tecla);
  if (midi === null || midi < PRIMEIRA_NOTA || midi > ULTIMA_NOTA) return;

  evento.preventDefault();
  const elemento = teclasPorMidi.get(midi);
  if (elemento) iniciarNota(midi, elemento);
});

window.addEventListener("keyup", (evento) => {
  const tecla = evento.key.toLowerCase();
  const midi = midiDoTeclado(tecla);
  if (midi === null) return;
  const elemento = teclasPorMidi.get(midi);
  soltarNota(midi, elemento);
});

window.addEventListener("blur", () => {
  for (const [midi, nota] of notasAtivas) soltarNota(midi, nota.elemento);
});

criarTeclas();
atualizarStatusOitava();
