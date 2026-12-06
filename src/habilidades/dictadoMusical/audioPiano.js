/*
 * EntrenaLector.es — Entrenamiento visual y lectura rápida
 * Copyright (C) 2026 EntrenaLector (entrenalector@gmail.com)
 *
 * Este programa es software libre: puedes redistribuirlo y/o modificarlo bajo
 * los términos de la Licencia Pública General de Affero de GNU (AGPLv3)
 * publicada por la Free Software Foundation, ya sea la versión 3 de la
 * Licencia o (a tu elección) cualquier versión posterior.
 *
 * Deberías haber recibido una copia de la Licencia Pública General de Affero
 * de GNU junto con este programa. En caso contrario, consulta
 * <https://www.gnu.org/licenses/agpl-3.0.html>.
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// Motor de audio basado en Tone.js (CDN) con muestras de Salamander Grand Piano
import { estaSilenciado } from '../../utils/sonido.js';
import { asegurarToneJs } from './cargadorCdn.js';
import { construirNotaDesdeGrado } from './teoriaMusical.js';

const SALAMANDER_BASE = 'https://tonejs.github.io/audio/salamander/';
const MAPA_SALAMANDER = {
  C2: 'C2.mp3',
  'D#2': 'Ds2.mp3',
  'F#2': 'Fs2.mp3',
  A2: 'A2.mp3',
  C3: 'C3.mp3',
  'D#3': 'Ds3.mp3',
  'F#3': 'Fs3.mp3',
  A3: 'A3.mp3',
  C4: 'C4.mp3',
  'D#4': 'Ds4.mp3',
  'F#4': 'Fs4.mp3',
  A4: 'A4.mp3',
  C5: 'C5.mp3',
  'D#5': 'Ds5.mp3',
  'F#5': 'Fs5.mp3',
  A5: 'A5.mp3',
  C6: 'C6.mp3',
};

let inicializado = false;
let cargandoMuestras = false;
let muestrasListas = false;
let errorMuestras = false;

let canalVoz1 = null;
let canalVoz2 = null;
let samplerVoz1 = null;
let samplerVoz2 = null;
let polyRespaldo1 = null;
let polyRespaldo2 = null;
let claquetaSynth = null;

let estadoVoces = { voz1: true, voz2: true };
let timersActivos = [];
let observadoresEstado = new Set();

function notificarEstado() {
  const estado = muestrasListas ? 'listo' : errorMuestras ? 'respaldo' : cargandoMuestras ? 'cargando' : 'pendiente';
  for (const cb of observadoresEstado) {
    try {
      cb(estado);
    } catch {
      // ignorar
    }
  }
}

export function suscribirEstadoAudio(cb) {
  observadoresEstado.add(cb);
  cb(muestrasListas ? 'listo' : errorMuestras ? 'respaldo' : cargandoMuestras ? 'cargando' : 'pendiente');
  return () => observadoresEstado.delete(cb);
}

function midiANombreTone(midi) {
  const Tone = window.Tone;
  if (Tone?.Frequency) {
    return Tone.Frequency(midi, 'midi').toNote();
  }
  const nombres = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const oct = Math.floor(midi / 12) - 1;
  return `${nombres[((midi % 12) + 12) % 12]}${oct}`;
}

export async function asegurarAudioListo() {
  const Tone = window.Tone || (await asegurarToneJs());
  if (!Tone) return false;

  if (Tone.context?.state !== 'running') {
    try {
      await Tone.start();
    } catch {
      // continuar
    }
  }

  if (!inicializado) {
    inicializado = true;
    cargandoMuestras = true;
    notificarEstado();

    // Canales separados por registro/timbre para distinguir ambas voces con claridad
    const eqVoz1 = new Tone.EQ3({ low: -1.5, mid: 0.5, high: 2.0 });
    const eqVoz2 = new Tone.EQ3({ low: 2.2, mid: 0.5, high: -2.0 });

    canalVoz1 = new Tone.PanVol(0.14, 0).toDestination();
    canalVoz2 = new Tone.PanVol(-0.14, -1.5).toDestination();

    eqVoz1.connect(canalVoz1);
    eqVoz2.connect(canalVoz2);

    canalVoz1.mute = !estadoVoces.voz1;
    canalVoz2.mute = !estadoVoces.voz2;

    // Respaldo inmediato mientras se cargan los MP3 de Salamander
    polyRespaldo1 = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.01, decay: 0.35, sustain: 0.25, release: 0.5 },
    }).connect(eqVoz1);

    polyRespaldo2 = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.012, decay: 0.4, sustain: 0.28, release: 0.55 },
    }).connect(eqVoz2);

    claquetaSynth = new Tone.Synth({
      oscillator: { type: 'sine' },
      envelope: { attack: 0.002, decay: 0.05, sustain: 0, release: 0.04 },
    }).toDestination();

    let pendientes = 2;
    const marcarCargado = () => {
      pendientes -= 1;
      if (pendientes <= 0) {
        cargandoMuestras = false;
        muestrasListas = true;
        notificarEstado();
      }
    };

    try {
      samplerVoz1 = new Tone.Sampler({
        urls: MAPA_SALAMANDER,
        baseUrl: SALAMANDER_BASE,
        release: 0.85,
        onload: marcarCargado,
        onerror: () => {
          cargandoMuestras = false;
          errorMuestras = true;
          notificarEstado();
        },
      }).connect(eqVoz1);

      samplerVoz2 = new Tone.Sampler({
        urls: MAPA_SALAMANDER,
        baseUrl: SALAMANDER_BASE,
        release: 0.95,
        onload: marcarCargado,
        onerror: () => {
          cargandoMuestras = false;
          errorMuestras = true;
          notificarEstado();
        },
      }).connect(eqVoz2);
    } catch {
      cargandoMuestras = false;
      errorMuestras = true;
      notificarEstado();
    }
  }

  return true;
}

export function configurarVocesActivas({ voz1 = true, voz2 = true }) {
  estadoVoces = { voz1: Boolean(voz1), voz2: Boolean(voz2) };
  if (canalVoz1) canalVoz1.mute = !estadoVoces.voz1;
  if (canalVoz2) canalVoz2.mute = !estadoVoces.voz2;
}

export function detenerReproduccionPiano() {
  for (const id of timersActivos) {
    window.clearTimeout(id);
  }
  timersActivos = [];

  try {
    samplerVoz1?.releaseAll?.();
    samplerVoz2?.releaseAll?.();
    polyRespaldo1?.releaseAll?.();
    polyRespaldo2?.releaseAll?.();
  } catch {
    // ignorar
  }
}

function dispararNota(midi, duracionSeg, momentoTone, voz = 1, velocidad = 0.82) {
  const Tone = window.Tone;
  if (!Tone || estaSilenciado()) return;

  const notaTone = midiANombreTone(midi);
  const sampler = voz === 2 ? samplerVoz2 : samplerVoz1;
  const respaldo = voz === 2 ? polyRespaldo2 : polyRespaldo1;

  if (muestrasListas && sampler) {
    sampler.triggerAttackRelease(notaTone, Math.max(0.18, duracionSeg), momentoTone, velocidad);
  } else if (respaldo) {
    respaldo.triggerAttackRelease(notaTone, Math.max(0.18, duracionSeg), momentoTone, velocidad * 0.72);
  }
}

export async function sonarNotaPiano(midi, duracionSeg = 0.65, voz = 1) {
  if (estaSilenciado()) return;
  const ok = await asegurarAudioListo();
  if (!ok) return;
  const Tone = window.Tone;
  dispararNota(midi, duracionSeg, Tone.now() + 0.02, voz, 0.85);
}

// Paso 1: Tónica arpegiada, grados principales de entonación y nota(s) de partida
export async function reproducirTonicaYEntonacion(dictado, bpm = 72, { alPaso, alTerminar } = {}) {
  detenerReproduccionPiano();
  if (estaSilenciado()) {
    if (alTerminar) alTerminar();
    return;
  }

  const ok = await asegurarAudioListo();
  if (!ok) {
    if (alTerminar) alTerminar();
    return;
  }

  const Tone = window.Tone;
  const ahora = Tone.now() + 0.06;
  const { tonalidad, compases, dosVoces } = dictado;
  const octBase = 4;

  // 1. Arpegio de tónica (I - III - V - VIII) y acorde conjunto
  const arpegio = [0, 2, 4, 7].map((g) => construirNotaDesdeGrado(tonalidad, g, octBase));
  const pasoArpSeg = 0.28;

  if (alPaso) alPaso('Arpegio y acorde de tónica');
  arpegio.forEach((n, idx) => {
    dispararNota(n.midi, 0.9, ahora + idx * pasoArpSeg, 1, 0.78);
  });

  // Acorde pleno
  const tAcorde = ahora + arpegio.length * pasoArpSeg + 0.12;
  arpegio.forEach((n) => {
    dispararNota(n.midi, 1.0, tAcorde, 1, 0.65);
  });
  if (dosVoces) {
    const bajoTonica = construirNotaDesdeGrado(tonalidad, 0, 3);
    dispararNota(bajoTonica.midi, 1.0, tAcorde, 2, 0.75);
  }

  // 2. Breve ejercicio de entonación de grados principales:
  // Mayor: I - III - V - IV - II - V - I | Menor: I - III - V - IV - II - #VII - I
  const gradosEntonacion =
    tonalidad.modo === 'menor'
      ? [
          { g: 0, alt: 0 },
          { g: 2, alt: 0 },
          { g: 4, alt: 0 },
          { g: 3, alt: 0 },
          { g: 1, alt: 0 },
          { g: 6, alt: 1 },
          { g: 7, alt: 0 },
        ]
      : [
          { g: 0, alt: 0 },
          { g: 2, alt: 0 },
          { g: 4, alt: 0 },
          { g: 3, alt: 0 },
          { g: 1, alt: 0 },
          { g: 4, alt: 0 },
          { g: 0, alt: 0 },
        ];

  const inicioEntonacion = tAcorde + 1.25;
  const segGrado = Math.max(0.38, Math.min(0.6, 42 / Math.max(50, bpm)));

  const tEntMs = Math.round((inicioEntonacion - ahora) * 1000);
  timersActivos.push(
    window.setTimeout(() => {
      if (alPaso) alPaso('Entonación de grados principales de la tonalidad');
    }, tEntMs),
  );

  gradosEntonacion.forEach((item, idx) => {
    const nota = construirNotaDesdeGrado(tonalidad, item.g, octBase, item.alt);
    dispararNota(nota.midi, segGrado * 0.9, inicioEntonacion + idx * segGrado, 1, 0.8);
  });

  // 3. Nota(s) de partida del dictado
  const inicioPartida = inicioEntonacion + gradosEntonacion.length * segGrado + 0.45;
  const primeraV1 = compases[0]?.notasVoz1?.[0];
  const primeraV2 = dosVoces ? compases[0]?.notasVoz2?.[0] : null;

  const tPartidaMs = Math.round((inicioPartida - ahora) * 1000);
  timersActivos.push(
    window.setTimeout(() => {
      if (alPaso) {
        const desc = primeraV2
          ? `Notas de partida: ${primeraV1?.nombreLegible || ''} (Sol) y ${primeraV2.nombreLegible} (Fa)`
          : `Nota de partida: ${primeraV1?.nombreLegible || ''}`;
        alPaso(desc);
      }
    }, tPartidaMs),
  );

  if (primeraV1) {
    dispararNota(primeraV1.midi, 1.35, inicioPartida, 1, 0.9);
  }
  if (primeraV2) {
    dispararNota(primeraV2.midi, 1.35, inicioPartida, 2, 0.85);
  }

  const durTotalMs = Math.round((inicioPartida - ahora + 1.55) * 1000);
  timersActivos.push(
    window.setTimeout(() => {
      if (alTerminar) alTerminar();
    }, durTotalMs),
  );
}

// Paso 2: Reproducción de segmento (completo, fragmento A/B/C/D o comprobación final)
export async function reproducirSegmento(segmento, bpm = 72, { alPaso, alTerminar } = {}) {
  detenerReproduccionPiano();
  if (!segmento || segmento.eventos.length === 0 || estaSilenciado()) {
    if (alTerminar) alTerminar();
    return;
  }

  const ok = await asegurarAudioListo();
  if (!ok) {
    if (alTerminar) alTerminar();
    return;
  }

  const Tone = window.Tone;
  const compasInfo = segmento.compasInfo;
  // En 6/8 el pulso BPM corresponde a la negra con puntillo (1.5 negras)
  const segPorNegra = (60 / Math.max(40, bpm)) / compasInfo.negrasPorPulso;

  const ahora = Tone.now() + 0.06;
  let offsetSeg = 0;

  // Compás previo de claqueta/metrónomo al tempo elegido
  if (segmento.conClaquetaPrevio) {
    const segPorPulso = compasInfo.negrasPorPulso * segPorNegra;
    for (let p = 0; p < compasInfo.pulsosPorCompas; p++) {
      const tClic = ahora + p * segPorPulso;
      if (claquetaSynth) {
        claquetaSynth.triggerAttackRelease(p === 0 ? 'G5' : 'C5', 0.045, tClic, p === 0 ? 0.55 : 0.35);
      }
      const ms = Math.round((tClic - ahora) * 1000);
      timersActivos.push(
        window.setTimeout(() => {
          if (alPaso) {
            alPaso({
              tipo: 'claqueta',
              pulso: p + 1,
              totalPulsos: compasInfo.pulsosPorCompas,
            });
          }
        }, ms),
      );
    }
    offsetSeg += compasInfo.pulsosPorCompas * segPorPulso;
  }

  // Programar notas de ambas voces (con ligero realce expresivo en tiempo fuerte)
  const iniciosUnicos = new Map();
  for (const ev of segmento.eventos) {
    const tNota = ahora + offsetSeg + ev.inicioEnNegras * segPorNegra;
    const durSeg = Math.max(0.18, ev.duracionEnNegras * segPorNegra * 0.96);
    const vel = ev.voz === 1 ? 0.86 : 0.78;
    dispararNota(ev.midi, durSeg, tNota, ev.voz, vel);

    const claveTiempo = ev.inicioEnNegras.toFixed(3);
    if (!iniciosUnicos.has(claveTiempo)) {
      iniciosUnicos.set(claveTiempo, {
        tMs: Math.round((tNota - ahora) * 1000),
        compasIdx: ev.compasIdx,
        inicioEnCompas: ev.inicioEnCompas ?? 0,
        esEnlace: Boolean(ev.esEnlace),
      });
    }
  }

  for (const marca of iniciosUnicos.values()) {
    timersActivos.push(
      window.setTimeout(() => {
        if (alPaso) {
          alPaso({
            tipo: 'nota',
            compasIdx: marca.compasIdx,
            inicioEnCompas: marca.inicioEnCompas,
            esEnlace: marca.esEnlace,
          });
        }
      }, marca.tMs),
    );
  }

  const finMs = Math.round((offsetSeg + segmento.duracionTotalNegras * segPorNegra) * 1000) + 120;
  timersActivos.push(
    window.setTimeout(() => {
      if (alPaso) alPaso({ tipo: 'fin' });
      if (alTerminar) alTerminar();
    }, finMs),
  );
}
