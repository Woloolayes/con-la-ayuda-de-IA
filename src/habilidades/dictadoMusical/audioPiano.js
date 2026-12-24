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
let cuerdasAgudas = null;
let cuerdasGraves = null;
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

    // Sección de cuerdas orquestales (violines/violas a la izquierda, violonchelos/contrabajos a la derecha)
    try {
      const busCuerdas = new Tone.Gain(0.55);
      let salidaCuerdas = busCuerdas;
      if (Tone.Chorus) {
        const chorus = new Tone.Chorus(1.6, 3.5, 0.22);
        chorus.wet.value = 0.35;
        if (typeof chorus.start === 'function') chorus.start();
        salidaCuerdas.connect(chorus);
        salidaCuerdas = chorus;
      }
      if (Tone.Reverb) {
        const reverb = new Tone.Reverb({ decay: 2.6, wet: 0.38 });
        salidaCuerdas.connect(reverb);
        salidaCuerdas = reverb;
      }
      salidaCuerdas.toDestination();

      const filtroAgudo = new Tone.Filter({ frequency: 2150, type: 'lowpass', rolloff: -12 });
      const panAgudo = new Tone.PanVol(-0.22, -4);
      filtroAgudo.connect(panAgudo);
      panAgudo.connect(busCuerdas);

      const filtroGrave = new Tone.Filter({ frequency: 1120, type: 'lowpass', rolloff: -12 });
      const panGrave = new Tone.PanVol(0.22, -3);
      filtroGrave.connect(panGrave);
      panGrave.connect(busCuerdas);

      cuerdasAgudas = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'fatsawtooth', count: 3, spread: 18 },
        envelope: { attack: 0.32, decay: 0.45, sustain: 0.82, release: 1.05 },
      }).connect(filtroAgudo);

      cuerdasGraves = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'fatsawtooth', count: 3, spread: 14 },
        envelope: { attack: 0.28, decay: 0.4, sustain: 0.85, release: 1.1 },
      }).connect(filtroGrave);
    } catch {
      cuerdasAgudas = null;
      cuerdasGraves = null;
    }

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
    cuerdasAgudas?.releaseAll?.();
    cuerdasGraves?.releaseAll?.();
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

function dispararNotaCuerda(midi, duracionSeg, momentoTone, velocidad = 0.42) {
  const Tone = window.Tone;
  if (!Tone || estaSilenciado()) return;

  const synth = midi < 57 ? cuerdasGraves : cuerdasAgudas;
  if (!synth) return;
  const notaTone = midiANombreTone(midi);
  synth.triggerAttackRelease(notaTone, Math.max(0.32, duracionSeg), momentoTone, velocidad);
}

export async function sonarNotaPiano(midi, duracionSeg = 0.65, voz = 1, { instrumento = 'piano' } = {}) {
  if (estaSilenciado()) return;
  const ok = await asegurarAudioListo();
  if (!ok) return;
  const Tone = window.Tone;
  const t = Tone.now() + 0.02;
  if (instrumento === 'piano' || instrumento === 'orquesta') {
    dispararNota(midi, duracionSeg, t, voz, 0.85);
  }
  if (instrumento === 'cuerdas' || instrumento === 'orquesta') {
    const durCuerda = Math.max(duracionSeg, 0.85);
    dispararNotaCuerda(midi, durCuerda, t, instrumento === 'orquesta' ? 0.34 : 0.48);
  }
}

// Paso 1: Tónica arpegiada y grados principales de entonación (sin pistas de notas iniciales)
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
  const { tonalidad, dosVoces } = dictado;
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
    const esUltima = idx === gradosEntonacion.length - 1;
    dispararNota(
      nota.midi,
      esUltima ? segGrado * 1.45 : segGrado * 0.9,
      inicioEntonacion + idx * segGrado,
      1,
      0.8,
    );
  });

  const durTotalMs = Math.round(
    (inicioEntonacion - ahora + gradosEntonacion.length * segGrado + 0.55) * 1000,
  );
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

// Reproducción de acordes aislados (piano solo, cuerdas orquestales o conjunto orquestal piano + cuerdas)
export async function reproducirAcordePiano(
  midis,
  {
    duracionSeg = 1.45,
    arpegiar = false,
    pasoArpSeg = 0.14,
    descendente = false,
    velocidad = 0.72,
    instrumento = 'piano',
    alTerminar = null,
  } = {},
) {
  detenerReproduccionPiano();
  if (!Array.isArray(midis) || midis.length === 0 || estaSilenciado()) {
    if (alTerminar) alTerminar();
    return;
  }

  const ok = await asegurarAudioListo();
  if (!ok) {
    if (alTerminar) alTerminar();
    return;
  }

  configurarVocesActivas({ voz1: true, voz2: true });

  const Tone = window.Tone;
  const ahora = Tone.now() + 0.05;
  const orden = [...midis].sort((a, b) => (descendente ? b - a : a - b));
  const velAjustada = Math.max(0.45, Math.min(0.85, velocidad - Math.max(0, orden.length - 3) * 0.04));
  const usaPiano = instrumento === 'piano' || instrumento === 'orquesta';
  const usaCuerdas = instrumento === 'cuerdas' || instrumento === 'orquesta';

  orden.forEach((midi, idx) => {
    const retraso = arpegiar ? idx * pasoArpSeg : idx * 0.014;
    if (usaPiano) {
      const voz = midi < 53 ? 2 : 1;
      dispararNota(midi, duracionSeg, ahora + retraso, voz, velAjustada);
    }
    if (usaCuerdas) {
      const velCuerda = (instrumento === 'orquesta' ? 0.3 : 0.44) - Math.max(0, orden.length - 3) * 0.025;
      dispararNotaCuerda(midi, duracionSeg + 0.35, ahora + retraso, Math.max(0.18, velCuerda));
    }
  });

  // Contrabajo orquestal doblando la nota más grave una octava abajo
  if (usaCuerdas) {
    const bajoMin = Math.min(...midis);
    if (bajoMin >= 43) {
      dispararNotaCuerda(bajoMin - 12, duracionSeg + 0.45, ahora, instrumento === 'orquesta' ? 0.28 : 0.38);
    }
  }

  const colaReverb = usaCuerdas ? 0.45 : 0.15;
  const durTotalSeg = (arpegiar ? (orden.length - 1) * pasoArpSeg : 0.08) + duracionSeg + colaReverb;
  if (alTerminar) {
    timersActivos.push(
      window.setTimeout(() => {
        alTerminar();
      }, Math.round(durTotalSeg * 1000)),
    );
  }
}

// Reproducción secuencial de progresiones armónicas con aviso en tiempo real por acorde
export async function reproducirProgresionPiano(
  acordes,
  {
    tempoBpm = 72,
    tiemposPorAcorde = 2,
    arpegiar = false,
    tonicaPrevia = null,
    instrumento = 'piano',
    alAcorde = null,
    alTerminar = null,
  } = {},
) {
  detenerReproduccionPiano();
  if (!Array.isArray(acordes) || acordes.length === 0 || estaSilenciado()) {
    if (alTerminar) alTerminar();
    return;
  }

  const ok = await asegurarAudioListo();
  if (!ok) {
    if (alTerminar) alTerminar();
    return;
  }

  configurarVocesActivas({ voz1: true, voz2: true });

  const Tone = window.Tone;
  const ahora = Tone.now() + 0.06;
  const segPorPulso = 60 / Math.max(40, Math.min(160, tempoBpm));
  const segPorAcorde = segPorPulso * Math.max(1, tiemposPorAcorde);
  const usaPiano = instrumento === 'piano' || instrumento === 'orquesta';
  const usaCuerdas = instrumento === 'cuerdas' || instrumento === 'orquesta';
  let cursorSeg = 0;

  if (Array.isArray(tonicaPrevia) && tonicaPrevia.length > 0) {
    const ordenTon = [...tonicaPrevia].sort((a, b) => a - b);
    ordenTon.forEach((midi, idx) => {
      if (usaPiano) {
        const voz = midi < 53 ? 2 : 1;
        dispararNota(midi, segPorAcorde * 0.9, ahora + idx * 0.06, voz, 0.68);
      }
      if (usaCuerdas) {
        dispararNotaCuerda(midi, segPorAcorde * 1.0, ahora + idx * 0.04, instrumento === 'orquesta' ? 0.28 : 0.42);
      }
    });
    if (usaCuerdas && ordenTon[0] >= 43) {
      dispararNotaCuerda(ordenTon[0] - 12, segPorAcorde * 1.0, ahora, instrumento === 'orquesta' ? 0.25 : 0.36);
    }
    if (alAcorde) {
      timersActivos.push(window.setTimeout(() => alAcorde(-2), 10));
    }
    cursorSeg = segPorAcorde + 0.35;
  }

  acordes.forEach((midis, idxAc) => {
    const tInicio = ahora + cursorSeg + idxAc * segPorAcorde;
    const msAviso = Math.max(0, Math.round((tInicio - ahora) * 1000));
    if (alAcorde) {
      timersActivos.push(window.setTimeout(() => alAcorde(idxAc), msAviso));
    }

    const orden = [...(midis || [])].sort((a, b) => a - b);
    const vel = Math.max(0.45, Math.min(0.8, 0.72 - Math.max(0, orden.length - 3) * 0.035));
    const paso = arpegiar ? Math.min(0.16, (segPorAcorde * 0.55) / Math.max(1, orden.length)) : 0.012;
    orden.forEach((midi, iNota) => {
      if (usaPiano) {
        const voz = midi < 53 ? 2 : 1;
        dispararNota(midi, segPorAcorde * 0.95, tInicio + iNota * paso, voz, vel);
      }
      if (usaCuerdas) {
        const velCuerda = (instrumento === 'orquesta' ? 0.28 : 0.42) - Math.max(0, orden.length - 3) * 0.02;
        const durCuerda = arpegiar ? segPorAcorde * 0.96 : segPorAcorde * 1.02;
        dispararNotaCuerda(midi, durCuerda, tInicio + iNota * (arpegiar ? paso : 0.018), Math.max(0.16, velCuerda));
      }
    });

    if (usaCuerdas && orden.length > 0 && orden[0] >= 43) {
      dispararNotaCuerda(
        orden[0] - 12,
        segPorAcorde * 1.02,
        tInicio,
        instrumento === 'orquesta' ? 0.24 : 0.34,
      );
    }
  });

  const durTotalMs = Math.round((cursorSeg + acordes.length * segPorAcorde + (usaCuerdas ? 0.75 : 0.4)) * 1000);
  timersActivos.push(
    window.setTimeout(() => {
      if (alAcorde) alAcorde(-1);
      if (alTerminar) alTerminar();
    }, durTotalMs),
  );
}
