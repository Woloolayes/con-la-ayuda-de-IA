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

// Carga asíncrona bajo demanda de VexFlow y Tone.js (sin bloquear el arranque inicial de la web)

const promesasScripts = new Map();

function cargarScriptConRespaldo(clave, urls) {
  if (promesasScripts.has(clave)) {
    return promesasScripts.get(clave);
  }

  const promesa = (async () => {
    for (const url of urls) {
      try {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = url;
          script.async = true;
          script.crossOrigin = 'anonymous';
          script.onload = () => resolve();
          script.onerror = () => {
            script.remove();
            reject(new Error(`No se pudo cargar ${url}`));
          };
          document.head.appendChild(script);
        });
        return true;
      } catch {
        // Probar siguiente espejo CDN
      }
    }
    return false;
  })();

  promesasScripts.set(clave, promesa);
  return promesa;
}

export async function asegurarVexFlow() {
  if (typeof window === 'undefined') return null;
  if (window.Vex?.Flow) return window.Vex.Flow;

  await cargarScriptConRespaldo('vexflow', [
    'https://cdn.jsdelivr.net/npm/vexflow@4.2.5/build/cjs/vexflow.js',
    'https://unpkg.com/vexflow@4.2.5/build/cjs/vexflow.js',
  ]);

  return window.Vex?.Flow || null;
}

export async function asegurarToneJs() {
  if (typeof window === 'undefined') return null;
  if (window.Tone) return window.Tone;

  await cargarScriptConRespaldo('tone', [
    'https://cdn.jsdelivr.net/npm/tone@14.7.77/build/Tone.js',
    'https://unpkg.com/tone@14.7.77/build/Tone.js',
  ]);

  return window.Tone || null;
}
