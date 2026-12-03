// Motor de piano acústico sintetizado mediante Web Audio API
import { estaSilenciado } from '../../utils/sonido.js';
import { frecuenciaDesdeMidi } from './teoriaMusical.js';

let contextoPiano = null;
let nodosActivos = new Set();
let timersReproduccion = [];

function obtenerContexto() {
  if (typeof window === 'undefined') return null;
  if (!contextoPiano) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    contextoPiano = new AudioCtx();
  }
  if (contextoPiano.state === 'suspended') {
    contextoPiano.resume();
  }
  return contextoPiano;
}

export function detenerReproduccionPiano() {
  for (const id of timersReproduccion) {
    window.clearTimeout(id);
  }
  timersReproduccion = [];

  const ctx = contextoPiano;
  if (!ctx) {
    nodosActivos.clear();
    return;
  }

  const ahora = ctx.currentTime;
  for (const entrada of nodosActivos) {
    try {
      entrada.master.gain.cancelScheduledValues(ahora);
      entrada.master.gain.setTargetAtTime(0.0001, ahora, 0.025);
      entrada.oscs.forEach((o) => o.stop(ahora + 0.08));
    } catch {
      // ignorar si ya terminó
    }
  }
  nodosActivos.clear();
}

export function sonarNotaPiano(midi, duracionSeg = 0.65, retrasoSeg = 0, volumen = 0.24) {
  if (estaSilenciado()) return;
  const ctx = obtenerContexto();
  if (!ctx) return;

  const inicio = ctx.currentTime + Math.max(0, retrasoSeg);
  const freq = frecuenciaDesdeMidi(midi);

  const master = ctx.createGain();
  const filtro = ctx.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.setValueAtTime(Math.min(4800, freq * 6.5), inicio);
  filtro.frequency.exponentialRampToValueAtTime(Math.max(420, freq * 2.1), inicio + duracionSeg);

  // Envolvente percusiva tipo piano eléctrico / acústico suave
  master.gain.setValueAtTime(0.0001, inicio);
  master.gain.linearRampToValueAtTime(volumen, inicio + 0.012);
  master.gain.exponentialRampToValueAtTime(volumen * 0.48, inicio + Math.min(0.18, duracionSeg * 0.35));
  master.gain.exponentialRampToValueAtTime(0.0001, inicio + duracionSeg);

  const osc1 = ctx.createOscillator();
  const g1 = ctx.createGain();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, inicio);
  g1.gain.value = 0.72;

  const osc2 = ctx.createOscillator();
  const g2 = ctx.createGain();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, inicio);
  g2.gain.value = 0.22;

  const osc3 = ctx.createOscillator();
  const g3 = ctx.createGain();
  osc3.type = 'sine';
  osc3.frequency.setValueAtTime(freq * 3, inicio);
  g3.gain.value = 0.07;

  osc1.connect(g1);
  osc2.connect(g2);
  osc3.connect(g3);
  g1.connect(filtro);
  g2.connect(filtro);
  g3.connect(filtro);
  filtro.connect(master);
  master.connect(ctx.destination);

  const registro = { master, oscs: [osc1, osc2, osc3] };
  nodosActivos.add(registro);

  const fin = inicio + duracionSeg + 0.05;
  osc1.start(inicio);
  osc2.start(inicio);
  osc3.start(inicio);
  osc1.stop(fin);
  osc2.stop(fin);
  osc3.stop(fin);

  osc1.onended = () => {
    nodosActivos.delete(registro);
  };
}

export function sonarAcordeReferencia(acordeMidis = [60, 64, 67, 72], tonicaMidi = 60) {
  if (estaSilenciado()) return;
  detenerReproduccionPiano();

  // Arpegio rápido + acorde tónico + nota de referencia final
  acordeMidis.forEach((m, idx) => {
    sonarNotaPiano(m, 0.9, idx * 0.09, 0.16);
  });
  sonarNotaPiano(tonicaMidi, 0.95, acordeMidis.length * 0.09 + 0.35, 0.25);
}

export function sonarClicMetronomo(acento = false, retrasoSeg = 0) {
  if (estaSilenciado()) return;
  const ctx = obtenerContexto();
  if (!ctx) return;

  const inicio = ctx.currentTime + Math.max(0, retrasoSeg);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(acento ? 1150 : 820, inicio);
  gain.gain.setValueAtTime(0.0001, inicio);
  gain.gain.linearRampToValueAtTime(acento ? 0.14 : 0.08, inicio + 0.005);
  gain.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.055);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(inicio);
  osc.stop(inicio + 0.07);
}

export function reproducirSecuencia(
  notas,
  bpm = 76,
  { factorVelocidad = 1, pulsoPrevio = false, alPaso, alTerminar } = {},
) {
  detenerReproduccionPiano();
  if (!notas || notas.length === 0) {
    if (alTerminar) alTerminar();
    return;
  }

  const segPorTiempo = 60 / Math.max(30, bpm * factorVelocidad);
  let cursorSeg = 0;

  if (pulsoPrevio) {
    for (let b = 0; b < 4; b++) {
      sonarClicMetronomo(b === 0, cursorSeg + b * segPorTiempo);
    }
    cursorSeg += 4 * segPorTiempo;
  }

  notas.forEach((nota, idx) => {
    const durSeg = Math.max(0.18, (nota.tiempos || 1) * segPorTiempo);
    const inicioMs = Math.round(cursorSeg * 1000);

    sonarNotaPiano(nota.midi, Math.max(0.28, durSeg * 0.94), cursorSeg, 0.25);

    const tPaso = window.setTimeout(() => {
      if (alPaso) alPaso(idx, nota);
    }, inicioMs);
    timersReproduccion.push(tPaso);

    cursorSeg += durSeg;
  });

  const tFin = window.setTimeout(() => {
    if (alPaso) alPaso(-1, null);
    if (alTerminar) alTerminar();
  }, Math.round(cursorSeg * 1000) + 80);
  timersReproduccion.push(tFin);
}
