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

// Motor de sonido en JavaScript puro usando Web Audio API
// Genera los 4 sonidos originales: acierto, fallo, se paso y terminado.

let audioCtx = null;
const CLAVE_SILENCIO = 'entrenalector_silencio';

function obtenerContexto() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function estaSilenciado() {
  try {
    return localStorage.getItem(CLAVE_SILENCIO) === 'true';
  } catch {
    return false;
  }
}

export function guardarSilencio(silenciado) {
  try {
    localStorage.setItem(CLAVE_SILENCIO, silenciado ? 'true' : 'false');
  } catch {
    // ignorar error de almacenamiento
  }
}

function tocarTono(frecuencia, duracion, tipo, volumen, retraso = 0) {
  if (estaSilenciado()) return;
  const ctx = obtenerContexto();
  if (!ctx) return;

  const inicio = ctx.currentTime + retraso;
  const oscilador = ctx.createOscillator();
  const ganancia = ctx.createGain();

  oscilador.type = tipo;
  oscilador.frequency.setValueAtTime(frecuencia, inicio);

  ganancia.gain.setValueAtTime(0.0001, inicio);
  ganancia.gain.exponentialRampToValueAtTime(volumen, inicio + 0.015);
  ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);

  oscilador.connect(ganancia);
  ganancia.connect(ctx.destination);

  oscilador.start(inicio);
  oscilador.stop(inicio + duracion + 0.02);
}

export function sonarAcierto() {
  tocarTono(660, 0.11, 'sine', 0.16, 0);
  tocarTono(880, 0.14, 'sine', 0.14, 0.06);
}

export function sonarFallo() {
  tocarTono(210, 0.14, 'triangle', 0.18, 0);
  tocarTono(155, 0.18, 'triangle', 0.15, 0.08);
}

export function sonarSepaso() {
  tocarTono(420, 0.12, 'sine', 0.12, 0);
  tocarTono(320, 0.16, 'sine', 0.12, 0.08);
}

export function sonarTerminado() {
  tocarTono(523.25, 0.14, 'sine', 0.15, 0);
  tocarTono(659.25, 0.14, 'sine', 0.15, 0.1);
  tocarTono(783.99, 0.16, 'sine', 0.16, 0.2);
  tocarTono(1046.5, 0.34, 'sine', 0.18, 0.31);
}
